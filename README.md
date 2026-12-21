# GRIDWATCH GH Frontend

Static HTML, CSS, and JavaScript frontend for GRIDWATCH GH. It has no build step or package installation.

## Features

- Submit and browse outage reports, search and filter reports, and confirm other users' reports.
- Manage account details, browse and save safety tips, view saved tips and area summaries, and read advisories.
- Administer report status, safety tips, advisories, and system statistics.

## Run locally

Serve this directory with a static web server and open `index.html`. The app uses the deployed API by default, including on localhost.

To use a local backend, set the API URL before `js/config.js` loads:

```html
<script>window.GRIDWATCH_API_URL = 'http://localhost:3000/api';</script>
<script src="js/config.js"></script>
```

## Deployment

- Frontend: [GitHub Pages](https://nissimensahbonsu.github.io/gridwatch-gh-frontend/)
- API: [Render](https://gridwatch-gh-backend-r968.onrender.com/)
- Frontend source: [gridwatch-gh-frontend](https://github.com/Nissimensahbonsu/gridwatch-gh-frontend)
- Backend source: [gridwatch-gh-backend](https://github.com/Nissimensahbonsu/gridwatch-gh-backend)

Do not commit credentials or environment files.
