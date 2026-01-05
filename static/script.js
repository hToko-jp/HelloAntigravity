document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const newsGrid = document.getElementById('news-grid');
    const currentTopic = document.getElementById('current-topic');
    const statusIndicator = document.getElementById('status-indicator');
    const statusText = document.getElementById('status-text');
    const refreshBtn = document.getElementById('refresh-btn');

    let isFetching = false;

    // 初期ロード
    fetchNews(searchInput.value);

    // イベントリスナー
    searchBtn.addEventListener('click', () => {
        handleSearch();
    });

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });

    refreshBtn.addEventListener('click', () => {
        handleSearch();
    });

    function handleSearch() {
        const query = searchInput.value.trim();
        if (query) {
            fetchNews(query);
        }
    }

    async function fetchNews(query) {
        if (isFetching) return;
        isFetching = true;
        setLoading(true);

        try {
            // 現在のトピック名を更新
            currentTopic.textContent = query;

            const response = await fetch(`/api/news?q=${encodeURIComponent(query)}`);
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            const data = await response.json();

            renderNews(data.items);
            setStatus('Ready', 'ready');
        } catch (error) {
            console.error('Error fetching news:', error);
            newsGrid.innerHTML = '<div class="error-msg">Failed to load news. Please try again.</div>';
            setStatus('Error', 'error');
        } finally {
            isFetching = false;
            setLoading(false);
        }
    }

    function renderNews(items) {
        newsGrid.innerHTML = '';

        if (items.length === 0) {
            newsGrid.innerHTML = '<div class="no-results">No news found for this topic.</div>';
            return;
        }

        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'card';

            // HTMLタグを除去してプレーンテキストにする（XSS対策兼見た目の調整）
            const cleanSummary = stripHtml(item.summary);
            // サマリーが短すぎる場合は表示しないなどの調整も可

            card.innerHTML = `
                <div class="card-source">${item.source}</div>
                <h3 class="card-title">${item.title}</h3>
                <p class="card-summary">${cleanSummary}</p>
                <div class="card-footer">
                    <span class="card-date">${item.published}</span>
                    <a href="${item.link}" target="_blank" class="read-btn">Read Article</a>
                </div>
            `;
            newsGrid.appendChild(card);
        });
    }

    function setLoading(isLoading) {
        if (isLoading) {
            statusIndicator.className = 'status loading';
            statusText.textContent = 'Updating...';
            // スケルトン表示
            newsGrid.innerHTML = `
                <div class="card skeleton"></div>
                <div class="card skeleton"></div>
                <div class="card skeleton"></div>
                <div class="card skeleton"></div>
                <div class="card skeleton"></div>
                <div class="card skeleton"></div>
            `;
        } else {
            statusIndicator.className = 'status ready';
            statusText.textContent = 'Ready';
        }
    }

    function setStatus(text, type) {
        statusText.textContent = text;
        statusIndicator.className = `status ${type}`;
    }

    function stripHtml(html) {
        let tmp = document.createElement("DIV");
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || "";
    }
});
