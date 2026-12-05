const sql = require("mssql");
const dbConfig = require("../dbConfig.js");

async function getAllAuthors() {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .query("SELECT * FROM Author");
    return result.recordset;
  } finally {
    if (connection) await connection.close();
  }
}

async function getAuthorById(id) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input("id", sql.SmallInt, id)
      .query("SELECT * FROM Author WHERE AuthorID = @id");
    return result.recordset[0] || null;
  } finally {
    if (connection) await connection.close();
  }
}

async function createAuthor(authorName) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input("authorName", sql.VarChar(50), authorName)
      .query(`
        INSERT INTO Author (AuthorName)
        OUTPUT INSERTED.*
        VALUES (@authorName)
      `);
    return result.recordset[0];
  } finally {
    if (connection) await connection.close();
  }
}

async function updateAuthor(id, authorName) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input("id", sql.SmallInt, id)
      .input("authorName", sql.VarChar(50), authorName)
      .query(`
        UPDATE Author
        SET AuthorName = @authorName
        OUTPUT INSERTED.*
        WHERE AuthorID = @id
      `);
    return result.recordset[0] || null;
  } finally {
    if (connection) await connection.close();
  }
}

async function deleteAuthor(id) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input("id", sql.SmallInt, id)
      .query(`
        DELETE FROM Author
        WHERE AuthorID = @id
      `);
    return result.rowsAffected[0] > 0;
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = {
  getAllAuthors,
  getAuthorById,
  createAuthor,
  updateAuthor,
  deleteAuthor
};