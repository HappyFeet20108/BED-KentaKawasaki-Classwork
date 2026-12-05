const Joi = require("joi");
const authorModel = require("../models/authorModel");

const authorParamsSchema = Joi.object({
  id: Joi.number().integer().min(1).required()
});

// 14: GET /authors/:id (200 or 404)
async function getAuthorById(req, res) {
  const { error, value } = authorParamsSchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const author = await authorModel.getAuthorById(value.id);
    if (author === null) return res.status(404).json({ error: "Not found" });
    res.status(200).json(author);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
}

module.exports = { getAuthorById };