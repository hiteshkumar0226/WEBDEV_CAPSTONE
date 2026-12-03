// Netlify Function that runs the whole Express API.
// netlify.toml redirects /api/* here, so the frontend can call "/api/..." on the same domain.
const serverless = require('serverless-http');
const app = require('../../server/src/app');
const connectDB = require('../../server/src/config/db');

const expressHandler = serverless(app, {
  request(req) {
    // Depending on how Netlify forwards the request, the path may arrive as
    // "/.netlify/functions/api/doctors" - map it back to "/api/doctors" for Express.
    req.url = req.url.replace(/^\/\.netlify\/functions\/api(?=\/|\?|$)/, '/api');
  },
});

exports.handler = async (event, context) => {
  // Reuse the cached MongoDB connection between invocations
  context.callbackWaitsForEmptyEventLoop = false;
  try {
    await connectDB();
  } catch (err) {
    console.error('DB connection failed:', err.message);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: false, message: 'Database connection failed' }),
    };
  }
  return expressHandler(event, context);
};
