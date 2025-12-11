const booksTable = require("../models/book.model");
const db = require("../db");
const { sql } = require("drizzle-orm");
const { eq,ilike} = require("drizzle-orm");
const authorsTable = require("../models/author.model");

// GET /api/books
exports.getAllBooks = async function (req, res) {
  try {
    const search = req.query.search; // <-- THIS WAS MISSING

    // If search exists → full-text search
    if (search) {
      const books = await db
        .select()
        .from(booksTable)
        .where(ilike(booksTable.title, `%${search}%`));

      return res.json(books);
    }

    // Otherwise return all books
    const books = await db.select().from(booksTable);
    return res.json(books);

  } catch (err) {
    console.error("Error fetching books:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
// GET /api/books/:id
exports.getBookById = async function (req, res) {
  const id = req.params.id;

  const [book] = await db
    .select()
    .from(booksTable)
    .where((table) => eq(table.id, id))
    .leftJoin(authorsTable, eq(booksTable.authorId, authorsTable.id))
    .limit(1);

  if (!book) {
    return res
      .status(404)
      .json({ error: `Book with id ${id} does not exists!` });
  }

  return res.json(book);
};

// POST /api/books
exports.createBook = async function (req, res) {
  const { title, description, authorId } = req.body;

  if (!title || title.trim() === "") {
    return res.status(400).json({ error: "title is required" });
  }

  try {
    const [inserted] = await db
      .insert(booksTable)
      .values({
        title,
        description: description || null,
        authorId: authorId || null,
      })
      .returning({
        id: booksTable.id,
      });

    return res.status(201).json({
      message: "Book created successfully",
      id: inserted.id,
    });
  } catch (err) {
    console.error("Error creating book:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// DELETE /api/books/:id
exports.deleteBookById = async function (req, res) {
  const id = req.params.id;

  try {
    const deleted = await db
      .delete(booksTable)
      .where(eq(booksTable.id, id))
      .returning();

    if (deleted.length === 0) {
      return res.status(404).json({ error: "Book not found" });
    }

    return res.json({ message: "Book deleted successfully" });
  } catch (err) {
    console.error("Error deleting book:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
