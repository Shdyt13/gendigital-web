-- Menambahkan kontrol visibilitas publik (1 = tampil di halaman user, 0 = disembunyikan) pada tabel projects.
ALTER TABLE projects ADD COLUMN is_public INTEGER NOT NULL DEFAULT 1;
