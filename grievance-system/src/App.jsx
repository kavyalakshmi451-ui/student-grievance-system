import { useEffect, useState } from 'react';
import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:3000' });

const categories = ['Academic', 'Hostel', 'Library', 'Transport', 'Fee/Finance', 'Other'];
const statuses = ['Pending', 'In Progress', 'Resolved'];
const emptyForm = {
  student_id: '', student_name: '', category: 'Academic', subject: '', description: ''
};

export default function App() {
  const [grievances, setGrievances] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [filter, setFilter] = useState('All');
  const [message, setMessage] = useState('');

  async function load() {
    try {
      const res = await api.get('/grievances');
      setGrievances(res.data);
    } catch {
      setMessage('Unable to load grievances');
    }
  }

  useEffect(() => { load(); }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await api.post('/grievances', form);
      setMessage('Grievance submitted successfully');
      setForm(emptyForm);
      await load();
    } catch {
      setMessage('Unable to submit grievance');
    }
  }

  async function updateStatus(id, status) {
    try {
      await api.put(`/grievances/${id}`, { status });
      await load();
    } catch {
      setMessage('Unable to update status');
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this grievance?')) return;
    try {
      await api.delete(`/grievances/${id}`);
      setMessage('Grievance deleted');
      await load();
    } catch {
      setMessage('Unable to delete grievance');
    }
  }

  const total = grievances.length;
  const pending = grievances.filter(g => g.status === 'Pending').length;
  const resolved = grievances.filter(g => g.status === 'Resolved').length;
  const visible = filter === 'All'
    ? grievances
    : grievances.filter(g => g.status === filter);

  return (
    <div className="container py-4">
      <h2 className="text-center mb-4">Student Grievance Management System</h2>

      <div className="row text-center mb-4">
        <div className="col-12 col-md-4 mb-2">
          <div className="card bg-primary text-white p-3">
            <h5>Total Grievances</h5><h3>{total}</h3>
          </div>
        </div>
        <div className="col-12 col-md-4 mb-2">
          <div className="card bg-warning p-3">
            <h5>Pending</h5><h3>{pending}</h3>
          </div>
        </div>
        <div className="col-12 col-md-4 mb-2">
          <div className="card bg-success text-white p-3">
            <h5>Resolved</h5><h3>{resolved}</h3>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-3 mb-4">
        <h5>Submit a Grievance</h5>
        <div className="row">
          <div className="col-md-6 mb-3">
            <input className="form-control" name="student_id" placeholder="Student ID"
              value={form.student_id} onChange={handleChange} required />
          </div>
          <div className="col-md-6 mb-3">
            <input className="form-control" name="student_name" placeholder="Student Name"
              value={form.student_name} onChange={handleChange} required />
          </div>
          <div className="col-md-6 mb-3">
            <select className="form-select" name="category"
              value={form.category} onChange={handleChange}>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-md-6 mb-3">
            <input className="form-control" name="subject" placeholder="Subject"
              value={form.subject} onChange={handleChange} required />
          </div>
          <div className="col-12 mb-3">
            <textarea className="form-control" name="description" rows="3"
              placeholder="Description" value={form.description}
              onChange={handleChange} required />
          </div>
        </div>
        <button className="btn btn-primary">Submit</button>
      </form>

      {message && <div className="alert alert-info">{message}</div>}

      <div className="mb-3 d-flex align-items-center gap-2">
        <label className="fw-bold">Filter by status:</label>
        <select className="form-select w-auto" value={filter}
          onChange={e => setFilter(e.target.value)}>
          <option>All</option>
          {statuses.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="table-responsive">
        <table className="table table-bordered table-striped align-middle">
          <thead className="table-dark">
            <tr>
              <th>ID</th><th>Student ID</th><th>Name</th><th>Category</th>
              <th>Subject</th><th>Description</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr><td colSpan="8" className="text-center">No grievances found</td></tr>
            )}
            {visible.map(g => (
              <tr key={g.id}>
                <td>{g.id}</td>
                <td>{g.student_id}</td>
                <td>{g.student_name}</td>
                <td>{g.category}</td>
                <td>{g.subject}</td>
                <td>{g.description}</td>
                <td>{g.status}</td>
                <td>
                  <select className="form-select form-select-sm mb-1"
                    value={g.status}
                    onChange={e => updateStatus(g.id, e.target.value)}>
                    {statuses.map(s => <option key={s}>{s}</option>)}
                  </select>
                  <button className="btn btn-danger btn-sm"
                    onClick={() => remove(g.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}