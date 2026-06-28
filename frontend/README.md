# PETOPIA - E-Commerce & Pet Shop

A modern e-commerce platform dedicated to pet lovers. PETOPIA connects buyers with sellers offering pet supplies, grooming services, and pet adoptions. 

## Features

- **Multi-vendor Marketplace**: Sellers can list products, manage orders, and view sales.
- **Real-time Chat**: Buyers and sellers can communicate instantly using WebSockets.
- **Secure Payments**: Integrated with Midtrans for secure payment processing.
- **Admin Dashboard**: Comprehensive overview of revenue, orders, customers, and products.
- **Pet Adoption**: Dedicated section for listing and adopting pets.

## Tech Stack

- **Frontend**: React 19, Vite, TailwindCSS, Zustand
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), Socket.io
- **Payments**: Midtrans Payment Gateway
- **Styling**: Tailwind CSS with custom Sage color palette

## Setup Instructions

### Backend
1. Navigate to the `backend` directory.
2. Create a `.env` file with your environment variables (MongoDB URI, JWT Secret, Midtrans Server/Client Key).
3. Run `npm install`.
4. Run `npm run dev` to start the backend server on `http://localhost:5000`.

### Frontend
1. Navigate to the `frontend` directory.
2. Create a `.env` file and set `VITE_MIDTRANS_CLIENT_KEY` to your Midtrans Client Key.
3. Run `npm install`.
4. Run `npm run dev` to start the Vite dev server.

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint/Oxlint
