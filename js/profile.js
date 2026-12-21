
// Get the logged-in user's information
let user = JSON.parse(localStorage.getItem('user') || 'null');
const token = localStorage.getItem('token');

// Check whether the user is logged in
if (!user || !token) {
    window.location.href = 'login.html';
} else {

    loadProfile();
}

async function loadProfile() {
    try {
        const response = await fetch(window.GRIDWATCH_API_URL + '/auth/profile', {
            headers: { 'Authorization': 'Bearer ' + token }
        });
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to load your profile.');
        }

        user = data.user;
        localStorage.setItem('user', JSON.stringify(user));
        displayProfile();
    } catch (error) {
        document.getElementById('profileMessage').textContent = error.message;
    }
}

function displayProfile() {
    document.getElementById('profileName').textContent = user.full_name || '';
    document.getElementById('profileEmail').textContent = user.email || '';
    document.getElementById('profilePhone').textContent = user.phone || '';
    document.getElementById('profileRegion').textContent = user.region || '';
    document.getElementById('profileDistrict').textContent = user.district || '';
    document.getElementById('profileCommunity').textContent = user.community || '';
}

// Edit a profile field owned by the signed-in user
async function editProfileField(field) {

    const currentValue = user[field] || '';

    const newValue = prompt('Enter your new ' + field + ':', currentValue);

    if (newValue === null) {
        return;
    }

    if (newValue.trim() === '') {
        alert('Please enter a valid ' + field + '.');
        return;
    }

    try {
        const response = await fetch(window.GRIDWATCH_API_URL + '/auth/profile', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({ [field]: newValue.trim() })
        });
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to update your profile.');
        }

        user = data.user;
        localStorage.setItem('user', JSON.stringify(user));
        displayProfile();
        document.getElementById('profileMessage').textContent = data.message;
    } catch (error) {
        document.getElementById('profileMessage').textContent = error.message;
    }
}

const passwordChangeForm = document.getElementById('passwordChangeForm');

if (passwordChangeForm) {
    passwordChangeForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        const message = document.getElementById('passwordChangeMessage');
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmNewPassword = document.getElementById('confirmNewPassword').value;

        if (newPassword !== confirmNewPassword) {
            message.textContent = 'The new passwords do not match.';
            return;
        }

        try {
            const response = await fetch(window.GRIDWATCH_API_URL + '/auth/password', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                },
                body: JSON.stringify({
                    current_password: currentPassword,
                    new_password: newPassword
                })
            });
            const data = await response.json().catch(function() { return {}; });

            if (!response.ok) {
                throw new Error(data.message || 'Unable to change your password.');
            }

            passwordChangeForm.reset();
            message.textContent = data.message;
        } catch (error) {
            message.textContent = error.message || 'Unable to change your password.';
        }
    });
}

// Logout
document.getElementById('logout').addEventListener('click', function() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
});
