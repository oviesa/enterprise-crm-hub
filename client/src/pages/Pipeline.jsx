import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDeals, addDeal, moveDeal } from '../store/dealsSlice';
import { fetchContacts } from '../store/contactsSlice';
import PipelineBoard from '../components/PipelineBoard';

export default function Pipeline() {
  const dispatch = useDispatch();
  const deals = useSelector((s) => s.deals.items);
  const contacts = useSelector((s) => s.contacts.items);
  const role = useSelector((s) => s.auth.user.role);
  const [f, setF] = useState({ contact_id: '', title: '', amount: '' });

  useEffect(() => { dispatch(fetchDeals()); dispatch(fetchContacts({})); }, [dispatch]);
  const submit = async (e) => {
    e.preventDefault();
    await dispatch(addDeal({ ...f, contact_id: Number(f.contact_id), amount: Number(f.amount) || 0 }));
    dispatch(fetchDeals()); // refetch to pick up joined contact_name
    setF({ contact_id: '', title: '', amount: '' });
  };

  return (
    <div className="container-fluid py-4">
      <h4>Pipeline</h4>
      {role !== 'viewer' && (
        <form className="row g-2 mb-3" onSubmit={submit}>
          <div className="col-md-3"><select className="form-select" value={f.contact_id} required onChange={(e) => setF({ ...f, contact_id: e.target.value })}>
            <option value="">Contact…</option>{contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div className="col-md-4"><input className="form-control" placeholder="Deal title" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
          <div className="col-md-2"><input className="form-control" type="number" placeholder="Amount" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></div>
          <div className="col-auto"><button className="btn btn-primary">Add deal</button></div>
        </form>
      )}
      <PipelineBoard deals={deals} readOnly={role === 'viewer'} onMove={(id, stage) => dispatch(moveDeal({ id, stage }))} />
    </div>
  );
}
