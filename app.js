// ===== STATE =====
let currentJoke = null;
let jokeHistory = [];
const allSources = ['jokeapi', 'chucknorris', 'dadjoke', 'official'];

const categoryEmojis = {
    Programming: '💻', Misc: '🎲', Pun: '😄', Dark: '💀',
    Spooky: '👻', Christmas: '🎄', Any: '🎭',
    'Chuck Norris': '🥋', 'Dad Joke': '👨', General: '🎭'
};

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initActionButtons();
    initKeyboardShortcuts();
    fetchJoke();
});

// ===== THEME =====
function initTheme() {
    const toggle = document.getElementById('theme-toggle');
    const saved = localStorage.getItem('jokebox_theme');
    if (saved === 'dark') {
        document.body.classList.add('dark');
        toggle.querySelector('.theme-icon').textContent = '☀️';
    }
    toggle.addEventListener('click', () => {
        document.body.classList.toggle('dark');
        const isDark = document.body.classList.contains('dark');
        toggle.querySelector('.theme-icon').textContent = isDark ? '☀️' : '🌙';
        localStorage.setItem('jokebox_theme', isDark ? 'dark' : 'light');
    });
}

// ===== ACTION BUTTONS =====
function initActionButtons() {
    document.getElementById('next-btn').addEventListener('click', fetchJoke);
    document.getElementById('copy-btn').addEventListener('click', copyJoke);
    document.getElementById('read-btn').addEventListener('click', readJoke);
    document.getElementById('share-btn').addEventListener('click', shareJoke);
}

// ===== KEYBOARD SHORTCUTS =====
function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        const tag = document.activeElement.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (e.code === 'Space' || e.key === 'ArrowRight') {
            e.preventDefault();
            fetchJoke();
        }
    });
}

// ===== FETCH LOGIC =====
function getRandomSource() {
    return allSources[Math.floor(Math.random() * allSources.length)];
}

async function fetchJoke(retries = 0) {
    showSkeleton();
    const source = getRandomSource();

    try {
        const joke = await fetchFromSource(source);
        if (!joke || (!joke.text && !joke.setup)) throw new Error('Invalid joke data');
        currentJoke = joke;
        addToHistory(joke);
        displayJoke(joke);
    } catch (err) {
        console.error(`[${source}] failed:`, err.message);
        if (retries < 3) {
            await fetchJoke(retries + 1);
        } else {
            showError();
        }
    }
}

async function fetchFromSource(source) {
    switch (source) {
        case 'jokeapi': return await fetchJokeAPI();
        case 'chucknorris': return await fetchChuckNorris();
        case 'dadjoke': return await fetchDadJoke();
        case 'official': return await fetchOfficialAPI();
        default: return null;
    }
}

async function fetchJokeAPI() {
    const url = 'https://v2.jokeapi.dev/joke/Any?type=any&safe-mode';
    const res = await fetch(url);
    if (!res.ok) throw new Error(`JokeAPI HTTP ${res.status}`);
    const data = await res.json();
    if (data.error) throw new Error(data.message);
    if (data.flags?.nsfw) return await fetchJokeAPI();

    return normalize({
        type: data.type,
        text: data.joke || null,
        setup: data.setup || null,
        delivery: data.delivery || null,
        category: data.category,
        emoji: categoryEmojis[data.category] || '🎭',
        source: 'JokeAPI',
        sourceEmoji: '😂'
    });
}

async function fetchChuckNorris() {
    const url = 'https://api.chucknorris.io/jokes/random';
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Chuck Norris HTTP ${res.status}`);
    const data = await res.json();

    return normalize({
        type: 'single',
        text: data.value,
        category: 'Chuck Norris',
        emoji: '🥋',
        source: 'Chuck Norris',
        sourceEmoji: '🥋'
    });
}

async function fetchDadJoke() {
    const res = await fetch('https://icanhazdadjoke.com/', {
        headers: { 'Accept': 'application/json' }
    });
    if (!res.ok) throw new Error(`Dad Joke HTTP ${res.status}`);
    const data = await res.json();

    return normalize({
        type: 'single',
        text: data.joke,
        category: 'Dad Joke',
        emoji: '👨',
        source: 'Dad Jokes',
        sourceEmoji: '👨'
    });
}

async function fetchOfficialAPI() {
    const res = await fetch('https://official-joke-api.appspot.com/random_joke');
    if (!res.ok) throw new Error(`Official API HTTP ${res.status}`);
    const data = await res.json();

    return normalize({
        type: 'twopart',
        text: null,
        setup: data.setup,
        delivery: data.punchline,
        category: data.type || 'General',
        emoji: categoryEmojis[data.type] || '🎭',
        source: 'Official API',
        sourceEmoji: '🎭'
    });
}

function normalize(data) {
    return {
        id: crypto.randomUUID(),
        type: data.type,
        text: data.text || null,
        setup: data.setup || null,
        delivery: data.delivery || null,
        category: data.category,
        emoji: data.emoji,
        source: data.source,
        sourceEmoji: data.sourceEmoji,
        fetchedAt: Date.now()
    };
}

// ===== DISPLAY =====
function showSkeleton() {
    document.getElementById('joke-card').innerHTML = `
        <div class="skeleton-loader">
            <div class="skeleton-line skeleton-title"></div>
            <div class="skeleton-line skeleton-text"></div>
            <div class="skeleton-line skeleton-text short"></div>
        </div>`;
}

function showError() {
    document.getElementById('joke-card').innerHTML = `
        <div class="error-card">
            <p>😅 Couldn't fetch a joke. Check your connection!</p>
            <button class="retry-btn" onclick="fetchJoke()">🔁 Retry</button>
        </div>`;
}

function displayJoke(joke) {
    const card = document.getElementById('joke-card');

    const bodyHTML = joke.type === 'twopart'
        ? `<p class="joke-setup">${escapeHTML(joke.setup)}</p>
           <button class="reveal-btn" onclick="revealPunchline(this)">Reveal punchline 👇</button>
           <p class="joke-delivery hidden">${escapeHTML(joke.delivery)}</p>`
        : `<p class="joke-text">${escapeHTML(joke.text)}</p>`;

    card.innerHTML = `
        <div class="joke-content">
            <div class="card-header">
                <div class="badges-left">
                    <span class="badge category-badge">${joke.emoji} ${escapeHTML(joke.category)}</span>
                    <span class="badge source-badge">${joke.sourceEmoji} ${escapeHTML(joke.source)}</span>
                </div>
                <span class="badge type-badge">${joke.type === 'twopart' ? 'Two-part' : 'Single'}</span>
            </div>
            <div class="card-body">${bodyHTML}</div>
        </div>`;
}

function revealPunchline(btn) {
    const delivery = btn.nextElementSibling;
    if (delivery) delivery.classList.remove('hidden');
    btn.style.display = 'none';
}

function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ===== HISTORY =====
function addToHistory(joke) {
    jokeHistory.unshift({ ...joke, displayText: joke.type === 'single' ? joke.text : joke.setup });
    if (jokeHistory.length > 5) jokeHistory.pop();
    renderHistory();
}

function renderHistory() {
    const list = document.getElementById('history-list');
    if (jokeHistory.length === 0) {
        list.innerHTML = '<p class="empty-hint">Your recent jokes will appear here.</p>';
        return;
    }

    list.innerHTML = jokeHistory.map((item, i) => `
        <div class="history-item">
            <p class="history-item-text">${escapeHTML(item.displayText)}</p>
            <div class="history-item-meta">
                <span class="badge category-badge">${item.emoji} ${escapeHTML(item.category)}</span>
                <span class="badge source-badge">${item.sourceEmoji} ${escapeHTML(item.source)}</span>
                <span class="badge type-badge">${item.type === 'twopart' ? 'Two-part' : 'Single'}</span>
                <button class="restore-btn" onclick="restoreFromHistory(${i})">↩️ Restore</button>
            </div>
        </div>`).join('');
}

function restoreFromHistory(index) {
    const joke = jokeHistory[index];
    if (joke) {
        currentJoke = joke;
        displayJoke(joke);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// ===== COPY =====
function copyJoke() {
    if (!currentJoke) return;
    const text = currentJoke.type === 'single'
        ? currentJoke.text
        : `${currentJoke.setup}\n\n${currentJoke.delivery}`;

    navigator.clipboard.writeText(text).then(() => {
        const btn = document.getElementById('copy-btn');
        btn.classList.add('copied');
        btn.innerHTML = '<span>✅</span> Copied!';
        setTimeout(() => {
            btn.classList.remove('copied');
            btn.innerHTML = '<span>📋</span> Copy';
        }, 1800);
    }).catch(() => {});
}

// ===== READ ALOUD =====
function readJoke() {
    if (!currentJoke) return;
    const text = currentJoke.type === 'single'
        ? currentJoke.text
        : `${currentJoke.setup}. ${currentJoke.delivery}`;

    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
}

// ===== SHARE =====
function shareJoke() {
    if (!currentJoke) return;
    const text = currentJoke.type === 'single'
        ? currentJoke.text
        : `${currentJoke.setup}... ${currentJoke.delivery}`;
    const tweet = encodeURIComponent(`${text}\n\n😂 Via JokeBox 🎭`);
    window.open(`https://twitter.com/intent/tweet?text=${tweet}`, '_blank');
}