const svc = require("../services/patient.service");
const { ok, created, asyncHandler, paginate } = require("../utils/apiResponse");

exports.list = asyncHandler(async (req, res) => {
  const { page, limit, offset } = paginate(req.query);
  const { data, total } = await svc.list({ q: req.query.q, limit, offset });
  ok(res, data, "Success", { page, limit, total });
});
exports.get = asyncHandler(async (req, res) => ok(res, await svc.get(req.params.id)));
exports.create = asyncHandler(async (req, res) => created(res, await svc.create(req.body), "Patient registered"));
exports.update = asyncHandler(async (req, res) => ok(res, await svc.update(req.params.id, req.body), "Patient updated"));
exports.remove = asyncHandler(async (req, res) => { await svc.remove(req.params.id); ok(res, null, "Patient deleted"); });
exports.history = asyncHandler(async (req, res) => ok(res, await svc.history(req.params.id)));

exports.listDocuments = asyncHandler(async (req, res) => ok(res, await svc.listDocuments(req.params.id)));
exports.uploadDocument = asyncHandler(async (req, res) =>
  created(res, await svc.addDocument(req.params.id, req.file, req.body.doc_type, req.user.id), "Document uploaded"));
exports.downloadDocument = asyncHandler(async (req, res) => {
  const d = await svc.getDocument(req.params.docId);
  res.download(d.absolute_path, d.file_name);
});
exports.removeDocument = asyncHandler(async (req, res) => { await svc.removeDocument(req.params.docId); ok(res, null, "Document deleted"); });
