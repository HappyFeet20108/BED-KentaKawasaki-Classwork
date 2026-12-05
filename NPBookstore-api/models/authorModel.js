const sql = require("mssql");
const dbConfig = require("../dbConfig.js");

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

module.exports = { getAuthorById };