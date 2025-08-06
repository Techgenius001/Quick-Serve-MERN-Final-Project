# QuickServe

**Fast, Fair, Fresh – Food Delivery Reimagined**

## Overview

QuickServe is a full MERN stack food ordering and delivery web application that allows customers to browse menus, place orders, and track deliveries. The application includes role-based access for customers, administrators, and delivery staff.

## Features

- User authentication with JWT
- Role-based access control
- Menu browsing and ordering
- Order tracking and management
- Admin dashboard for menu and user management
- Delivery staff dashboard for order management

## Tech Stack

- **Frontend**: React, Tailwind CSS
- **Backend**: Node.js, Express
- **Database**: MongoDB
- **Authentication**: JWT

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install` in both root and client directories
3. Set up environment variables in `.env` file
4. Run the development server: `npm run dev`

## Deployment

- **Frontend**: Vercel
- **Backend**: Render

## Project Structure

- `/client` - React frontend
- `/server` - Express backend
  - `/models` - MongoDB models
  - `/routes` - API routes
  - `/controllers` - Route controllers
  - `/middleware` - Custom middleware
  - `/config` - Configuration files