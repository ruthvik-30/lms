import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };

  const isActive = (path) => location.pathname.startsWith(path);

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-inner">
          <Link to="/dashboard" className="navbar-brand">
            <span className="brand-icon">◈</span>
            <span>LearnFlow</span>
          </Link>

          <div className="navbar-links">
            <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>
              Dashboard
            </Link>
            <Link to="/courses" className={`nav-link ${isActive('/courses') ? 'active' : ''}`}>
              Courses
            </Link>
          </div>

          <div className="navbar-user">
            <span className={`badge ${user?.role === 'instructor' ? 'badge-instructor' : 'badge-student'}`}>
              {user?.role}
            </span>
            <span className="user-name">{user?.username}</span>
            <button onClick={handleLogout} className="btn btn-secondary btn-sm">
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
