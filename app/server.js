const express = require('express');
const fsPromises = require('fs').promises; //promises-based File System module
const path = require('path');     //path module - used for handling file paths
const morgan = require('morgan'); //morgan - the logging middleware

const { books } = require('./data/books.json');
const { reviews } = require('./data/reviews.json');
const SECRET_API_KEY = "secret-api-key"; //mock api key

const app = express();    //initialize an Express application
app.use(express.json());  //middleware to parse JSON bodies (needed for POST requests)

//create a write stream to the log file in append mode
const accessLogStream = require('fs').createWriteStream(path.join(__dirname, 'logging', 'log.txt'), { flags: 'a' });
app.use(morgan('combined', { stream: accessLogStream })); //use Morgan to log all requests to the file


//********************GET ROUTES**************************/
//0. Home route
app.get("/", (request, response) => {
  response.json({ message: 'Welcome to the Amana Bookstore API!' });
});

//1. get all books
app.get('/books', (request, response) => {
  response.json(books);
});

//2. get every book that was published between a date range
app.get(`/books/range`, (request, response) => {
  const { startDate, endDate } = request.query;

  //validate that both query parameters are present
  if (!startDate || !endDate) {
    return response.status(400).json({ message: 'Please provide both startDate and endDate query parameters in YYYY-MM-DD format.' });
  }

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
});

//3. get the top 10 rated books (determined by multiplying the rating by the number of reviews)
app.get(`/books/top-rated`, (request, response) => {
  const booksCopy = [...books]; //shallow copy to avoid modifying the original array
  const sortedBooks = booksCopy.sort((b1, b2) => {
    const score1 = (b1.rating || 0) * (b1.reviewCount || 0);
    const score2 = (b2.rating || 0) * (b2.reviewCount || 0);
    return score2 - score1;
  });

  const top10 = sortedBooks.slice(0, 10);
  response.json(top10);
});

//4. get the books with the featured tag set to be true
app.get(`/books/featured`, (request, response) => {
  const featuredBooks = books.filter(book => book.featured === true);
  response.json(featuredBooks);
});

//5. get a list of all reviews related to a certain book
app.get(`/books/:id/reviews`, (request, response) => {
  const { id } = request.params; // extract id from the URL parameters
  const bookExists = books.some(book => book.id === id);
  if (!bookExists)
    return response.status(404).json({ message: `Book with id ${id} not found.` });

  const bookReviews = reviews.filter(review => review.bookId === id);
  response.json(bookReviews);
});

//6. get a single book by ID
app.get(`/books/:id`, (request, response) => {
  //note: the colon : tells Express that id is a dynamic parameter that will be part of the URL.
  const { id } = request.params; // extract id from the URL parameters
  const book = books.find(book => book.id === id);
  if (book)
    response.json(book);
  else
    response.status(404).json({ message: `book with id ${id} not found` });
});


//********************Authentication Middleware**************************/
//to restrict who can make POST requests to only users you have designated as authenticated
const isAuthenticated = (request, response, next) => {
  const apiKey = request.headers['authorization']; //check 'authorization' header

  if (apiKey && apiKey === `Bearer ${SECRET_API_KEY}`)
    next(); //if the key is valid, proceed to the route handler
  else
    response.status(401).json({ message: 'Unauthorized. A valid API key is required.' });
};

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


//********************POST routes**************************/
//1. add a new book
app.post(`/books`, isAuthenticated, async (request, response) => {
  const { title, author, description, price, isbn, datePublished,
    pages, language, publisher, rating, reviewCount, inStock, featured } = request.body;

  try {
    if (!title || !author || !datePublished) {
      return response.status(400).json({ message: 'Missing required fields: title, author, datePublished.' });
    }

    const newBook = {
      id: `${Date.now()}`,
      title, author, description, price, isbn, datePublished, pages, language, publisher,
      rating: rating || 0,
      reviewCount: reviewCount || 0,
      inStock: inStock,
      featured: featured,
    };

    books.push(newBook);
    //write the updated books array back to the file
    const booksPath = path.join(__dirname, 'data', 'books.json');
    await writeDataToFile(booksPath, { books });

    response.status(201).json(newBook);
  } catch (error) {
    response.status(500).json({ message: 'Internal Server Error: Could not save the book.' });
  }
});

//2. add a new review 
app.post(`/books/:id/reviews`, isAuthenticated, async (request, response) => {
  const { id: bookIdParam } = request.params;
  const { author, rating, title, comment, timestamp, verified } = request.body;

  try {
    const bookExists = books.some(book => book.id === bookIdParam);

    if (!bookExists) {
      return response.status(404).json({ message: `Book with id ${bookIdParam} not found.` });
    }

    if (typeof rating !== 'number' || !comment) {
      return response.status(400).json({ message: 'Missing required fields: rating (must be a number), comment.' });
    }

    const newReview = {
      id: `${Date.now()}`,
      bookId: bookIdParam,
      author,
      rating,
      title,
      comment,
      timestamp: timestamp || new Date().toISOString(), //default to current time
      verified: verified ?? false,
    };

    reviews.push(newReview);

    const reviewsPath = path.join(__dirname, 'data', 'reviews.json');
    await writeDataToFile(reviewsPath, { reviews });

    response.status(201).json(newReview);
  } catch (error) {
    response.status(500).json({ message: 'Internal Server Error: Could not save the review.' });
  }
});


//******************************************************/
// Handle 404 errors (any other route)
app.use((request, response) => {
  response.status(404).json({ message: 'Error: Not Found. The requested resource could not be found on this server.' });
});

// Define the port the server will listen on
const PORT = process.env.PORT || 3000; // Use the environment variable PORT or default to 3000
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`); // Log a message when the server starts
});