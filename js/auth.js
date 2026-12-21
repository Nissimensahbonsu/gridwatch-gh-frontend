
// USER REGISTRATION

const registerForm = document.getElementById('registerForm');

if (registerForm) {
    registerForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        const user = {
            full_name: document.getElementById('full_name').value,
            email: document.getElementById('email').value,
            password: document.getElementById('password').value,
            phone: document.getElementById('phone').value,
            region: document.getElementById('region').value,
            district: document.getElementById('district').value,
            community: document.getElementById('community').value
        };

        try {
            const response = await fetch(window.GRIDWATCH_API_URL + '/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(user)
            });

            const data = await response.json();

            document.getElementById('message').textContent = data.message;
            if (response.ok) {
                 alert('Registration successful! Please log in.');
                 window.location.href = 'login.html';
                }

        } catch (error) {
            document.getElementById('message').textContent =
                'Unable to connect to the server.';
        }
    });
}


// USER LOGIN

const loginForm = document.getElementById('loginForm');

if (loginForm) {
    loginForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        const loginDetails = {
            email: document.getElementById('loginEmail').value,
            password: document.getElementById('loginPassword').value
        };

        try {
            const response = await fetch(window.GRIDWATCH_API_URL + '/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(loginDetails)
            });

            const data = await response.json();

            document.getElementById('loginMessage').textContent = data.message;

            if (response.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));

                if (data.user.role === 'admin') {
                    window.location.href = 'admin.html';
                } else {
                    window.location.href = 'dashboard.html';
                }
            }

        } catch (error) {
            document.getElementById('loginMessage').textContent =
                'Unable to connect to the server.';
        }
    });
}
