// Usage (from the server folder):  node seed-contacts.js 50
// Inserts N fake contacts owned by your admin user (or the first user found).
require('dotenv').config();
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const first = ['James','Mary','Chidi','Aisha','Liam','Olivia','Noah','Emma','Kwame','Sofia','Ethan','Amara','Lucas','Mia','Daniel','Fatima','Henry','Zara','Owen','Grace','Tunde','Chloe','Marcus','Ngozi','Ryan','Isabel','Samuel','Layla','Victor','Hannah'];
const last = ['Smith','Johnson','Okafor','Williams','Brown','Adeyemi','Garcia','Miller','Davis','Martinez','Nwosu','Wilson','Anderson','Taylor','Thomas','Hernandez','Moore','Jackson','Martin','Lee','Okoye','Clark','Lewis','Walker','Hall','Young','Allen','King','Wright','Scott'];
const companies = ['Acme Corp','Globex','Initech','Umbrella Systems','Stark Logistics','Wayne Industries','Hooli','Soylent Foods','Vandelay Imports','Wonka Labs','Cyberdyne','Pied Piper','Dunder Supply','Aperture Tech','Oscorp','Massive Dynamic'];

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const phone = () => `(${200 + Math.floor(Math.random() * 800)}) ${200 + Math.floor(Math.random() * 800)}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;

(async () => {
  const count = Math.max(1, parseInt(process.argv[2], 10) || 50);
  const { rows } = await pool.query(`SELECT id FROM users ORDER BY (role='admin') DESC, id LIMIT 1`);
  if (!rows[0]) { console.error('No users found. Register a user first.'); process.exit(1); }
  const owner = rows[0].id;

  const values = [], params = [];
  for (let i = 0; i < count; i++) {
    const f = pick(first), l = pick(last), c = pick(companies);
    const email = `${f}.${l}${Math.floor(Math.random() * 99)}@${c.toLowerCase().replace(/[^a-z]/g, '')}.com`.toLowerCase();
    const o = params.length;
    values.push(`($${o + 1},$${o + 2},$${o + 3},$${o + 4},$${o + 5})`);
    params.push(owner, `${f} ${l}`, email, c, phone());
  }
  await pool.query(`INSERT INTO contacts(owner_id,name,email,company,phone) VALUES ${values.join(',')}`, params);
  console.log(`Inserted ${count} contacts for user id ${owner}.`);
  await pool.end();
})().catch((e) => { console.error(e.message); process.exit(1); });