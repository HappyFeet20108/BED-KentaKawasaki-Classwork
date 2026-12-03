const express = require("express");
const bookCopyController = require("./controllers/bookCopyController.js");
const bookController = require("./controllers/bookController.js");

const app = express();
app.use(express.json());

app.get("/books", bookController.getAllBooks);
app.get("/books/:isbn", bookController.getBookByIsbn);
app.post("/books", bookController.createBook);

app.get("/books/:isbn/copies/:copyNo", bookCopyController.rentCopy);
app.put("/books/:isbn/copies/:copyNo/rent", bookCopyController.rentCopy);
app.put("/books/:isbn/copies/:copyNo/return", bookCopyController.returnCopy);


app.listen(3000, () => {
  console.log("Listening on port 3000");
});
