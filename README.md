# Enterprise CRM Hub
 
A full-stack, enterprise-style CRM dashboard with contact management, drag-and-drop pipeline tracking, role-based access control, D3.js analytics, and configurable webhook integrations.
 
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Redux](https://img.shields.io/badge/Redux_Toolkit-764ABC?logo=redux&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![D3.js](https://img.shields.io/badge/D3.js-F9A03C?logo=d3dotjs&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?logo=bootstrap&logoColor=white)
 
![Dashboard](docs/dashboard.png)
 
## Screenshots
 
### Analytics Dashboard
Summary cards plus a D3.js sales funnel and monthly revenue chart, aggregated in SQL.
 
![Analytics dashboard](docs/dashboard.png)
 
### Pipeline Board
Drag-and-drop Kanban board across six deal stages, with live per-stage totals.
 
![Pipeline board](docs/pipeline.png)
 
<!-- Optional: record a short GIF of dragging a deal between columns -->
<!-- ![Pipeline demo](docs/pipeline-demo.gif) -->
 
### Contacts and Integrations
 
| Contacts | Integrations (admin only) |
|----------|---------------------------|
| ![Contacts](docs/contacts.png) | ![Integrations](docs/integrations.png) |
 
## Features
 
- **Contact management**: create, search, paginate, and delete contacts
- **Pipeline tracking**: drag-and-drop Kanban board across six deal stages with per-stage totals
- **Role-based access control**: four roles enforced on both the API and the UI
- **Analytics dashboard**: D3.js sales funnel and monthly revenue charts, aggregated in SQL
- **API integrations**: admin-managed webhook configurations
- **Query optimization**: composite and partial indexes, server-side pagination, and `GROUP BY` aggregation
 
## Tech Stack
 
| Layer | Technologies |
|-------|--------------|
| Frontend | React, Redux Toolkit, React Router, D3.js, Bootstrap 5, Vite |
| Backend | Node.js, Express.js, JWT, bcrypt |
| Database | PostgreSQL |
 
## Role Permissions
 
| Action | Admin | Manager | Rep | Viewer |
|--------|:-----:|:-------:|:---:|:------:|
| View all contacts and deals | ✅ | ✅ | Own only | ✅ |
| Create / edit contacts and deals | ✅ | ✅ | ✅ | ❌ |
| Delete contacts | ✅ | ✅ | ❌ | ❌ |
| Manage integrations | ✅ | ❌ | ❌ | ❌ |
 
## Project Structure
 
```
enterprise-crm-hub/
├── docs/                   # README screenshots
├── client/                 # React frontend
│   └── src/
│       ├── api/            # fetch wrapper that attaches the JWT
│       ├── store/          # Redux slices (auth, contacts, deals)
│       ├── components/     # Navbar, ProtectedRoute, tables, board, D3 charts
│       └── pages/          # Login, Dashboard, Contacts, Pipeline, Integrations
└── server/                 # Express backend
    ├── schema.sql          # tables and indexes
    ├── seed-contacts.js    # fake contact generator
    └── src/
        ├── index.js        # app entry point
        ├── db.js           # PostgreSQL connection pool
        ├── auth.js         # JWT + RBAC middleware
        └── routes.js       # API endpoints
```
 
## Getting Started
 
### Prerequisites
 
- Node.js 18+
- PostgreSQL 14+
 
### 1. Clone the repo
 
```bash
git clone https://github.com/<your-username>/enterprise-crm-hub.git
cd enterprise-crm-hub
```
 
### 2. Set up the backend
 
```bash
cd server
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
createdb crmhub
psql -d crmhub -f schema.sql
npm run dev                 # API on http://localhost:4000
```
 
Add `-U postgres -h localhost -p <port>` to the `createdb` and `psql` commands if your PostgreSQL needs a user or runs on a non-default port.
 
Environment variables (`server/.env`):
 
```
DATABASE_URL=postgres://postgres:yourpassword@localhost:5432/crmhub
JWT_SECRET=a-long-random-string
PORT=4000
```
 
Generate a secret with:
 
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
 
### 3. Set up the frontend
 
In a second terminal:
 
```bash
cd client
npm install
npm run dev                 # App on http://localhost:5173
```
 
Vite proxies `/api` requests to the backend on port 4000.
 
### 4. Create your first admin user
 
macOS / Linux:
 
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"pass1234","name":"You"}'
```
 
Windows PowerShell:
 
```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:4000/api/auth/register `
  -ContentType "application/json" `
  -Body '{"email":"you@example.com","password":"pass1234","name":"You"}'
```
 
New users start as `rep`. Promote yourself in `psql`:
 
```sql
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```
 
Then log in at http://localhost:5173.
 
### 5. (Optional) Add sample data
 
```bash
cd server
node seed-contacts.js 50    # inserts 50 fake contacts
```
 
## API Reference
 
All routes are prefixed with `/api`. Everything except `/auth/*` requires an `Authorization: Bearer <token>` header.
 
| Method | Endpoint | Roles | Description |
|--------|----------|-------|-------------|
| POST | `/auth/register` | public | Create a user |
| POST | `/auth/login` | public | Log in, returns JWT |
| GET | `/contacts?page=&q=` | all | Paginated, searchable contacts |
| POST | `/contacts` | admin, manager, rep | Create a contact |
| PUT | `/contacts/:id` | admin, manager, rep | Update a contact |
| DELETE | `/contacts/:id` | admin, manager | Delete a contact |
| GET | `/deals` | all | List deals |
| POST | `/deals` | admin, manager, rep | Create a deal |
| PATCH | `/deals/:id/stage` | admin, manager, rep | Move a deal between stages |
| GET | `/analytics/funnel` | all | Deal count and value per stage |
| GET | `/analytics/revenue` | all | Monthly won revenue |
| GET | `/integrations` | admin | List webhooks |
| POST | `/integrations` | admin | Add a webhook |
 
## Performance Notes
 
Query performance comes from these design choices:
 
- Composite index on `deals(owner_id, stage)` for filtered pipeline views
- Partial index on won deals (`WHERE stage = 'won'`) for revenue charts
- Index on `lower(name)` for contact search
- Server-side pagination, with the total returned in the same query via `COUNT(*) OVER()`
- Analytics aggregated in SQL so the browser never processes raw rows
 
### Benchmark results
 
<!-- Fill in after running EXPLAIN ANALYZE on a seeded dataset -->
| Query | Before indexes | After indexes | Improvement |
|-------|----------------|---------------|-------------|
| Funnel aggregation | _TBD_ | _TBD_ | _TBD_ |
| Monthly revenue | _TBD_ | _TBD_ | _TBD_ |
| Contact search | _TBD_ | _TBD_ | _TBD_ |
 
## Roadmap
 
- [ ] Seed script for deals and documented benchmarks
- [ ] Fire webhooks on deal stage changes
- [ ] Registration page and admin-only user management
- [ ] Rollback of optimistic UI updates on failed requests
- [ ] Automated tests
 
## License
 
MIT
 