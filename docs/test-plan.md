# Test plan

Automated (backend, `npm test`): login validation, 401 without token, role checks (403) for patients, appointments, pharmacy, billing, field validation (422).

Manual checklist
- Login with a wrong password, then the right one. Idle 30 minutes and confirm automatic logout.
- Register a patient; search by name, phone, NIC; edit; upload a PDF to the patient file.
- Add a doctor with a Monday 09:00-12:00 schedule; book two patients in the same slot (second must be refused); cancel and rebook.
- Create a medical record with a prescription; check the prescription appears under Dispensing.
- Dispense with too little stock (blocked), add stock, dispense again (stock drops, transaction logged).
- Request a lab test, collect the sample, enter the result, open the PDF report.
- Admit and discharge a patient; generate the invoice and confirm lab, pharmacy and admission lines are included once only.
- Record a partial payment, then the rest; invoice becomes Paid; receipt PDF opens.
- Mark attendance and approve a leave; open every report and download a CSV.
- Log in as each role and confirm the sidebar and API only allow that role's pages.
