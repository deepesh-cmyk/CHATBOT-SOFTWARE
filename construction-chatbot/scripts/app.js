// Main application controller
console.log('=== App.js Loading ===');

let isSignUp = false;
let app = null;

class App {
    constructor() {
        console.log('App constructor called');
        this.currentUser = null;
        this.currentPage = 'welcome';
        this.init();
    }

    init() {
        console.log('App.init() started');
        this.checkAuthStatus();
        setTimeout(() => {
            this.attachAllListeners();
            console.log('App.init() complete');
        }, 100);
    }

    attachAllListeners() {
        console.log('Attaching event listeners...');
        
        // Get Started Button
        const getStartedBtn = document.getElementById('get-started-btn');
        if (getStartedBtn) {
            getStartedBtn.onclick = (e) => {
                e.preventDefault();
                console.log('✓ Get started clicked');
                isSignUp = false;
                this.showPage('login');
                this.updateLoginUI();
                this.attachToggleButton();
            };
            console.log('✓ Get started button bound');
        }

        // Login Form
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.onsubmit = (e) => {
                e.preventDefault();
                console.log('✓ Login form submitted');
                this.handleLogin();
            };
            console.log('✓ Login form bound');
        }

        // Send Button
        const sendBtn = document.getElementById('send-btn');
        if (sendBtn) {
            sendBtn.onclick = (e) => {
                e.preventDefault();
                console.log('✓ Send clicked');
                this.sendMessage();
            };
            console.log('✓ Send button bound');
        }

        // Chat Input - Enter
        const chatInput = document.getElementById('chat-input');
        if (chatInput) {
            chatInput.onkeypress = (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            };
            console.log('✓ Chat input bound');
        }

        // Logout Button
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.onclick = (e) => {
                e.preventDefault();
                console.log('✓ Logout clicked');
                this.logout();
            };
            console.log('✓ Logout button bound');
        }

        // Tab Buttons
        const tabButtons = document.querySelectorAll('.tab-button');
        tabButtons.forEach((btn, idx) => {
            btn.onclick = (e) => {
                e.preventDefault();
                const tabName = btn.getAttribute('data-tab');
                console.log('✓ Tab clicked:', tabName);
                this.switchTab(tabName, btn);
            };
        });
        console.log('✓ Tab buttons bound');

        // Plot Input Listeners
        const plotIds = ['plot-width', 'plot-length', 'building-area', 'garden-area', 'parking-area'];
        plotIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.oninput = () => this.updatePlotSummary();
            }
        });
        console.log('✓ Plot inputs bound');

        // Settings Button
        const settingsBtn = document.getElementById('settings-btn');
        if (settingsBtn) {
            settingsBtn.onclick = (e) => {
                e.preventDefault();
                alert('Settings coming soon!');
            };
            console.log('✓ Settings button bound');
        }

        // Upload Button
        const uploadBtn = document.getElementById('upload-btn');
        if (uploadBtn) {
            uploadBtn.onclick = (e) => {
                e.preventDefault();
                alert('Upload feature coming soon!');
            };
            console.log('✓ Upload button bound');
        }

        // Voice Button
        const voiceBtn = document.getElementById('voice-input-btn');
        if (voiceBtn) {
            voiceBtn.onclick = (e) => {
                e.preventDefault();
                alert('Voice feature coming soon!');
            };
            console.log('✓ Voice button bound');
        }

        // Toggle Login/SignUp Button
        this.attachToggleButton();
        console.log('✓ All event listeners attached');
    }

    attachToggleButton() {
        const toggleBtn = document.getElementById('toggle-login-btn');
        if (toggleBtn) {
            toggleBtn.onclick = (e) => {
                e.preventDefault();
                console.log('✓ Toggle clicked');
                isSignUp = !isSignUp;
                this.updateLoginUI();
                setTimeout(() => this.attachToggleButton(), 50);
            };
        }
    }

    checkAuthStatus() {
        console.log('Checking auth status...');
        if (authManager && authManager.isAuthenticated()) {
            console.log('✓ User authenticated');
            this.currentUser = authManager.getCurrentUser();
            this.showPage('chat');
            this.loadChatMessages();
            this.loadPlotData();
        } else {
            console.log('✓ User not authenticated');
            this.showPage('welcome');
        }
    }

    showPage(pageName) {
        console.log('showPage:', pageName);
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        const page = document.getElementById(pageName + '-page');
        if (page) {
            page.classList.add('active');
            console.log('✓ Showed page:', pageName);
        }
        this.currentPage = pageName;
    }

    updateLoginUI() {
        const nameGroup = document.getElementById('name-input-group');
        const title = document.getElementById('login-title');
        const subtitle = document.getElementById('login-subtitle');
        const submitBtn = document.getElementById('login-submit-btn');
        const footerText = document.getElementById('login-footer-text');

        if (isSignUp) {
            nameGroup.style.display = 'flex';
            title.textContent = 'Create Account';
            subtitle.textContent = 'Sign up to start designing';
            submitBtn.textContent = 'Sign Up';
            footerText.innerHTML = 'Already have an account? <button type="button" id="toggle-login-btn" class="toggle-button">Sign In</button>';
        } else {
            nameGroup.style.display = 'none';
            title.textContent = 'Welcome Back';
            subtitle.textContent = 'Sign in to continue designing';
            submitBtn.textContent = 'Sign In';
            footerText.innerHTML = 'Don\'t have an account? <button type="button" id="toggle-login-btn" class="toggle-button">Sign Up</button>';
        }
    }

    handleLogin() {
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();

        if (!email || !password) {
            alert('Please fill all fields');
            return;
        }

        let name = email.split('@')[0];
        if (isSignUp) {
            const nameEl = document.getElementById('name');
            if (nameEl) name = nameEl.value.trim();
            if (!name) {
                alert('Please enter your name');
                return;
            }
        }

        console.log('Logging in:', { name, email });
        authManager.login(name, email, password);
        alert('Success!');
        document.getElementById('login-form').reset();
        
        setTimeout(() => {
            this.showPage('chat');
            this.loadChatMessages();
            this.loadPlotData();
        }, 500);
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            authManager.logout();
            if (chat) chat.clearMessages();
            utils.removeFromStorage('plotData');
            alert('Logged out successfully');
            document.getElementById('login-form').reset();
            isSignUp = false;
            this.showPage('welcome');
        }
    }

    sendMessage() {
        const input = document.getElementById('chat-input');
        const msg = input.value.trim();
        if (!msg) return;

        console.log('Sending message:', msg);
        chat.addMessage('user', msg);
        this.displayMessage({ role: 'user', content: msg, timestamp: new Date().toISOString() });
        input.value = '';
        input.style.height = 'auto';

        setTimeout(() => {
            const responses = [
                'Great! I\'m analyzing your requirements...',
                'I\'ll create a 3D design based on your specifications.',
                'Let me generate the plot layout for you.',
                'Processing your building requirements...',
                'Creating architectural design now...'
            ];
            const botMsg = responses[Math.floor(Math.random() * responses.length)];
            chat.addMessage('bot', botMsg);
            this.displayMessage({ role: 'bot', content: botMsg, timestamp: new Date().toISOString() });
        }, 800);
    }

    displayMessage(msg) {
        const container = document.getElementById('chat-messages');
        if (!container) return;
        
        const div = document.createElement('div');
        div.className = 'message ' + msg.role;
        div.innerHTML = `
            <div class="message-avatar"><i class="fas fa-${msg.role === 'user' ? 'user' : 'robot'}"></i></div>
            <div class="message-content">
                <p>${msg.content}</p>
                <span class="message-time">${new Date(msg.timestamp).toLocaleTimeString()}</span>
            </div>
        `;
        container.appendChild(div);
        container.scrollTop = container.scrollHeight;
    }

    switchTab(tabName, btn) {
        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
        const tab = document.getElementById(tabName + '-tab');
        if (tab) tab.classList.add('active');
        if (btn) btn.classList.add('active');
    }

    updatePlotSummary() {
        const w = parseFloat(document.getElementById('plot-width').value) || 0;
        const l = parseFloat(document.getElementById('plot-length').value) || 0;
        const b = parseFloat(document.getElementById('building-area').value) || 0;
        const g = parseFloat(document.getElementById('garden-area').value) || 0;
        const p = parseFloat(document.getElementById('parking-area').value) || 0;
        const total = w * l;
        const remaining = Math.max(0, total - (b + g + p));

        document.getElementById('total-area').textContent = total.toFixed(2) + ' sqm';
        document.getElementById('summary-building-area').textContent = b.toFixed(2) + ' sqm';
        document.getElementById('summary-garden-area').textContent = g.toFixed(2) + ' sqm';
        document.getElementById('summary-parking-area').textContent = p.toFixed(2) + ' sqm';
        const remainingEl = document.querySelector('#remaining-area strong');
        if (remainingEl) remainingEl.textContent = remaining.toFixed(2) + ' sqm';

        if (chat) {
            chat.setPlotData({
                width: w,
                length: l,
                buildingArea: b,
                gardenArea: g,
                parkingArea: p,
                floors: document.getElementById('floors').value,
                buildingType: document.getElementById('building-type').value
            });
        }
    }

    loadChatMessages() {
        const container = document.getElementById('chat-messages');
        if (!container) return;
        container.innerHTML = '';
        
        if (chat && chat.getMessages().length > 0) {
            chat.getMessages().forEach(msg => {
                this.displayMessage(msg);
            });
        } else {
            this.displayMessage({ 
                role: 'bot', 
                content: "Hello! I'm your AI architect. Describe your dream building - plot dimensions, rooms, style, and any special requirements. I'll create a 3D design for you!", 
                timestamp: new Date().toISOString() 
            });
        }
    }

    loadPlotData() {
        if (!chat) return;
        const data = chat.getPlotData();
        document.getElementById('plot-width').value = data.width || '';
        document.getElementById('plot-length').value = data.length || '';
        document.getElementById('building-area').value = data.buildingArea || '';
        document.getElementById('garden-area').value = data.gardenArea || '';
        document.getElementById('parking-area').value = data.parkingArea || '';
        document.getElementById('floors').value = data.floors || '2';
        document.getElementById('building-type').value = data.buildingType || 'residential';
        this.updatePlotSummary();
    }
}

// Initialize app
function startApp() {
    console.log('startApp called');
    if (!app) {
        app = new App();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startApp);
} else {
    startApp();
}

console.log('=== App.js Loaded ===');