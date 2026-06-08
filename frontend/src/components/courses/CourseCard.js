import { Link } from 'react-router-dom';
import './CourseCard.css';

export default function CourseCard({ course }) {
  const initials = course.instructor?.username?.slice(0, 2).toUpperCase() || 'IN';

  return (
    <div className="course-card card">
      <div className="course-card-header">
        <div className="course-avatar">{initials}</div>
        {course.is_enrolled && (
          <span className="badge badge-public" style={{ fontSize: 11 }}>✓ Enrolled</span>
        )}
      </div>

      <Link to={`/courses/${course.id}`} className="course-title-link">
        <h3 className="course-title">{course.title}</h3>
      </Link>

      <p className="course-desc">{course.description}</p>

      <div className="course-meta">
        <span className="meta-item">
          👤 {course.instructor?.username}
        </span>
        <span className="meta-item">
          📖 {course.chapter_count} chapters
        </span>
        <span className="meta-item">
          🎓 {course.student_count} students
        </span>
      </div>

      <div className="course-card-footer">
        <Link to={`/courses/${course.id}`} className="btn btn-primary btn-sm">
          {course.is_enrolled ? 'Continue' : 'View Course'}
        </Link>
      </div>
    </div>
  );
}
