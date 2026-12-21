/* Local server: serves the Vite dist build and the API. */
const app = require('./app');
const { connectMongo } = require('./db');

const PORT = process.env.PORT || 3000;

async function start() {
  await connectMongo();
  app.listen(PORT, () => {
    console.log('Heck Media server listening on http://localhost:' + PORT);
  });
}

start().catch((err) => {
  console.error('Server failed to start:', err && err.message ? err.message : err);
  process.exit(1);
});
