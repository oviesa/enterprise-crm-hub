require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors(), express.json());
app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api', require('./routes'));
app.listen(process.env.PORT || 4000, () => console.log('API on :' + (process.env.PORT || 4000)));
