from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.simulation.engine import simulation_engine
from app.auth.security import get_current_admin

router = APIRouter(prefix="/api/simulation", tags=["simulation"])

@router.post("/start")
def start_simulation(current_admin=Depends(get_current_admin)):
    simulation_engine.start()
    return {"status": "started", "is_running": simulation_engine.is_running}

@router.post("/pause")
def pause_simulation(current_admin=Depends(get_current_admin)):
    simulation_engine.pause()
    return {"status": "paused", "is_running": simulation_engine.is_running}

@router.post("/reset")
def reset_simulation(db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    simulation_engine.reset(db)
    return {"status": "reset", "is_running": simulation_engine.is_running}

@router.post("/scenario/{scenario_name}")
def trigger_scenario(scenario_name: str, db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    simulation_engine.trigger_scenario(db, scenario_name)
    return {
        "status": "triggered",
        "scenario": scenario_name,
        "current_step": simulation_engine.current_step,
        "is_running": simulation_engine.is_running
    }

@router.get("/status")
def get_simulation_status(current_admin=Depends(get_current_admin)):
    return {
        "is_running": simulation_engine.is_running,
        "active_scenario": simulation_engine.active_scenario,
        "current_step": simulation_engine.current_step,
        "interval_seconds": simulation_engine.interval
    }
