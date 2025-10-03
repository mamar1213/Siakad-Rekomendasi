-- Buat database (jalankan di PostgreSQL)
CREATE DATABASE siakad_rekomendasi;

-- Connect ke database siakad_rekomendasi kemudian jalankan:

-- Table: dosen
CREATE TABLE dosen (
    id_dosen VARCHAR(10) PRIMARY KEY,
    nama_dosen VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    kompetensi TEXT,
    status_aktif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: mata_kuliah
CREATE TABLE mata_kuliah (
    id_mata_kuliah VARCHAR(10) PRIMARY KEY,
    nama_mata_kuliah VARCHAR(100) NOT NULL,
    jumlah_sks INTEGER,
    semester VARCHAR(10),
    requirements TEXT,
    status_aktif BOOLEAN DEFAULT TRUE
);

-- Table: ruangan
CREATE TABLE ruangan (
    id_ruangan VARCHAR(10) PRIMARY KEY,
    nama_ruangan VARCHAR(50),
    kapasitas INTEGER,
    fasilitas TEXT,
    status_ketersediaan BOOLEAN DEFAULT TRUE
);

-- Table: ketersediaan_dosen
CREATE TABLE ketersediaan_dosen (
    id SERIAL PRIMARY KEY,
    id_dosen VARCHAR(10) REFERENCES dosen(id_dosen) ON DELETE CASCADE,
    hari VARCHAR(10) CHECK (hari IN ('Senin','Selasa','Rabu','Kamis','Jumat','Sabtu')),
    jam_mulai TIME,
    jam_selesai TIME
);

-- Table: time_slots
CREATE TABLE time_slots (
    id_slot SERIAL PRIMARY KEY,
    jam_mulai TIME,
    jam_selesai TIME,
    tipe_slot VARCHAR(10) CHECK (tipe_slot IN ('pagi','siang','sore'))
);

-- Table: jadwal_kuliah
CREATE TABLE jadwal_kuliah (
    id_jadwal SERIAL PRIMARY KEY,
    id_dosen VARCHAR(10) REFERENCES dosen(id_dosen),
    id_mata_kuliah VARCHAR(10) REFERENCES mata_kuliah(id_mata_kuliah),
    id_ruangan VARCHAR(10) REFERENCES ruangan(id_ruangan),
    hari VARCHAR(10) CHECK (hari IN ('Senin','Selasa','Rabu','Kamis','Jumat','Sabtu')),
    jam_mulai TIME,
    jam_selesai TIME,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('terjadwal','pending','ditolak')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: rekomendasi_jadwal
CREATE TABLE rekomendasi_jadwal (
    id_rekomendasi SERIAL PRIMARY KEY,
    id_dosen VARCHAR(10) REFERENCES dosen(id_dosen),
    id_mata_kuliah VARCHAR(10) REFERENCES mata_kuliah(id_mata_kuliah),
    id_ruangan VARCHAR(10) REFERENCES ruangan(id_ruangan),
    hari VARCHAR(10) CHECK (hari IN ('Senin','Selasa','Rabu','Kamis','Jumat','Sabtu')),
    jam_mulai TIME,
    jam_selesai TIME,
    confidence_score DECIMAL(3,2),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending','accepted','rejected')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: users (untuk login)
CREATE TABLE users (
    id_user SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('kaprodi','dosen','mahasiswa')),
    id_referensi VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample data
INSERT INTO dosen (id_dosen, nama_dosen, email, kompetensi) VALUES
('D001', 'Dr. Ahmad Wijaya', 'ahmad@univ.ac.id', 'AI,Programming,IoT'),
('D002', 'Dr. Siti Rahayu', 'siti@univ.ac.id', 'Database,Networking'),
('D003', 'Prof. Bambang Santoso', 'bambang@univ.ac.id', 'Data Mining,Machine Learning');

INSERT INTO mata_kuliah (id_mata_kuliah, nama_mata_kuliah, jumlah_sks, semester, requirements) VALUES
('MK001', 'Internet of Things', 3, 'Ganjil', 'AI,Programming,IoT'),
('MK002', 'Basis Data Lanjut', 3, 'Ganjil', 'Database'),
('MK003', 'Machine Learning', 3, 'Ganjil', 'Data Mining,AI');

INSERT INTO ruangan (id_ruangan, nama_ruangan, kapasitas, fasilitas) VALUES
('R001', 'Q301', 40, 'Proyektor,AC'),
('R002', 'K401', 35, 'Proyektor,AC,Lab'),
('R003', 'A201', 50, 'Proyektor,AC,Whiteboard');

INSERT INTO time_slots (jam_mulai, jam_selesai, tipe_slot) VALUES
('07:00:00', '08:40:00', 'pagi'),
('08:40:00', '10:20:00', 'pagi'),
('10:20:00', '12:00:00', 'pagi'),
('13:00:00', '14:40:00', 'siang'),
('14:40:00', '16:20:00', 'siang'),
('16:20:00', '18:00:00', 'sore');

INSERT INTO ketersediaan_dosen (id_dosen, hari, jam_mulai, jam_selesai) VALUES
('D001', 'Senin', '14:40:00', '16:20:00'),
('D001', 'Rabu', '13:00:00', '16:20:00'),
('D002', 'Selasa', '10:20:00', '12:00:00'),
('D002', 'Kamis', '14:40:00', '18:00:00');

INSERT INTO users (username, password, role, id_referensi) VALUES
('kaprodi', '$2b$10$ExampleHashedPassword', 'kaprodi', 'K001'),
('dosen001', '$2b$10$ExampleHashedPassword', 'dosen', 'D001'),
('dosen002', '$2b$10$ExampleHashedPassword', 'dosen', 'D002');

-- Create indexes untuk performa
CREATE INDEX idx_jadwal_dosen ON jadwal_kuliah(id_dosen);
CREATE INDEX idx_jadwal_ruangan ON jadwal_kuliah(id_ruangan);
CREATE INDEX idx_jadwal_hari_jam ON jadwal_kuliah(hari, jam_mulai, jam_selesai);
CREATE INDEX idx_ketersediaan_dosen ON ketersediaan_dosen(id_dosen, hari);