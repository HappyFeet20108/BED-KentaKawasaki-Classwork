const sql = require("mssql");
const dbConfig = require("../dbConfig.js");

async function getAllBooks(isbn = null, title = null) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);

        const request = connection.request();
        let query = "SELECT * FROM Book";

        if (isbn) {
            request.input("isbn", sql.Char(10), isbn);
            query += " WHERE ISBN = @isbn";
        }
        else if (title) {
            request.input("title", sql.VarChar(200), `%${title}%`);
            query += " WHERE Title LIKE @title"
        }
        const result = await request.query(query);
        if (isbn) {
            return result.recordset[0] || null;
        }
        if (title) {
            return result.recordset || []
        }
        if (result.recordset.length === 0) return null;
        return result.recordset;
    } finally {
        if (connection) await connection.close();
    }
}

async function createBook(isbn, title, yearPublish, publisherId, bookCat, authorId) {
    let connection;
    let transaction;
    try {
        connection = await sql.connect(dbConfig);
        transaction = new sql.Transaction(connection);
        await transaction.begin();

        const bookResult = await transaction.request()
        .input("isbn", sql.Char(10), isbn)
        .input("title", sql.VarChar(200), title)
        .input("yearPublish", sql.Char(4), yearPublish)
        .input("publisherId", sql.SmallInt, publisherId)
        .input("bookCat", sql.Char(2), bookCat)
        .query(
            `INSERT INTO Book (ISBN, Title, YearPublish, PublisherID, BookCat)
            OUTPUT INSERTED.*
            VALUES (@isbn, @title, @yearPublish, @publisherId, @bookCat)`);

        const bookAuthorResult = await transaction.request()
        .input("isbn", sql.Char(10), isbn)
        .input("authorId", sql.SmallInt, authorId)
        .query(`
            INSERT INTO BookAuthor (ISBN, AuthorID)
            OUTPUT INSERTED.*
            VALUES (@isbn, @authorId)`);
        await transaction.commit();
        if (!bookResult || !bookAuthorResult) return null;
        return {
            book: bookResult.recordset[0],
            bookAuthor: bookAuthorResult.recordset[0]
        }
    } catch (err) {
        if (transaction) {
            try {
                await transaction.rollback();
            } catch (rollbackErr) {
                console.error(rollbackErr);
            }
        }
        throw err;
    } finally {
        if (connection) await connection.close();
    }
}

module.exports = { getAllBooks, createBook }