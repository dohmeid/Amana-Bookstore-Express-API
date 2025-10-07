// filepath: /amana-bookstore-express-api/amana-bookstore-express-api/src/routes/index.js

const express = require('express');
const router = express.Router();
const { getBooks, getBookById } = require('../controllers/index');

// Define the route for getting all books
router.get('/books', getBooks);

// Define the route for getting a book by ID
router.get('/books/:id', getBookById);

// Export the router to be used in the server
module.exports = router;