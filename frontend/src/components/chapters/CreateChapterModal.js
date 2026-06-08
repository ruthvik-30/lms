import { useState } from 'react';
import { chaptersAPI } from '../../services/api';

export default function CreateChapterModal({ courseId, onClose, onCreated }) {
  const [form, setForm] = useState({ title: '', is_public: false, order: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await chaptersAPI.create(courseId, { ...form, content: [] });
      onCreated();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create chapter');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>Add New Chapter</h3>
          <button onClick={onClose} className="btn btn-secondary btn-sm">✕</button>
        </div>

        {error && <div style={{ color: 'var(--danger)', marginBottom: 12, fontSize: 14 }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Chapter Title *</label>
            <input
              className="form-input"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Introduction"
              required autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label">Order</label>
            <input
              type="number"
              className="form-input"
              value={form.order}
              onChange={e => setForm({ ...form, order: parseInt(e.target.value) || 0 })}
              min="0"
            />
          </div>
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.is_public}
                onChange={e => setForm({ ...form, is_public: e.target.checked })}
                style={{ width: 16, height: 16 }}
              />
              <span style={{ fontSize: 14 }}>Make this chapter public (visible to students)</span>
            </label>
          </div>
          <div className="flex gap-3 justify-between mt-4">
            <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating…' : 'Create Chapter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
