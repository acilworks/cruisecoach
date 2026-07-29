# Update Feature Specification

## Feature Name

Training Program Management

---

# Objective

The application is designed as a learning platform for students preparing for Cruise Ship interviews.

Instead of organizing learning content using generic job categories, all learning materials must follow the official Training Programs offered by the school.

Every student has access to every Training Program and may freely choose which program to study at any time.

Training Programs are used only for organizing learning content and have no relationship with user permissions or authentication.

---

# Available Training Programs

The application must provide the following Training Programs:

* Galley Steward
* Cook Helper
* Waiters
* Housekeeping Attendant
* Laundry Technician

These Training Programs represent learning paths and interview content categories.

---

# Data Model

Create a dedicated database table named:

Training Programs

Suggested fields:

* id
* name
* description
* is_active
* created_at
* updated_at

Every learning resource should reference a Training Program.

Examples include:

* Interview Questions
* Sample Answers
* Listening Lessons
* Vocabulary
* Mock Interviews
* Learning Modules

This relationship should use foreign keys instead of hardcoded values.

---

# Application Usage

After login, every student has access to all available Training Programs.

Students may freely switch between Training Programs without any restrictions.

Once a Training Program is selected, all learning content throughout the application must automatically filter according to the selected Training Program.

The selected Training Program acts as the current learning context and affects only the displayed learning materials.

It must not affect authentication, authorization, or user permissions.

The selected Training Program should be remembered during the current session and may optionally be saved as the user's preferred default Training Program for future logins.

---

# Modules Affected

The following modules must dynamically update according to the selected Training Program:

* Dashboard
* Question Bank
* Interview Practice
* Interview Listening Practice
* Vocabulary Lessons
* Mock Interview
* Progress Tracking
* AI Evaluation

Changing the selected Training Program should immediately refresh all related learning content without requiring the user to log out.

---

# Progress Tracking

Learning progress should be stored separately for each Training Program.

Examples:

Cook Helper

* Interview Score
* Listening Progress
* Vocabulary Progress

Waiters

* Interview Score
* Listening Progress
* Vocabulary Progress

Housekeeping Attendant

* Interview Score
* Listening Progress
* Vocabulary Progress

This allows students to monitor their development independently for each Training Program.

---

# User Management

Training Program should NOT be assigned to a user account.

Users are no longer restricted to a single Training Program.

The User Management module should only manage:

* Name
* Email
* Username
* Password
* Account Status
* System Role
* Registration Date
* Last Login

No Training Program assignment is required.

---

# Administrator Features

Administrators are responsible for managing Training Programs as learning content categories.

Administrator capabilities include:

* Create Training Program
* Edit Training Program
* Activate or deactivate Training Program
* Update descriptions
* Archive unused Training Programs

Administrators are NOT responsible for assigning Training Programs to users.

---

# Learning Experience

Students can freely explore different Training Programs to broaden their interview skills.

Example learning path:

Today

Cook Helper

Tomorrow

Waiters

Next Week

Housekeeping Attendant

The application should encourage exploration without limiting access based on a student's background.

---

# Future Scalability

The system should allow new Training Programs to be added without modifying application code.

Examples of future programs:

* Bar Utility
* Bar Waiter
* Front Office
* Receptionist
* Cabin Steward
* Hotel Storekeeper

Adding a new Training Program should automatically make it available throughout all learning modules.

---

# Design Principles

* Training Programs are learning categories, not user roles.
* User permissions are controlled only by the authentication and authorization system.
* Learning content is dynamically filtered by the currently selected Training Program.
* All students have equal access to every Training Program.
* The architecture should remain modular, maintainable, scalable, and easy to extend.
