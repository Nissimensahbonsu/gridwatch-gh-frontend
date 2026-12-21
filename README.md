# GRIDWATCH GH Frontend

Static HTML, CSS, and JavaScript frontend for GRIDWATCH GH.

## Run locally

Serve this directory with a static web server and open `index.html`. The default API address is `http://localhost:3000/api`, configured in [`js/config.js`](./js/config.js).

## Deploy

1. Deploy the API from the separate backend repository: [gridwatch-gh-backend](https://github.com/Nissimensahbonsu/gridwatch-gh-backend).
2. Set `window.GRIDWATCH_API_URL` in `js/config.js` to the deployed API base URL before publishing.
3. Publish this directory with GitHub Pages or another static web host.

This frontend contains no build step. Do not commit credentials or environment files.
