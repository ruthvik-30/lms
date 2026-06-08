import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../contexts/AuthContext';
import { coursesAPI } from '../services/api';
import CourseCard from '../components/courses/CourseCard';
import CreateCourseModal from '../components/courses/CreateCourseModal';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const fetchCourses = () => {
    coursesAPI.mine()
      .then(({ data }) => setCourses(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCourses(); }, []);

  const isInstructor = user?.role === 'instructor';

  return (
    <div className="page">
      <Navbar />
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>
              {isInstructor ? 'My Courses' : 'My Learning'}
            </h1>
            <p className="text-muted">
              {isInstructor
                ? 'Courses you are teaching'
                : 'Courses you are enrolled in'}
            </p>
          </div>
          {isInstructor && (
            <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
              + New Course
            </button>
          )}
          {!isInstructor && (
            <Link to="/courses" className="btn btn-secondary">
              Browse Courses
            </Link>
          )}
        </div>

        {loading ? (
          <div className="spinner" />
        ) : courses.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: 48 }}>{isInstructor ? '📚' : '🎓'}</div>
            <h3 className="mt-4">
              {isInstructor ? 'No courses yet' : 'Not enrolled in any courses'}
            </h3>
            <p className="mt-2">
              {isInstructor
                ? 'Create your first course to get started'
                : 'Browse available courses and start learning'}
            </p>
            {!isInstructor && (
              <Link to="/courses" className="btn btn-primary mt-4">
                Browse Courses
              </Link>
            )}
          </div>
        ) : (
          <div className="grid-2">
            {courses.map(course => (
              <CourseCard
                key={course.id}
                course={course}
                onUpdate={fetchCourses}
                showManage={isInstructor}
              />
            ))}
          </div>
        )}
      </div>

      {showCreate && (
        <CreateCourseModal
          onClose={() => setShowCreate(false)}
          onCreated={() => { setShowCreate(false); fetchCourses(); }}
        />
      )}
    </div>
  );
}
