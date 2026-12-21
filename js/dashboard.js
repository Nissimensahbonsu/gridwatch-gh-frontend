// GRIDWATCH GH - Dashboard
// Loads reports, safety tips, area summaries and advisories directly into the page.

const API_URL = window.GRIDWATCH_API_URL;


// ---------- SESSION ----------

function getStoredUser() {
    try {
        return JSON.parse(localStorage.getItem('user'));
    } catch (error) {
        return null;
    }
}

const user = getStoredUser();
const token = localStorage.getItem('token');

function clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}


// ---------- HELPERS ----------

// Create an element with optional text and class
function createElement(tag, text, className) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
}

// Fetch JSON and throw a useful error if the request fails
async function fetchJSON(path, options) {
    const response = await fetch(API_URL + path, options);
    const data = await response.json().catch(function () { return {}; });

    if (!response.ok) {
        const error = new Error(data.message || 'Request failed');
        error.status = response.status;
        throw error;
    }

    return data;
}

// The API may return an array or an object like { reports: [...] }
function getList(data, key) {
    if (Array.isArray(data)) return data;
    return (data && data[key]) || [];
}

function isMine(report) {
    return user && Number(report.user_id) === Number(user.user_id);
}

function formatDate(value) {
    return value ? new Date(value).toLocaleString() : 'Not available';
}

// Load a section: fetch -> build a card for each item -> show it in the container.
// One failing section never stops the others from loading.
async function loadSection(config) {
    const container = document.getElementById(config.containerId);
    if (!container) return;

    try {
        const data = await fetchJSON(config.path);
        const items = getList(data, config.key);

        container.innerHTML = '';

        if (items.length === 0) {
            container.appendChild(createElement('p', config.emptyMessage, 'empty-message'));
            return;
        }

        items.forEach(function (item) {
            container.appendChild(config.buildCard(item));
        });

    } catch (error) {
        container.innerHTML = '';
        container.appendChild(createElement('p', config.errorMessage, 'error-message'));
    }
}


// ---------- CARD BUILDERS ----------

function buildReportCard(report) {
    const card = createElement('div', undefined, 'report-card');

    if (isMine(report)) card.classList.add('my-report');

    card.appendChild(createElement('h3', report.community + ', ' + report.district));
    card.appendChild(createElement('p', isMine(report) ? 'Your Report' : 'Reported by another user'));
    card.appendChild(createElement('p', 'Region: ' + report.region));
    card.appendChild(createElement('p', 'Description: ' + report.description));

    // Status with a coloured badge
    const status = createElement('p', 'Status: ');
    const statusText = report.status || 'reported';
    status.appendChild(
        createElement('span', statusText, 'status-badge status-' + String(statusText).toLowerCase())
    );
    card.appendChild(status);

    card.appendChild(createElement('p', 'Confirmations: ' + (report.confirmation_count || 0)));

    if (report.outage_start) {
        card.appendChild(createElement('p', 'Outage started: ' + formatDate(report.outage_start)));
    }

    card.appendChild(createElement('p', 'Date reported: ' + formatDate(report.created_at)));

    // Users can only confirm other people's reports
    if (!isMine(report)) {
        const button = createElement('button', 'Confirm Outage', 'btn btn-primary');
        button.addEventListener('click', function () {
            confirmReport(report.report_id, button);
        });
        card.appendChild(button);
    }

    return card;
}

function buildTipCard(tip) {
    const card = createElement('div', undefined, 'report-card');
    card.appendChild(createElement('h3', tip.title));
    card.appendChild(createElement('p', tip.content || tip.message || tip.description || ''));
    return card;
}

function buildSummaryCard(summary) {
    const card = createElement('div', undefined, 'report-card');
    card.appendChild(createElement('h3', summary.community + ', ' + summary.district));
    card.appendChild(createElement('p', 'Total Reports: ' + summary.total_reports));
    card.appendChild(createElement('p', 'Reported: ' + summary.reported));
    card.appendChild(createElement('p', 'Confirmed: ' + summary.confirmed));
    card.appendChild(createElement('p', 'Resolved: ' + summary.resolved));
    return card;
}

function buildAdvisoryCard(advisory) {
    const card = createElement('div', undefined, 'report-card');
    card.appendChild(createElement('h3', advisory.title));
    card.appendChild(createElement('p', advisory.message));
    card.appendChild(createElement('p', 'Region: ' + (advisory.region || 'All regions')));
    return card;
}


// ---------- SECTION LOADERS ----------

function loadReports() {
    const search = document.getElementById('reportSearch');
    const status = document.getElementById('reportStatus');
    const params = new URLSearchParams();

    if (search && search.value.trim()) params.set('search', search.value.trim());
    if (status && status.value) params.set('status', status.value);

    return loadSection({
        containerId: 'reportsList',
        path: '/reports' + (params.toString() ? '?' + params.toString() : ''),
        key: 'reports',
        emptyMessage: 'No outage reports available.',
        errorMessage: 'Unable to load outage reports.',
        buildCard: buildReportCard
    });
}

function loadTips() {
    return loadSection({
        containerId: 'tipsList',
        path: '/tips',
        key: 'tips',
        emptyMessage: 'No safety tips available.',
        errorMessage: 'Unable to load safety tips.',
        buildCard: buildTipCard
    });
}

function loadSummaries() {
    return loadSection({
        containerId: 'summaryList',
        path: '/summary',
        key: 'summaries',
        emptyMessage: 'No area summaries available.',
        errorMessage: 'Unable to load area summaries.',
        buildCard: buildSummaryCard
    });
}

function loadAdvisories() {
    return loadSection({
        containerId: 'advisoriesList',
        path: '/advisories',
        key: 'advisories',
        emptyMessage: 'No advisories available.',
        errorMessage: 'Unable to load advisories.',
        buildCard: buildAdvisoryCard
    });
}


// ---------- CONFIRM AN OUTAGE ----------

async function confirmReport(reportId, button) {
    if (button) button.disabled = true;

    try {
        const data = await fetchJSON('/confirmation/' + reportId, {
            method: 'POST',
            headers: { 'Authorization': 'Bearer ' + token }
        });

        alert(data.message || 'Outage confirmed.');
        loadReports();

    } catch (error) {
        // Expired or invalid login
        if (error.status === 401 || error.status === 403) {
            alert('Your session has expired. Please log in again.');
            clearSession();
            window.location.href = 'login.html';
            return;
        }

        alert(error.message || 'Unable to confirm this outage.');
        if (button) button.disabled = false;
    }
}


// ---------- START ----------

function init() {
    const welcome = document.getElementById('welcomeMessage');
    if (welcome) welcome.textContent = 'Welcome, ' + user.full_name;

    const logoutButton = document.getElementById('logout');
    if (logoutButton) logoutButton.addEventListener('click', clearSession);

    const reportFilters = document.getElementById('reportFilters');
    if (reportFilters) {
        reportFilters.addEventListener('submit', function (event) {
            event.preventDefault();
            loadReports();
        });
        reportFilters.addEventListener('reset', function () {
            window.setTimeout(loadReports, 0);
        });
    }

    Promise.allSettled([
        loadReports(),
        loadTips(),
        loadSummaries(),
        loadAdvisories()
    ]);
}

if (!user || !token) {
    window.location.replace('login.html');
} else {
    init();
}