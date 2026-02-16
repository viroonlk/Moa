const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();

// ==========================================
// 1. ตั้งค่า Middleware
// ==========================================
app.use(cors());
app.use(express.json());

// 🛠️ DEBUG MIDDLEWARE: ดักจับและแสดง Log ทุก Request ที่วิ่งเข้ามา
app.use((req, res, next) => {
    console.log(`\n[${new Date().toLocaleTimeString()}] 🚀 มี Request เข้ามา: ${req.method} ${req.url}`);
    next();
});

// ==========================================
// 2. ตั้งค่าเชื่อมต่อ MySQL
// ==========================================
const db = mysql.createPool({
    host: 'localhost',
    user: 'root',      // ตรวจสอบให้ตรงกับเครื่องของคุณ
    password: '',      // ตรวจสอบให้ตรงกับเครื่องของคุณ
    database: 'irac_ref'   // ตรวจสอบให้ตรงกับชื่อฐานข้อมูล
});

// 🛠️ DEBUG DATABASE: เช็คสถานะการเชื่อมต่อฐานข้อมูล
db.getConnection((err, connection) => {
    if (err) {
        console.error('❌ [DATABASE ERROR] เชื่อมต่อ MySQL ไม่สำเร็จ:', err.message);
    } else {
        console.log('✅ [DATABASE SUCCESS] เชื่อมต่อฐานข้อมูล MySQL สำเร็จพร้อมใช้งาน!');
        connection.release();
    }
});

// ==========================================
// 3. สร้าง ROUTES (CRUD API) สำหรับตาราง pest
// ==========================================

// [GET] ดึงข้อมูลแมลงทั้งหมด (Read)
app.get('/api/pests', (req, res) => {
    console.log('⏳ รันคำสั่ง GET /api/pests');
    const sql = 'SELECT * FROM pest';
    
    db.query(sql, (err, results) => {
        if (err) {
            console.error('❌ SQL Error (GET):', err.message);
            return res.status(500).json({ error: err.message });
        }
        console.log(`✅ ดึงข้อมูลสำเร็จ! พบ ${results.length} รายการ`);
        res.json(results);
    });
});

// [POST] เพิ่มข้อมูลแมลงชนิดใหม่ (Create)
app.post('/api/pests', (req, res) => {
    console.log(`📥 [POST] ข้อมูลที่ส่งมาใน Body:`, req.body);
    const { pest_name, scientific_name, pest_order } = req.body; 

    // Validate เบื้องต้น
    if (!pest_name) {
        console.error(`❌ [Validation] ไม่มี pest_name`);
        return res.status(400).json({ error: 'ไม่พบข้อมูล pest_name ที่ต้องการเพิ่ม' });
    }
    
    const sql = 'INSERT INTO pest (pest_name, scientific_name, pest_order) VALUES (?, ?, ?)';
    db.query(sql, [pest_name, scientific_name, pest_order], (err, result) => {
        if (err) {
            console.error('❌ SQL Error (POST):', err.message);
            return res.status(500).json({ error: err.message });
        }
        console.log(`✅ เพิ่มข้อมูลสำเร็จ ID ใหม่: ${result.insertId}`);
        res.status(201).json({ 
            message: 'เพิ่มข้อมูลแมลงสำเร็จ', 
            pest_id: result.insertId 
        });
    });
});

// [PUT] แก้ไขข้อมูลแมลงตาม ID (Update)
app.put('/api/pests/:id', (req, res) => {
    const { id } = req.params;
    const { pest_name, scientific_name, pest_order } = req.body;

    console.log(`🔄 [PUT] ร้องขอแก้ไขข้อมูล ID: ${id}`);
    console.log(`📦 ข้อมูลใหม่ที่ส่งมา:`, req.body);

    if (!pest_name) {
        console.error(`❌ [Validation] ไม่มี pest_name`);
        return res.status(400).json({ error: 'ไม่พบข้อมูล pest_name ที่ต้องการแก้ไข' });
    }

    const sql = 'UPDATE pest SET pest_name = ?, scientific_name = ?, pest_order = ? WHERE pest_id = ?';
    db.query(sql, [pest_name, scientific_name, pest_order, id], (err, result) => {
        if (err) {
            console.error('❌ SQL Error (PUT):', err.message);
            return res.status(500).json({ error: err.message });
        }
        if (result.affectedRows === 0) {
            console.log(`⚠️ ไม่พบ ID: ${id} ในฐานข้อมูล`);
            return res.status(404).json({ message: 'ไม่พบข้อมูลที่ต้องการแก้ไข' });
        }
        console.log(`✅ อัปเดตข้อมูลสำเร็จ ID: ${id}`);
        res.json({ message: 'อัปเดตข้อมูลสำเร็จ' });
    });
});

// [DELETE] ลบข้อมูลแมลงตาม ID (Delete)
app.delete('/api/pests/:id', (req, res) => {
    const { id } = req.params;

    console.log(`🗑️ [DELETE] ร้องขอลบข้อมูล ID: ${id}`);

    const sql = 'DELETE FROM pest WHERE pest_id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error('❌ SQL Error (DELETE):', err.message);
            return res.status(500).json({ error: err.message });
        }
        if (result.affectedRows === 0) {
            console.log(`⚠️ ไม่พบ ID: ${id} ในฐานข้อมูล`);
            return res.status(404).json({ message: 'ไม่พบข้อมูลที่ต้องการลบ' });
        }
        console.log(`✅ ลบข้อมูลสำเร็จ ID: ${id}`);
        res.json({ message: 'ลบข้อมูลสำเร็จ' });
    });
});

// ==========================================
// 4. 🚨 ตัวดักจับ 404 (Route Not Found)
// ต้องวางไว้ล่างสุดของ Route ทั้งหมด ก่อนเปิด Server!
// ==========================================
app.use((req, res) => {
    console.error(`❌ [404 ERROR] หาเส้นทางนี้ไม่เจอ: ${req.method} ${req.url}`);
    res.status(404).json({ 
        error: '404 Not Found',
        message: `ไม่มีเส้นทาง ${req.method} ${req.url} บน Server นี้ ลองเช็ค URL หรือ Method อีกครั้ง` 
    });
});

// ==========================================
// 5. เปิด Server
// ==========================================
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`\n======================================`);
    console.log(`🌟 Server is running on http://localhost:${PORT}`);
    console.log(`======================================`);
});