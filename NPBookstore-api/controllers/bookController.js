const Joi = require('joi');
const bookModel = require("../models/bookModel");
const copySchema = Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).required()
})

async function getAllBooks(req, res) {
    try {
        const books = await bookModel.getAllBooks();
        if (books === null) return res.status(404).json({ error: "Not found"});
        res.status(200).json({books})
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database error"});
    }
}

async function getBookByIsbn(req, res) {
    const { error, value } = copySchema.validate(req.params);
    if (error) return res.status(400).json({ error: error.details[0].message });
    try {
        const book = await bookModel.getBookByIsbn(value.isbn);
        if (book === null) return res.status(404).json({ error: "Not found"});
        res.status(200).json({books})
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database error"});
    }
}

module.exports = { getAllBooks, getBookByIsbn }