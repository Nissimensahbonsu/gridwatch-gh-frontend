# GRIDWATCH GH

## 1. Project Overview

GRIDWATCH GH is a web-based platform that helps people in Ghana report and keep track of electricity outages in their communities.

Users can create accounts, submit outage reports, browse and search reports, confirm reports from other users, and view electricity safety tips. Users can also bookmark tips and view area outage summaries and advisories.

Administrators can manage outage report statuses, publish safety tips and advisories, and view system statistics.

### Technologies Used

- **Frontend:** HTML, CSS and JavaScript
- **Backend:** Node.js and Express.js
- **Database:** PostgreSQL
- **Authentication:** JSON Web Tokens (JWT)
- **Password Security:** bcrypt
- **Deployment:** GitHub Pages and Render

## 2. Deployment Links

| Component | Deployment Link |
| --- | --- |
| Frontend app (GitHub Pages) | [Open app](https://nissimensahbonsu.github.io/gridwatch-gh-frontend/) |
| Backend API (Render) | [Open API](https://gridwatch-gh-backend-r968.onrender.com/) |
| Frontend repository | [View repository](https://github.com/Nissimensahbonsu/gridwatch-gh-frontend) |
| Backend repository | [View repository](https://github.com/Nissimensahbonsu/gridwatch-gh-backend) |

## 3. Login Details

Users can register their own accounts. An administrator account is required to access the admin dashboard.

**Test User Account**

- Email: jm@gmail.com
- Password: jm123456

**Administrator Account**

- Email: gridwatchadmin@gmail.com
- Password: Admin12345

Replace these placeholders with working test credentials before submission. Do not commit real passwords or environment files.

## 4. Feature Checklist (with ✅ or ❌ for each requirement)

### User Accounts and Profiles

- ✅ User registration and login.
- ✅ JWT authentication for protected actions.
- ✅ View and edit profile details.
- ✅ Collect the user's region, district and community.

### Outage Reporting and Updates

- ✅ Submit outage reports.
- ✅ View reports from users.
- ✅ Search reports and filter them by status.
- ✅ Confirm another user's outage report.

### Community Features

- ✅ View electricity safety tips.
- ✅ Bookmark tips and view saved tips.
- ✅ View outage summaries by area.
- ✅ View electricity advisories.

### Administration

- ✅ Admin-only dashboard and API access.
- ✅ View outage reports and update their statuses.
- ✅ Publish safety tips and advisories.
- ✅ View user and outage statistics.

The frontend and backend flows have been checked with a mock database. A live PostgreSQL and deployment check should be completed before submission.

## 5. Installation Instructions

### Prerequisites

- A web browser
- Visual Studio Code with the Live Server extension, or another static web server
- The GRIDWATCH GH backend and a configured PostgreSQL database

### Step 1: Get the Frontend

Clone the frontend repository:

```powershell
git clone YOUR_FRONTEND_REPOSITORY_URL
cd FRONTEND_REPOSITORY_FOLDER
```

### Step 2: Configure the API URL

The API URL is set in `js/config.js`. To run against a local backend, set it to:

```javascript
window.GRIDWATCH_API_URL = 'http://localhost:3000/api';
```

Use the deployed API URL when connecting to the deployed backend.

### Step 3: Run the Frontend

Open the frontend folder in Visual Studio Code, start Live Server, and open `index.html`. The pages use the configured API URL to send and retrieve data.

For backend setup and database instructions, see the README in the backend repository.

## 6. AI Accountability & Attribution Log

AI tools were used occasionally during development, mainly to explain concepts and help troubleshoot coding issues. They were not used to build the entire application.

| AI Tool | Purpose | My Contribution |
| --- | --- | --- |
| ChatGPT | Explain some JavaScript, Node.js and Express concepts. | I reviewed the explanations and applied what I understood to my code. |
| ChatGPT | Help identify and troubleshoot backend errors. | I checked suggested corrections and tested the routes. |
| ChatGPT | Clarify frontend and backend communication. | I implemented and connected the frontend pages with the backend functionality. |
| GitHub Copilot | Debug frontend JavaScript and CSS, and trace frontend-to-backend request issues. | I reviewed the suggestions and tested the changes in the application. |

### Personal Reflection

During development, I had difficulties connecting the frontend to the backend, especially when working with authenticated routes. I learned that creating a backend route does not automatically make a feature appear on the website. The frontend must send the right request and use the response to update the page. Working through this helped me understand how the parts of a web application connect.

## 7. Conclusion

GRIDWATCH GH gives users a way to share electricity outage information and access safety information for their communities. Developing the frontend helped me improve my understanding of HTML, CSS, JavaScript and how a website communicates with an API.
