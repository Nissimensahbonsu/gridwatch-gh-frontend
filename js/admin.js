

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

                const deleteButton = document.createElement('button');
                deleteButton.type = 'button';
                deleteButton.textContent = 'Delete Report';
                deleteButton.className = 'btn';
                deleteButton.addEventListener('click', function() {
                    deleteReport(report.report_id);
                });
                reportCard.appendChild(deleteButton);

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

    async function deleteReport(reportId) {
        if (!window.confirm('Delete this outage report? This action cannot be undone.')) {
            return;
        }

        try {
            const response = await fetch(
                window.GRIDWATCH_API_URL + '/admin/reports/' + reportId,
                {
                    method: 'DELETE',
                    headers: { 'Authorization': 'Bearer ' + token }
                }
            );
            const data = await response.json().catch(function() { return {}; });

            if (!response.ok) {
                throw new Error(data.message || 'Unable to delete outage report.');
            }

            alert(data.message);
            await loadAdminReports();
            await loadStatistics();
        } catch (error) {
            alert(error.message || 'Unable to delete outage report.');
        }
    }

    async function loadAdminAdvisories() {
        const advisoriesList = document.getElementById('adminAdvisories');
        if (!advisoriesList) return;

        try {
            const response = await fetch(window.GRIDWATCH_API_URL + '/advisories');
            const data = await response.json().catch(function() { return {}; });

            if (!response.ok) {
                throw new Error(data.message || 'Unable to load advisories.');
            }

            advisoriesList.replaceChildren();

            if (!Array.isArray(data.advisories) || data.advisories.length === 0) {
                advisoriesList.textContent = 'No advisories have been published.';
                return;
            }

            data.advisories.forEach(function(advisory) {
                const card = document.createElement('div');
                card.className = 'report-card';

                const title = document.createElement('h3');
                title.textContent = advisory.title;

                const message = document.createElement('p');
                message.textContent = advisory.message;

                const region = document.createElement('p');
                region.textContent = 'Region: ' + (advisory.region || 'All regions');

                const editButton = document.createElement('button');
                editButton.type = 'button';
                editButton.textContent = 'Edit Advisory';
                editButton.className = 'btn';
                editButton.addEventListener('click', function() {
                    editAdvisory(advisory);
                });

                const deleteButton = document.createElement('button');
                deleteButton.type = 'button';
                deleteButton.textContent = 'Delete Advisory';
                deleteButton.className = 'btn';
                deleteButton.addEventListener('click', function() {
                    deleteAdvisory(advisory.advisory_id);
                });

                card.appendChild(title);
                card.appendChild(message);
                card.appendChild(region);
                card.appendChild(editButton);
                card.appendChild(deleteButton);
                advisoriesList.appendChild(card);
            });
        } catch (error) {
            advisoriesList.textContent = error.message || 'Unable to load advisories.';
        }
    }

    async function editAdvisory(advisory) {
        const title = window.prompt('Edit advisory title:', advisory.title);
        if (title === null) return;

        const message = window.prompt('Edit advisory message:', advisory.message);
        if (message === null) return;

        const region = window.prompt('Edit region (leave blank for all regions):', advisory.region || '');
        if (region === null) return;

        try {
            const response = await fetch(
                window.GRIDWATCH_API_URL + '/advisories/' + advisory.advisory_id,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + token
                    },
                    body: JSON.stringify({
                        title: title.trim(),
                        message: message.trim(),
                        region: region.trim() || null
                    })
                }
            );
            const data = await response.json().catch(function() { return {}; });

            if (!response.ok) {
                throw new Error(data.message || 'Unable to update advisory.');
            }

            alert(data.message);
            await loadAdminAdvisories();
        } catch (error) {
            alert(error.message || 'Unable to update advisory.');
        }
    }

    async function deleteAdvisory(advisoryId) {
        if (!window.confirm('Delete this advisory? This action cannot be undone.')) {
            return;
        }

        try {
            const response = await fetch(
                window.GRIDWATCH_API_URL + '/advisories/' + advisoryId,
                {
                    method: 'DELETE',
                    headers: { 'Authorization': 'Bearer ' + token }
                }
            );
            const data = await response.json().catch(function() { return {}; });

            if (!response.ok) {
                throw new Error(data.message || 'Unable to delete advisory.');
            }

            alert(data.message);
            await loadAdminAdvisories();
        } catch (error) {
            alert(error.message || 'Unable to delete advisory.');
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
                    loadAdminAdvisories();
                }

            } catch (error) {
                document.getElementById('advisoryFeedback').textContent =
                    'Unable to post electricity advisory.';
            }
        });
    }

    const passwordResetForm = document.getElementById('passwordResetForm');

    if (passwordResetForm) {
        passwordResetForm.addEventListener('submit', async function(event) {
            event.preventDefault();

            const feedback = document.getElementById('passwordResetFeedback');
            const email = document.getElementById('resetUserEmail').value;
            const temporaryPassword = document.getElementById('temporaryPassword').value;

            try {
                const response = await fetch(
                    window.GRIDWATCH_API_URL + '/admin/users/password-reset',
                    {
                        method: 'PATCH',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': 'Bearer ' + token
                        },
                        body: JSON.stringify({
                            email: email,
                            temporary_password: temporaryPassword
                        })
                    }
                );
                const data = await response.json().catch(function() { return {}; });

                if (!response.ok) {
                    throw new Error(data.message || 'Unable to reset this password.');
                }

                feedback.textContent = data.message;
                passwordResetForm.reset();
            } catch (error) {
                feedback.textContent = error.message || 'Unable to reset this password.';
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
    loadAdminAdvisories();
}
