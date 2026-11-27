import uvicorn

if __name__ == "__main__":
    print("\n======================================================")
    print("🚀 Starting NexusProductivity Python Backend & Web App")
    print("🌐 Web Application: http://localhost:8000")
    print("📖 Interactive API Docs: http://localhost:8000/docs")
    print("💾 SQLite Database: data/productivity.db")
    print("======================================================\n")
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
