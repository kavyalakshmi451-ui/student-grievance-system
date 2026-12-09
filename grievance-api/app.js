const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

const STATUSES = ['Pending', 'In Progress', 'Resolved'];

// GET - all grievances
app.get('/grievances', async (req, res) => {
  const [rows] = await db.execute('SELECT * FROM grievances ORDER BY id DESC');
  res.json(rows);
});

// POST - submit a grievance (status defaults to Pending in the database)
app.post('/grievances', async (req, res) => {
  const { student_id, student_name, category, subject, description } = req.body || {};
  if (!student_id || !student_name || !category || !subject || !description) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  const [result] = await db.execute(
    `INSERT INTO grievances (student_id, student_name, category, subject, description)
     VALUES (?, ?, ?, ?, ?)`,
    [student_id, student_name, category, subject, description]
  );
  res.status(201).json({ id: result.insertId, message: 'Grievance submitted' });
});

// PUT - update status
app.put('/grievances/:id', async (req, res) => {
  const { status } = req.body || {};
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  const [result] = await db.execute(
    'UPDATE grievances SET status = ? WHERE id = ?',
    [status, req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ message: 'Grievance not found' });
  res.json({ message: 'Status updated' });
});

// DELETE - delete a grievance
app.delete('/grievances/:id', async (req, res) => {
  const [result] = await db.execute('DELETE FROM grievances WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Grievance not found' });
  res.json({ message: 'Grievance deleted' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

app.listen(3000, () => console.log('Server running on port 3000'));