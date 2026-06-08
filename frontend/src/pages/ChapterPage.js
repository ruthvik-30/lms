import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../contexts/AuthContext';
import { chaptersAPI, coursesAPI } from '../services/api';
import { contentToHtml } from '../components/chapters/PlateEditor';
import './ChapterPage.css';

export default function ChapterPage() {
  const { courseId, chapterId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [chapter, setChapter] = useState(null);
  const [course, setCourse] = useState(null);
  const [allChapters, setAllChapters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      chaptersAPI.get(courseId, chapterId),
      coursesAPI.get(courseId),
      chaptersAPI.list(courseId),
    ]).then(([chRes, cRes, allRes]) => {
      setChapter(chRes.data);
      setCourse(cRes.data);
      setAllChapters(allRes.data);
    }).catch((err) => {
      if (err.response?.status === 403) {
        navigate(`/courses/${courseId}`);
      }
    }).finally(() => setLoading(false));
  }, [courseId, chapterId]);

  const isInstructor = user?.role === 'instructor' && course?.instructor?.id === user?.id;
  const html = chapter ? contentToHtml(chapter.content) : '';

  const currentIndex = allChapters.findIndex(c => c.id === parseInt(chapterId));
  const prevChapter = currentIndex > 0 ? allChapters[currentIndex - 1] : null;
  const nextChapter = currentIndex < allChapters.length - 1 ? allChapters[currentIndex + 1] : null;

  if (loading) return <><Navbar /><div className="spinner" /></>;
  if (!chapter) return <><Navbar /><div className="container"><p>Chapter not found.</p></div></>;

  return (
    <div className="page">
      <Navbar />
      <div className="container">
        <div className="chapter-layout">

          {/* Sidebar */}
          <aside className="chapter-sidebar">
            <div className="sidebar-course-title">
              <Link to={`/courses/${courseId}`}>{course?.title}</Link>
            </div>
            <div className="sidebar-chapters">
              {allChapters.map((ch, i) => (
                <Link
                  key={ch.id}
                  to={`/courses/${courseId}/chapters/${ch.id}`}
                  className={`sidebar-chapter-item ${ch.id === chapter.id ? 'active' : ''} ${!ch.is_public && !isInstructor ? 'locked' : ''}`}
                >
                  <span className="sidebar-num">{i + 1}</span>
                  <span className="sidebar-ch-title">{ch.title}</span>
                  {!ch.is_public && <span style={{ fontSize: 11 }}>🔒</span>}
                </Link>
              ))}
            </div>
          </aside>

          {/* Content */}
          <main className="chapter-main">
            <div className="chapter-top">
              <div className="flex items-center gap-3">
                <span className={`badge ${chapter.is_public ? 'badge-public' : 'badge-private'}`}>
                  {chapter.is_public ? '🌐 Public' : '🔒 Private'}
                </span>
                {isInstructor && (
                  <Link
                    to={`/courses/${courseId}/chapters/${chapterId}/edit`}
                    className="btn btn-secondary btn-sm"
                  >
                    ✏️ Edit Chapter
                  </Link>
                )}
              </div>
            </div>

            <h1 className="chapter-heading">{chapter.title}</h1>

            <div
              className="chapter-content-body"
              dangerouslySetInnerHTML={{ __html: html || '<p style="color:var(--text-muted)">This chapter has no content yet.</p>' }}
            />

            <div className="chapter-nav">
              {prevChapter ? (
                <Link to={`/courses/${courseId}/chapters/${prevChapter.id}`} className="btn btn-secondary">
                  ← {prevChapter.title}
                </Link>
              ) : <span />}
              {nextChapter && (
                <Link to={`/courses/${courseId}/chapters/${nextChapter.id}`} className="btn btn-secondary">
                  {nextChapter.title} →
                </Link>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
