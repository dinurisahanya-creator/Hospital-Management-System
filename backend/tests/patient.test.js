const request = require("supertest");
const app = require("../src/app");
const { tokenFor } = require("./helpers");

describe("Patients", () => {
  test("pharmacist cannot list patients", async () => {
    const res = await request(app).get("/api/patients").set("Authorization", `Bearer ${tokenFor("Pharmacist")}`);
    expect(res.status).toBe(403);
  });

  test("registration needs valid data", async () => {
    const res = await request(app)
      .post("/api/patients")
      .set("Authorization", `Bearer ${tokenFor("Receptionist")}`)
      .send({ full_name: "", date_of_birth: "not-a-date" });
    expect(res.status).toBe(422);
  });

  test("accountant cannot register patients", async () => {
    const res = await request(app)
      .post("/api/patients")
      .set("Authorization", `Bearer ${tokenFor("Accountant")}`)
      .send({ full_name: "A", date_of_birth: "2000-01-01" });
    expect(res.status).toBe(403);
  });
});
