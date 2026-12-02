const sql = require("mssql");
const dbConfig = require("../dbConfig.js");

async function checkAvailable(isbn, copyNo) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
        .input("isbn", sql.Char(10), isbn)
        .input("copyNo", sql.TinyInt, copyNo)
        .query(`SELECT Status FROM BookCopy
                WHERE ISBN = @isbn
                AND CopyNo = @copyNo`);
        if (result.recordset.length === 0) return null;
        // return null = 404, true = avail, false = unavail
        return result.recordset[0].Status === "D";
    } finally {
        if (connection) await connection.close();
    }
}

async function markRented(isbn, copyNo) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
        .input("isbn", sql.Char(10), isbn)
        .input("copyNo", sql.TinyInt, copyNo)
        .query(`
            UPDATE BookCopy
            SET Status = 'M'
            OUTPUT INSERTED.*
            WHERE ISBN = @isbn AND CopyNo = @copyNo`);
        // return null = 404, true = 200, false = 409, function fail = 500 
        if (result.rowsAffected[0] === 0) return null;
        return result.recordset[0].Status === "M";
    } finally {
        if (connection) await connection.close();
    }
}

async function markReturned(isbn, copyNo) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
        .input("isbn", sql.Char(10), isbn)
        .input("copyNo", sql.TinyInt, copyNo)
        .query(`
            UPDATE BookCopy
            SET Status = 'D'
            OUTPUT INSERTED.*
            WHERE ISBN = @isbn AND CopyNo = @copyNo`);
        // return null = 404, true = 200, false = 409, function fail = 500 
        if (result.rowsAffected[0] === 0) return null;
        return result.recordset[0].Status === "D";
    } finally {
        if (connection) await connection.close();
    }
}

module.exports = {checkAvailable, markRented, markReturned}