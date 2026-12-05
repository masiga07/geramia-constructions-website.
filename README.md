
# Geramia Constructions Ltd Website

**Built on Trust, Driven by Quality.**

A modern, responsive company website developed for Geramia Constructions Ltd, a construction company based in Nairobi, Kenya.

The platform provides an online presence for the company, showcases its construction services and completed projects, and allows administrators to manage website content through a dedicated administration dashboard.

## Project Overview

The Geramia website was developed to strengthen the company's digital presence, showcase its portfolio, and provide a convenient communication channel for prospective clients.

## Key Features

- Responsive company website.
- Company profile and service presentation.
- Construction project portfolio.
- Project image management.
- Client testimonials.
- Contact and enquiry form.
- Custom administrator authentication.
- Role-based administration (Creator and Owner).
- Admin dashboard for managing construction projects.
- Database-backed application functionality.

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS

### Backend
- Node.js
- Express.js
- tRPC

### Database
- MariaDB / MySQL
- Drizzle ORM

### Development Tools
- Git and GitHub
- Visual Studio Code
- XAMPP

## Project Structure

```text
geramia-website/
├── client/          # Frontend application
├── server/          # Backend application and API
├── drizzle/         # Database schema and migrations
├── uploads/         # Local uploaded files (not tracked by Git)
├── package.json     # Project dependencies and scripts
└── README.md        # Project documentation
```

## Running the Project Locally

### Prerequisites

- Node.js
- npm
- MariaDB or MySQL
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/masiga07/geramia-constructions-website..git
```

Navigate into the project directory:

```bash
cd geramia-constructions-website
```

Install dependencies:

```bash
npm install
```

### Environment Configuration

Create a `.env` file in the project root and configure the database connection using your local database credentials.

Example:

```env
DATABASE_URL="mysql://username:password@localhost:3306/geramia_db"
```

Never commit your `.env` file or expose private credentials.

### Database Setup

Run the database migration command:

```bash
npm run db:push
```

### Start Development Server

```bash
npm run dev
```

The application normally runs at:

```text
http://127.0.0.1:3000
```

## Project Purpose

This project demonstrates the development of a full-stack business website, combining frontend development, backend API integration, database management, authentication, and content administration.

## Repository

GitHub: https://github.com/masiga07/geramia-constructions-website.

---

**Geramia Constructions Ltd**

*Built on Trust, Driven by Quality.*
