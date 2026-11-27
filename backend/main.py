from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Any, Dict, List, Optional
import os
from pathlib import Path
from backend.database import init_db, export_full_data, import_full_data, DB_PATH, IS_POSTGRES

BASE_DIR = Path(__file__).resolve().parent.parent
DIST_DIR = BASE_DIR / "dist"

app = FastAPI(
    title="NexusProductivity AI Backend",
    description="Python FastAPI backend with SQLite persistence and future AI integration for habits & tasks.",
    version="1.0.0"
)

# Enable CORS for local dev / mobile / cross-origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize SQLite database on startup
@app.on_event("startup")
def on_startup():
    init_db()
    db_type = "PostgreSQL" if IS_POSTGRES else f"SQLite ({DB_PATH})"
    print("======================================================")
    print(f"🐍 Python FastAPI + {db_type} Backend Started!")
    print("📖 Interactive Swagger API Docs: /docs")
    print("======================================================")

@app.get("/api/status")
def get_status():
    if IS_POSTGRES:
        return {
            "status": "ok",
            "backend": "Python 3.12 + FastAPI",
            "database": "PostgreSQL",
            "databaseExists": True,
            "aiReady": True,
            "interactiveDocs": "/docs"
        }
    exists = DB_PATH.exists()
    size = DB_PATH.stat().st_size if exists else 0
    return {
        "status": "ok",
        "backend": "Python 3.12 + FastAPI",
        "database": "SQLite 3",
        "databaseFile": str(DB_PATH),
        "databaseExists": exists,
        "sizeBytes": size,
        "aiReady": True,
        "interactiveDocs": "/docs"
    }

@app.get("/api/data")
def get_all_data():
    try:
        return export_full_data()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database read error: {str(e)}")

@app.post("/api/data")
def save_all_data(payload: Dict[str, Any]):
    if not payload or "members" not in payload:
        raise HTTPException(status_code=400, detail="Invalid schema: 'members' required.")
    try:
        import_full_data(payload)
        size = DB_PATH.stat().st_size if (not IS_POSTGRES and DB_PATH.exists()) else None
        return {"success": True, "database": "PostgreSQL" if IS_POSTGRES else "SQLite", "sizeBytes": size}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database write error: {str(e)}")

# ================= FUTURE AI ENDPOINT SCAFFOLDING =================
class AIRequest(BaseModel):
    prompt: Optional[str] = None
    routine_id: Optional[str] = None
    task_id: Optional[str] = None
    action: str = "suggest_routine" # "suggest_routine" | "breakdown_task" | "analyze_habits"

@app.post("/api/ai/suggest")
async def ai_suggest(req: AIRequest):
    """
    AI Endpoint ready for LangChain, Gemini, OpenAI, or local LLMs.
    """
    return {
        "action": req.action,
        "message": "AI Engine is connected to SQLite backend. Ready for Gemini/OpenAI API key or local model.",
        "suggestions": [
            "Best time for deep focus: 09:30 AM based on your completed routine history.",
            "You have a 6-day streak on Morning Run! Keep it up today."
        ]
    }

# ================= SERVE REACT FRONTEND =================
if DIST_DIR.exists():
    # Mount assets folder
    assets_dir = DIST_DIR / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    # Fallback to index.html for SPA routing
    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        file_path = DIST_DIR / full_path
        if file_path.exists() and file_path.is_file():
            return FileResponse(file_path)
        return FileResponse(DIST_DIR / "index.html")
