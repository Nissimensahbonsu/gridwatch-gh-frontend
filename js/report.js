
// Get the logged-in user's token
const token = localStorage.getItem('token');

// Check whether the user is logged in
if (!token) {
    window.location.href = 'login.html';
}


// Get the report form
const reportForm = document.getElementById('reportForm');


// Submit an outage report
if (reportForm) {

    reportForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        if (!token) {
            window.location.href = 'login.html';
            return;
        }

        const submitButton = reportForm.querySelector('button[type="submit"]');
        const message = document.getElementById('reportMessage');
        if (submitButton) submitButton.disabled = true;

        // Collect the outage information
        const report = {
            region: document.getElementById('region').value,
            district: document.getElementById('district').value,
            community: document.getElementById('community').value,
            description: document.getElementById('description').value,
            outage_start: document.getElementById('outage_start').value || null
        };

        try {

            // Send the report to the backend
            const response = await fetch(window.GRIDWATCH_API_URL + '/reports', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                },
                body: JSON.stringify(report)
            });

            const data = await response.json().catch(function () { return {}; });

            if (response.ok) {
                alert('Your outage report has been submitted successfully!');
                // Return the user to their dashboard
                window.location.href = 'dashboard.html';
            } else {
                if (response.status === 401 || response.status === 403) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    window.location.href = 'login.html';
                    return;
                }
                message.textContent = data.message || 'Unable to submit your report.';
            }
        } catch (error) {
            message.textContent = 'Unable to connect to the server. Please try again.';
        } finally {
            if (submitButton) submitButton.disabled = false;
        }
    });
}


// Logout
const logout = document.getElementById('logout');

if (logout) {
    logout.addEventListener('click', function() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    });
}
