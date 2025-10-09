//This file will contain all the business logic for your book-related endpoints.
const fsPromises = require('fs').promises; //promises-based File System module
const path = require('path');     //path module - used for handling file paths
const { books } = require('./../data/books.json');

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

const getAllBooks = (request, response) => {
    response.json(books);
};

const getBooksByDateRange = (request, response) => {
    const { startDate, endDate } = request.query;

    //validate that both query parameters are present
    if (!startDate || !endDate)
        return response.status(400).json({ message: 'Please provide both startDate and endDate query parameters in YYYY-MM-DD format.' });

    const start = new Date(startDate);
    const end = new Date(endDate);

    //validate that the created dates are valid
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return response.status(400).json({ message: 'Invalid date format. Please use YYYY-MM-DD.' });
    }

    const filteredBooks = books.filter((book) => {
        const date = new Date(book.datePublished);
        return date >= start && date <= end;
    });

    response.json(filteredBooks);
};

const getTop10RatedBooks = (request, response) => {
    const booksCopy = [...books]; //shallow copy to avoid modifying the original array
    const sortedBooks = booksCopy.sort((b1, b2) => {
        const score1 = (b1.rating || 0) * (b1.reviewCount || 0);
        const score2 = (b2.rating || 0) * (b2.reviewCount || 0);
        return score2 - score1;
    });
    const top10 = sortedBooks.slice(0, 10);
    response.json(top10);
};

const getFeaturedBooks = (request, response) => {
    const featuredBooks = books.filter(book => book.featured === true);
    response.json(featuredBooks);
};

const getBookById = (request, response) => {
    const { id } = request.params; // extract id from the URL parameters
    const book = books.find(book => book.id === id);
    if (book) {
        response.json(book);
    } else {
        response.status(404).json({ message: `Book with id ${id} not found` });
    }
};

const addNewBook = async (request, response) => {
    const { title, author, description, price, isbn, datePublished, pages, language, publisher, rating, reviewCount, inStock, featured } = request.body;
    try {
        if (!title || !author || !datePublished) {
            return response.status(400).json({ message: 'Missing required fields: title, author, datePublished.' });
        }
        const newBook = { id: `${Date.now()}`, title, author, description, price, isbn, datePublished, pages, language, publisher, rating: rating || 0, reviewCount: reviewCount || 0, inStock, featured };

        //write the updated books array back to the file (books.json)
        const updatedBooks = { books: [...books, newBook] };
        const booksPath = path.join(__dirname, '..', 'data', 'books.json');
        await writeDataToFile(booksPath, updatedBooks);

        response.status(201).json(newBook);
    } catch (error) {
        response.status(500).json({ message: 'Internal Server Error: Could not save the book.' });
    }
};

module.exports = {
    getAllBooks,
    getBooksByDateRange,
    getTop10RatedBooks,
    getFeaturedBooks,
    getBookById,
    addNewBook
};