const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { createCatalog } = require('./reasons.mjs');

const app = express();
const catalog = createCatalog(require('./reasons/combined.json'));

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Cache-Control', 'no-store');
  next();
});

app.use(rateLimit({
  windowMs: 60_000,
  limit: 100,
  message: { error: 'Too many requests, please try again later. (100 reqs/min/IP)' }
}));

app.get('/reasons', (req, res) => res.json(catalog.random(req.query.lang)));
app.get('/health', (req, res) => res.json(catalog.health));

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`StayStrong is running on port ${port}`));
}

module.exports = app;
