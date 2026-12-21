

// GET THE LOGGED-IN ADMIN
const user = JSON.parse(localStorage.getItem('user'));
const token = localStorage.getItem('token');

// CHECK IF THE USER IS AN ADMIN
if (!user || !token || user.role !== 'admin') {
    window.location.href = 'login.html';
} else {

    // LOAD ADMIN STATISTICS
    async function loadStatistics() {
        try {
            const response = await fetch(
                window.GRIDWATCH_API_URL + '/admin/statistics',
                {
                    headers: {
                        'Authorization': 'Bearer ' + token
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            const stats = data.statistics || data;

            document.getElementById('totalUsers').textContent =
                stats.total_users ?? stats.totalUsers ?? 0;

            document.getElementById('totalReports').textContent =
                stats.total_reports ?? stats.totalReports ?? 0;

            document.getElementById('confirmedReports').textContent =
                stats.confirmed_reports ?? stats.confirmedReports ?? 0;

            document.getElementById('resolvedReports').textContent =
                stats.resolved_reports ?? stats.resolvedReports ?? 0;

        } catch (error) {
            console.log('Unable to load statistics:', error);
        }
    }


    // LOAD ALL OUTAGE REPORTS
    async function loadAdminReports() {
        try {
            const response = await fetch(
                window.GRIDWATCH_API_URL + '/reports'
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            const reportsList = document.getElementById('adminReports');
            reportsList.innerHTML = '';

            if (!data.reports || data.reports.length === 0) {
                reportsList.textContent = 'No outage reports available.';
                return;
            }

            data.reports.forEach(function(report) {
                const reportCard = document.createElement('div');
                reportCard.className = 'report-card';

                const title = document.createElement('h3');
                title.textContent =
                    report.community + ', ' + report.district;

                const region = document.createElement('p');
                region.textContent = 'Region: ' + report.region;

                const description = document.createElement('p');
                description.textContent =
                    'Description: ' + report.description;

                const status = document.createElement('p');
                status.textContent = 'Current Status: ' + report.status;

                const statusSelect = document.createElement('select');

                ['reported', 'confirmed', 'resolved'].forEach(function(value) {
                    const option = document.createElement('option');
                    option.value = value;
                    option.textContent =
                        value.charAt(0).toUpperCase() + value.slice(1);

                    if (value === report.status) {
                        option.selected = true;
                    }

                    statusSelect.appendChild(option);
                });

                const updateButton = document.createElement('button');
                updateButton.textContent = 'Update Status';
                updateButton.className = 'btn';

                updateButton.addEventListener('click', function() {
                    updateReportStatus(report.report_id, statusSelect.value);
                });

                reportCard.appendChild(title);
                reportCard.appendChild(region);
                reportCard.appendChild(description);
                reportCard.appendChild(status);
                reportCard.appendChild(statusSelect);
                reportCard.appendChild(updateButton);

                reportsList.appendChild(reportCard);
            });

        } catch (error) {
            console.log('Unable to load reports:', error);
            document.getElementById('adminReports').textContent =
                'Unable to load outage reports.';
        }
    }


    // UPDATE OUTAGE REPORT STATUS
    async function updateReportStatus(reportId, newStatus) {
        try {
            const response = await fetch(
                window.GRIDWATCH_API_URL + '/admin/reports/' +
                reportId + '/status',
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + token
                    },
                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            );

            const data = await response.json();

            alert(data.message);

            if (response.ok) {
                loadAdminReports();
                loadStatistics();
            }

        } catch (error) {
            alert('Unable to update report status.');
        }
    }


    // PUBLISH SAFETY TIPS
    const tipForm = document.getElementById('tipForm');

    if (tipForm) {
        tipForm.addEventListener('submit', async function(event) {
            event.preventDefault();

            const tip = {
                title: document.getElementById('tipTitle').value,
                content: document.getElementById('tipContent').value,
                category: document.getElementById('tipCategory').value
            };

            try {
                const response = await fetch(
                    window.GRIDWATCH_API_URL + '/admin/tips',
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': 'Bearer ' + token
                        },
                        body: JSON.stringify(tip)
                    }
                );

                const data = await response.json();

                document.getElementById('tipMessage').textContent =
                    data.message;

                if (response.ok) {
                    tipForm.reset();
                }

            } catch (error) {
                document.getElementById('tipMessage').textContent =
                    'Unable to publish safety tip.';
            }
        });
    }


    // POST ELECTRICITY ADVISORIES
    const advisoryForm = document.getElementById('advisoryForm');

    if (advisoryForm) {
        advisoryForm.addEventListener('submit', async function(event) {
            event.preventDefault();

            const advisory = {
                title: document.getElementById('advisoryTitle').value,
                message: document.getElementById('advisoryMessage').value,
                region: document.getElementById('advisoryRegion').value || null
            };

            try {
                const response = await fetch(
                    window.GRIDWATCH_API_URL + '/advisories',
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': 'Bearer ' + token
                        },
                        body: JSON.stringify(advisory)
                    }
                );

                const data = await response.json();

                document.getElementById('advisoryFeedback').textContent =
                    data.message;

                if (response.ok) {
                    advisoryForm.reset();
                }

            } catch (error) {
                document.getElementById('advisoryFeedback').textContent =
                    'Unable to post electricity advisory.';
            }
        });
    }


    // LOG OUT
    const logoutButton = document.getElementById('logout');

    if (logoutButton) {
        logoutButton.addEventListener('click', function() {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        });
    }

    // LOAD ADMIN DASHBOARD
    loadStatistics();
    loadAdminReports();
}
