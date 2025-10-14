from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
import os

from . import models
from .api import missions
from .database import SessionLocal, engine

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Gresham Protocol - LinkZ Core Service")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.on_event("startup")
async def startup_event():
    secret_name = os.getenv("DB_PASSWORD_SECRET_NAME")
    if secret_name:
        print(f"Fetching database password from Secret Manager: {secret_name}")
    else:
        print("WARNING: DB_PASSWORD_SECRET_NAME not set. Using placeholder.")

app.include_router(missions.router, prefix="/api/v1")

@app.get("/")
def read_root():
    return {"status": "Gresham Protocol Core Service is online."}

@app.get("/api/v1/artists")
def get_artists(db: Session = Depends(get_db)):
    return db.query(models.Artist).all()
