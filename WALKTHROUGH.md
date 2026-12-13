# Four-minute screen recording plan

Open VS Code, Postman and Compass before recording. Hide credentials and notifications. On macOS use Shift–Command–5 and select the area containing the demonstration.

| Time | Demonstration |
| --- | --- |
| 0:00–0:40 | Show models/Task.js, including ObjectId, trimmed title, default completion, date and timestamps. Show express.json and the final error handler in app.js. |
| 0:40–1:15 | Start the server. Send the missing-title request for 400, then create the sample for 201. Point to the trimmed title, saved ID, false default and timestamps. |
| 1:15–2:00 | List tasks, read the sample by ID and filter open tasks. Refresh Compass and match _id to the response. |
| 2:00–2:40 | Stop and restart Node. Repeat Read by ID to demonstrate persistence. Show the blank PATCH rejection and then complete the task. Compare updatedAt with createdAt. |
| 2:40–3:20 | Filter completed tasks. Delete the sample, show the empty 204, then fetch and patch the deleted ID for 404. Show the malformed ID response. |
| 3:20–4:00 | Refresh Compass. Show the simulated failure test and run npm test. Explain why the client receives a generic 500 without internal details. Stop recording and check the duration. |
