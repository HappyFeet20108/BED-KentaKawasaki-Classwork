const Joi = require("joi");
const bookModel = require("../models/bookModel");
const bookCopyModel = require("../models/bookCopyModel");

const copyParamsSchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).max(255).required()
});

const addCopySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).max(255).required(),
  rentalRate: Joi.number().min(2.5).required()
});

async function getBookCopies(req, res) {
  const { error, value } = copyParamsSchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const copy = await bookCopyModel.getCopy(value.isbn, value.copyNo);
    if (copy === null) return res.status(404).json({ error: "Not found" });
    return res.status(200).json(copy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
}

async function createCopy(req, res) {
  const body = req.body || {};
  const { error, value } = addCopySchema.validate({
    isbn: req.params.isbn,
    copyNo: body.copyNo,
    rentalRate: body.rentalRate
  });
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const book = await bookModel.getBookByIsbn(value.isbn);
    if (book === null) return res.status(404).json({ error: "Not found" });

    const existing = await bookCopyModel.getCopy(value.isbn, value.copyNo);
    if (existing !== null) {
      return res.status(409).json({ error: "Copy already exists" });
    }

    const copy = await bookCopyModel.addCopy(
      value.isbn,
      value.copyNo,
      value.rentalRate
    );
    res.status(201).json(copy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
}

async function rentCopy(req, res) {
  const { error, value } = copyParamsSchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const available = await bookCopyModel.checkAvailable(value.isbn, value.copyNo);
    if (available === null) return res.status(404).json({ error: "Not found" });
    if (available === false) {
      return res.status(409).json({ error: "Copy is already rented" });
    }

    await bookCopyModel.markRented(value.isbn, value.copyNo);
    res.status(200).json({ ISBN: value.isbn, CopyNo: value.copyNo, Status: "M" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
}

async function returnCopy(req, res) {
  const { error, value } = copyParamsSchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const available = await bookCopyModel.checkAvailable(value.isbn, value.copyNo);
    if (available === null) return res.status(404).json({ error: "Not found" });
    if (available === true) {
      return res.status(409).json({ error: "Copy is not rented" });
    }

    await bookCopyModel.markReturned(value.isbn, value.copyNo);
    res.status(200).json({ ISBN: value.isbn, CopyNo: value.copyNo, Status: "D" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
}

async function deleteBookCopy(req, res) {
    const { error, value } = copyParamsSchema.validate(req.params);
    if (error) return res.status(400).json({error: error.details[0].message});

    try {
        const deleted = await bookCopyModel.deleteCopy(value.isbn, value.copyNo);
        if (deleted === null) return res.status(404).json({ error: "Not found" });
        return res.status(204).send();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database error" });
    }
}

module.exports = { getBookCopies, createCopy, rentCopy, returnCopy, deleteBookCopy };