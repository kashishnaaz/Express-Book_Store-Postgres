const express = require("express");
const authorsTable = require("../models/author.model");
const db = require("../db");
const booksTable = require("../models/book.model");
const { eq } = require("drizzle-orm");

const router = express.Router();

// GET /authors
router.get("/", async (req, res) => {
  const authors = await db.select().from(authorsTable);
  return res.json(authors);
});
//get books by author id
router.get('/:id/books', async (req, res) => {
  const authorId = req.params.id;

  const books = await db
    .select()
    .from(booksTable)
    .where(eq(booksTable.authorId, authorId));

  return res.json(books);
});
// GET /authors/:id
router.get("/:id", async (req, res) => {
  const [author] = await db
    .select()
    .from(authorsTable)
    .where(eq(authorsTable.id, req.params.id));

  if (!author) {
    return res
      .status(404)
      .json({ error: `Author with ID ${req.params.id} does not exists!` });
  }

  return res.json(author);
});

// POST /authors
router.post("/", async (req, res) => {
  const { firstName, lastName, email } = req.body;

  const [result] = await db
    .insert(authorsTable)
    .values({
      firstName,
      lastName,
      email,
    })
    .returning({ id: authorsTable.id });

  return res.json({ message: "Author has been created", id: result.id });
});

router.get('/:id/books', async (req, res) => {
  const authorId = req.params.id;

  const books = await db
    .select()
    .from(booksTable)
    .where(eq(booksTable.authorId, authorId));

  return res.json(books);
});

module.exports = router;
