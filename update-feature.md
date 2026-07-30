# Remove Listening Practice Feature

## Objective

Simplify the application architecture by completely removing the **Interview Listening Practice** module and all related dependencies.

This feature is no longer part of the MVP.

The primary goal is to make the application easier to maintain, reduce unnecessary dependencies, and ensure smooth deployment on Vercel.

---

# Reason

The Listening Practice module introduces unnecessary complexity for the current project.

It requires:

* Workflow Engine
* Text-to-Speech orchestration
* Audio processing
* MP3 generation
* Audio synchronization
* Additional API routes

These components are not essential for the first production version.

The MVP should focus only on interactive interview practice.

---

# Remove Features

Completely remove:

* Interview Listening Practice page
* Listening Lesson menu
* Audio Player
* MP3 Export
* Transcript synchronization
* Speaker switching
* Audio workflow
* Listening APIs
* Listening database logic

---

# Remove Dependencies

Remove the following package from package.json:

```json
"@llamaindex/workflow-core"
```

After removal, update:

* package.json
* package-lock.json

Delete unused node_modules references if necessary.

---

# Delete Source Files

Remove every file related to Listening Practice, including but not limited to:

* listeningWorkflow.ts
* listening.service.ts
* listening API routes
* listening components
* listening pages
* listening hooks
* listening utilities
* listening audio generators
* transcript managers

Delete every unused import.

Delete every unused type.

Delete every unused interface.

Delete every unused route.

---

# Remove Database Objects

Delete every database table, relation, model, or migration used only by Listening Practice.

Do not delete any data used by:

* Question Bank
* Interview Practice
* Progress Tracking
* User Management
* Training Programs

---

# Remove Navigation

Remove the following menu:

Interview Listening Practice

Update the sidebar accordingly.

---

# Remove Routing

Delete all routes related to Listening Practice.

Ensure no broken navigation remains.

---

# Remove API Endpoints

Delete every API endpoint used only by Listening Practice.

Examples include:

* TTS endpoints
* Audio generation endpoints
* Listening workflow endpoints
* MP3 export endpoints

---

# Update Application Architecture

The application should now focus only on the following modules:

## Authentication

* Login
* Register
* Pending Approval
* User Management

## Learning

* Dashboard
* Question Bank
* Interview Practice
* Vocabulary
* Progress Tracking

## Administration

* User Management
* Training Program Management
* Question Management

---

# Remove Workflow Architecture

Remove all workflow-based architecture.

The project should no longer depend on:

* Workflow Engine
* Event Pipeline
* Audio Workflow

Business logic should be implemented using standard service classes or utility functions only.

---

# Clean Up

After removing the Listening Practice module:

* Remove unused imports.
* Remove unused environment variables.
* Remove unused assets.
* Remove unused icons.
* Remove unused TypeScript interfaces.
* Remove unused helper functions.
* Remove unused CSS.

Run the project and ensure there are no TypeScript or ESLint errors.

---

# Verify Deployment

After cleanup:

* Run npm install successfully.
* Run npm run lint successfully.
* Run npm run build successfully.
* Confirm compatibility with Next.js 16.
* Confirm compatibility with Vercel deployment.

The application should compile without dependency conflicts and without requiring @llamaindex/workflow-core.

---

# Development Principles

The project should remain:

* Simple
* Modular
* Maintainable
* Beginner-friendly
* Production-ready
* Optimized for Vercel

Avoid introducing unnecessary frameworks or libraries unless they provide clear value to the MVP.

Always prioritize readability and long-term maintainability.
