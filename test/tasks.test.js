const test = require('node:test');
const assert = require('node:assert/strict');
const { IncomingMessage, ServerResponse } = require('node:http');
const { Socket } = require('node:net');
const app = require('../app');
const Task = require('../models/Task');
const collection = require('../postman/Tasks.postman_collection.json');

// Exercise Express and its JSON parser without opening a listening socket.
function send(method, path, raw = '') {
  return new Promise((resolve, reject) => {
    const req = new IncomingMessage(new Socket());
    req.method = method;
    req.url = '/api/tasks' + path;
    req.headers = { 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(raw)) };
    const res = new ServerResponse(req);
    res.end = data => {
      try {
        resolve({ status: res.statusCode, body: data && JSON.parse(data.toString()) });
      } catch (err) { reject(err); }
    };
    req.push(Buffer.from(raw));
    req.push(null);
    app(req, res);
  });
}

test('Mongoose defaults, trimming and length limits', async () => {
  const task = new Task({ title: '  Read  ' });
  assert.equal(task.title, 'Read');
  assert.equal(task.isCompleted, false);
  assert.equal(task.toJSON().id, task._id.toString());
  for (const title of [undefined, ' ', 'a'.repeat(101)])
    await assert.rejects(new Task({ title }).validate(), { name: 'ValidationError' });
});

test('Postman request sequence with stubbed database methods', async t => {
  let task, id;
  t.mock.method(Task, 'create', async data => new Task(data));
  t.mock.method(Task, 'find', filter => ({
    sort: () => Object.keys(filter).length && filter.isCompleted !== task.isCompleted ? [] : [task]
  }));
  t.mock.method(Task, 'findById', async key => task?.id === key ? task : null);
  t.mock.method(Task, 'findByIdAndUpdate', async (key, change) =>
    task?.id === key ? Object.assign(task, change.$set) : null);
  t.mock.method(Task, 'findByIdAndDelete', async key => {
    if (task?.id !== key) return null;
    const old = task;
    task = null;
    return old;
  });
  const expected = [400,201,200,200,200,400,200,200,204,404,404,400];
  for (const [index, {request}] of collection.item.entries()) {
    const path = request.url.replace('{{baseUrl}}/api/tasks','').replace('{{taskId}}',id);
    const { status, body } = await send(request.method, path, request.body?.raw);
    assert.equal(status, expected[index], request.url);
    if (status === 201) {
      task = body;
      id = task.id;
      assert.equal(task.isCompleted, false);
    }
    if (Array.isArray(body)) assert.deepEqual(body, [task]);
    if (status === 200 && !Array.isArray(body)) assert.equal(body.id, id);
    if (index === 6) assert.equal(body.isCompleted, true);
    if (status >= 400) assert.ok(body.message);
  }
});

test('invalid bodies and filters', async () => {
  for (const raw of ['{', '[]', '{}', '{"title":"a","isCompleted":"false"}',
    '{"title":"a","dueDate":"2026-02-30"}', '{"title":"a","_id":1}'])
    assert.equal((await send('POST', '', raw)).status, 400);
  assert.equal((await send('GET', '?completed=yes')).status, 400);
});

test('unexpected database failure hides internal details', async t => {
  t.mock.method(Task, 'findById', async () => { throw new Error('private details'); });
  assert.deepEqual(await send('GET', '/' + new Task().id),
    { status: 500, body: { message: 'Internal server error' } });
});
