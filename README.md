# Campus Reporting App

A Progressive Web Application (PWA) built with React + TypeScript that allows students and staff to report campus issues such as damaged facilities or safety hazards.

## Features

- Report issues with title and description
- Take or upload photos as evidence
- Get current GPS location automatically
- View, edit, and delete submitted reports
- Offline support (works without internet)
- Installable on mobile devices like a native app

## Tech Stack

- React + TypeScript
- localStorage (text data)
- IndexedDB (photo storage)
- Vite + VitePWA plugin
- Vercel (deployment)

## Installation & Setup

1. Clone the repository:
git clone https://github.com/guyijie698-cmyk/Campus-report-app.git
text

2. Navigate to the project folder:
cd Campus-report-app
text

3. Install dependencies:
npm install
text

4. Run the development server:
npm run dev
text

5. Open the app in your browser:
http://localhost:5173
text

## Usage Guide

1. **Report an Issue** – Click "Report Issue" on the navigation bar. Fill in the title, description, click "Get Location" to add your current position, take or upload a photo, then click "Submit Report".

2. **View All Reports** – Click "View Reports" to see all submitted issues. Each report shows the title, description, photo, location, and time.

3. **Edit a Report** – Click the "Edit" button on any report card. Update the title or description in the popup window.

4. **Delete a Report** – Click the "Delete" button on any report card. Confirm deletion – the report and its photo will both be removed.

## Live Demo

[https://campus-report-app-y1rl.vercel.app/](https://campus-report-app-y1rl.vercel.app/)

## Author

Yijie Gu (Frozen) – B01819977
