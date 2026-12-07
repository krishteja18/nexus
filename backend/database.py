import sqlite3
import json
import os
from datetime import date
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DB_PATH = DATA_DIR / "productivity.db"
JSON_BACKUP_PATH = DATA_DIR / "database.json"

DATABASE_URL = os.environ.get("DATABASE_URL", "").strip()
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

IS_POSTGRES = bool(DATABASE_URL)
PH = "%s" if IS_POSTGRES else "?"


def get_connection():
    if IS_POSTGRES:
        import psycopg2
        from psycopg2.extras import RealDictCursor
        return psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_connection()
    cursor = conn.cursor()

    statements = [
        """CREATE TABLE IF NOT EXISTS members (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT,
            role TEXT NOT NULL,
            avatar_color TEXT NOT NULL,
            created_at TEXT NOT NULL
        )""",
        """CREATE TABLE IF NOT EXISTS todos (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL REFERENCES members (id) ON DELETE CASCADE,
            title TEXT NOT NULL,
            description TEXT,
            priority TEXT NOT NULL,
            due_date TEXT NOT NULL,
            due_time TEXT,
            category TEXT,
            completed INTEGER NOT NULL DEFAULT 0,
            completed_at TEXT,
            created_at TEXT NOT NULL
        )""",
        """CREATE TABLE IF NOT EXISTS routines (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL REFERENCES members (id) ON DELETE CASCADE,
            title TEXT NOT NULL,
            description TEXT,
            category TEXT NOT NULL,
            days_of_week TEXT NOT NULL,
            one_time_date TEXT,
            default_time TEXT NOT NULL,
            target_duration_minutes INTEGER DEFAULT 30,
            color TEXT DEFAULT 'emerald',
            created_at TEXT NOT NULL
        )""",
        """CREATE TABLE IF NOT EXISTS routine_logs (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            routine_id TEXT NOT NULL REFERENCES routines (id) ON DELETE CASCADE,
            date TEXT NOT NULL,
            status TEXT NOT NULL,
            scheduled_time_override TEXT,
            completed_at TEXT,
            rescheduled_at TEXT,
            notes TEXT
        )""",
        """CREATE TABLE IF NOT EXISTS topic_lists (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL REFERENCES members (id) ON DELETE CASCADE,
            title TEXT NOT NULL,
            icon TEXT NOT NULL,
            color TEXT NOT NULL,
            description TEXT,
            created_at TEXT NOT NULL
        )""",
        """CREATE TABLE IF NOT EXISTS topic_list_items (
            id TEXT PRIMARY KEY,
            list_id TEXT NOT NULL REFERENCES topic_lists (id) ON DELETE CASCADE,
            text TEXT NOT NULL,
            completed INTEGER NOT NULL DEFAULT 0,
            notes TEXT,
            created_at TEXT NOT NULL,
            completed_at TEXT
        )"""
    ]

    for stmt in statements:
        cursor.execute(stmt)
    conn.commit()

    # Safe schema migration for existing DBs: ensure routines.one_time_date exists
    if IS_POSTGRES:
        cursor.execute("ALTER TABLE routines ADD COLUMN IF NOT EXISTS one_time_date TEXT")
        conn.commit()
    else:
        cursor.execute("PRAGMA table_info(routines)")
        cols = [r["name"] for r in cursor.fetchall()]
        if "one_time_date" not in cols:
            cursor.execute("ALTER TABLE routines ADD COLUMN one_time_date TEXT")
            conn.commit()

    cursor.execute("SELECT COUNT(*) AS cnt FROM members")
    row = cursor.fetchone()
    count = row["cnt"] if isinstance(row, dict) else row[0]

    if count == 0:
        if not IS_POSTGRES and JSON_BACKUP_PATH.exists():
            try:
                with open(JSON_BACKUP_PATH, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    import_full_data(data, conn)
                    print(f"Successfully migrated initial data from {JSON_BACKUP_PATH} into SQLite!")
            except Exception as e:
                print("Error migrating initial json into sqlite:", e)
        else:
            # Ensure fresh cloud or local DB starts with a clean default workspace member
            cursor.execute(
                f"INSERT INTO members (id, name, email, role, avatar_color, created_at) VALUES ({PH}, {PH}, {PH}, {PH}, {PH}, {PH})",
                (
                    "user-pavan",
                    "Pavan",
                    None,
                    "Personal Workspace",
                    "bg-gradient-to-tr from-emerald-500 to-teal-600",
                    date.today().isoformat(),
                ),
            )
            conn.commit()

    conn.close()


def import_full_data(data: dict, conn=None):
    should_close = False
    if conn is None:
        conn = get_connection()
        should_close = True

    cursor = conn.cursor()

    cursor.execute("DELETE FROM topic_list_items")
    cursor.execute("DELETE FROM topic_lists")
    cursor.execute("DELETE FROM routine_logs")
    cursor.execute("DELETE FROM routines")
    cursor.execute("DELETE FROM todos")
    cursor.execute("DELETE FROM members")

    for m in data.get("members", []):
        cursor.execute(
            f"INSERT INTO members (id, name, email, role, avatar_color, created_at) VALUES ({PH}, {PH}, {PH}, {PH}, {PH}, {PH})",
            (m["id"], m["name"], m.get("email"), m["role"], m.get("avatarColor", ""), m["createdAt"]),
        )

    for t in data.get("todos", []):
        cursor.execute(
            f"""INSERT INTO todos (id, user_id, title, description, priority, due_date, due_time, category, completed, completed_at, created_at)
               VALUES ({PH}, {PH}, {PH}, {PH}, {PH}, {PH}, {PH}, {PH}, {PH}, {PH}, {PH})""",
            (
                t["id"], t["userId"], t["title"], t.get("description"), t["priority"],
                t["dueDate"], t.get("dueTime"), t.get("category"),
                1 if t.get("completed") else 0, t.get("completedAt"), t["createdAt"],
            ),
        )

    for r in data.get("routines", []):
        days_str = json.dumps(r.get("daysOfWeek", [0, 1, 2, 3, 4, 5, 6]))
        cursor.execute(
            f"""INSERT INTO routines (id, user_id, title, description, category, days_of_week, one_time_date, default_time, target_duration_minutes, color, created_at)
               VALUES ({PH}, {PH}, {PH}, {PH}, {PH}, {PH}, {PH}, {PH}, {PH}, {PH}, {PH})""",
            (
                r["id"], r["userId"], r["title"], r.get("description"), r["category"],
                days_str, r.get("oneTimeDate"), r.get("defaultTime", "08:00"), r.get("targetDurationMinutes", 30),
                r.get("color", "emerald"), r["createdAt"],
            ),
        )

    for l in data.get("routineLogs", []):
        cursor.execute(
            f"""INSERT INTO routine_logs (id, user_id, routine_id, date, status, scheduled_time_override, completed_at, rescheduled_at, notes)
               VALUES ({PH}, {PH}, {PH}, {PH}, {PH}, {PH}, {PH}, {PH}, {PH})""",
            (
                l["id"], l["userId"], l["routineId"], l["date"], l["status"],
                l.get("scheduledTimeOverride"), l.get("completedAt"), l.get("rescheduledAt"), l.get("notes"),
            ),
        )

    for tl in data.get("topicLists", []):
        cursor.execute(
            f"INSERT INTO topic_lists (id, user_id, title, icon, color, description, created_at) VALUES ({PH}, {PH}, {PH}, {PH}, {PH}, {PH}, {PH})",
            (tl["id"], tl["userId"], tl["title"], tl["icon"], tl["color"], tl.get("description"), tl["createdAt"]),
        )
        for item in tl.get("items", []):
            cursor.execute(
                f"""INSERT INTO topic_list_items (id, list_id, text, completed, notes, created_at, completed_at)
                   VALUES ({PH}, {PH}, {PH}, {PH}, {PH}, {PH}, {PH})""",
                (
                    item["id"], tl["id"], item["text"],
                    1 if item.get("completed") else 0,
                    item.get("notes"), item["createdAt"], item.get("completedAt"),
                ),
            )

    conn.commit()

    if not IS_POSTGRES:
        try:
            with open(JSON_BACKUP_PATH, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2)
        except Exception as e:
            print("Warning: could not write JSON backup:", e)

    if should_close:
        conn.close()


def export_full_data():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM members")
    members = [
        {
            "id": row["id"],
            "name": row["name"],
            "email": row["email"],
            "role": row["role"],
            "avatarColor": row["avatar_color"],
            "createdAt": row["created_at"],
        }
        for row in cursor.fetchall()
    ]

    cursor.execute("SELECT * FROM todos ORDER BY created_at DESC")
    todos = [
        {
            "id": row["id"],
            "userId": row["user_id"],
            "title": row["title"],
            "description": row["description"],
            "priority": row["priority"],
            "dueDate": row["due_date"],
            "dueTime": row["due_time"],
            "category": row["category"],
            "completed": bool(row["completed"]),
            "completedAt": row["completed_at"],
            "createdAt": row["created_at"],
        }
        for row in cursor.fetchall()
    ]

    cursor.execute("SELECT * FROM routines")
    routines = []
    for row in cursor.fetchall():
        try:
            days = json.loads(row["days_of_week"])
        except Exception:
            days = [0, 1, 2, 3, 4, 5, 6]

        routines.append({
            "id": row["id"],
            "userId": row["user_id"],
            "title": row["title"],
            "description": row["description"],
            "category": row["category"],
            "daysOfWeek": days,
            "oneTimeDate": row["one_time_date"],
            "defaultTime": row["default_time"],
            "targetDurationMinutes": row["target_duration_minutes"],
            "color": row["color"],
            "createdAt": row["created_at"],
        })

    cursor.execute("SELECT * FROM routine_logs")
    logs = [
        {
            "id": row["id"],
            "userId": row["user_id"],
            "routineId": row["routine_id"],
            "date": row["date"],
            "status": row["status"],
            "scheduledTimeOverride": row["scheduled_time_override"],
            "completedAt": row["completed_at"],
            "rescheduledAt": row["rescheduled_at"],
            "notes": row["notes"],
        }
        for row in cursor.fetchall()
    ]

    cursor.execute("SELECT * FROM topic_lists")
    topic_lists = []
    for row in cursor.fetchall():
        cursor.execute(f"SELECT * FROM topic_list_items WHERE list_id = {PH}", (row["id"],))
        items = [
            {
                "id": item_row["id"],
                "text": item_row["text"],
                "completed": bool(item_row["completed"]),
                "notes": item_row["notes"],
                "createdAt": item_row["created_at"],
                "completedAt": item_row["completed_at"],
            }
            for item_row in cursor.fetchall()
        ]

        topic_lists.append({
            "id": row["id"],
            "userId": row["user_id"],
            "title": row["title"],
            "icon": row["icon"],
            "color": row["color"],
            "description": row["description"],
            "createdAt": row["created_at"],
            "items": items,
        })

    conn.close()

    return {
        "members": members,
        "todos": todos,
        "routines": routines,
        "routineLogs": logs,
        "topicLists": topic_lists,
    }
