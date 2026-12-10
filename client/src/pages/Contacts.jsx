import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchContacts, addContact, deleteContact } from '../store/contactsSlice';
import ContactsTable from '../components/ContactsTable';

export default function Contacts() {
  const dispatch = useDispatch();
  const { items, total, page, limit, loading } = useSelector((s) => s.contacts);
  const role = useSelector((s) => s.auth.user.role);
  const [q, setQ] = useState('');
  const [form, setForm] = useState({ name: '', email: '', company: '', phone: '' });

  useEffect(() => { const t = setTimeout(() => dispatch(fetchContacts({ q })), 300); return () => clearTimeout(t); }, [q, dispatch]);
  const pages = Math.max(1, Math.ceil(total / limit));
  const canWrite = role !== 'viewer';

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between mb-3">
        <h4>Contacts <small className="text-muted">({total})</small></h4>
        <input className="form-control w-25" placeholder="Search name…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {canWrite && (
        <form className="row g-2 mb-3" onSubmit={(e) => { e.preventDefault(); dispatch(addContact(form)); setForm({ name: '', email: '', company: '', phone: '' }); }}>
          {['name', 'email', 'company', 'phone'].map((k) => (
            <div className="col" key={k}><input className="form-control" placeholder={k} value={form[k]} required={k === 'name'} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></div>
          ))}
          <div className="col-auto"><button className="btn btn-primary">Add</button></div>
        </form>
      )}
      {loading ? <div className="text-muted">Loading…</div> :
        <ContactsTable items={items} canDelete={['admin', 'manager'].includes(role)} onDelete={(id) => dispatch(deleteContact(id))} />}
      <div className="d-flex gap-2 align-items-center">
        <button className="btn btn-outline-secondary btn-sm" disabled={page <= 1} onClick={() => dispatch(fetchContacts({ page: page - 1, q }))}>Prev</button>
        <span className="small">Page {page} of {pages}</span>
        <button className="btn btn-outline-secondary btn-sm" disabled={page >= pages} onClick={() => dispatch(fetchContacts({ page: page + 1, q }))}>Next</button>
      </div>
    </div>
  );
}
