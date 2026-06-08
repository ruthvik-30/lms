import { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import { coursesAPI } from '../services/api';
import CourseCard from '../components/courses/CourseCard';
import './CoursesPage.css';

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    coursesAPI.list()
      .then(({ data }) => setCourses(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = courses.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page">
      <Navbar />
      <div className="container">
        <div className="courses-header">
          <div>
            <h1>All Courses</h1>
            <p className="text-muted">{courses.length} courses available</p>
          </div>
          <input
            className="form-input search-input"
            placeholder="Search courses…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="spinner" />
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: 48 }}>🔍</div>
            <h3 className="mt-4">No courses found</h3>
          </div>
        ) : (
          <div className="grid-2">
            {filtered.map(course => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
