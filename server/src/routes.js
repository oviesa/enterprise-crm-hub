const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('./db');
const { sign, authenticate, authorize } = require('./auth');

const wrap = (fn) => (req, res) => fn(req, res).catch((e) => { console.error(e); res.status(500).json({ error: 'Server error' }); });
// reps only see their own records; managers/admins/viewers see all
const scoped = (u) => (u.role === 'rep' ? u.id : null);

// ---------- Auth ----------
router.post('/auth/register', wrap(async (req, res) => {
  const { email, password, name } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const { rows } = await db.query(
    `INSERT INTO users(email,password_hash,name) VALUES($1,$2,$3) RETURNING id,email,name,role`, [email, hash, name]);
  res.status(201).json({ user: rows[0], token: sign(rows[0]) });
}));

router.post('/auth/login', wrap(async (req, res) => {
  const { rows } = await db.query('SELECT * FROM users WHERE email=$1', [req.body.email]);
  const u = rows[0];
  if (!u || !(await bcrypt.compare(req.body.password, u.password_hash))) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ user: { id: u.id, name: u.name, role: u.role }, token: sign(u) });
}));

router.use(authenticate);

// ---------- Contacts (paginated, searchable) ----------
router.get('/contacts', wrap(async (req, res) => {
  const page = Math.max(1, +req.query.page || 1), limit = Math.min(100, +req.query.limit || 25);
  const q = req.query.q ? `%${req.query.q.toLowerCase()}%` : null;
  const { rows } = await db.query(
    `SELECT *, COUNT(*) OVER() AS total FROM contacts
     WHERE ($1::int IS NULL OR owner_id=$1) AND ($2::text IS NULL OR lower(name) LIKE $2)
     ORDER BY created_at DESC LIMIT $3 OFFSET $4`,
    [scoped(req.user), q, limit, (page - 1) * limit]);
  res.json({ data: rows, total: rows[0] ? +rows[0].total : 0, page, limit });
}));

router.post('/contacts', authorize('admin', 'manager', 'rep'), wrap(async (req, res) => {
  const { name, email, company, phone } = req.body;
  const { rows } = await db.query(
    `INSERT INTO contacts(owner_id,name,email,company,phone) VALUES($1,$2,$3,$4,$5) RETURNING *`,
    [req.user.id, name, email, company, phone]);
  res.status(201).json(rows[0]);
}));

router.put('/contacts/:id', authorize('admin', 'manager', 'rep'), wrap(async (req, res) => {
  const { name, email, company, phone } = req.body;
  const { rows } = await db.query(
    `UPDATE contacts SET name=$1,email=$2,company=$3,phone=$4
     WHERE id=$5 AND ($6::int IS NULL OR owner_id=$6) RETURNING *`,
    [name, email, company, phone, req.params.id, scoped(req.user)]);
  rows[0] ? res.json(rows[0]) : res.status(404).json({ error: 'Not found' });
}));

router.delete('/contacts/:id', authorize('admin', 'manager'), wrap(async (req, res) => {
  await db.query('DELETE FROM contacts WHERE id=$1', [req.params.id]);
  res.status(204).end();
}));

// ---------- Pipeline ----------
router.get('/deals', wrap(async (req, res) => {
  const { rows } = await db.query(
    `SELECT d.*, c.name AS contact_name FROM deals d JOIN contacts c ON c.id=d.contact_id
     WHERE ($1::int IS NULL OR d.owner_id=$1) ORDER BY d.created_at DESC`, [scoped(req.user)]);
  res.json(rows);
}));

router.post('/deals', authorize('admin', 'manager', 'rep'), wrap(async (req, res) => {
  const { contact_id, title, amount } = req.body;
  const { rows } = await db.query(
    `INSERT INTO deals(contact_id,owner_id,title,amount) VALUES($1,$2,$3,$4) RETURNING *`,
    [contact_id, req.user.id, title, amount || 0]);
  res.status(201).json(rows[0]);
}));

router.patch('/deals/:id/stage', authorize('admin', 'manager', 'rep'), wrap(async (req, res) => {
  const { stage } = req.body;
  const { rows } = await db.query(
    `UPDATE deals SET stage=$1::deal_stage, closed_at = CASE WHEN $1::deal_stage IN ('won','lost') THEN now() ELSE NULL END
     WHERE id=$2 AND ($3::int IS NULL OR owner_id=$3) RETURNING *`,
    [stage, req.params.id, scoped(req.user)]);
  rows[0] ? res.json(rows[0]) : res.status(404).json({ error: 'Not found' });
}));

// ---------- Analytics (aggregated in SQL, not in JS) ----------
router.get('/analytics/funnel', wrap(async (req, res) => {
  const { rows } = await db.query(
    `SELECT stage, COUNT(*)::int AS count, COALESCE(SUM(amount),0)::float AS value
     FROM deals WHERE ($1::int IS NULL OR owner_id=$1) GROUP BY stage`, [scoped(req.user)]);
  res.json(rows);
}));

router.get('/analytics/revenue', wrap(async (req, res) => {
  const { rows } = await db.query(
    `SELECT to_char(date_trunc('month', closed_at),'YYYY-MM') AS month, SUM(amount)::float AS revenue
     FROM deals WHERE stage='won' AND ($1::int IS NULL OR owner_id=$1)
     GROUP BY 1 ORDER BY 1`, [scoped(req.user)]);
  res.json(rows);
}));

// ---------- Integrations (admin only) ----------
router.get('/integrations', authorize('admin'), wrap(async (_req, res) => res.json((await db.query('SELECT * FROM integrations')).rows)));
router.post('/integrations', authorize('admin'), wrap(async (req, res) => {
  const { name, webhook_url, events } = req.body;
  const { rows } = await db.query(
    `INSERT INTO integrations(name,webhook_url,events,created_by) VALUES($1,$2,$3,$4) RETURNING *`,
    [name, webhook_url, events || [], req.user.id]);
  res.status(201).json(rows[0]);
}));

module.exports = router;
