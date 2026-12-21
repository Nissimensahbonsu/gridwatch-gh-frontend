# GRIDWATCH GH Frontend

Static HTML, CSS, and JavaScript frontend for GRIDWATCH GH.

## Run locally

Serve this directory with a static web server and open `index.html`. The default API address is `http://localhost:3000/api`, configured in [`js/config.js`](./js/config.js).

## Deploy

1. Deploy the API from the separate backend repository: [gridwatch-gh-backend](https://github.com/Nissimensahbonsu/gridwatch-gh-backend).
2. The current deployed API is `https://gridwatch-gh-backend-r968.onrender.com/api`. Localhost uses `http://localhost:3000/api`; set `window.GRIDWATCH_API_URL` before loading `js/config.js` to override either default.
3. This frontend is published at [GitHub Pages](https://nissimensahbonsu.github.io/gridwatch-gh-frontend/).

This frontend contains no build step. Do not commit credentials or environment files.
