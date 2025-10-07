const express = require('express'); // Import the Express library
const { books } = require('./data/books.json');
const { reviews } = require('./data/reviews.json');

const fsPromises = require('fs').promises; // Import the promises-based File System module
const fs = require('fs'); // Import the standard File System module for streams
const path = require('path'); // Import the path module for handling file paths
const morgan = require('morgan'); // Import the Morgan logging middleware


const app = express(); // Initialize an Express application
app.use(express.json()); // Middleware to parse JSON bodies. This is needed for POST requests.

// Create a write stream to the log file in append mode
const accessLogStream = fs.createWriteStream(path.join(__dirname, './logging/log.txt'), { flags: 'a' });
app.use(morgan('combined', { stream: accessLogStream })); // Use Morgan to log all requests to the file


//********************GET routes**************************/
//0. Home route
app.get("/", (request, response) => {
  response.json({ message: 'Welcome to the Amana Bookstore API!' });
});

//1. displaying all books in the catalogue
app.get('/books', (request, response) => {
  response.json(books);
});

//3. displaying every book that was published between a date range
app.get(`/books/range`, (request, response) => {
  const { startDate, endDate } = request.query;

  // validate that both query parameters are present
  if (!startDate || !endDate) {
    return response.status(400).json({ message: 'Please provide both startDate and endDate query parameters in YYYY-MM-DD format.' });
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  // Validate that the created dates are valid
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return response.status(400).json({ message: 'Invalid date format. Please use YYYY-MM-DD.' });
  }


  const filteredBooks = books.filter((book) => {
    const date = new Date(book.datePublished);
    return date >= start && date <= end;
  });

  response.json(filteredBooks);
});

//4. Create a GET route to display the top 10 rated books (determined by multiplying the rating by the number of reviews)
app.get(`/books/top-rated`, (request, response) => {
  const booksCopy = [...books];
  const sortedBooks = booksCopy.sort((b1, b2) => {
    return (b2.rating * b2.reviewCount) - (b1.rating * b1.reviewCount);
  });

  const top10 = sortedBooks.slice(0, 10);
  response.json(top10);
});

//5. Create a GET route for displaying the books with the featured tag set to be true
app.get(`/books/featured`, (request, response) => {
  const featuredBooks = books.filter(book => book.featured === true);
  response.json(featuredBooks);
});

//6. Create a GET route that allows the user to enter a book ID and receive a list of all reviews related to this book
app.get(`/books/:id/reviews`, (request, response) => {
  const { id } = request.params; // extract id from the URL parameters
  const bookReviews = reviews.filter(review => review.bookId === id);
  const bookExists = books.some(book => book.id === id);
  if (bookExists && bookReviews)
    response.json(bookReviews);
  else if (bookExists)
    response.json({ message: `Book with id ${id} has no reviews.` });
  else
    response.status(404).json({ message: `Book with id ${id} not found.` });
});

//2. displaying a single book in the catalogue (specified by ID)
//The colon : tells Express that id is a dynamic parameter that will be part of the URL.
app.get(`/books/:id`, (request, response) => {
  const { id } = request.params; // Extract id from the URL parameters
  const book = books.find(book => book.id === id);
  if (book)
    response.json(book);
  else
    response.status(404).json({ message: `book with id ${id} not found` });
});


//********************POST routes**************************/

//3.Bonus Challenge: Create a way to *restrict* who can make POST requests to only users you have designated as authenticated
//********************Authentication Middleware**************************/
const isAuthenticated = (request, response, next) => {
  const apiKey = request.headers['authorization']; // Check for an 'authorization' header
  const SECRET_API_KEY = "secret-api-key"; // In a real app, use environment variables!

  if (apiKey && apiKey === SECRET_API_KEY) {
    next(); // If the key is valid, proceed to the route handler
  } else {
    response.status(401).json({ message: 'Unauthorized. A valid API key is required.' });
  }
};

// Helper function to asynchronously write data to a JSON file
const writeDataToFile = async (filePath, data) => {
  try {
    // Asynchronously write the file. The 'null, 2' arguments format the JSON for readability.
    //await fs.writeFile(filePath, JSON.stringify(data, null, 2));
    await fsPromises.writeFile(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    // Log the error and re-throw it to be caught by the route handler
    console.error('Error writing to file:', error);
    throw error;
  }
};

//1.Create a POST route that allows you to send a new book into the catalogue. You can test this using a free program like [Postman](https://www.postman.com)
app.post(`/books`, isAuthenticated, async (request, response) => {
  const { title, author, description, price, isbn, datePublished,
    pages, language, publisher, rating, reviewCount, inStock, featured } = request.body;

  try {
    // Basic validation
    if (!title || !author || !datePublished) {
      return response.status(400).json({ message: 'Missing required fields: title, author, datePublished.' });
    }

    const newBook = {
      id: `book-${Date.now()}-${Math.random()}`,// Simple unique ID generation
      title, author, description, price, isbn, datePublished, pages, language, publisher,
      rating: rating || 0,
      reviewCount: reviewCount || 0,
      inStock: inStock ?? false, // Use nullish coalescing for better boolean handling
      featured: featured ?? false,
    };

    books.push(newBook);
    // Asynchronously write the updated books array back to the file
    await writeDataToFile('./app/data/books.json', { books });

    response.status(201).json(newBook);
  } catch (error) {
    response.status(500).json({ message: 'Internal Server Error: Could not save the book.' });
  }
});


//2.Create a POST route that allows you to send a new review into the catalogue
app.post(`/books/:id/reviews`, isAuthenticated, async (request, response) => {
  const { id: bookIdParam } = request.params;
  const { author, rating, title, comment, timestamp, verified } = request.body;

  try {
    // Check if the book exists using the ID from the URL parameter
    const bookExists = books.some(book => book.id === bookIdParam);
    if (!bookExists) {
      return response.status(404).json({ message: `Book with id ${bookIdParam} not found.` });
    }

    // Basic validation
    if (typeof rating !== 'number' || !comment) {
      return response.status(400).json({ message: 'Missing required fields: rating (must be a number), comment.' });
    }

    const newReview = {
      id: `review-${Date.now()}-${Math.random()}`,// Simple unique ID generation
      bookId: bookIdParam, // Use the ID from the URL parameter
      author,
      rating,
      title,
      comment,
      timestamp: timestamp || new Date().toISOString(), // Default to current time
      verified: verified ?? false,
    };

    reviews.push(newReview);
    // Asynchronously write the updated reviews array back to the file
    await writeDataToFile('./app/data/reviews.json', { reviews });

    response.status(201).json(newReview);
  } catch (error) {
    response.status(500).json({ message: 'Internal Server Error: Could not save the review.' });
  }
});






// Handle 404 errors (any other route)
app.use((request, response) => {
  response.status(404).json({ error: 'Not Found', message: 'The requested resource could not be found.' });
});

// Define the port the server will listen on
const PORT = process.env.PORT || 3000; // Use the environment variable PORT or default to 3000
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`); // Log a message when the server starts
});