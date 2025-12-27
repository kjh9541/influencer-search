document.addEventListener('DOMContentLoaded', () => {
    const keywordInput = document.getElementById('keyword');
    const minFollowersInput = document.getElementById('minFollowers');
    const searchBtn = document.getElementById('searchBtn');
    const resultsGrid = document.getElementById('resultsGrid');
    const resultsCount = document.querySelector('#resultsCount .count');

    // Floating Bar Elements
    const floatingBar = document.getElementById('floatingBar');
    const selectionCount = document.querySelector('.selection-count');
    const sendDmBtn = document.getElementById('sendDmBtn');

    let allData = [];
    let selectedIds = new Set();

    // Initialize
    init();

    async function init() {
        await loadData();
        // Initial search (show all or empty)
        search();
    }

    async function loadData() {
        try {
            const response = await fetch('data.csv');
            const csvText = await response.text();

            return new Promise((resolve) => {
                Papa.parse(csvText, {
                    header: true,
                    skipEmptyLines: true,
                    complete: (results) => {
                        allData = results.data;
                        console.log(`Loaded ${allData.length} items`);
                        resolve();
                    },
                    error: (err) => {
                        console.error('CSV Parse Error:', err);
                        resolve();
                    }
                });
            });
        } catch (error) {
            console.error('Error loading CSV:', error);
            resultsGrid.innerHTML = '<p class="error">Failed to load data.</p>';
        }
    }

    // Trigger search on Enter key
    keywordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') search();
    });
    minFollowersInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') search();
    });

    searchBtn.addEventListener('click', search);

    sendDmBtn.addEventListener('click', handleSendDm);

    function search() {
        const keyword = keywordInput.value.trim().toLowerCase();
        const minFollowers = parseInt(minFollowersInput.value) || 0;

        // Visual feedback
        searchBtn.innerHTML = '<span class="material-icons-round spin">sync</span> Searching...';

        // Filter Data
        const filtered = allData.filter(item => {
            // 1. Keyword Filter (ID, Tags, Category)
            const id = (item['아이디'] || '').toLowerCase();
            const tags = (item['태그'] || '').toLowerCase();
            const category = (item['카테고리'] || '').toLowerCase();

            const matchKeyword = !keyword ||
                id.includes(keyword) ||
                tags.includes(keyword) ||
                category.includes(keyword);

            // 2. Followers Filter
            const followers = parseFollowers(item['팔로워']);
            const matchFollowers = followers >= minFollowers;

            return matchKeyword && matchFollowers;
        });

        displayResults(filtered);

        searchBtn.innerHTML = '<span class="material-icons-round">search</span> Search';
    }

    function parseFollowers(text) {
        if (!text) return 0;
        // Remove commas and non-numeric except dot/k/m/만/천 isn't standard in parseFloat but we handle it manually
        let cleanText = text.replace(/,/g, '');
        let num = parseFloat(cleanText.replace(/[^0-9.]/g, ""));

        if (text.includes('만')) return num * 10000;
        if (text.includes('천')) return num * 1000;
        if (text.toLowerCase().includes('k')) return num * 1000;
        if (text.toLowerCase().includes('m')) return num * 1000000;

        return num || 0;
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

        const fragment = document.createDocumentFragment();

        data.forEach(item => {
            const card = createCard(item);
            fragment.appendChild(card);
        });

        resultsGrid.appendChild(fragment);
        updateSelectionUI();
    }

    function createCard(item) {
        const div = document.createElement('div');
        div.className = 'card';

        const id = item['아이디'] || 'Unknown';
        // Unique key for selection. Using ID is best.
        const isSelected = selectedIds.has(id);
        if (isSelected) div.classList.add('selected');

        // Checkbox Click Handler
        div.addEventListener('click', (e) => {
            // If clicking link or button, don't toggle selection
            if (e.target.tagName === 'A' || e.target.closest('a')) return;

            toggleSelection(id, div);
        });

        const initial = id.charAt(0).toUpperCase();
        const followers = formatNumber(parseFollowers(item['팔로워']));
        const category = item['카테고리'] || '';
        const tagsRaw = item['태그'] || '';
        const tags = tagsRaw.split(' ').filter(t => t.trim() !== '').slice(0, 3);

        const instagramUrl = `https://www.instagram.com/${id.replace('@', '')}/`;

        div.innerHTML = `
            <div class="card-selection">
                <span class="material-icons-round checkbox-icon">
                    ${isSelected ? 'check_circle' : 'radio_button_unchecked'}
                </span>
            </div>
            <div class="card-header">
                <div class="avatar">${initial}</div>
                <div class="info">
                    <h3>
                        <a href="${instagramUrl}" target="_blank" class="instagram-link">
                            ${id} <span class="material-icons-round link-icon">open_in_new</span>
                        </a>
                    </h3>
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

    function toggleSelection(id, cardElement) {
        if (selectedIds.has(id)) {
            selectedIds.delete(id);
            cardElement.classList.remove('selected');
            cardElement.querySelector('.checkbox-icon').textContent = 'radio_button_unchecked';
        } else {
            selectedIds.add(id);
            cardElement.classList.add('selected');
            cardElement.querySelector('.checkbox-icon').textContent = 'check_circle';
        }
        updateSelectionUI();
    }

    function updateSelectionUI() {
        const count = selectedIds.size;
        selectionCount.textContent = `${count} selected`;

        if (count > 0) {
            floatingBar.classList.remove('hidden');
        } else {
            floatingBar.classList.add('hidden');
        }
    }

    function handleSendDm() {
        if (selectedIds.size === 0) return;

        // Open DMs for selected users
        // Note: Opening multiple windows might be blocked by popup blocker.
        // We will try.

        const ids = Array.from(selectedIds);

        // Strategy: Open the first one in current tab? No, keep context.
        // Open all in new tabs.

        let delayed = 0;
        ids.forEach((id) => {
            const username = id.replace('@', '');
            const url = `https://ig.me/m/${username}`;

            // Stagger to maybe avoid aggressive blocking?
            setTimeout(() => {
                window.open(url, '_blank');
            }, delayed);
            delayed += 300;
        });

        // Optional: Clear selection? No, user might want to review.
    }

    function formatNumber(num) {
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num.toLocaleString();
    }
});
