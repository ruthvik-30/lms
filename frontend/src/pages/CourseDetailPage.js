import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../contexts/AuthContext';
import { coursesAPI, chaptersAPI } from '../services/api';
import CreateChapterModal from '../components/chapters/CreateChapterModal';
import './CourseDetailPage.css';

export default function CourseDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [showCreateChapter, setShowCreateChapter] = useState(false);

  const fetchData = async () => {
    try {
      const [courseRes, chaptersRes] = await Promise.all([
        coursesAPI.get(id),
        chaptersAPI.list(id),
      ]);
      setCourse(courseRes.data);
      setChapters(chaptersRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  const isInstructor = user?.role === 'instructor' && course?.instructor?.id === user?.id;
  const isEnrolled = course?.is_enrolled;

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await coursesAPI.enroll(id);
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to enroll');
    } finally {
      setEnrolling(false);
    }
  };

  const handleUnenroll = async () => {
    if (!window.confirm('Are you sure you want to unenroll from this course?')) return;
    setEnrolling(true);
    try {
      await coursesAPI.unenroll(id);
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to unenroll');
    } finally {
      setEnrolling(false);
    }
  };

  const handleDeleteChapter = async (chapterId) => {
    if (!window.confirm('Delete this chapter?')) return;
    await chaptersAPI.delete(id, chapterId);
    setChapters(chapters.filter(c => c.id !== chapterId));
  };

  if (loading) return <><Navbar /><div className="spinner" /></>;
  if (!course) return <><Navbar /><div className="container"><p>Course not found.</p></div></>;

  return (
    <div className="page">
      <Navbar />
      <div className="container">

        {/* Hero */}
        <div className="course-hero">
          <div className="course-hero-content">
            <div className="course-hero-badge">
              <span className={`badge ${isInstructor ? 'badge-instructor' : 'badge-student'}`}>
                {isInstructor ? '📚 Your Course' : (isEnrolled ? '✓ Enrolled' : 'Available')}
              </span>
            </div>
            <h1 className="course-hero-title">{course.title}</h1>
            <p className="course-hero-desc">{course.description}</p>
            <div className="course-hero-meta">
              <span>By <strong>{course.instructor?.username}</strong></span>
              <span>·</span>
              <span>{course.chapter_count} chapters</span>
              <span>·</span>
              <span>{course.student_count} students</span>
            </div>

            <div className="course-hero-actions">
              {!isInstructor && !isEnrolled && (
                <button className="btn btn-primary" onClick={handleEnroll} disabled={enrolling}>
                  {enrolling ? 'Enrolling…' : '🎓 Enroll Now'}
                </button>
              )}
              {!isInstructor && isEnrolled && (
                <button className="btn btn-danger" onClick={handleUnenroll} disabled={enrolling}>
                  {enrolling ? 'Unenrolling…' : '✕ Unenroll'}
                </button>
              )}
              {isInstructor && (
                <button className="btn btn-primary" onClick={() => setShowCreateChapter(true)}>
                  + Add Chapter
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Chapters */}
        <div className="chapters-section">
          <h2>Chapters</h2>

          {chapters.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: 40 }}>📄</div>
              <h3 className="mt-4">No chapters yet</h3>
              {isInstructor && (
                <button className="btn btn-primary mt-4" onClick={() => setShowCreateChapter(true)}>
                  Add First Chapter
                </button>
              )}
            </div>
          ) : (
            <div className="chapters-list">
              {chapters.map((chapter, index) => (
                <div key={chapter.id} className="chapter-item">
                  <div className="chapter-number">{index + 1}</div>
                  <div className="chapter-info">
                    <div className="chapter-title-row">
                      <span className="chapter-title">{chapter.title}</span>
                      <span className={`badge ${chapter.is_public ? 'badge-public' : 'badge-private'}`}>
                        {chapter.is_public ? '🌐 Public' : '🔒 Private'}
                      </span>
                    </div>
                  </div>
                  <div className="chapter-actions">
                    {(chapter.is_public || isInstructor) && (
                      <Link
                        to={`/courses/${id}/chapters/${chapter.id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        Read
                      </Link>
                    )}
                    {isInstructor && (
                      <>
                        <Link
                          to={`/courses/${id}/chapters/${chapter.id}/edit`}
                          className="btn btn-secondary btn-sm"
                        >
                          Edit
                        </Link>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteChapter(chapter.id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showCreateChapter && (
        <CreateChapterModal
          courseId={id}
          onClose={() => setShowCreateChapter(false)}
          onCreated={() => { setShowCreateChapter(false); fetchData(); }}
        />
      )}
    </div>
  );
}
