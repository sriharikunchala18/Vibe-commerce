# Vibe Commerce Mock E-Commerce Cart

A full-stack mock e-commerce shopping cart application built with React (frontend) and Node.js/Express (backend) using SQLite for data persistence.

## Features

### Backend APIs
- **GET /api/products**: Retrieve list of mock products
- **POST /api/cart**: Add items to cart
- **GET /api/cart**: Get cart contents with total
- **DELETE /api/cart/:id**: Remove items from cart
- **POST /api/checkout**: Mock checkout process

### Frontend
- Product grid display
- Add to cart functionality
- Cart view with item management
- Checkout form
- Receipt modal after purchase
- Responsive design

## Tech Stack

- **Frontend**: React, Axios
- **Backend**: Node.js, Express
- **Database**: SQLite
- **Other**: CORS, dotenv

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd vibe-commerce-assignment
   ```

2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

3. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. Start the backend server:
   ```bash
   cd backend
   npm run dev
   ```
   The backend will run on http://localhost:cd5000

2. Start the frontend:
   ```bash
   cd frontend
   npm start
   ```
   The frontend will run on http://localhost:3000

## API Documentation

### Products
- **GET /api/products**
  - Returns array of products with id, name, price

### Cart
- **POST /api/cart**
  - Body: `{ "productId": number, "qty": number }`
  - Adds item to cart or updates quantity if already exists

- **GET /api/cart**
  - Returns cart with items and total price

- **DELETE /api/cart/:id**
  - Removes specific cart item by cart id

### Checkout
- **POST /api/checkout**
  - Body: `{ "cartItems": array }`
  - Processes mock checkout and returns receipt

## Database Schema

### Products Table
- id (INTEGER PRIMARY KEY)
- name (TEXT)
- price (REAL)

### Cart Table
- id (INTEGER PRIMARY KEY)
- productId (INTEGER, FOREIGN KEY)
- quantity (INTEGER)

## Mock Data

The application includes 8 mock products:
- Laptop ($999.99)
- Mouse ($29.99)
- Keyboard ($79.99)
- Monitor ($299.99)
- Headphones ($149.99)
- Webcam ($89.99)
- Microphone ($119.99)
- Speakers ($199.99)

## Deployment

This application is designed for local development. For production deployment:

1. Set up a production database (PostgreSQL, MySQL, etc.)
2. Configure environment variables
3. Build the React app for production
4. Deploy backend and frontend separately or use a full-stack deployment solution

## Demo Video

[Include link to Loom/YouTube demo video here]

## Screenshots

### Product Grid View
![Product Grid](screenshots/products.png)

### Cart View
![Cart View](screenshots/cart.png)

### Checkout Form
![Checkout Form](screenshots/checkout.png)

### Receipt Modal
![Receipt Modal](screenshots/receipt.png)

## Future Enhancements

- User authentication and sessions
- Real payment integration
- Product categories and search
- Order history
- Admin panel for product management
- Inventory management
