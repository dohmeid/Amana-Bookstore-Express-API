//responsible only for setting up the server, loading middleware, and mounting the routers.
const express = require('express');
const path = require('path');     //path module - used for handling file paths
const morgan = require('morgan'); //morgan - the logging middleware
const bookRoutes = require('./routes/bookRoutes');

const app = express();    //initialize an Express application
app.use(express.json());  //middleware to parse JSON bodies (needed for POST requests)

//create a write stream to the log file in append mode
const accessLogStream = require('fs').createWriteStream(path.join(__dirname, 'logging', 'log.txt'), { flags: 'a' });
app.use(morgan('combined', { stream: accessLogStream })); //use Morgan to log all requests to the file

// Home route
app.get("/", (request, response) => {
  response.json({ message: 'Welcome to the Amana Bookstore API!' });
});

// Mount the routers
app.use('/books', bookRoutes);

// Handle 404 errors (any other route)
app.use((request, response) => {
  response.status(404).json({ message: 'Error: Not Found. The requested resource could not be found on this server.' });
});

// Define the port the server will listen on
const PORT = process.env.PORT || 3000; // Use the environment variable PORT or default to 3000
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on http://localhost:${PORT}`); // Log a message when the server starts
});