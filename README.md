<div align="center">

# Amana Bookstore Express API

A comprehensive Express.js REST API for the Amana Bookstore, a specialized academic bookstore focusing on science and educational texts.

[![Node.js CI](https://img.shields.io/badge/node-18%2B-green.svg)](https://nodejs.org/en/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)
[![Built with: Express.js](https://img.shields.io/badge/Built_with-Express.js-red)](http://expressjs.com/)

</div>

## 📚 Project Overview

This repository contains a functional Node.js REST API built with Express. It serves data for the Amana Bookstore, an academic bookseller specializing in high-quality scientific and educational publications. The API provides endpoints for browsing books, managing inventory, and handling customer reviews.

---

## ✨ Features

- **RESTful API**: Clean, predictable endpoints for interacting with bookstore data.
- **Book Catalog**: Full CRUD (Create, Read) functionality for books.
- **Specialized Queries**: Dedicated routes to find featured books, top-rated books, and books within a date range.
- **Review System**: Read and add reviews for specific books.
- **Middleware**: Includes authentication stubs and request logging with Morgan.
- **File-Based Data**: Uses local JSON files as a simple database, with functions to persist new data.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher is recommended)
- npm (comes bundled with Node.js)

### Installation & Setup
1.  **Clone the repository:**
    ```bash
    git clone https://github.com/dohmeid/Amana-Bookstore-Express-API.git
    cd Amana-Bookstore-Express-API
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Run the server:**
    ```bash
    npm start
    ```
The API will be running on `http://localhost:3000`.

---

## 🛰️ API Endpoints

All book-related endpoints are prefixed with `/books`.

| Method | Endpoint                    | Description                                                              | Auth Required |
| :----- | :-------------------------- | :----------------------------------------------------------------------- | :-----------: |
| `GET`  | `/`                         | Get a welcome message for the API root.                                  |      No       |
| `GET`  | `/books`                    | Get a list of all books in the catalog.                                  |      No       |
| `POST` | `/books`                    | Add a new book to the catalog.                                           |      Yes      |
| `GET`  | `/books/featured`           | Get a list of all featured books.                                        |      No       |
| `GET`  | `/books/top-rated`          | Get the top 10 rated books.                                              |      No       |
| `GET`  | `/books/range`              | Get books published within a date range. (e.g., `?startDate=...&endDate=...`) |      No       |
| `GET`  | `/books/:id`                | Get a single book by its unique ID.                                      |      No       |
| `GET`  | `/books/:id/reviews`        | Get all reviews for a specific book.                                     |      No       |
| `POST` | `/books/:id/reviews`        | Add a new review for a specific book.                                    |      Yes      |

---

## 🛠️ Project Structure

```sh
Amana-Bookstore-Express-API/
├── app/
│   ├── controllers/      # Contains business logic for endpoints
│   ├── data/             # JSON files acting as the database
│   ├── logging/          # Stores log files
│   ├── middleware/       # Custom middleware (e.g., authentication)
│   └── routes/           # Defines the API routes
├── package.json
├── README.md
└── server.js             # Express server entry point
```

---

## 💡 Future Enhancements

- **Full CRUD**: Implement `PUT` and `DELETE` operations for books and reviews.
- **Database Integration**: Migrate from JSON files to a robust database like MongoDB or PostgreSQL.
- **Robust Authentication**: Flesh out the `isAuthenticated` middleware with a real authentication strategy (e.g., JWT).
- **API Documentation**: Generate and host API documentation using tools like Swagger or Postman.
- **Testing**: Add a testing framework (like Jest or Mocha) for unit and integration tests.
- **Deployment**: Containerize the application with Docker and configure for production deployment.

---

## License

This project is licensed under the ISC License.