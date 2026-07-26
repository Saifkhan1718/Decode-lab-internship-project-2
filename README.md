# Digital Craftsmanship: Split Frontend and Backend Hub

This repository contains Project 2, a full-stack implementation of the responsive onboarding and design workspace. The project is split into a static frontend hosted on Vercel and a Node.js Express REST API backend hosted on Render.

## Live Deployments

- **Frontend (Vercel)**: [https://decode-lab-internship-project-2.vercel.app/](https://decode-lab-internship-project-2.vercel.app/)
- **Backend API (Render)**: [https://decode-lab-internship-project-2.onrender.com](https://decode-lab-internship-project-2.onrender.com)

---

## Architecture Overview

The application is split into two components:
1. **Frontend**: Located in the `public/` directory. It is served statically by Vercel and communicates with the backend APIs via dynamic cross-origin (CORS) fetch calls.
2. **Backend**: Located in the `src/` directory. A Node/Express server hosted on Render that manages routing, runs syntactic and semantic validation checks on inputs, and handles data persistence.

---

## Core Features

- **Viewport Diagnostics Monitor**: Live screen width and active breakpoint monitors.
- **Grayscale Wireframe Mode**: Layout structure checker banner.
- **CSS Grid and Flexbox Sandbox**: Interactive macro/micro layout simulator.
- **Empathy Map Persona Board**: Tabbed persona workspace with dynamic sticky note posting synchronized to the server.
- **Milestone Checklist**: Onboarding progress dashboard with real-time score calculation and backend sync.
- **Accessibility Options Drawer**: WCAG 2.1 AAA options panel (font size adjustment, high contrast styling, focus highlight, and audio narrating synthesis).

---

## Technical Stack

### Frontend
- HTML5, CSS3, and Vanilla JavaScript (ES6+).
- Dynamic server-url routing using host detection.

### Backend
- Node.js & Express.
- CORS middleware for cross-origin requests.
- Local JSON flat-file storage (`data/tasks.json` and `data/empathy_notes.json`).

---

## Local Setup

To run the full stack locally:

1. Install dependencies at the project root:
   ```bash
   npm install
   ```
2. Start the local server:
   ```bash
   npm start
   ```
3. Open `http://localhost:3000` to view the API documentation page, or open `http://localhost:3000/app` to view the application frontend.
