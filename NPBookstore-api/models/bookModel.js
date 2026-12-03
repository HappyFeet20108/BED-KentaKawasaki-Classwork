const sql = require("mssql");
const dbConfig = require("../dbConfig.js");

async function getAllBooks() {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
        .query(`SELECT * FROM Book`);
        if (result.recordset.length === 0) return null;
        return result.recordset;
    } finally {
        if (connection) await connection.close();
    }
}

async function getBookByIsbn(isbn) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
        .input("isbn", sql.char(10), isbn)
        .query(`SELECT * FROM Book WHERE ISBN = @isbn`);
        if (result.recordset.length === 0) return null;
        return result.recordset;
    } finally {
        if (connection) await connection.close();
    }
}

module.exports = { getAllBooks, getBookByIsbn }