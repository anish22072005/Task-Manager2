# Task Manager (Full Stack Technical Assignment)

This is a small full-stack Task Manager app built to match the assignment requirements.

## Stack

- Backend: Node.js + Express
- Frontend: HTML, CSS, vanilla JavaScript
- Storage: File-based JSON persistence (`data/tasks.json`)

## Features Implemented

- View all tasks
- Create a new task
- Mark task as completed/incomplete
- Delete a task
- Loading and error states in UI
- Basic backend validation
- Clear JSON API responses

## Bonus Features Implemented

- Filter tasks by completed/incomplete status
- Edit an existing task title
- Persist tasks after refresh (file-based storage)
- Basic API tests
- Docker setup

## API Endpoints

- `GET /tasks` - Return all tasks
- `GET /tasks?completed=true|false` - Filter by completion status
- `POST /tasks` - Create a task (body: `{ "title": "Task name" }`)
- `PATCH /tasks/:id` - Update completion/title (body: `{ "completed": true, "title": "Updated" }`)
- `DELETE /tasks/:id` - Delete a task

## Task Model

Each task has:

- `id` (string UUID)
- `title` (string)
- `completed` (boolean)
- `createdAt` (ISO date string)

## Run Locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start server:

   ```bash
   npm start
   ```

3. Open in browser:

   - `http://localhost:3000`

## Run Tests

```bash
npm test
```

## Docker

Build image:

```bash
docker build -t task-manager .
```

Run container:

```bash
docker run --rm -p 3000:3000 task-manager
```

## Assumptions and Trade-Offs

- Kept frontend intentionally simple and dependency-free.
- Chose JSON file persistence instead of a database to keep setup lightweight.
- Focused tests on API behavior and validation (not browser automation).

## Submission Checklist

- Repository link: `https://github.com/anish22072005/Task-Manager2`
- Source code: included in this repository
- Setup and run instructions: included in this README (`Run Locally`, `Run Tests`, `Docker`)
- Assumptions/trade-offs note: included above

## Submission Note

This solution focuses on delivering complete core functionality with a clean structure and practical trade-offs for a short assignment scope. I prioritized clear API design, validation, readable frontend state handling, and end-to-end usability. For persistence, I used a lightweight JSON file approach instead of a full database to keep setup simple while still preserving data across refreshes.
