from sqlalchemy.orm import Session, selectinload

from app.db.models.traveler import Traveler


def get_traveler_by_passport_id(
    db: Session,
    passport_id: str,
    *,
    load_relations: bool = False,
) -> Traveler | None:
    query = db.query(Traveler).filter(Traveler.passport_id == passport_id)
    if load_relations:
        query = query.options(
            selectinload(Traveler.journeys),
            selectinload(Traveler.permits),
        )
    return query.first()
