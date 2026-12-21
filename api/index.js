/* Vercel serverless entry. Exports the Express app. */
const app = require('../server/app');
const { connectMongo } = require('../server/db');

let mongoStarted = false;

module.exports = async function handler(req, res) {
  if (!mongoStarted && process.env.MONGODB_URI) {
    mongoStarted = true;
    connectMongo().catch(() => {});
  }
  return app(req, res);
};
