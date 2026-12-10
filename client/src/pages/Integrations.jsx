import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function Integrations() {
  const [items, setItems] = useState([]);
  const [f, setF] = useState({ name: '', webhook_url: '', events: 'deal.won' });
  const load = () => api('/integrations').then(setItems).catch(() => {});
  useEffect(() => { load(); }, []);
  const submit = async (e) => {
    e.preventDefault();
    await api('/integrations', { method: 'POST', body: { ...f, events: f.events.split(',').map((s) => s.trim()) } });
    setF({ name: '', webhook_url: '', events: 'deal.won' }); load();
  };
  return (
    <div className="container py-4">
      <h4>API Integrations</h4>
      <form className="row g-2 mb-3" onSubmit={submit}>
        <div className="col-md-3"><input className="form-control" placeholder="Name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div className="col-md-5"><input className="form-control" type="url" placeholder="Webhook URL" required value={f.webhook_url} onChange={(e) => setF({ ...f, webhook_url: e.target.value })} /></div>
        <div className="col-md-3"><input className="form-control" placeholder="events (comma separated)" value={f.events} onChange={(e) => setF({ ...f, events: e.target.value })} /></div>
        <div className="col-auto"><button className="btn btn-primary">Add</button></div>
      </form>
      <table className="table"><thead><tr><th>Name</th><th>URL</th><th>Events</th></tr></thead>
        <tbody>{items.map((i) => <tr key={i.id}><td>{i.name}</td><td>{i.webhook_url}</td><td>{i.events.join(', ')}</td></tr>)}</tbody></table>
    </div>
  );
}
