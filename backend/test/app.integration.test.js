const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const app = require("../src/app");

test("GET /health returns service info", async () => {
  const response = await request(app).get("/health");
  assert.equal(response.status, 200);
  assert.equal(response.body.ok, true);
  assert.equal(response.body.service, "android-resource-guardian-ai-backend");
});

test("POST /api/analyze requires bearer token", async () => {
  const response = await request(app).post("/api/analyze").send({ code: "class A{}" });
  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});

test("POST /api/auth/register returns 503 when DB unavailable", async () => {
  const response = await request(app).post("/api/auth/register").send({
    name: "Test User",
    email: "test@example.com",
    password: "Password123"
  });
  assert.equal(response.status, 503);
  assert.equal(response.body.success, false);
});

test("POST /api/reports/export-log requires bearer token", async () => {
  const response = await request(app).post("/api/reports/export-log").send({
    analysisId: "507f1f77bcf86cd799439011",
    exportType: "json",
    fileName: "sample.json"
  });
  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});
