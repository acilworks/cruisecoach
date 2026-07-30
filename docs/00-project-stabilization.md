# Project Stabilization

## Objective

The project is entering the stabilization phase.

The objective is to create a clean, maintainable, production-ready architecture before adding additional features.

The application will be deployed on Vercel and use Neon PostgreSQL.

The stabilization phase should prioritize long-term maintainability over experimental technologies.

---

# Technology Stack

Frontend

- Next.js 16
- React 19
- Tailwind CSS

Backend

- Next.js Route Handlers

ORM

- Prisma 6.x (stable)

Database

- PostgreSQL (Neon)

Hosting

- Vercel

Authentication

- Session-based authentication

AI

- Ollama (development)
- Cloud AI (future)

---

# Remove Experimental Technologies

Remove every unnecessary dependency.

Examples include:

- Prisma Driver Adapter
- SQLite Driver Adapter
- Workflow Engine
- LlamaIndex Workflow

Only use technologies that are required by the MVP.

---

# Prisma Migration

Downgrade Prisma to the latest stable Prisma 6 release.

Requirements

- Standard Prisma Client
- Standard schema.prisma
- DATABASE_URL inside schema.prisma
- Standard migrations
- Standard seed
- Standard Prisma Client Singleton

Do not use Prisma 7 experimental configuration.

Remove

- prisma.config.ts

Use official Prisma documentation.

---

# Database

Development

PostgreSQL (Neon)

Production

PostgreSQL (Neon)

Do not use SQLite.

Do not use local database files.

---

# Environment Variables

Create

.env

.env.example

Configure

DATABASE_URL

for Neon.

---

# Build Requirements

The following commands must all succeed.

npm install

npx prisma generate

npx prisma migrate dev

npx prisma db seed

npm run lint

npm run build

---

# Authentication

Authentication must support

- Register
- Pending Approval
- Login
- Logout

Administrator can approve users.

Students cannot log in until approved.

---

# Development Principles

The application should be

- Simple
- Maintainable
- Modular
- Easy to understand
- Easy to extend

Avoid unnecessary abstractions.

Prefer official documentation over experimental implementations.

---

# Expected Result

At the end of stabilization:

- Login works
- Register works
- Prisma works
- Neon works
- Vercel works
- Admin account exists
- Question Bank exists
- Training Programs exist

Only after stabilization is complete may new features be added.