"""Pydantic v2 schemas for Checkpoint and CheckpointEvent resources."""

from __future__ import annotations

from datetime import datetime, timezone
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.utils.EnumUtili import CheckpointType, EventStatus, JourneyStatus


def _to_naive_utc(value: datetime | None) -> datetime | None:
    """CheckpointEvent datetime columns are timezone-naive; store them as naive UTC."""
    if value is None:
        return None
    if value.tzinfo is None:
        return value
    return value.astimezone(timezone.utc).replace(tzinfo=None)


# ---------------------------------------------------------------------------
# Checkpoint
# ---------------------------------------------------------------------------
# Only `location` from the incoming payload maps to a Checkpoint column.
# Other Checkpoint columns (name, checkpoint_type, is_entry_point,
# is_exit_point, is_active) have no incoming field and are therefore NOT
# accepted on create/update until confirmed.


class CheckpointBase(BaseModel):
    # Checkpoint.location: String(50), nullable=False
    location: str = Field(max_length=50)


class CheckpointCreate(CheckpointBase):
    pass


class CheckpointUpdate(BaseModel):
    location: str | None = Field(default=None, max_length=50)


class CheckpointRead(CheckpointBase):
    """Response schema mirroring the Checkpoint table (it has no timestamp columns)."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    checkpoint_type: CheckpointType
    lat: float | None = None
    lng: float | None = None
    is_entry_point: bool
    is_exit_point: bool
    is_active: bool


# ---------------------------------------------------------------------------
# CheckpointEvent
# ---------------------------------------------------------------------------
# Only `expected date and time` from the incoming payload maps to a
# CheckpointEvent column (expected_at). Actual entry/exit times, passport ID
# and issues have no matching column and are intentionally omitted.


class CheckpointEventBase(BaseModel):
    # CheckpointEvent.expected_at: DateTime (naive), nullable=True
    expected_at: datetime | None = None

    @field_validator("expected_at")
    @classmethod
    def expected_at_to_naive_utc(cls, value: datetime | None) -> datetime | None:
        return _to_naive_utc(value)


class CheckpointEventCreate(CheckpointEventBase):
    pass


class CheckpointEventRead(CheckpointEventBase):
    """Response schema mirroring the checkpoint_event table."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    journey_id: UUID
    checkpoint_id: UUID
    officer_id: UUID | None
    registered_at: datetime
    delay_minutes: int
    risk_score_snapshot: int | None
    status: EventStatus
    notes: str | None


# ---------------------------------------------------------------------------
# Deployment log entries (backed by Checkpoint + CheckpointEvent)
# ---------------------------------------------------------------------------


class DeploymentLogCreate(BaseModel):
    """Payload submitted by Checkpost, Hotel, Railway, Toll, and Border pages."""

    passport_id: str = Field(min_length=1, max_length=50)
    location_name: str = Field(min_length=1, max_length=50)
    lat: float = Field(ge=-90, le=90)
    lng: float = Field(ge=-180, le=180)
    timestamp: datetime
    notes: str | None = Field(default=None, max_length=2000)
    deployment_type: CheckpointType

    @field_validator("passport_id")
    @classmethod
    def normalize_passport_id(cls, value: str) -> str:
        normalized = value.strip().upper()
        if not normalized:
            raise ValueError("passport_id is required")
        return normalized

    @field_validator("location_name")
    @classmethod
    def strip_location_name(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("location_name is required")
        if len(stripped) > 50:
            raise ValueError("location_name must be 50 characters or fewer")
        return stripped

    @field_validator("timestamp")
    @classmethod
    def timestamp_to_naive_utc(cls, value: datetime) -> datetime:
        naive = _to_naive_utc(value)
        assert naive is not None
        return naive

    @field_validator("notes")
    @classmethod
    def strip_notes(cls, value: str | None) -> str | None:
        if value is None:
            return None
        stripped = value.strip()
        return stripped or None


class DeploymentLogRead(BaseModel):
    """Serialized CheckpointEvent enriched with Traveler, Journey, and Checkpoint fields."""

    id: UUID
    passport_id: str
    traveler_name: str
    nationality: str
    watch_flag: bool
    journey_id: UUID
    journey_status: JourneyStatus
    checkpoint_id: UUID
    deployment_type: CheckpointType
    location_name: str
    lat: float | None
    lng: float | None
    timestamp: datetime
    status: EventStatus
    notes: str | None
    delay_minutes: int
    risk_score_snapshot: int | None


class DeploymentLogListResponse(BaseModel):
    """Response envelope for listing deployment CheckpointEvent entries."""

    total_count: int
    events: list[DeploymentLogRead]
