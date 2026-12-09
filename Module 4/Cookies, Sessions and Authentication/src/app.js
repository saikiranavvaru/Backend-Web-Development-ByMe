require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cookie = require('./config/sessionCookie');
const authRoutes = require('./routes/authRoutes');

const app = express();
app.use(express.json({ limit: '16kb' }));
app.use(cookieParser(cookie.secret));
app.use('/auth', authRoutes);

app.use((error, _req, res, _next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Invalid JSON body' } });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: { code: 'BODY_TOO_LARGE', message: 'Request body too large' } });
  }
  console.error('Unexpected API error');
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
});

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  app.listen(port, () => console.log(`API listening on ${port}`));
}

module.exports = app;
