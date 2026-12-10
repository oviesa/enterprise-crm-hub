import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../store/authSlice';

export default function Navbar() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const nav = useNavigate();
  if (!user) return null;
  return (
    <nav className="navbar navbar-expand navbar-dark bg-dark px-3">
      <span className="navbar-brand">CRM Hub</span>
      <div className="navbar-nav me-auto">
        <NavLink className="nav-link" to="/">Dashboard</NavLink>
        <NavLink className="nav-link" to="/contacts">Contacts</NavLink>
        <NavLink className="nav-link" to="/pipeline">Pipeline</NavLink>
        {user.role === 'admin' && <NavLink className="nav-link" to="/integrations">Integrations</NavLink>}
      </div>
      <span className="text-light me-3">{user.name} <span className="badge bg-secondary">{user.role}</span></span>
      <button className="btn btn-outline-light btn-sm" onClick={() => { dispatch(logout()); nav('/login'); }}>Log out</button>
    </nav>
  );
}
