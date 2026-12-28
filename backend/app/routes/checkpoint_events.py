from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import case, desc, func
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import Checkpoint, CheckpointEvent, Journey, Traveler
from app.schemas.checkpoint import (
    DeploymentLogCreate,
    DeploymentLogListResponse,
    DeploymentLogRead,
)
from app.utils.EnumUtili import CheckpointType, EventStatus, JourneyStatus

router = APIRouter(prefix="/CheckpointEvents", tags=["Checkpoint Events"])

_COORD_EPSILON = 1e-5


def _enum_value(value: Any) -> Any:
    return value.value if hasattr(value, "value") else value


def _as_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


def _serialize_event(
    event: CheckpointEvent,
    checkpoint: Checkpoint,
    journey: Journey,
    traveler: Traveler,
) -> dict[str, Any]:
    return {
        "id": event.id,
        "passport_id": traveler.passport_id,
        "traveler_name": traveler.full_name,
        "nationality": traveler.nationality,
        "watch_flag": traveler.watch_flag,
        "journey_id": journey.id,
        "journey_status": _enum_value(journey.status),
        "checkpoint_id": checkpoint.id,
        "deployment_type": _enum_value(checkpoint.checkpoint_type),
        "location_name": checkpoint.location,
        "lat": checkpoint.lat,
        "lng": checkpoint.lng,
        "timestamp": _as_utc(event.registered_at),
        "status": _enum_value(event.status),
        "notes": event.notes,
        "delay_minutes": event.delay_minutes,
        "risk_score_snapshot": event.risk_score_snapshot,
    }


def _find_or_create_checkpoint(
    db: Session,
    *,
    deployment_type: CheckpointType,
    location_name: str,
    lat: float,
    lng: float,
) -> Checkpoint:
    candidates = (
        db.query(Checkpoint)
        .filter(
            Checkpoint.checkpoint_type == deployment_type,
            func.lower(Checkpoint.location) == location_name.lower(),
        )
        .all()
    )

    for candidate in candidates:
        if candidate.lat is None or candidate.lng is None:
            candidate.lat = lat
            candidate.lng = lng
            return candidate
        if (
            abs(candidate.lat - lat) <= _COORD_EPSILON
            and abs(candidate.lng - lng) <= _COORD_EPSILON
        ):
            return candidate

    is_border_like = deployment_type in {
        CheckpointType.AIRPORT,
        CheckpointType.BORDER_POST,
    }
    checkpoint = Checkpoint(
        name=location_name,
        location=location_name,
        checkpoint_type=deployment_type,
        lat=lat,
        lng=lng,
        is_entry_point=is_border_like,
        is_exit_point=is_border_like,
        is_active=True,
    )
    db.add(checkpoint)
    db.flush()
    return checkpoint


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=DeploymentLogRead,
)
def create_checkpoint_event(
    data: DeploymentLogCreate,
    db: Session = Depends(get_db),
):
    """Log a CheckpointEvent for an existing traveler at a deployment location."""
    traveler = (
        db.query(Traveler)
        .filter(Traveler.passport_id == data.passport_id)
        .first()
    )
    if traveler is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                f"No registered traveler found for passport ID {data.passport_id}. "
                "Register the traveler at Airport Immigration first."
            ),
        )

    open_priority = case(
        (Journey.status == JourneyStatus.ACTIVE, 0),
        (Journey.status == JourneyStatus.FLAGGED, 1),
        (Journey.status == JourneyStatus.OVERDUE, 2),
        else_=3,
    )
    journey = (
        db.query(Journey)
        .filter(Journey.traveler_id == traveler.id)
        .order_by(open_priority, desc(Journey.entered_at), desc(Journey.created_at))
        .first()
    )
    if journey is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Traveler has no journey record to attach this checkpoint event to.",
        )

    try:
        checkpoint = _find_or_create_checkpoint(
            db,
            deployment_type=data.deployment_type,
            location_name=data.location_name,
            lat=data.lat,
            lng=data.lng,
        )
        event = CheckpointEvent(
            journey_id=journey.id,
            checkpoint_id=checkpoint.id,
            officer_id=None,
            registered_at=data.timestamp,
            expected_at=None,
            delay_minutes=0,
            risk_score_snapshot=journey.current_risk_score,
            status=EventStatus.NORMAL,
            notes=data.notes,
        )
        db.add(event)
        db.commit()
        db.refresh(checkpoint)
        db.refresh(event)
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to log checkpoint event.",
        ) from exc

    return _serialize_event(event, checkpoint, journey, traveler)


@router.get("", response_model=DeploymentLogListResponse)
def list_checkpoint_events(
    db: Session = Depends(get_db),
    checkpoint_type: CheckpointType | None = Query(
        default=None,
        description="Filter events by checkpoint/deployment type",
    ),
    passport_id: str | None = Query(
        default=None,
        min_length=1,
        description="Filter events by traveler passport ID",
    ),
    limit: int = Query(default=100, ge=1, le=500),
):
    """List CheckpointEvent entries filterable by checkpoint_type and passport_id."""
    query = (
        db.query(CheckpointEvent, Checkpoint, Journey, Traveler)
        .join(Checkpoint, CheckpointEvent.checkpoint_id == Checkpoint.id)
        .join(Journey, CheckpointEvent.journey_id == Journey.id)
        .join(Traveler, Journey.traveler_id == Traveler.id)
    )

    if checkpoint_type is not None:
        query = query.filter(Checkpoint.checkpoint_type == checkpoint_type)
    if passport_id:
        normalized_passport_id = passport_id.strip().upper()
        query = query.filter(Traveler.passport_id == normalized_passport_id)

    total_count = query.count()
    rows = (
        query.order_by(desc(CheckpointEvent.registered_at), desc(CheckpointEvent.id))
        .limit(limit)
        .all()
    )

    return {
        "total_count": total_count,
        "events": [
            _serialize_event(event, checkpoint, journey, traveler)
            for event, checkpoint, journey, traveler in rows
        ],
    }
