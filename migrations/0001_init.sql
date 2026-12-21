-- Migrasi 0001: Skema Awal Database Gendigital.id (Cloudflare D1 / SQLite)

-- 1. Tabel Promo
CREATE TABLE IF NOT EXISTS promos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    banner_url TEXT,
    cta_link TEXT,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. Tabel Proyek
CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('completed', 'in_progress', 'planned')),
    tech_stack TEXT NOT NULL DEFAULT '[]',
    thumbnail_url TEXT,
    demo_url TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 3. Tabel Roadmap Proyek
CREATE TABLE IF NOT EXISTS project_roadmaps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    milestone_title TEXT NOT NULL,
    description TEXT,
    target_quarter TEXT NOT NULL,
    progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Indeks Optimasi Query
CREATE INDEX IF NOT EXISTS idx_promos_active ON promos(is_active, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_roadmaps_project ON project_roadmaps(project_id);
