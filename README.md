### HarvestLink Board — Frontend

## Project Overview
HarvestLink Board is a full-stack web application designed to reduce post-harvest spoilage by connecting local farmers, buyers, and agricultural educators. This repository contains the frontend built with HTML, CSS, and JavaScript.

# It supports three role-based workflows:
- **Farmers:** Register, log in, and publish new produce listings with pricing, units, and market locations.
- **Buyers:** Browse available produce listings and submit purchase inquiries directly to farmers.
- **Educators:** Publish practical storage and post-harvest handling guides to help reduce spoilage.

---

## Deployment Links
- **Backend API (Render):** `[https://harvestlink-backend-6zwk.onrender.com]`
- **Frontend (GitHub Pages):** `[https://github.com/Selorm-A232/harvestlink-frontend.git]`
- **Frontend (Render):** `[https://harvestlink-frontend-ej7v.onrender.com]`
- **Backend (Github):** `[https://github.com/Selorm-A232/harvestlink-backend.git]`

---

## Test Login Details
- **Farmer:** `Email: [Lebron@gmail.com]` | `Password: [Damian_thebest]`
- **Buyer:** `Email: [andrew@gmail.com]` | `Password: [Damian_handsome]`
- **Educator:** `Email: [jay@gmail.com]` | `Password: [Damian_awesome]`

---

## Feature Checklist
- [x] User registration and login with role selection (`farmer`, `buyer`, `educator`)
- [x] Role-based session persistence using `localStorage`
- [x] Produce listings feed (`index.html`) connected to the live backend API
- [x] Farmer workflow: Post new produce listings
- [x] Buyer workflow: Send inquiries on existing produce listings
- [x] Educator workflow: Publish and view post-harvest storage guides (`guides.html`)
- [x] Responsive UI with HTML/CSS and vanilla JavaScript

---

## Installation Instructions (Run Locally)
1. Clone this repository:
   ```bash
   git clone [https://github.com/](https://github.com/)<Selorm-A232>/harvestlink-frontend.git
   cd harvestlink-frontend

2. Open the project folder in VS Code.
   Ensure your JavaScript API URL points to your local backend (http://localhost:5000) during local testing, or your deployed Render URL for production.
   Start the frontend using the Live Server extension in VS Code (or open index.html directly in your browser).


## AI Accountability & Attribution Log
   1st
AI tool: Gemini
Task Assisted: Debugging frontend-to-backend field mismatches, console errors, and localStorage inspection
What I modified/verified myself: Tested each role workflow end-to-end in the browser, checked DevTools Console, and verified data persistence using Thunder Client.

   2nd
AI tool: Gemini
Task Assisted: Structuring the README.md template
What I modified/verified myself: Customized deployment links, demo login credentials, feature checklist, and project-specific notes.


## Personal Reflection
 Personal Reflection:

While testing the Buyer inquiry flow, I kept getting count: 0 when querying user IDs 1 and 3 in Thunder Client. By troubleshooting in the browser DevTools Console (and catching a case-sensitivity mistake with JSON.parse), I discovered my active buyer account actually had user_id: 7 because PostgreSQL SERIAL increments don't reuse IDs after earlier test runs. Verifying the exact ID in localStorage and testing /api/inquiries/buyer/7 confirmed the end-to-end flow worked as intended.
