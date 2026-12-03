// Vercel serverless entry point.
// Every request is rewritten to this function (see vercel.json),
// which makes sure MongoDB is connected and then hands off to Express.
const app = require('../src/app');
const connectDB = require('../src/config/db');

module.exports = async (req, res) => {
  try {
    await connectDB();
  } catch (err) {
    console.error('DB connection failed:', err.message);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ success: false, message: 'Database connection failed' }));
  }
  return app(req, res);
};
