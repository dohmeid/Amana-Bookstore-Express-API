//creates express.Router() instances to define the API routes and connect them to the controller logic.
const express = require('express');
const router = express.Router();
const { getAllBooks, getBooksByDateRange, getTop10RatedBooks, getFeaturedBooks, getBookById, addNewBook } = require('../controllers/bookController');
const { getReviewsForBook, addNewReview } = require('../controllers/reviewController');
const isAuthenticated = require('../middleware/isAuthenticated');

// Special routes first
router.get('/range', getBooksByDateRange);
router.get('/top-rated', getTop10RatedBooks);
router.get('/featured', getFeaturedBooks);

// General book routes
router.route('/')
    .get(getAllBooks) //home page displays all books
    .post(isAuthenticated, addNewBook);

router.route('/:id')
    .get(getBookById);

router.route('/:id/reviews')
    .get(getReviewsForBook)
    .post(isAuthenticated, addNewReview);

module.exports = router;