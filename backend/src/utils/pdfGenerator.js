const PDFDocument = require("pdfkit");

const money = (n) =>
  "Rs. " + Number(n || 0).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtDT = (d) => (d ? new Date(d).toLocaleString("en-GB") : "-");

function start(res, filename, title, subtitle) {
  const doc = new PDFDocument({ margin: 50, size: "A4" });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `inline; filename="${filename}"`);
  doc.pipe(res);
  doc.font("Helvetica-Bold").fontSize(18).text("Hospital Management System", { align: "center" });
  doc.font("Helvetica").fontSize(10).fillColor("#555").text("Official document", { align: "center" });
  doc.moveDown();
  doc.font("Helvetica-Bold").fillColor("#000").fontSize(15).text(title);
  if (subtitle) doc.font("Helvetica").fontSize(10).fillColor("#555").text(subtitle);
  doc.fillColor("#000").moveDown(0.5);
  hr(doc);
  return doc;
}

function hr(doc) {
  doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor("#cccccc").stroke();
  doc.moveDown(0.5);
}

function kv(doc, pairs) {
  doc.fontSize(10);
  pairs.forEach(([k, v]) => {
    doc.font("Helvetica-Bold").text(k + ": ", { continued: true });
    doc.font("Helvetica").text(String(v ?? "-"));
  });
  doc.moveDown(0.5);
}

function section(doc, title) {
  doc.moveDown(0.5);
  doc.font("Helvetica-Bold").fontSize(12).text(title);
  doc.moveDown(0.2);
}

function row(doc, cols, widths, { bold = false, rightFrom = 99 } = {}) {
  if (doc.y > 720) doc.addPage();
  const y = doc.y;
  let x = 50;
  let maxY = y;
  doc.font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(10);
  cols.forEach((c, i) => {
    doc.text(String(c ?? ""), x, y, { width: widths[i] - 6, align: i >= rightFrom ? "right" : "left" });
    maxY = Math.max(maxY, doc.y);
    x += widths[i];
  });
  doc.x = 50;
  doc.y = maxY + 4;
}

function invoicePdf(res, { bill, items, payments, patient }) {
  const doc = start(res, `${bill.bill_no}.pdf`, `Invoice ${bill.bill_no}`, `Issued ${fmtDT(bill.created_at)}`);
  kv(doc, [
    ["Patient", `${patient.full_name} (${patient.patient_no})`],
    ["Phone", patient.phone],
    ["Status", bill.status],
  ]);
  const w = [70, 205, 40, 90, 90];
  row(doc, ["Type", "Description", "Qty", "Unit price", "Amount"], w, { bold: true, rightFrom: 2 });
  hr(doc);
  items.forEach((i) => row(doc, [i.item_type, i.description, i.quantity, money(i.unit_price), money(i.amount)], w, { rightFrom: 2 }));
  hr(doc);
  doc.font("Helvetica-Bold").fontSize(11);
  doc.text(`Total: ${money(bill.total_amount)}`, 50, doc.y, { align: "right", width: 495 });
  doc.text(`Paid: ${money(bill.paid_amount)}`, 50, doc.y, { align: "right", width: 495 });
  doc.text(`Balance: ${money(bill.total_amount - bill.paid_amount)}`, 50, doc.y, { align: "right", width: 495 });
  if (payments.length) {
    section(doc, "Payments");
    payments.forEach((p) => row(doc, [p.receipt_no, p.method, fmtDT(p.paid_at), money(p.amount)], [90, 80, 215, 110], { rightFrom: 3 }));
  }
  doc.end();
}

function receiptPdf(res, { payment, bill, patient }) {
  const doc = start(res, `${payment.receipt_no}.pdf`, `Payment receipt ${payment.receipt_no}`, fmtDT(payment.paid_at));
  kv(doc, [
    ["Patient", `${patient.full_name} (${patient.patient_no})`],
    ["Invoice", bill.bill_no],
    ["Payment method", payment.method],
    ["Amount received", money(payment.amount)],
    ["Invoice total", money(bill.total_amount)],
    ["Total paid so far", money(bill.paid_amount)],
    ["Balance", money(bill.total_amount - bill.paid_amount)],
  ]);
  doc.moveDown().font("Helvetica").fontSize(9).fillColor("#555").text("Thank you. This is a computer generated receipt.");
  doc.end();
}

function recordPdf(res, rec) {
  const doc = start(res, `medical-report-${rec.id}.pdf`, "Medical report", `Visit: ${fmtDT(rec.visit_date)}`);
  kv(doc, [
    ["Patient", `${rec.patient_name} (${rec.patient_no})`],
    ["Doctor", rec.doctor_name],
  ]);
  section(doc, "Diagnosis");
  doc.font("Helvetica").fontSize(10).text(rec.diagnosis || "-");
  section(doc, "Treatment");
  doc.font("Helvetica").fontSize(10).text(rec.treatment || "-");
  section(doc, "Notes");
  doc.font("Helvetica").fontSize(10).text(rec.notes || "-");
  (rec.prescriptions || []).forEach((p) => {
    section(doc, `Prescription #${p.id} (${p.status})`);
    p.items.forEach((i) =>
      doc.font("Helvetica").fontSize(10).text(`- ${i.medicine_name}  ${i.dosage || ""}  ${i.frequency || ""}  x${i.quantity}  ${i.duration_days ? i.duration_days + " days" : ""}`)
    );
  });
  doc.end();
}

function labPdf(res, r) {
  const doc = start(res, `lab-report-${r.id}.pdf`, `Laboratory report #${r.id}`, `Test: ${r.test_name}`);
  kv(doc, [
    ["Patient", `${r.patient_name} (${r.patient_no})`],
    ["Requested by", r.doctor_name],
    ["Requested", fmtDT(r.requested_at)],
    ["Sample collected", fmtDT(r.sample_collected_at)],
    ["Result date", fmtDT(r.result_date)],
  ]);
  section(doc, "Result");
  doc.font("Helvetica").fontSize(11).text(r.result || "-");
  doc.end();
}

module.exports = { invoicePdf, receiptPdf, recordPdf, labPdf };
