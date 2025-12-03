# Custom E-commerce Store with Admin Panel

This project includes a custom Node.js/Express backend with SQLite database, Razorpay integration, and a frontend (Main Site + Admin Panel).

## Prerequisites

- Node.js (v14 or higher)
- NPM

## Installation

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```

## Running the Application

1.  Start the server:
    ```bash
    node server/server.js
    ```
    (Or create a start script in package.json)

2.  Open your browser:
    -   **Main Website:** `http://localhost:3000`
    -   **Admin Panel:** `http://localhost:3000/admin.html`

## Admin Credentials

-   **Email:** `admin@loopstore.com`
-   **Password:** `admin123`

## Features

-   **Product Management:** Add, edit, delete products via Admin Panel.
-   **Authentication:** Secure admin login.
-   **Payment:** Razorpay integration (Mock mode enabled for testing without valid keys).
-   **Database:** SQLite database initialized automatically.
