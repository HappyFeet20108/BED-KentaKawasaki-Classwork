const express = require("express");
const bookController = require("./controllers/bookController");
const bookCopyController = require("./controllers/bookCopyController");
const authorController = require("./controllers/authorController");

const app = express();
app.use(express.json());

app.get("/books", bookController.getAllBooks);
app.get("/books/:isbn", bookController.getBookByIsbn);
app.post("/books", bookController.createBook);

app.get("/books/:isbn/copies/:copyNo", bookCopyController.getBookCopy);
app.post("/books/:isbn/copies", bookCopyController.createCopy);
app.delete("/books/:isbn/copies/:copyNo", bookCopyController.deleteBookCopy);
app.put("/books/:isbn/copies/:copyNo/rent", bookCopyController.rentCopy);
app.put("/books/:isbn/copies/:copyNo/return", bookCopyController.returnCopy);

app.get("/authors", authorController.getAllAuthors);
app.get("/authors/:id", authorController.getAuthorById);
app.post("/authors", authorController.createAuthor);
app.put("/authors/:id", authorController.updateAuthor);
app.delete("/authors/:id", authorController.deleteAuthor);

app.listen(3000, () => {
  console.log("Listening on port 3000");
});