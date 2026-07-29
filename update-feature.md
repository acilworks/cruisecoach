# Feature Specification

## Feature Name

User Registration Approval System

## Objective

Implement a user registration approval workflow.

Users are allowed to register an account, but newly registered accounts must remain inactive until manually approved by an Administrator.

Only approved users can access the application.

---

# Registration Flow

1. User completes the registration form.

2. The account is successfully created.

3. The account status is automatically set to:

Pending

4. Display a success message informing the user that their account has been created but is waiting for administrator approval.

Example:

"Your account has been created successfully.

Your account is currently waiting for administrator approval before it can be used."

---

# Login Flow

When a user attempts to log in:

## Case 1

Status = Active

* Login successfully.
* Redirect to Dashboard.

---

## Case 2

Status = Pending

Do NOT allow access.

Display a dedicated page or alert with the following information:

Title

Account Pending Approval

Message

Your account has been registered successfully, but it has not been activated yet.

Please contact the administrator to activate your account.

Provide a prominent button:

Contact Administrator via WhatsApp

Link:

https://api.whatsapp.com/send/?phone=6281241248191&text=Hi%20Acil,%20I%20registered%20on%20your%20app.%20Please%20accept%20me.

The button should open WhatsApp in a new tab.

Do not expose any protected pages while the account is pending.

---

## Case 3

Status = Rejected

Display:

Your registration request has been rejected.

Please contact the administrator for further information.

Provide the same WhatsApp button.

---

## Case 4

Status = Suspended

Display:

Your account has been suspended.

Please contact the administrator.

Provide the same WhatsApp button.

---

# User Status

Implement the following statuses:

Pending

* Default after registration

Active

* Can access the application

Rejected

* Cannot login

Suspended

* Cannot login

Store status using an enum instead of free text.

---

# Administrator Access

Only users with the Administrator role can access User Management.

Non-administrator users must never see this menu.

---

# Administrator Menu

Create a new menu:

Administration

└── User Management

---

# User List

Display a table containing:

* Name
* Email
* Username
* Registration Date
* Status
* Last Login
* Role

Provide:

Search

Sorting

Pagination

Status Filter

---

# User Detail

Administrator can view:

Personal information

Registration date

Last login

Current status

Assigned role

---

# Administrator Actions

Administrator can:

Approve User

Pending → Active

Reject User

Pending → Rejected

Suspend User

Active → Suspended

Reactivate User

Suspended → Active

Edit User Role

Delete User (optional)

All status changes should require confirmation.

---

# Security Rules

Only Administrator may:

Approve users

Reject users

Suspend users

Manage roles

Manage user accounts

Regular users must never access these features.

Enforce authorization on both the frontend and backend.

---

# Database

Suggested fields:

id

name

email

username

password

role

status

created_at

updated_at

approved_at

approved_by

last_login_at

Store password using a secure hashing algorithm.

Never store plaintext passwords.

---

# UI Guidelines

Use status badges:

Pending

Active

Rejected

Suspended

Provide clear visual distinction between statuses.

---

# Architecture

Separate responsibilities into modules.

Authentication Service

* Login
* Registration
* Password validation

Authorization Service

* Roles
* Permissions

Approval Service

* Account approval
* Status management

User Management Module

* User listing
* User detail
* User administration

Keep the implementation modular, reusable, secure, and easy to maintain.

Do not introduce unnecessary complexity.
