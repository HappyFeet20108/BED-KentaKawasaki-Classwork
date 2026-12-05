const Joi = require("joi");
const authorModel = require("../models/authorModel");

const authorParamsSchema = Joi.object({
  id: Joi.number().integer().min(1).required()
});

const authorBodySchema = Joi.object({
  authorName: Joi.string().trim().min(1).max(50).required()
});

// GET /authors
async function getAllAuthors(req, res) {
  try {
    const authors = await authorModel.getAllAuthors();
    res.status(200).json(authors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
}

// GET /authors/:id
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

// POST /authors
async function createAuthor(req, res) {
  const { error, value } = authorBodySchema.validate(req.body || {});
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const created = await authorModel.createAuthor(value.authorName);
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
}

// PUT /authors/:id
async function updateAuthor(req, res) {
  const { error: paramError, value: paramValue } = authorParamsSchema.validate(req.params);
  if (paramError) return res.status(400).json({ error: paramError.details[0].message });

  const { error: bodyError, value: bodyValue } = authorBodySchema.validate(req.body || {});
  if (bodyError) return res.status(400).json({ error: bodyError.details[0].message });

  try {
    const updated = await authorModel.updateAuthor(paramValue.id, bodyValue.authorName);
    if (updated === null) return res.status(404).json({ error: "Not found" });
    res.status(200).json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
}

// DELETE /authors/:id
async function deleteAuthor(req, res) {
  const { error, value } = authorParamsSchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const deleted = await authorModel.deleteAuthor(value.id);
    if (!deleted) return res.status(404).json({ error: "Not found" });
    res.status(204).send();
  } catch (err) {
    console.error(err);
    // FK constraint violation (author still has books in BookAuthor)
    if (err.number === 547) {
      return res.status(409).json({ error: "Cannot delete author with existing books" });
    }
    res.status(500).json({ error: "Database error" });
  }
}

module.exports = {
  getAllAuthors,
  getAuthorById,
  createAuthor,
  updateAuthor,
  deleteAuthor
};