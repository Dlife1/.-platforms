from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
import uuid

from .. import models
from ..database import SessionLocal

router = APIRouter()

class TrackMetadata(BaseModel):
    title: str
    artist: str

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/missions", status_code=status.HTTP_201_CREATED)
def create_mission(track: TrackMetadata, db: Session = Depends(get_db)):
    report_text = f"ComplianceAgent reports a valid package for track '{track.title}' by {track.artist}."
    mission_id = f"MSG_{uuid.uuid4().hex[:12]}"
    
    new_mission = models.Mission(
        status="SUCCESS",
        agent_report=report_text,
        mission_id=mission_id
    )
    db.add(new_mission)
    db.commit()
    db.refresh(new_mission)

    return {
        "status": new_mission.status,
        "agent_report": new_mission.agent_report,
        "mission_id": new_mission.mission_id,
        "db_id": new_mission.id
    }
