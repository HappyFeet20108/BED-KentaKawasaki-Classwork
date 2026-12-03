const Joi = require('joi');
const bookModel = require("../models/bookModel");

const bookQuerySchema = Joi.object({
  title: Joi.string().max(200).optional()
});

const bookParamsSchema = Joi.object({
  isbn: Joi.string().length(10).required()
});

const bookBodySchema = Joi.object({
    isbn: Joi.string().length(10).required(),
    title: Joi.string().max(200).optional(),
    yearPublish: Joi.string().length(4).required(),
    publisherId: Joi.number().min(1).optional(),
    bookCat: Joi.string().length(2).optional().allow(null),
    authorId: Joi.number().min(1).optional()
})

async function getAllBooks(req, res) {
    const { error, value } = bookQuerySchema.validate(req.query);
    if (error) return res.status(400).json({ error: error.details[0].message });
    try {
        const books = await bookModel.getAllBooks(null, value.title);
        if (books === null) return res.status(404).json({ error: "Not found"});
        res.status(200).json({books})
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database error"});
    }
}

async function getBookByIsbn(req, res) {
    const { error, value } = bookParamsSchema.validate(req.params);
    if (error) return res.status(400).json({ error: error.details[0].message });
    try {
        const book = await bookModel.getAllBooks(value.isbn);
        if (book === null) return res.status(404).json({ error: "Not found"});
        res.status(200).json({book});
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database error"});
    }
}

async function createBook(req, res) {
    const { error, value } = bookBodySchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });
    try {
        const book = await bookModel.createBook(value.isbn, value.title, value.yearPublish, value.publisherId, value.bookCat, value.authorId);
        if (book === null) res.status(404).json({ error: "Not found" });
        res.status(201).json({book});
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database error" });
    }
}

module.exports = { getAllBooks, getBookByIsbn, createBook }