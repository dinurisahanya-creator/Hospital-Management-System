const { ok, created, asyncHandler, paginate, httpError } = require("../utils/apiResponse");

// Generic CRUD controller for simple lookup tables (departments, lab tests ...)
module.exports = (Model, { label = "Record", orderBy = "id ASC" } = {}) => ({
  list: asyncHandler(async (req, res) => {
    const { limit, offset } = paginate(req.query, 500);
    ok(res, await Model.findAll({ orderBy, limit, offset }));
  }),
  get: asyncHandler(async (req, res) => {
    const row = await Model.findById(req.params.id);
    if (!row) throw httpError(404, `${label} not found`);
    ok(res, row);
  }),
  create: asyncHandler(async (req, res) => created(res, await Model.create(req.body), `${label} created`)),
  update: asyncHandler(async (req, res) => {
    const row = await Model.update(req.params.id, req.body);
    if (!row) throw httpError(404, `${label} not found`);
    ok(res, row, `${label} updated`);
  }),
  remove: asyncHandler(async (req, res) => {
    if (!(await Model.remove(req.params.id))) throw httpError(404, `${label} not found`);
    ok(res, null, `${label} deleted`);
  }),
});
