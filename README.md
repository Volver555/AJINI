# PFE Covoiturage - Carpool Platform

A full-featured carpool platform built with Angular (LTS) frontend and NestJS backend.

## Architecture

- **Frontend**: Angular with Tailwind CSS + Angular Material, NgRx state management
- **Backend**: NestJS with TypeORM, MySQL database
- **Monorepo**: Organized workspace with separate frontend and backend apps

## Features

### Public Site
- Hero section with animated background slideshow
- Trip search with city autocomplete
- Latest trips carousel
- Services showcase
- Statistics counters
- Testimonials
- FAQ accordion
- Contact form

### Authentication
- User registration (with optional driver license)
- Login (supports both users and admins)
- Forgot password flow with email reset

### User Dashboard
- Trip search and filtering (±15 days)
- Interactive Leaflet map with routing
- Trip creation (for drivers with vehicle/permit)
- Trip history (as driver or passenger)
- Messaging system
- Profile management with photo upload
- Reviews and ratings

### Admin Panel
- Dashboard with statistics
- User management (CRUD)
- Trip management
- Reservation management
- Contact inbox
- Admin profile management

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- MySQL 8.0+
- Angular CLI (installed globally or via npm scripts)

### Installation

1. Install root dependencies:
```bash
npm install
```

2. Install frontend dependencies:
```bash
cd frontend
npm install
```

3. Install backend dependencies:
```bash
cd backend
npm install
```

### Database Setup

1. Create MySQL database:
```sql
CREATE DATABASE pfecovoiturage CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. Configure database connection in `backend/.env`:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_DATABASE=pfecovoiturage
```

3. Run migrations:
```bash
cd backend
npm run migration:run
```

4. Seed database:
```bash
cd backend
npm run seed
```

### Environment Variables

#### Backend (.env)
```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_DATABASE=pfecovoiturage

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRES_IN=7d

# App
PORT=3000
NODE_ENV=development

# Email (Gmail SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=your-email@gmail.com

# File Upload
UPLOAD_DEST=./uploads
MAX_FILE_SIZE=5242880
```

#### Frontend (.env)
```env
API_URL=http://localhost:3000
```

### Running Development Servers

From root directory:
```bash
npm run dev
```

Or separately:
```bash
# Backend (http://localhost:3000)
npm run dev:backend

# Frontend (http://localhost:4200)
npm run dev:frontend
```

### Building for Production

```bash
npm run build
```

## API Documentation

Once the backend is running, Swagger documentation is available at:
- http://localhost:3000/api/docs

## Testing

```bash
# Run all tests
npm test

# Backend tests only
npm run test:backend

# Frontend tests only
npm run test:frontend
```

## Project Structure

```
pfe-covoiturage/
├── frontend/          # Angular application
│   ├── src/
│   │   ├── app/
│   │   │   ├── public/       # Public module
│   │   │   ├── auth/          # Authentication module
│   │   │   ├── dashboard/     # User dashboard module
│   │   │   └── admin/          # Admin panel module
│   │   ├── assets/
│   │   └── environments/
│   └── angular.json
├── backend/           # NestJS application
│   ├── src/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── trips/
│   │   ├── vehicles/
│   │   ├── stations/
│   │   ├── reservations/
│   │   ├── messages/
│   │   ├── contact/
│   │   ├── admin/
│   │   └── mail/
│   ├── migrations/
│   ├── seeders/
│   └── nest-cli.json
└── README.md
```

## License

MIT

