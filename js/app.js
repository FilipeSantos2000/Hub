// ===== APP & INITIALIZATION =====
const App = {
    async init() {
        this.initTheme();

        supabaseClient.auth.onAuthStateChange((event) => {
            if (event === 'SIGNED_OUT') this.showLogin();
        });

        const session = await Auth.getSession();
        if (session) this.showApp();
        else this.showLogin();
    },

    showLogin() {
        document.getElementById('appHeader').style.display = 'none';
        document.getElementById('mainContent').innerHTML = Auth.renderLogin();
    },

    showApp() {
        document.getElementById('appHeader').style.display = 'flex';
        document.getElementById('userName').textContent = Auth.getUserName();
        this.renderApps();
    },

    onAuthStateChange(user) {
        if (user) this.showApp();
        else this.showLogin();
    },

    renderApps() {
        const main = document.getElementById('mainContent');
        main.innerHTML = `
            <section aria-labelledby="hubTitle">
                <h2 id="hubTitle">Olá, <span id="greetName"></span></h2>
                <p class="muted">Escolhe uma aplicação.</p>
                <ul class="app-grid" id="appGrid"></ul>
            </section>
        `;
        document.getElementById('greetName').textContent = Auth.getUserName();

        // Construído via DOM para evitar injeção de HTML
        const grid = document.getElementById('appGrid');
        APPS.forEach(app => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.className = 'app-card';
            a.href = app.url;
            a.style.setProperty('--app-color', app.color);

            const icon = document.createElement('span');
            icon.className = 'app-icon';
            icon.setAttribute('aria-hidden', 'true');
            icon.textContent = app.icon;

            const body = document.createElement('span');
            body.className = 'app-body';
            const name = document.createElement('span');
            name.className = 'app-name';
            name.textContent = app.name;
            const desc = document.createElement('span');
            desc.className = 'app-desc';
            desc.textContent = app.description;
            body.append(name, desc);

            const arrow = document.createElement('span');
            arrow.className = 'app-arrow';
            arrow.setAttribute('aria-hidden', 'true');
            arrow.textContent = '→';

            a.append(icon, body, arrow);
            li.appendChild(a);
            grid.appendChild(li);
        });
    },

    initTheme() {
        const saved = localStorage.getItem('hub-theme') || 'dark';
        this.applyTheme(saved);
        document.getElementById('themeToggle').addEventListener('click', () => {
            const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
            this.applyTheme(next);
            localStorage.setItem('hub-theme', next);
        });
    },

    applyTheme(theme) {
        if (theme === 'light') document.documentElement.setAttribute('data-theme', 'light');
        else document.documentElement.removeAttribute('data-theme');
        document.getElementById('themeIcon').textContent = theme === 'light' ? '☀️' : '🌙';
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#ffffff' : '#0f172a');
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());
