# Verto Inventory API

A RESTful API for inventory management built with Node.js, Express, and MySQL.

## Introduction

This is a backend-heavy REST API for an Inventory Management System, built with Node.js, Express, and MySQL. It provides a complete set of endpoints to manage products and their stock levels, featuring robust business logic to ensure data integrity.

## Overview

The primary goal of this project is to create a reliable and scalable API to track products in a warehouse. The application supports full CRUD (Create, Read, Update, Delete) operations for products. The core of the system lies in its transactional inventory logic, which allows for safely increasing and decreasing stock quantities while preventing stock levels from ever falling below zero. This ensures that all stock operations are atomic and reliable, even under concurrent requests. The API also includes bonus features like a low-stock reporting endpoint and a conceptual framework for unit testing the business logic.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [License](#license)

## Features

- Create, read, update, and delete products
- Increase and decrease product stock quantities
- Monitor low stock items based on configurable thresholds
- Transactional stock updates to prevent race conditions
- Comprehensive error handling
- RESTful API design

## Technologies Used

- [Node.js](https://nodejs.org/) - JavaScript runtime environment
- [Express.js](https://expressjs.com/) - Web framework for Node.js
- [MySQL2](https://github.com/sidorares/node-mysql2) - MySQL client for Node.js
- [dotenv](https://github.com/motdotla/dotenv) - Environment variable loader
- [Jest](https://jestjs.io/) - Testing framework
- [Nodemon](https://nodemon.io/) - Development server with auto-restart

## Prerequisites

Before you begin, ensure you have met the following requirements:

- Node.js (version 14 or higher)
- MySQL database server
- npm (comes with Node.js)

## Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   ```
2. Navigate to the project directory:

   ```bash
   cd verto_inventory_api
   ```
3. Install dependencies:

   ```bash
   npm install
   ```

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
DB_HOST=localhost
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_NAME=your_database_name
PORT=3000
```

Replace the values with your actual database credentials.

## Database Setup

Create a MySQL database and run the following SQL script to set up the products table:

```sql
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  stock_quantity INT DEFAULT 0,
  low_stock_threshold INT DEFAULT 10,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## Running the Application

To start the development server with nodemon (auto-restart on file changes):

```bash
npm start
```

To start the server normally:

```bash
node index.js
```

The server will start on port 3000 or the port specified in your `.env` file.

## API Endpoints

### Test Endpoints

- `GET /` - Health check endpoint
- `GET /test-db` - Test database connection

### Product Management

- `POST /products` - Create a new product

  Request Body:
  ```json
  {
    "name": "Gaming Keyboard",
    "description": "A mechanical keyboard with RGB lighting.",
    "stock_quantity": 75,
    "low_stock_threshold": 10
  }
  ```
  
  Success Response (201 Created):
  ```json
  {
    "message": "Product created successfully!",
    "productId": 4
  }
  ```

- `GET /products` - Get all products

  Success Response (200 OK):
  ```json
  [
    {
      "id": 1,
      "name": "Gaming Keyboard",
      "description": "A mechanical keyboard with RGB lighting.",
      "stock_quantity": 75,
      "low_stock_threshold": 10,
      "created_at": "2023-05-15T10:30:00.000Z",
      "updated_at": "2023-05-15T10:30:00.000Z"
    }
  ]
  ```

- `GET /products/:id` - Get a specific product by ID

  Success Response (200 OK):
  ```json
  {
    "id": 1,
    "name": "Gaming Keyboard",
    "description": "A mechanical keyboard with RGB lighting.",
    "stock_quantity": 75,
    "low_stock_threshold": 10,
    "created_at": "2023-05-15T10:30:00.000Z",
    "updated_at": "2023-05-15T10:30:00.000Z"
  }
  ```

- `PUT /products/:id` - Update a product's details

  Request Body:
  ```json
  {
    "name": "Mechanical Gaming Keyboard",
    "description": "An upgraded mechanical keyboard with RGB lighting and extra macro keys.",
    "low_stock_threshold": 5
  }
  ```
  
  Success Response (200 OK):
  ```json
  {
    "message": "Product with ID 1 updated."
  }
  ```

- `DELETE /products/:id` - Delete a product

  Success Response (204 No Content)

### Stock Management

- `POST /products/:id/increase` - Increase a product's stock

  Request Body:
  ```json
  {
    "quantity": 10
  }
  ```
  
  Success Response (200 OK):
  ```json
  {
    "message": "Stock increased successfully."
  }
  ```

- `POST /products/:id/decrease` - Decrease a product's stock

  Request Body:
  ```json
  {
    "quantity": 5
  }
  ```
  
  Success Response (200 OK):
  ```json
  {
    "message": "Stock decreased successfully."
  }
  ```

### Low Stock Monitoring

- `GET /products/low-stock` - Get products below their stock threshold

  Success Response (200 OK):
  ```json
  [
    {
      "id": 2,
      "name": "Wireless Mouse",
      "stock_quantity": 3,
      "low_stock_threshold": 10
    }
  ]
  ```

## Testing

Run the test suite with:

```bash
npm test
```

## Conclusion

This Inventory Management API demonstrates a solid foundation for building robust backend systems with Node.js and MySQL. Its transactional approach to inventory management ensures data integrity even in high-concurrency environments. The modular design and comprehensive error handling make it suitable for production use with minimal adjustments.

While the current implementation focuses on core inventory functionality, it can be easily extended with features like user authentication, order management, supplier tracking, and more complex reporting capabilities.
