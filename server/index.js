/* Local server: serves the Vite dist build and the API. */
const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('Heck Media server listening on http://localhost:' + PORT);
});
