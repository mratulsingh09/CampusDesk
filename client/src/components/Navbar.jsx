import { Link, useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          Campus<span>Desk</span>
        </Link>

        {user && (
          <div className="nav-right">
            <span className="nav-user">
              {user.name} <span className={`role-pill role-${user.role}`}>{user.role}</span>
            </span>
            {user.role === 'student' && (
              <>
                <Link to="/student" className="nav-link">Dashboard</Link>
                <Link to="/new-ticket" className="btn btn-primary btn-sm">+ New Ticket</Link>
              </>
            )}
            {user.role === 'staff' && (
              <Link to="/staff" className="nav-link">My Tickets</Link>
            )}
            {user.role === 'admin' && (
              <Link to="/admin" className="nav-link">Admin</Link>
            )}
            <button onClick={handleLogout} className="btn btn-outline btn-sm">
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
