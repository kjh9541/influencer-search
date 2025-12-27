document.addEventListener('DOMContentLoaded', () => {
    const keywordInput = document.getElementById('keyword');
    const minFollowersInput = document.getElementById('minFollowers');
    const searchBtn = document.getElementById('searchBtn');
    const resultsGrid = document.getElementById('resultsGrid');
    const resultsCount = document.querySelector('#resultsCount .count');

    // Trigger search on Enter key
    keywordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') search();
    });
    minFollowersInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') search();
    });

    searchBtn.addEventListener('click', search);

    async function search() {
        const keyword = keywordInput.value.trim();
        const minFollowers = minFollowersInput.value;

        // Visual feedback
        searchBtn.innerHTML = '<span class="material-icons-round spin">sync</span> Searching...';
        searchBtn.disabled = true;

        try {
            const response = await fetch(`/search?keyword=${encodeURIComponent(keyword)}&minFollowers=${minFollowers}`);
            const data = await response.json();

            displayResults(data);
        } catch (error) {
            console.error('Error fetching data:', error);
            resultsGrid.innerHTML = '<p style="text-align:center; color:red; grid-column: 1/-1;">Error loading data. Please try again.</p>';
        } finally {
            searchBtn.innerHTML = '<span class="material-icons-round">search</span> Search';
            searchBtn.disabled = false;
        }
    }

    function displayResults(data) {
        resultsCount.textContent = data.length;
        resultsGrid.innerHTML = '';

        if (data.length === 0) {
            resultsGrid.innerHTML = `
                <div class="empty-state">
                    <span class="material-icons-round">sentiment_dissatisfied</span>
                    <p>No influencers found matching your criteria.</p>
                </div>
            `;
            return;
        }

        // Performance: render a fragment
        const fragment = document.createDocumentFragment();

        // Limit to 100 for demo performance if needed, but let's try all
        // Or lazy load. For now, let's render up to 100 and add a message if truncated.
        // Actually, let's allow all for now.

        data.forEach(item => {
            const card = createCard(item);
            fragment.appendChild(card);
        });

        resultsGrid.appendChild(fragment);
    }

    function createCard(item) {
        const div = document.createElement('div');
        div.className = 'card';

        // ID & Avatar
        // Extract initials
        const id = item['아이디'] || 'Unknown';
        const initial = id.charAt(0).toUpperCase();

        const followers = formatNumber(item['팔로워']);
        const category = item['카테고리'] || '';
        const tagsRaw = item['태그'] || '';
        const tags = tagsRaw.split(' ').filter(t => t.trim() !== '').slice(0, 3); // Top 3 tags

        const url = item['URL'];

        if (url) {
            div.style.cursor = 'pointer';
            div.title = 'Click to visit Instagram';
            div.addEventListener('click', () => {
                window.open(url, '_blank');
            });
        }

        div.innerHTML = `
            <div class="card-header">
                <div class="avatar">${initial}</div>
                <div class="info">
                    <h3>${id}</h3>
                    ${category ? `<span class="category">${category}</span>` : ''}
                </div>
            </div>
            <div class="stats">
                <div class="stat-item">
                    <span class="stat-value">${followers}</span>
                    <span class="stat-label">Followers</span>
                </div>
            </div>
            <div class="tags">
                ${tags.map(tag => `<span class="tag">#${tag}</span>`).join('')}
            </div>
        `;
        return div;
    }

    function formatNumber(num) {
        num = Number(num);
        if (num >= 10000) {
            // Korean style 1.2만 or simple k
            // Using standard 'k/m' for international feel as requested "Premium", 
            // but user is Korean so '만' is friendly. Let's stick to 'k' for a global modern look
            // or maybe '만' since the data is Korean. 
            // Let's use 'k' for now as it looks cleaner in English UI.
            // Actually user instructions asked for 'Visual Excellence'. '12.5k' looks nice.
            // But let's check input data language.

            // Let's stick to simple k/m
            if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
            if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
            return num;
        }
        return num.toLocaleString();
    }
});
