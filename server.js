const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json()); // Agar bisa menerima data JSON

// Koneksi ke Database SQLite (akan membuat file database.sqlite)
const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) {
        console.error('Error membuka database:', err.message);
    } else {
        console.log('Berhasil terhubung ke database SQLite.');
        // Membuat tabel tickets jika belum ada
        db.run(`CREATE TABLE IF NOT EXISTS tickets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            judul_masalah TEXT,
            deskripsi TEXT,
            status TEXT DEFAULT 'Open',
            tanggal_dibuat DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
    }
});

// --- ROUTE API KITA ---

// 1. Endpoint untuk membuat tiket baru (CREATE)
app.post('/api/tickets', (req, res) => {
    const { user_id, judul_masalah, deskripsi } = req.body;
    const sql = `INSERT INTO tickets (user_id, judul_masalah, deskripsi) VALUES (?, ?, ?)`;
    
    db.run(sql, [user_id, judul_masalah, deskripsi], function(err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.json({ message: 'Tiket berhasil dibuat!', ticketId: this.lastID });
    });
});

// 2. Endpoint untuk melihat semua tiket (READ)
app.get('/api/tickets', (req, res) => {
    const sql = `SELECT * FROM tickets`;
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.json({ data: rows });
    });
});

// 3. Endpoint untuk menyelesaikan tiket (UPDATE)
app.put('/api/tickets/:id', (req, res) => {
    const ticketId = req.params.id;
    // Kita ubah statusnya langsung menjadi 'Resolved'
    const sql = `UPDATE tickets SET status = 'Resolved' WHERE id = ?`;
    
    db.run(sql, [ticketId], function(err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.json({ message: `Tiket ID ${ticketId} berhasil diselesaikan!` });
    });
});

// 4. Endpoint untuk menghapus tiket (DELETE)
app.delete('/api/tickets/:id', (req, res) => {
    const ticketId = req.params.id;
    const sql = `DELETE FROM tickets WHERE id = ?`;
    
    db.run(sql, [ticketId], function(err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.json({ message: `Tiket ID ${ticketId} berhasil dihapus!` });
    });
});

// Jalankan Server
app.listen(port, () => {
    console.log(`Server berjalan di http://localhost:${port}`);
});