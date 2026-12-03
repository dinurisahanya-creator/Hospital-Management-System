const request = require("supertest");
const app = require("../src/app");
const { tokenFor } = require("./helpers");

describe("Appointments", () => {
  test("booking requires patient, doctor, date and time", async () => {
    const res = await request(app)
      .post("/api/appointments")
      .set("Authorization", `Bearer ${tokenFor("Receptionist")}`)
      .send({});
    expect(res.status).toBe(422);
  });

  test("doctors cannot book appointments", async () => {
    const res = await request(app)
      .post("/api/appointments")
      .set("Authorization", `Bearer ${tokenFor("Doctor")}`)
      .send({ patient_id: 1, doctor_id: 1, appointment_date: "2030-01-01", appointment_time: "10:00" });
    expect(res.status).toBe(403);
  });

  test("calendar needs a month", async () => {
    const res = await request(app).get("/api/appointments/calendar").set("Authorization", `Bearer ${tokenFor("Receptionist")}`);
    expect(res.status).toBe(400);
  });
});
