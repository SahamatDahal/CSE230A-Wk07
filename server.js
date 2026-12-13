require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const app = require('./app');

async function start() {
  const port = Number(process.env.PORT || 3000);
  await connectDB();
  const server = app.listen(port, '127.0.0.1', () => {
    console.log('MongoDB connected. Tasks at http://127.0.0.1:' + port + '/api/tasks');
  });
  server.on('error', () => {
    console.error('Unable to listen. Check PORT.');
    process.exitCode = 1;
    mongoose.disconnect();
  });
  function stop() {
    server.close(() => mongoose.disconnect());
  }
  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);
}

start().catch(() => {
  console.error('Startup failed. Check MongoDB, MONGODB_URI and PORT.');
  process.exitCode = 1;
  mongoose.disconnect();
});
