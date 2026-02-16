import { useState, useEffect } from 'react';
import './App.css'; // นำเข้าไฟล์ CSS

function App() {
  const [pests, setPests] = useState([]);
  const [formData, setFormData] = useState({ pest_name: '', scientific_name: '', pest_order: '' });
  const [editId, setEditId] = useState(null);

  const API_URL = 'http://localhost:3000/api/pests';

  const fetchPests = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setPests(data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  useEffect(() => {
    fetchPests();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await fetch(`${API_URL}/${editId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        alert('แก้ไขข้อมูลสำเร็จ!');
      } else {
        await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        alert('เพิ่มข้อมูลสำเร็จ!');
      }
      setFormData({ pest_name: '', scientific_name: '', pest_order: '' });
      setEditId(null);
      fetchPests();
    } catch (error) {
      console.error('Error saving data:', error);
      alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    }
  };

  const handleEdit = (pest) => {
    setFormData({
      pest_name: pest.pest_name,
      scientific_name: pest.scientific_name,
      pest_order: pest.pest_order
    });
    setEditId(pest.pest_id);
    // เลื่อนหน้าจอขึ้นไปที่ฟอร์ม
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลนี้?')) return;
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      fetchPests();
    } catch (error) {
      console.error('Error deleting data:', error);
    }
  };

  return (
    <div className="container">
      <h2 className="header">🌱 ระบบจัดการข้อมูลแมลงศัตรูพืช</h2>

      {/* ฟอร์มกรอกข้อมูล */}
      <div className="form-card">
        <h3 className="form-title">{editId ? '✏️ แก้ไขข้อมูลแมลง' : '➕ เพิ่มแมลงชนิดใหม่'}</h3>
        <form onSubmit={handleSubmit}>
          
          <div className="form-group">
            <label>ชื่อแมลง (ภาษาไทย)</label>
            <input 
              type="text" 
              name="pest_name" 
              value={formData.pest_name} 
              onChange={handleInputChange} 
              required 
              className="form-control"
              placeholder="เช่น เพลี้ยกระโดดสีน้ำตาล"
            />
          </div>

          <div className="form-group">
            <label>ชื่อวิทยาศาสตร์ (Scientific Name)</label>
            <input 
              type="text" 
              name="scientific_name" 
              value={formData.scientific_name} 
              onChange={handleInputChange} 
              className="form-control"
              placeholder="เช่น Nilaparvata lugens"
            />
          </div>

          <div className="form-group">
            <label>อันดับ (Order)</label>
            <input 
              type="text" 
              name="pest_order" 
              value={formData.pest_order} 
              onChange={handleInputChange} 
              className="form-control"
              placeholder="เช่น Hemiptera"
            />
          </div>

          <div style={{ marginTop: '20px' }}>
            <button type="submit" className={`btn ${editId ? 'btn-update' : 'btn-submit'}`}>
              {editId ? 'อัปเดตข้อมูล' : 'บันทึกข้อมูล'}
            </button>
            
            {editId && (
              <button 
                type="button" 
                className="btn btn-cancel"
                onClick={() => { 
                  setEditId(null); 
                  setFormData({ pest_name: '', scientific_name: '', pest_order: '' }); 
                }} 
              >
                ยกเลิก
              </button>
            )}
          </div>
        </form>
      </div>

      {/* ตารางแสดงข้อมูล */}
      <div className="table-wrapper">
        <table className="styled-table">
          <thead>
            <tr>
              <th width="10%">ID</th>
              <th width="30%">ชื่อแมลง</th>
              <th width="30%">ชื่อวิทยาศาสตร์</th>
              <th width="30%" style={{ textAlign: 'center' }}>การจัดการ</th>
            </tr>
          </thead>
          <tbody>
            {pests.map((pest) => (
              <tr key={pest.pest_id}>
                <td>{pest.pest_id}</td>
                <td>{pest.pest_name}</td>
                <td style={{ fontStyle: 'italic', color: '#555' }}>{pest.scientific_name || '-'}</td>
                <td style={{ textAlign: 'center' }}>
                  <button onClick={() => handleEdit(pest)} className="btn btn-edit">แก้ไข</button>
                  <button onClick={() => handleDelete(pest.pest_id)} className="btn btn-delete">ลบ</button>
                </td>
              </tr>
            ))}
            {pests.length === 0 && (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', padding: '30px', color: '#888' }}>
                  ยังไม่มีข้อมูลแมลงในระบบ
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;