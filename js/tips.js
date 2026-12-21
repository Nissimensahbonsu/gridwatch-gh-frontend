
function buildTipCard(tip, showBookmarkButton) {
    const tipCard = document.createElement('div');
    tipCard.className = 'report-card';

    const title = document.createElement('h3');
    title.textContent = tip.title || '';

    const content = document.createElement('p');
    content.textContent = tip.content || '';

    const categoryLabel = document.createElement('p');
    const categoryName = document.createElement('strong');
    categoryName.textContent = 'Category: ';
    categoryLabel.appendChild(categoryName);
    categoryLabel.appendChild(
        document.createTextNode(tip.category || 'General')
    );

    tipCard.appendChild(title);
    tipCard.appendChild(content);
    tipCard.appendChild(categoryLabel);

    if (showBookmarkButton) {
        const bookmarkButton = document.createElement('button');
        bookmarkButton.type = 'button';
        bookmarkButton.className = 'btn';
        bookmarkButton.textContent = 'Bookmark';
        bookmarkButton.addEventListener('click', function() {
            bookmarkTip(tip.tip_id);
        });
        tipCard.appendChild(bookmarkButton);
    }

    return tipCard;
}


// Get the safety tips
async function loadTips() {
    const category = document.getElementById('category').value;

    try {
        let url = window.GRIDWATCH_API_URL + '/tips';

        if (category) {
            url += '?category=' + encodeURIComponent(category);
        }

        const response = await fetch(url);
        const data = await response.json().catch(function() { return {}; });

        if (!response.ok) {
            throw new Error(data.message || 'Unable to load safety tips.');
        }

        if (!Array.isArray(data.tips)) {
            throw new Error('The server returned an invalid safety tips response.');
        }

        const tipsList = document.getElementById('tipsList');
        tipsList.replaceChildren();

        if (data.tips.length === 0) {
            tipsList.textContent = 'No safety tips available.';
            return;
        }

        data.tips.forEach(function(tip) {
            tipsList.appendChild(buildTipCard(tip, true));
        });
    } catch (error) {
        document.getElementById('tipsList').textContent =
            error.message || 'Unable to load safety tips.';
    }
}

function showBookmarksLogin(container, message) {
    const link = document.createElement('a');
    link.href = 'login.html';
    link.textContent = message;
    container.replaceChildren(link);
}

async function loadBookmarks() {
    const bookmarksList = document.getElementById('bookmarksList');
    const token = localStorage.getItem('token');

    if (!token) {
        showBookmarksLogin(bookmarksList, 'Log in to view your bookmarked tips.');
        return;
    }

    try {
        const response = await fetch(
            window.GRIDWATCH_API_URL + '/bookmarks',
            {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            }
        );
        const data = await response.json().catch(function() { return {}; });

        if (!response.ok) {
            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                showBookmarksLogin(
                    bookmarksList,
                    'Your session expired. Log in to view your bookmarks.'
                );
                return;
            }

            throw new Error(data.message || 'Unable to load bookmarked tips.');
        }

        if (!Array.isArray(data.bookmarks)) {
            throw new Error('The server returned an invalid bookmarks response.');
        }

        bookmarksList.replaceChildren();

        if (data.bookmarks.length === 0) {
            bookmarksList.textContent = 'You have not bookmarked any tips yet.';
            return;
        }

        data.bookmarks.forEach(function(tip) {
            bookmarksList.appendChild(buildTipCard(tip, false));
        });
    } catch (error) {
        bookmarksList.textContent =
            error.message || 'Unable to load bookmarked tips.';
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

        const data = await response.json().catch(function() { return {}; });
        if (!response.ok) {
            throw new Error(data.message || 'Unable to bookmark this safety tip.');
        }

        await loadBookmarks();
        alert(data.message || 'Safety tip bookmarked.');

    } catch (error) {
        alert(error.message || 'Unable to bookmark this safety tip.');
    }
}


// Filter tips when category changes
document.getElementById('category').addEventListener('change', loadTips);


// Load tips when the page opens
loadTips();
loadBookmarks();


// Log out
const logoutButton = document.getElementById('logout');

if (logoutButton) {
    logoutButton.addEventListener('click', function() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    });
}
