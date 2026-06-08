import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../contexts/AuthContext';
import { chaptersAPI, coursesAPI } from '../services/api';
import PlateEditor from '../components/chapters/PlateEditor';
import './ChapterEditorPage.css';

export default function ChapterEditorPage() {
  const { courseId, chapterId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [chapter, setChapter] = useState(null);
  const [course, setCourse] = useState(null);
  const [content, setContent] = useState([]);
  const [title, setTitle] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [order, setOrder] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    Promise.all([
      chaptersAPI.get(courseId, chapterId),
      coursesAPI.get(courseId),
    ]).then(([chRes, cRes]) => {
      const ch = chRes.data;
      setChapter(ch);
      setCourse(cRes.data);
      setTitle(ch.title);
      setContent(ch.content || []);
      setIsPublic(ch.is_public);
      setOrder(ch.order);
    }).catch(() => navigate(`/courses/${courseId}`))
      .finally(() => setLoading(false));
  }, [courseId, chapterId]);

  // Redirect non-instructors
  useEffect(() => {
    if (course && user) {
      if (user.role !== 'instructor' || course.instructor?.id !== user.id) {
        navigate(`/courses/${courseId}`);
      }
    }
  }, [course, user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await chaptersAPI.update(courseId, chapterId, {
        title,
        content,
        is_public: isPublic,
        order,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <><Navbar /><div className="spinner" /></>;

  return (
    <div className="page">
      <Navbar />
      <div className="container">
        <div className="editor-header">
          <div className="editor-breadcrumb">
            <Link to={`/courses/${courseId}`} className="breadcrumb-link">
              ← {course?.title}
            </Link>
          </div>

          <div className="editor-controls">
            <label className="visibility-toggle">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={e => setIsPublic(e.target.checked)}
              />
              <span className={`badge ${isPublic ? 'badge-public' : 'badge-private'}`}>
                {isPublic ? '🌐 Public' : '🔒 Private'}
              </span>
            </label>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <label style={{ fontSize: 13, color: 'var(--text-muted)' }}>Order:</label>
              <input
                type="number"
                value={order}
                onChange={e => setOrder(parseInt(e.target.value) || 0)}
                style={{ width: 60 }}
                className="form-input"
                min="0"
              />
            </div>

            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Saving…' : saved ? '✓ Saved!' : 'Save Chapter'}
            </button>
          </div>
        </div>

        <div className="editor-title-section">
          <input
            className="editor-title-input"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Chapter title…"
          />
        </div>

        <div className="editor-body">
          <PlateEditor
            initialContent={content}
            onChange={setContent}
          />
        </div>
      </div>
    </div>
  );
}
