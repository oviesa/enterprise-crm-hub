export default function ContactsTable({ items, canDelete, onDelete }) {
  return (
    <table className="table table-hover align-middle">
      <thead><tr><th>Name</th><th>Email</th><th>Company</th><th>Phone</th>{canDelete && <th />}</tr></thead>
      <tbody>
        {items.map((c) => (
          <tr key={c.id}>
            <td>{c.name}</td><td>{c.email}</td><td>{c.company}</td><td>{c.phone}</td>
            {canDelete && <td className="text-end"><button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(c.id)}>Delete</button></td>}
          </tr>
        ))}
        {!items.length && <tr><td colSpan="5" className="text-center text-muted">No contacts found</td></tr>}
      </tbody>
    </table>
  );
}
