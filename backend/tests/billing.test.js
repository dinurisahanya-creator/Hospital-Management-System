const request = require("supertest");
const app = require("../src/app");
const { tokenFor } = require("./helpers");

describe("Billing & payments", () => {
  test("pharmacist cannot open billing", async () => {
    const res = await request(app).get("/api/billing").set("Authorization", `Bearer ${tokenFor("Pharmacist")}`);
    expect(res.status).toBe(403);
  });

  test("payment amount must be positive", async () => {
    const res = await request(app)
      .post("/api/payments")
      .set("Authorization", `Bearer ${tokenFor("Accountant")}`)
      .send({ bill_id: 1, amount: 0, method: "Cash" });
    expect(res.status).toBe(422);
  });

  test("payment method is validated", async () => {
    const res = await request(app)
      .post("/api/payments")
      .set("Authorization", `Bearer ${tokenFor("Accountant")}`)
      .send({ bill_id: 1, amount: 100, method: "Bitcoin" });
    expect(res.status).toBe(422);
  });

  test("invoice generation needs a patient", async () => {
    const res = await request(app)
      .post("/api/billing/generate")
      .set("Authorization", `Bearer ${tokenFor("Accountant")}`)
      .send({});
    expect(res.status).toBe(422);
  });
});
