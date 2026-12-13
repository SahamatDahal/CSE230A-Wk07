const express = require('express');
const mongoose = require('mongoose');
const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));
app.use('/api/tasks', require('./routes/tasks'));
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof mongoose.Error.ValidationError || err.type === 'entity.parse.failed')
    return res.status(400).json({ message: 'Invalid task or JSON body' });
  if (err.status === 413 || err.status === 415)
    return res.status(err.status).json({ message: 'Unsupported or oversized body' });
  console.error(req.method, req.path, err.name);
  res.status(500).json({ message: 'Internal server error' });
});

module.exports = app;
