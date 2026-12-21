
// Get the safety tips
async function loadTips() {
    const category = document.getElementById('category').value;

    try {
        let url = window.GRIDWATCH_API_URL + '/tips';

        if (category) {
            url += '?category=' + encodeURIComponent(category);
        }

        const response = await fetch(url);
        const data = await response.json();

        const tipsList = document.getElementById('tipsList');

        tipsList.innerHTML = '';

        if (!data.tips || data.tips.length === 0) {
            tipsList.textContent = 'No safety tips available.';
            return;
        }

        data.tips.forEach(function(tip) {
            const tipCard = document.createElement('div');

            tipCard.className = 'report-card';

            tipCard.innerHTML = `
                <h3>${tip.title}</h3>
                <p>${tip.content}</p>
                <p><strong>Category:</strong> ${tip.category || 'General'}</p>
                <button class="btn" onclick="bookmarkTip(${tip.tip_id})">
                    Bookmark
                </button>
            `;

            tipsList.appendChild(tipCard);
        });

    } catch (error) {
        document.getElementById('tipsList').textContent =
            'Unable to load safety tips.';
    }
}


// Bookmark a safety tip
async function bookmarkTip(tipId) {
    const token = localStorage.getItem('token');

    if (!token) {
        alert('Please log in to bookmark safety tips.');
        window.location.href = 'login.html';
        return;
    }

    try {
        const response = await fetch(
            window.GRIDWATCH_API_URL + '/bookmarks/' + tipId,
            {
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            }
        );

        const data = await response.json();

        alert(data.message);

    } catch (error) {
        alert('Unable to bookmark this safety tip.');
    }
}


// Filter tips when category changes
document.getElementById('category').addEventListener('change', loadTips);


// Load tips when the page opens
loadTips();


// Log out
const logoutButton = document.getElementById('logout');

if (logoutButton) {
    logoutButton.addEventListener('click', function() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    });
}
