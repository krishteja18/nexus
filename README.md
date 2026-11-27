# NexusProductivity — Multi-User Productivity, Daily Routine & Streak Suite

A modern, high-performance web application designed for personal productivity and multi-member team management. Built with **React 18**, **TypeScript**, **Tailwind CSS**, and **Lucide Icons**, featuring offline-first local persistence, habit streaks, overdue tracking, and single-day routine reschedule guarantees.

---

## 🚀 Quick Start (Python FastAPI + SQLite Backend)

The Python backend is powered by **FastAPI** with an **SQLite 3 database** (`data/productivity.db`), primed for future AI models:

- **Local Web App & API URL**: [http://localhost:8000](http://localhost:8000)
- **Interactive Swagger API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Database File**: `data/productivity.db` (Persistent SQLite)

### How to Run:
```bash
# Start the Python FastAPI backend & web server
python run.py
# or
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```

---

## 🐍 Backend & Database Architecture

- **Backend Framework**: **FastAPI (Python 3.12)**
  - Fast async architecture, data validation with Pydantic.
  - Native support for future AI integrations (LangChain, LlamaIndex, Ollama, Gemini/OpenAI SDKs).
  - Built-in interactive documentation at `/docs`.
- **Database**: **SQLite 3 (`data/productivity.db`)**
  - **Zero Sleep / Inactivity Pauses**: Unlike Supabase, SQLite on your server never pauses or shuts down.
  - Standard relational SQL tables (`members`, `todos`, `routines`, `routine_logs`, `topic_lists`, `topic_list_items`).
  - Seamless migration from JSON backups.
  - Future-ready for AI vector search (`sqlite-vec` / ChromaDB).
- **Frontend**: **React 18 + Vite + Tailwind CSS**
  - Drag-and-drop timeline with single-day reschedule guarantee.
  - Multi-member workspaces.
  - Streaks, monthly heatmap, and overdue day counters.

---

## 🌟 Core Features Implemented

### 1. ⏱️ Drag-and-Drop Daily Routine Timeline
- **Visual Hourly Timeline**: View your day from 05:00 AM to 11:30 PM with clear 30-minute intervals.
- **Drag-and-Drop Rescheduling**: Click and drag any routine card and drop it onto any time slot on the timeline (e.g. drop onto 10:30 AM).
- **Single-Day Safety Guarantee**: Dragging to a new time reschedules **only that particular day's routine instance**. All upcoming days preserve their original recurring schedule!
- **Current Time Indicator**: A live red marker showing current time (*e.g., NOW 02:30 PM*) on the timeline when viewing today.
- **View Switcher**: Toggle seamlessly between **Timeline View (Draggable)** and **List View** in the Daily Routines section.
- **1-Click Reset**: Easily reset a rescheduled routine back to its default schedule with one click.

### 2. 💾 Backend API & Local Disk Database (`data/database.json`)
- **Real Backend REST API**: Powered by `server.mjs` with endpoints:
  - `GET /api/status`: Returns database file path, file size, and timestamp.
  - `GET /api/data`: Serves full database JSON from disk.
  - `POST /api/data`: Safely writes updates atomically to `data/database.json`.
- **Hybrid Storage Architecture**:
  - **Primary**: Local file database on disk (`c:\Users\pavan.dachepalli\Desktop\productivity-ai\data\database.json`).
  - **Secondary (Cache & Offline)**: Browser `localStorage` for zero-latency UI updates and offline resilience.
- **Live Sync Indicator**: A live status indicator in the top navbar (`● Disk DB: Synced`) verifies that every change is safely persisted to your computer's hard drive.

### 3. 👥 Multi-User & Member System
- **Add / Switch Members**: Switch between team members or profile personas (e.g., Work vs Personal) from the top-right switcher or the **Members** tab.
- **Dedicated Member Data**: Every member has their own independent:
  - To-do list with overdue counters
  - Daily routines & active days schedules
  - Routine completion logs and reschedule overrides
  - Custom topic lists
  - Analytics & consistency streaks
- **Member Customization**: Assign roles, emails, and custom gradient avatar colors.

---

### 2. 📌 Per-User To-Do List
- **Add / Edit / Remove Tasks**: Full task lifecycle with Title, Description, Due Date, Due Time, Priority (High, Medium, Low), and Category tags.
- **Overdue Detection with Exact Days Counter**:
  - Automatically compares `dueDate` with current date.
  - Highlights lagging tasks with `⚠️ Overdue by X days` badge.
  - 1-click **"Push to Today"** button to quickly reschedule overdue tasks to today.
- **Filters & Search**: Instant real-time search and filter tabs: All, Pending, Overdue, and Completed.

---

### 3. 🔄 Daily Routines Section (with Single-Day Reschedule Guarantee)
- **Flexible Scheduling**:
  - Set routines to run **Daily** or pick specific days of the week (e.g., Mon, Wed, Fri).
  - Set default scheduled time (e.g., `07:30 AM`) and target duration in minutes.
- **Per-Instance Actions (For Today or Any Selected Date)**:
  - **Mark Done / Undone**: Toggle completion status with timestamp recording.
  - **Single-Day Reschedule Guarantee**: If you are delayed or unable to do a routine at the scheduled time on a particular day, click **Reschedule** to set a new time *for that specific day only*.
    - *Other days and subsequent routines strictly retain their original scheduled time!*
    - Visual badge: `(Rescheduled for today only • Normal: 08:00 AM)`.
    - Option to reset the override back to default schedule anytime.
  - **Edit Recurring Schedule**: Edit the original routine's default time, active days, duration, or title to apply to all subsequent days.
  - **Delete Routine**: Remove routine and associated future occurrences.
- **Date Navigator**: Jump to Today, Yesterday, Tomorrow, or pick any calendar date.

---

### 4. 📊 Summary & Overdue Accountability Dashboard
- **Today's Overview**:
  - Metric cards: Completed items today, Pending items today, Completion percentage.
  - Interactive progress bar.
  - List of completed tasks & routines with exact completion times.
  - List of pending items with 1-click checkoff.
- **Pending Tasks from Previous Days**:
  - Prominent red alert section listing all overdue items.
  - **Exact age counter**: `⚠️ Not done for X days` / `Overdue by X days`.
  - 1-click **Push to Today** or **Mark Done**.
- **Past Days Missed Routines**:
  - Summary of routines that were missed on past scheduled days.
  - Displays routine name, days ago, and scheduled time.
  - Retrospective mark done if completed offline.
- **Streak Highlights**:
  - Quick glance at current streaks across all active habits.

---

### 5. 🔥 Streaks & Routine Analytics
- **Leaderboard of Routines**:
  - Current streak (`🔥 X days`)
  - Longest streak record (`🏆 X days`)
  - Consistency completion rate (`%`)
  - Total completions count
  - 14-day chronological dot trail (Green = Done, Amber = Rescheduled & Done, Red = Missed, Gray = Rest day)
- **Weekly Breakdown Matrix**:
  - Week-by-week table with Mon–Sun columns showing status for each routine.
- **Monthly Calendar Heatmap**:
  - Full interactive monthly calendar with color intensity (100% done, partial, missed).
  - Click any day to jump to its routines.

---

### 6. 📑 Custom Topic Lists
- **Specific Use-Case Lists**: Create dedicated topic lists (e.g., *Books to Read*, *Micro-SaaS Ideas*, *Weekly Groceries*, *Project Checklists*).
- **Customization**: Choose custom icons (Book, Lightbulb, ShoppingBag, Layers, Bookmark, Sparkles) and color themes.
- **Item Management**:
  - Quick-add items with `Enter` key.
  - Sub-notes and details.
  - Toggle done / active.
  - Copy list to clipboard as clean Markdown checklist.
  - Filter: All, Active, Completed.

---

### 7. 💾 Local Persistence, Backup & Settings
- **Offline-First**: All data is automatically saved to `localStorage`.
- **Export & Import (JSON)**: Backup your full workspace or migrate data between browsers with 1-click JSON export/import.
- **Dark Mode**: Seamless toggle between sleek dark mode and crisp light mode.
- **Sound Effects & Confetti**: Synthesized audio chime and confetti celebrations on completing tasks and maintaining streaks.
