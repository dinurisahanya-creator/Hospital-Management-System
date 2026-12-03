const request = require("supertest");
const app = require("../src/app");

describe("Auth & access control", () => {
  test("health check works", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
  });

  test("login validates input", async () => {
    const res = await request(app).post("/api/auth/login").send({});
    expect(res.status).toBe(422);
  });

  test("protected routes need a token", async () => {
    const res = await request(app).get("/api/dashboard");
    expect(res.status).toBe(401);
  });

  test("invalid token is rejected", async () => {
    const res = await request(app).get("/api/patients").set("Authorization", "Bearer abc");
    expect(res.status).toBe(401);
  });

  test("unknown route returns 404", async () => {
    const res = await request(app).get("/api/nothing-here");
    expect(res.status).toBe(404);
  });
});
