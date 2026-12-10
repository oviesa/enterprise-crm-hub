import { useEffect, useState } from 'react';
import { api } from '../api/client';
import FunnelChart from '../components/charts/FunnelChart';
import RevenueChart from '../components/charts/RevenueChart';

export default function Dashboard() {
  const [funnel, setFunnel] = useState([]);
  const [revenue, setRevenue] = useState([]);
  useEffect(() => {
    Promise.all([api('/analytics/funnel'), api('/analytics/revenue')]).then(([f, r]) => { setFunnel(f); setRevenue(r); }).catch(() => {});
  }, []);
  const open = funnel.filter((d) => !['won', 'lost'].includes(d.stage)).reduce((n, d) => n + d.value, 0);
  const won = funnel.find((d) => d.stage === 'won');
  return (
    <div className="container py-4">
      <div className="row g-3 mb-4">
        <div className="col-md-4"><div className="card p-3"><div className="text-muted small">Open pipeline</div><div className="fs-3">${open.toLocaleString()}</div></div></div>
        <div className="col-md-4"><div className="card p-3"><div className="text-muted small">Deals won</div><div className="fs-3">{won?.count || 0}</div></div></div>
        <div className="col-md-4"><div className="card p-3"><div className="text-muted small">Revenue won</div><div className="fs-3">${(won?.value || 0).toLocaleString()}</div></div></div>
      </div>
      <div className="row g-3">
        <div className="col-lg-6"><div className="card p-3"><h6>Sales funnel</h6><FunnelChart data={funnel} /></div></div>
        <div className="col-lg-6"><div className="card p-3"><h6>Monthly revenue</h6><RevenueChart data={revenue} /></div></div>
      </div>
    </div>
  );
}
