import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { login } from '../store/authSlice';

export default function Login() {
  const [f, setF] = useState({ email: '', password: '' });
  const error = useSelector((s) => s.auth.error);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const submit = async (e) => { e.preventDefault(); const r = await dispatch(login(f)); if (!r.error) nav('/'); };
  return (
    <div className="container" style={{ maxWidth: 380, marginTop: '15vh' }}>
      <h3 className="mb-3">Sign in to CRM Hub</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={submit}>
        <input className="form-control mb-2" type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
        <input className="form-control mb-3" type="password" placeholder="Password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
        <button className="btn btn-primary w-100">Log in</button>
      </form>
    </div>
  );
}
