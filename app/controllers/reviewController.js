//This file will contain all the business logic for your review-related endpoints.
const fsPromises = require('fs').promises; //promises-based File System module
const path = require('path');     //path module - used for handling file paths
const { books } = require('./../data/books.json');
const { reviews } = require('./../data/reviews.json');

//helper function - to asynchronously write data to a JSON file
const writeDataToFile = async (filePath, data) => {
    try {
        //asynchronously write the file. The 'null, 2' arguments format the JSON for readability.
        await fsPromises.writeFile(filePath, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error writing to file:', error);
        throw error;
    }
};

exports.getReviewsForBook = (request, response) => {
    const { id } = request.params; // extract id from the URL parameters
    const bookExists = books.some(book => book.id === id);
    if (!bookExists)
        return response.status(404).json({ message: `Book with id ${id} not found.` });

    const bookReviews = reviews.filter(review => review.bookId === id);
    response.json(bookReviews);
};

exports.addNewReview = async (request, response) => {
    const { id: bookIdParam } = request.params;
    const { author, rating, title, comment, timestamp, verified } = request.body;

    try {
        if (!books.some(book => book.id === bookIdParam)) {
            return response.status(404).json({ message: `Book with id ${bookIdParam} not found.` });
        }

        if (typeof rating !== 'number' || !comment) {
            return response.status(400).json({ message: 'Missing required fields: rating (must be a number), comment.' });
        }

        const newReview = { id: `${Date.now()}`, bookId: bookIdParam, author, rating, title, comment, timestamp: timestamp || new Date().toISOString(), verified: verified ?? false };

        const updatedReviews = { reviews: [...reviews, newReview] };
        const reviewsPath = path.join(__dirname, '..', 'data', 'reviews.json');
        await writeDataToFile(reviewsPath, updatedReviews);

        response.status(201).json(newReview);
    } catch (error) {
        response.status(500).json({ message: 'Internal Server Error: Could not save the review.' });
    }
};
