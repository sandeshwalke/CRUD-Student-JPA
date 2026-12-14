import { useEffect, useState } from 'react';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const EMPTY_FORM = { name: '', email: '', age: '' };

const MONOGRAM_TONES = [
  { bg: 'rgba(99, 102, 241, 0.16)', border: 'rgba(129, 140, 248, 0.35)', text: '#a5b4fc' },
  { bg: 'rgba(6, 182, 212, 0.16)', border: 'rgba(34, 211, 238, 0.35)', text: '#67e8f9' },
  { bg: 'rgba(168, 85, 247, 0.16)', border: 'rgba(192, 132, 252, 0.35)', text: '#d8b4fe' },
  { bg: 'rgba(16, 185, 129, 0.16)', border: 'rgba(52, 211, 153, 0.35)', text: '#6ee7b7' },
  { bg: 'rgba(244, 63, 94, 0.14)', border: 'rgba(251, 113, 133, 0.32)', text: '#fda4af' },
];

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

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '—';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getMonogramTone(student) {
  const seed = Number(student.id) || (student.name ? student.name.charCodeAt(0) : 0);
  return MONOGRAM_TONES[Math.abs(seed) % MONOGRAM_TONES.length];
}

/** Abstract animated orbital SVG emblem. */
function AbstractEmblem() {
  return (
    <svg className="emblem" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="ringGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#818CF8" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
        <radialGradient id="coreGrad" cx="50%" cy="50%" r="50%">
          <stop stopColor="#A5B4FC" stopOpacity="0.9" />
          <stop offset="1" stopColor="#6366F1" stopOpacity="0.15" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="24" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
      <g className="orbit-cw">
        <circle
          cx="32"
          cy="32"
          r="24"
          stroke="url(#ringGrad)"
          strokeWidth="1.75"
          strokeDasharray="48 102"
          strokeLinecap="round"
        />
        <circle cx="56" cy="32" r="2.5" fill="#22D3EE" />
      </g>
      <g className="orbit-ccw">
        <ellipse
          cx="32"
          cy="32"
          rx="16"
          ry="10"
          transform="rotate(-28 32 32)"
          stroke="rgba(165, 180, 252, 0.55)"
          strokeWidth="1.25"
        />
      </g>
      <circle cx="32" cy="32" r="7" fill="url(#coreGrad)" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
    </svg>
  );
}

/** Minimal geometric empty-state graphic. */
function AbstractEmptyGraphic() {
  return (
    <svg className="empty-graphic" viewBox="0 0 120 76" fill="none" aria-hidden="true">
      <circle cx="60" cy="38" r="26" stroke="rgba(255,255,255,0.1)" strokeWidth="1" strokeDasharray="3 4" />
      <circle cx="60" cy="38" r="16" stroke="rgba(129,140,248,0.28)" strokeWidth="1.2" />
      <path d="M22 38H98" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      <circle className="orbit-node" cx="60" cy="12" r="2.5" fill="#6366F1" />
      <circle cx="60" cy="38" r="3" fill="rgba(34,211,238,0.7)" />
    </svg>
  );
}

/** Modern abstract dark-glass Student CRUD UI. */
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
        setStatus({ type: 'info', text: `Updated record #${editingId}` });
      } else {
        await apiRequest('/save', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setStatus({ type: 'info', text: 'Student record created' });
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
      setStatus({ type: 'info', text: `Deleted record #${id}` });
      await loadStudents();
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
      setLoading(false);
    }
  }

  return (
    <div className="shell">
      <div className="aurora" aria-hidden="true">
        <span className="orb orb-a" />
        <span className="orb orb-b" />
        <span className="grid-overlay" />
      </div>

      <main className="container">
        <header className="hero">
          <div className="hero-brand">
            <AbstractEmblem />
            <div>
              <div className="meta-pill">
                <span className={`signal ${loading ? 'syncing' : ''}`} />
                <span>{loading ? 'Syncing API' : 'Spring Data JPA · REST'}</span>
              </div>
              <h1>Student Registry</h1>
            </div>
          </div>

          <div className="metric">
            <span className="metric-value">{students.length}</span>
            <span className="metric-label">Records</span>
          </div>
        </header>

        {status && (
          <div className={`toast ${status.type}`} role="status">
            <div className="toast-body">
              <span className="toast-dot" />
              <span>{status.text}</span>
            </div>
            <button
              type="button"
              className="toast-close"
              onClick={() => setStatus(null)}
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        )}

        <section className={`panel form-panel ${editingId !== null ? 'editing' : ''}`}>
          <div className="panel-header">
            <h2>{editingId !== null ? `Update Record #${editingId}` : 'New Entry'}</h2>
            {editingId !== null && <span className="tag">Editing</span>}
          </div>

          <form className="form" onSubmit={handleSubmit}>
            <input
              name="name"
              placeholder="Full name"
              value={form.name}
              onChange={handleChange}
              required
            />
            <input
              name="email"
              type="email"
              placeholder="Email address"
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
            <div className="form-actions">
              <button className="btn btn-primary" type="submit" disabled={loading}>
                {editingId !== null ? 'Save' : 'Create'}
              </button>
              {editingId !== null && (
                <button className="btn btn-ghost" type="button" onClick={resetForm} disabled={loading}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="panel table-panel">
          <div className="panel-header">
            <h2>Directory</h2>
            <button className="btn btn-ghost" type="button" onClick={loadStudents} disabled={loading}>
              <span className={`refresh-glyph ${loading ? 'spinning' : ''}`}>↻</span>
              <span>{loading ? 'Refreshing' : 'Refresh'}</span>
            </button>
          </div>

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Age</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td className="empty-cell" colSpan="5">
                      <AbstractEmptyGraphic />
                      <p>No student records available</p>
                    </td>
                  </tr>
                ) : (
                  students.map((s, idx) => {
                    const tone = getMonogramTone(s);
                    return (
                      <tr
                        key={s.id}
                        className="data-row"
                        style={{ animationDelay: `${Math.min(idx * 40, 320)}ms` }}
                      >
                        <td>
                          <span className="mono-id">#{s.id}</span>
                        </td>
                        <td>
                          <div className="identity">
                            <span
                              className="monogram"
                              style={{
                                backgroundColor: tone.bg,
                                borderColor: tone.border,
                                color: tone.text,
                              }}
                            >
                              {getInitials(s.name)}
                            </span>
                            <span className="name-text">{s.name}</span>
                          </div>
                        </td>
                        <td className="muted-cell">{s.email}</td>
                        <td>
                          <span className="age-tag">{s.age}</span>
                        </td>
                        <td className="row-actions">
                          <button
                            className="btn btn-sm btn-ghost"
                            type="button"
                            onClick={() => startEdit(s)}
                            disabled={loading}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            type="button"
                            onClick={() => handleDelete(s.id)}
                            disabled={loading}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
