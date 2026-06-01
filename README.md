# Car Rental API

This is a RESTful API for a car rental service built with Node.js, Express, and MongoDB.

## Features

*   **User Management**: Customer registration and login with JWT-based authentication.
*   **Car Management**: Add new cars and list available cars.
*   **Search**: Search for available cars based on a date range.
*   **Reservations**: Create and cancel car reservations.

## Technologies Used

*   **Backend**: Node.js, Express.js
*   **Database**: MongoDB with Mongoose
*   **Authentication**: JSON Web Tokens (JWT)
*   **Password Hashing**: bcryptjs

## API Endpoints

### Authentication

*   `POST /api/customers/register`: Register a new customer.
*   `POST /api/customers/login`: Login a customer and get a JWT token.

### Cars

*   `POST /api/cars`: Add a new car (protected).
*   `GET /api/cars/search`: Search for available cars with `start` and `end` query parameters.

### Reservations

*   `POST /api/reservations`: Create a new reservation (protected).
*   `PATCH /api/reservations/:id/cancel`: Cancel a reservation (protected).

## Setup and Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd car-rental
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env` file in the root directory and add the following variables:
    ```
    MONGO_URI=<your_mongodb_connection_string>
    JWT_SECRET=<your_jwt_secret>
    ```

4.  **Start the server:**
    ```bash
    npm start
    ```

The server will be running on `http://localhost:3000`.
