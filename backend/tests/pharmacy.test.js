const request = require("supertest");
const app = require("../src/app");
const { tokenFor } = require("./helpers");

describe("Pharmacy", () => {
  test("receptionist cannot view medicines", async () => {
    const res = await request(app).get("/api/pharmacy/medicines").set("Authorization", `Bearer ${tokenFor("Receptionist")}`);
    expect(res.status).toBe(403);
  });

  test("only pharmacist can add medicines", async () => {
    const res = await request(app)
      .post("/api/pharmacy/medicines")
      .set("Authorization", `Bearer ${tokenFor("Doctor")}`)
      .send({ name: "Paracetamol", unit_price: 5 });
    expect(res.status).toBe(403);
  });

  test("medicine needs a name and price", async () => {
    const res = await request(app)
      .post("/api/pharmacy/medicines")
      .set("Authorization", `Bearer ${tokenFor("Pharmacist")}`)
      .send({});
    expect(res.status).toBe(422);
  });

  test("stock type is validated", async () => {
    const res = await request(app)
      .post("/api/pharmacy/medicines/1/stock")
      .set("Authorization", `Bearer ${tokenFor("Pharmacist")}`)
      .send({ type: "STEAL", quantity: 5 });
    expect(res.status).toBe(422);
  });
});
