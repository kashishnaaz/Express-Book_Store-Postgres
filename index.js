require("dotenv/config");
const express = require('express');

const { loggerMiddleware } = require('./middlewares/logger');

const bookRouter = require('./routes/book.routes');
const authorRoute = require('./routes/author.routes');
const app = express();
const PORT = 8000;

// Middlewares (Plugins)
app.use(express.json());
app.use(loggerMiddleware);

// Routes
app.use('/books', bookRouter);
app.use('/authors', authorRoute);

app.listen(PORT, () => console.log(`Http server is running on PORT ${PORT}`));
