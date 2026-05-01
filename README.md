# Solar Panel Planner

A browser-based tool for planning solar panel placement on a roof or land area.
Uses Google Maps to let users select a location, draw the installation area,
mark obstacles, and calculate optimal panel coverage.

Built as a group university project.

## Features

- Google Maps integration — search address or drop a pin to select a site
- Draw the installation area directly on the map
- Mark obstacles (chimneys, vents, skylights) that panels cannot cover
- Collision/intersection detection between panels and obstacles
- Area calculations in square metres
- User registration and login (PHP + MySQL backend)

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | HTML, CSS, JavaScript |
| Maps & Geometry | Google Maps JS API, JSTS geometry library |
| Backend | PHP |
| Auth | PHP sessions |

## Setup

1. Clone the repo
2. Get a Google Maps API key from [Google Cloud Console](https://console.cloud.google.com)
   - Enable: Maps JavaScript API, Geocoding API, Geometry library
3. Open `index.html` and replace the placeholder:
   ```javascript
   { key: "API_KEY", v: "beta", libraries: "geometry" }
with your actual key
4. For login/register: set up a MySQL database and configure the PHP backend
5. Open index.html in a browser or serve with a local PHP server: php -S localhost:8000

index.html          — main app entry point
index.js            — core map and panel placement logic
Extra_funkcijos.js  — area, obstacle and collision classes
login/              — login page (HTML + PHP + CSS)
register/           — registration page
foto/               — solar panel images
