# Supplier onboarding: setup

Folder layout (backend sits next to the React app):

    Krediq_Project/
      krediq/     <- your create-react-app (copy src/ files from this zip over yours)
      server/     <- new Express + MongoDB backend

## 1. MongoDB
It runs on mongodb://127.0.0.1:27017. No manual setup: the `supplier_onboarding` database and
`onboardings` collection are created on the first save. Check the service is running:
`Get-Service MongoDB` (PowerShell) or open MongoDB Compass and connect to the URL above.

## 2. Backend (new terminal)
    cd Krediq_Project\server
    npm install
    Copy-Item .env.example .env
    npm run dev
Expect: `MongoDB connected` and `API running on http://localhost:5000`.
Quick check: open http://localhost:5000/api/health

## 3. Frontend
    cd Krediq_Project\krediq
    npm install react-router-dom@6
1. In `krediq/package.json` add this line next to "name" / "version" (after a comma):
       "proxy": "http://localhost:5000",
2. Copy the files from this zip's `krediq/src/` into your `src/` (replace index.js; add api.js,
   App.js, components.js, formConfig.js, styles.css and the pages/ folder).
3. Delete the unused starter files: App.css, App.test.js, index.css, logo.svg.
4. Stop `npm start` (Ctrl+C) and run it again so the proxy is picked up.

## 4. Try it
Open http://localhost:3000, fill the 4 steps, Submit, then go to "Admin list" to approve or reject.
