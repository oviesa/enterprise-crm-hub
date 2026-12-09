import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Contacts from './pages/Contacts';
import Pipeline from './pages/Pipeline';
import Integrations from './pages/Integrations';

const guard = (el, roles) => <ProtectedRoute roles={roles}>{el}</ProtectedRoute>;

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={guard(<Dashboard />)} />
        <Route path="/contacts" element={guard(<Contacts />)} />
        <Route path="/pipeline" element={guard(<Pipeline />)} />
        <Route path="/integrations" element={guard(<Integrations />, ['admin'])} />
      </Routes>
    </>
  );
}
