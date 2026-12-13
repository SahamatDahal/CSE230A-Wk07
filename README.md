# CSE230 Week 7 · Collaborative Tasks

Express 5 and Mongoose 9 serve a shared task list on loopback. All clients have the same editing rights. Keep this classroom service local unless access controls are added.

## Database setup

1. Open the project in VS Code with Node.js 22.12+ and npm installed. Run `npm ci` for a fresh checkout.
2. Start MongoDB Community Server on port 27017, or use a MongoDB Atlas database with a database user and network access for your machine. Compass is a database client and requires a separate server.
3. If .env is absent, run `cp .env.example .env`. Keep PORT=3000 and MONGODB_URI=mongodb://127.0.0.1:27017/cse230_week7 for local use. For Atlas, replace MONGODB_URI with the driver connection string containing the database name before the question mark. Keep credentials out of Git, screenshots and recordings.
4. Run `npm start` or select Run Tasks API in VS Code and press F5. Wait for the MongoDB connection message. The first POST creates the tasks collection. In Compass, connect to the same deployment and refresh cse230_week7 → tasks.
5. Import postman/Tasks.postman_collection.json into Postman. Use a fresh collection with no environment overrides. Adjust baseUrl if you changed PORT. Run in order once. The create request saves taskId and the delete request removes that sample. Stop if creation fails.

## API

| Method | Path | Success |
| --- | --- | --- |
| POST | /api/tasks | 201 with task and Location |
| GET | /api/tasks | 200 array, optional ?completed=true or false |
| GET | /api/tasks/:id | 200 task |
| PATCH | /api/tasks/:id | 200 updated task |
| DELETE | /api/tasks/:id | 204 empty |

Send application/json. Example POST body

```json
{"title":"Review team notes","description":"Check summary","dueDate":"2027-01-15","isCompleted":false}
```

Only title is required. It must be nonblank and at most 100 characters after trimming. PATCH accepts a nonempty subset of these fields. Use null to clear dueDate. MongoDB _id appears as id in JSON. Timestamps are managed by Mongoose.

Invalid input returns 400, missing records 404, oversized bodies 413, and unexpected errors 500. Errors contain a message. Run `npm test` for offline tests with stubbed database methods. The simulated failure logs an expected Error line. Use Postman and Compass for live verification.
