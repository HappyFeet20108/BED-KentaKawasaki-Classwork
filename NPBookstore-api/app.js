const express = require("express");
const bookCopyController = require("./controllers/bookCopyController.js");
const bookController = require("./controllers/bookController.js");

const app = express();
app.use(express.json());

// Book routes
app.get("/books", bookController.getAllBooks);
app.get("/books/:isbn", bookController.getBookByIsbn);
app.post("/books", bookController.createBook);

// BookCopy routes
app.get("/books/:isbn/copies/:copyNo", bookCopyController.getBookCopies);
app.post("/books/:isbn/copies", bookCopyController.createCopy);
app.put("/books/:isbn/copies/:copyNo/rent", bookCopyController.rentCopy);
app.put("/books/:isbn/copies/:copyNo/return", bookCopyController.returnCopy);
app.delete("/books/:isbn/copies/:copyNo", bookCopyController.deleteBookCopy);

app.listen(3000, () => {
  console.log("Listening on port 3000");
});