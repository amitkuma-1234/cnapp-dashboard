# CNAPP Dashboard

React + Vite + Zustand. Dashboard is built dynamically from `src/data/dashboard.json`.

## Run locally
1. Install Node.js 18+
2. `npm install`
3. `npm run dev` and open the URL shown (usually http://localhost:5173)

Build for production: `npm run build`

## Features
- Categories and widgets come from JSON
- Remove a widget with the × icon, or uncheck it in the Add Widget drawer
- Add Widget drawer: tabs (CSPM / CWPP / Image / Ticket), checkboxes, create a widget with name and text, Cancel / Confirm
- Search across all widgets (drawer) and filter the dashboard (top search)
- State lives in a Zustand store and persists in localStorage; the ⟳ button resets to the JSON defaults
# cnapp-dashboard
# cnapp-dashboard
