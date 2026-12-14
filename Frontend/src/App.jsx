import { useEffect, useState } from 'react';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const EMPTY_FORM = { name: '', email: '', age: '' };

/** Send a JSON request to the backend Student API and return parsed JSON. */
async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_BASE}/API/std${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }
  return res.json();
}

/** Minimal Student CRUD UI for deployment verification. */
export default function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  async function loadStudents() {
    setLoading(true);
    try {
      const data = await apiRequest('/all');
      setStudents(data);
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function startEdit(student) {
    setEditingId(student.id);
    setForm({
      name: student.name ?? '',
      email: student.email ?? '',
      age: student.age ?? '',
    });
    setStatus(null);
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      age: form.age === '' ? null : Number(form.age),
    };

    try {
      if (editingId !== null) {
        await apiRequest(`/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setStatus({ type: 'info', text: `Updated student #${editingId}` });
      } else {
        await apiRequest('/save', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setStatus({ type: 'info', text: 'Student added' });
      }
      resetForm();
      await loadStudents();
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    setLoading(true);
    setStatus(null);
    try {
      await apiRequest(`/delete?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (editingId === id) resetForm();
      setStatus({ type: 'info', text: `Deleted student #${id}` });
      await loadStudents();
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <h1>Students</h1>

      {status && <div className={`status ${status.type}`}>{status.text}</div>}

      <form className="form" onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />
        <input
          name="age"
          type="number"
          min="1"
          placeholder="Age"
          value={form.age}
          onChange={handleChange}
          required
        />
        <button className="primary" type="submit" disabled={loading}>
          {editingId !== null ? 'Update' : 'Add'}
        </button>
        {editingId !== null && (
          <button type="button" onClick={resetForm} disabled={loading}>
            Cancel
          </button>
        )}
      </form>

      <div className="toolbar">
        <span>Total: {students.length}</span>
        <button type="button" onClick={loadStudents} disabled={loading}>
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Age</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.length === 0 ? (
            <tr>
              <td className="empty" colSpan="5">
                No students found
              </td>
            </tr>
          ) : (
            students.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.age}</td>
                <td className="actions">
                  <button type="button" onClick={() => startEdit(s)} disabled={loading}>
                    Edit
                  </button>
                  <button
                    className="danger"
                    type="button"
                    onClick={() => handleDelete(s.id)}
                    disabled={loading}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </main>
  );
}
