const router = require('express').Router();
const Task = require('../models/Task');

const fields = ['title', 'description', 'isCompleted', 'dueDate'];
function validDate(value) {
  if (typeof value !== 'string' ||
      !/^\d{4}-\d\d-\d\d(T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d{1,3})?)?(Z|[+-]\d\d:\d\d))?$/.test(value))
    return false;
  const day = value.slice(0, 10);
  return Number.isFinite(Date.parse(value)) &&
    new Date(day).toISOString().startsWith(day);
}

function validate(req, res, next) {
  const data = req.body;
  const reject = message => res.status(400).json({ message });
  if (!data || Array.isArray(data) || typeof data !== 'object' ||
      !Object.keys(data).length || Object.keys(data).some(key => !fields.includes(key)))
    return reject('Supply a JSON object with editable task fields');
  if (req.method === 'POST' || 'title' in data) {
    if (typeof data.title !== 'string' || !data.title.trim() || data.title.trim().length > 100)
      return reject('Title must contain 1 to 100 characters after trimming');
  }
  if ('description' in data && typeof data.description !== 'string')
    return reject('Description must be a string');
  if ('isCompleted' in data && typeof data.isCompleted !== 'boolean')
    return reject('isCompleted must be a boolean');
  if ('dueDate' in data && data.dueDate !== null && !validDate(data.dueDate))
    return reject('Use YYYY-MM-DD or an ISO timestamp with timezone');
  next();
}

function respond(res, task) {
  if (!task) return res.status(404).json({ message: 'Task not found' });
  return res.json(task);
}

router.param('id', (req, res, next, id) => {
  if (!/^[a-f0-9]{24}$/i.test(id))
    return res.status(400).json({ message: 'Invalid ObjectId' });
  next();
});

router.post('/', validate, async (req, res) => {
  const task = await Task.create(req.body);
  res.location('/api/tasks/' + task.id).status(201).json(task);
});

router.get('/', async (req, res) => {
  const { completed } = req.query;
  if (completed !== undefined && !['true', 'false'].includes(completed))
    return res.status(400).json({ message: 'completed must be true or false' });
  const filter = completed === undefined ? {} : { isCompleted: completed === 'true' };
  res.json(await Task.find(filter).sort({ createdAt: -1, _id: -1 }));
});

router.get('/:id', async (req, res) => {
  respond(res, await Task.findById(req.params.id));
});

router.patch('/:id', validate, async (req, res) => {
  const task = await Task.findByIdAndUpdate(req.params.id, { $set: req.body },
    { runValidators: true, returnDocument: 'after' });
  respond(res, task);
});

router.delete('/:id', async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return respond(res, null);
  res.status(204).end();
});

module.exports = router;
