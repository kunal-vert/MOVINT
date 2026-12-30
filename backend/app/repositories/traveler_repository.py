from sqlalchemy.orm import Session

from app.db.models.traveler import Traveler


def get_traveler_by_passport_id(db: Session, passport_id: str) -> Traveler | None:
    return db.query(Traveler).filter(Traveler.passport_id == passport_id).first()
