# PulseCRM

PulseCRM is a full-stack Customer Relationship Management app built with a plain HTML/CSS/JavaScript frontend and a Node.js, Express, MongoDB backend.

It includes authentication, protected customer records, a polished dashboard, customer CRUD, search, filters, duplicate checks, and stronger real-world password rules.

## Live Demo
https://fullstack-crm-compiler.onrender.com/compiler.html


## Core Features

- Register and login with JWT authentication
- Passwords hashed with `bcryptjs`
- Strong password policy for new accounts
- Private customer data per logged-in user
- Add, edit, delete, search, and filter customers
- Unique email and phone validation per user
- Phone numbers restricted to exactly 10 digits
- Customer fields: name, company, email, phone, status, deal value, and notes
- Dashboard stats for total contacts, VIP accounts, and pipeline value
- Backend serves the frontend from `http://localhost:5000`
- Requirement Compiler API that converts natural language product requirements into executable system configuration

## Security Design

This project does not store plain text passwords.

When a user registers:

1. The frontend checks the password format for quick feedback.
2. The backend checks the same rules again because frontend code can be bypassed.
3. The backend hashes the password using `bcryptjs`.
4. Only the hashed password is saved in MongoDB.
5. During login, the typed password is compared with the saved hash.

This is closer to how real applications handle authentication.

## Password Policy

New passwords must include:

- Minimum 12 characters
- At least one uppercase letter, like `A`
- At least one lowercase letter, like `a`
- At least one number, like `7`
- At least one special character, like `@`, `#`, `$`, or `!`

Valid example:

```text
Crm@Project2026
```

Invalid examples:

```text
password123
Password123
crmproject2026
CRM@PROJECT2026
```

A professional app validates passwords on both frontend and backend. Frontend validation improves user experience. Backend validation protects the actual system.

## Project Structure

```text
crm project/
  frontend/
    index.html
    style.css
    script.js
  backend/
    server.js
    package.json
    .env
    .env.example
    src/
      config/
        db.js
      controllers/
        authController.js
        customerController.js
      middleware/
        authMiddleware.js
      models/
        User.js
        Customer.js
      routes/
        authRoutes.js
        customerRoutes.js
```

## Tech Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express
- Database: MongoDB
- Auth: JWT
- Password hashing: bcryptjs

## API Overview

```text
POST   /api/auth/register
POST   /api/auth/login
GET    /api/customers
POST   /api/customers
PUT    /api/customers/:id
DELETE /api/customers/:id
POST   /api/compiler/compile
GET    /api/compiler/evaluate
```

Customer routes are protected. A valid JWT token is required.

Compiler routes are deterministic and schema-bound. They do not require login because they are project architecture tooling.

## Requirement Compiler System

PulseCRM includes a backend compiler-style subsystem that converts natural language product requirements into a strict system configuration.

Example input:

```text
Build a CRM with login, contacts, dashboard, role-based access, and premium plans
```

The compiler runs this pipeline:

1. Intent Extraction: parses features, entities, assumptions, and conflicts.
2. System Design Layer: creates runtime architecture, roles, entities, and core flows.
3. Schema Generation: generates UI schema, API schema, DB schema, auth system, and business logic.
4. Validation + Repair Engine: checks JSON shape, missing fields, UI/API/DB mismatches, and logical inconsistencies.
5. Execution Simulation: verifies the generated config can run as a real app.

The repair engine does not brute-force retry the whole output. It patches only broken sections, such as adding a missing collection when an API endpoint needs it.

### Compiler Endpoint

Browser interface:

```text
http://localhost:5000/compiler.html
```

```powershell
Invoke-RestMethod `
  -Uri http://localhost:5000/api/compiler/compile `
  -Method Post `
  -ContentType "application/json" `
  -Body '{"requirement":"Build a CRM with login, contacts, dashboard, role-based access, and premium plans"}'
```

### Evaluation Endpoint

```powershell
Invoke-RestMethod -Uri http://localhost:5000/api/compiler/evaluate
```

The evaluation framework includes:

- 3 real prompts
- 3 edge cases: vague, conflicting, incomplete
- Success rate
- Retry count
- Failure types

### Compiler Design Trade-offs

- Latency vs quality: staged compilation is slower than one-shot generation but produces safer, more inspectable output.
- Cost vs reliability: only invalid sections are repaired, avoiding full regeneration.
- Strictness vs flexibility: deterministic naming and schema conventions reduce hallucination.
- Runtime awareness: UI fields must match API request fields and database fields.

## Environment Variables

Create `backend/.env`:

```text
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/crm_project
JWT_SECRET=crm_project_secret_key
```

For real deployment, `JWT_SECRET` should be long, random, and private.

## Run The Project

Start MongoDB first.

Then run:

```powershell
cd "C:\Users\Khhus\Desktop\crm project\backend"
npm.cmd install
npm.cmd start
```

Or run this from the project root:

```powershell
.\start-backend.bat
```

Expected backend output:

```text
MongoDB connected
Server running on http://localhost:5000
```

Open the app:

```text
http://localhost:5000
```

Open the compiler interface:

```text
http://localhost:5000/compiler.html
```

Do not open only `localhost`. Use `http://localhost:5000`.

## Manual Test Checklist

- Register with weak password: should fail
- Register with `Crm@Project2026`: should pass
- Login with registered account
- Add a customer with 10 digit phone number
- Try adding same email again: should fail
- Try adding same phone again: should fail
- Edit customer status to VIP
- Check VIP count updates
- Add deal value and check pipeline value updates
- Logout and login again
- Confirm customer data is still saved

## Current Project Status

This is a strong portfolio-level CRM foundation. It has a real backend, database, authentication, validation, and a polished dashboard UI.

Good next upgrades:

- Admin role
- Password reset
- Pagination
- Toast notifications instead of `alert`
- Deployment
- Better automated tests
