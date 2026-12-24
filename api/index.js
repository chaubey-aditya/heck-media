/* Vercel serverless entry. Exports the Express app. */
const app = require('../server/app');

module.exports = function handler(req, res) {
  return app(req, res);
};

/* Let Express parse the body so invalid JSON returns our generic 400,
 * instead of the platform parser failing with 500 before the app runs. */
module.exports.config = { api: { bodyParser: false } };
