const express = require("express");
const bookCopyController = require("./controllers/bookCopyController.js");

const app = express();
app.use(express.json());

app.put("/books/:isbn/copies/:copyNo/rent", bookCopyController.rentCopy);
app.put("/books/:isbn/copies/:copyNo/return", bookCopyController.returnCopy);


app.listen(3000, () => {
  console.log("Listening on port 3000");
});
