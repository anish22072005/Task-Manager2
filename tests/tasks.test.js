const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const tempStoragePath = path.resolve(__dirname, "../data/tasks.test.json");
process.env.TASKS_STORAGE_FILE = tempStoragePath;

const request = require("supertest");
const app = require("../src/app");
const { resetTasks } = require("../src/store/taskStore");

const cleanStorage = () => {
  if (fs.existsSync(tempStoragePath)) {
    fs.unlinkSync(tempStoragePath);
  }
};

test.before(() => {
  cleanStorage();
});

test.beforeEach(() => {
  resetTasks();
});

test.after(() => {
  cleanStorage();
});

test("creates and lists tasks", async () => {
  const createRes = await request(app)
    .post("/tasks")
    .send({ title: "Write tests" })
    .expect(201);

  assert.equal(createRes.body.success, true);
  assert.equal(createRes.body.data.title, "Write tests");

  const listRes = await request(app).get("/tasks").expect(200);

  assert.equal(listRes.body.success, true);
  assert.equal(listRes.body.data.length, 1);
  assert.equal(listRes.body.data[0].title, "Write tests");
});

test("updates title and completion and supports filtering", async () => {
  const createRes = await request(app)
    .post("/tasks")
    .send({ title: "Initial title" })
    .expect(201);

  const id = createRes.body.data.id;

  const patchRes = await request(app)
    .patch(`/tasks/${id}`)
    .send({ title: "Updated title", completed: true })
    .expect(200);

  assert.equal(patchRes.body.data.title, "Updated title");
  assert.equal(patchRes.body.data.completed, true);

  const filteredRes = await request(app)
    .get("/tasks?completed=true")
    .expect(200);

  assert.equal(filteredRes.body.data.length, 1);
  assert.equal(filteredRes.body.data[0].id, id);
});

test("deletes a task", async () => {
  const createRes = await request(app)
    .post("/tasks")
    .send({ title: "Delete me" })
    .expect(201);

  const id = createRes.body.data.id;

  await request(app).delete(`/tasks/${id}`).expect(200);

  const listRes = await request(app).get("/tasks").expect(200);
  assert.equal(listRes.body.data.length, 0);
});

test("returns validation error for bad completed query", async () => {
  const res = await request(app).get("/tasks?completed=maybe").expect(400);

  assert.equal(res.body.success, false);
  assert.match(res.body.error, /must be 'true' or 'false'/i);
});
