export const STAGES = ['lead', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];

export default function PipelineBoard({ deals, onMove, readOnly }) {
  return (
    <div className="d-flex gap-3 overflow-auto pb-3">
      {STAGES.map((stage) => {
        const col = deals.filter((d) => d.stage === stage);
        const total = col.reduce((n, d) => n + Number(d.amount), 0);
        return (
          <div key={stage} className="bg-light rounded p-2 flex-shrink-0" style={{ width: 230, minHeight: 300 }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { if (!readOnly) onMove(Number(e.dataTransfer.getData('id')), stage); }}>
            <div className="fw-bold text-capitalize">{stage} <span className="badge bg-secondary">{col.length}</span></div>
            <div className="small text-muted mb-2">${total.toLocaleString()}</div>
            {col.map((d) => (
              <div key={d.id} className="card mb-2 shadow-sm" draggable={!readOnly}
                onDragStart={(e) => e.dataTransfer.setData('id', d.id)}>
                <div className="card-body p-2">
                  <div className="fw-semibold">{d.title}</div>
                  <div className="small text-muted">{d.contact_name}</div>
                  <div className="small">${Number(d.amount).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
