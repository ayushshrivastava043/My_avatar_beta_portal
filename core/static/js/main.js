/**
 * 🚀 My_avatar_beta - Main JavaScript
 * ===================================
 * 
 * Core functionality for the chatbot training portal
 * Author: Ayush's Assistant
 * Version: 1.0.0-beta
 */

class MyAvatarBeta {
    constructor() {
        this.currentSession = null;
        this.currentUser = null;
        this.currentTheme = 'space';
        this.init();
    }

    init() {
        console.log('🚀 Initializing My_avatar_beta...');
        this.setupEventListeners();
        this.setupThemeSystem();
        this.loadUserPreferences();
        this.checkExistingSession();
        
        // Auto-create session if none exists
        if (!this.currentSession) {
            console.log('📝 No existing session found, creating one automatically...');
            // Use setTimeout to ensure DOM is fully ready
            setTimeout(() => {
                this.createNewSession();
            }, 100);
        }
    }

    setupEventListeners() {
        // Session management
        document.getElementById('create-session-btn')?.addEventListener('click', () => {
            this.createNewSession();
        });

        // Theme switching
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const theme = e.target.dataset.theme;
                this.switchTheme(theme);
            });
        });

        // User info form
        document.getElementById('save-user-info-btn')?.addEventListener('click', () => {
            this.saveUserInformation();
        });

        // Floating avatar click




        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 's':
                        e.preventDefault();
                        this.saveYAMLConfiguration();
                        break;
                    case 'n':
                        e.preventDefault();
                        this.createNewSession();
                        break;
                    case 't':
                        e.preventDefault();
                        this.toggleTheme();
                        break;
                }
            }
        });
    }

    setupThemeSystem() {
        // Add cosmic particles for space theme
        if (this.currentTheme === 'space') {
            this.addCosmicParticles();
        }
    }

    addCosmicParticles() {
        const particles = document.createElement('div');
        particles.className = 'cosmic-particles';
        document.body.appendChild(particles);
    }

    removeCosmicParticles() {
        const particles = document.querySelector('.cosmic-particles');
        if (particles) {
            particles.remove();
        }
    }

    switchTheme(theme) {
        console.log(`🎨 Switching to ${theme} theme...`);
        
        // Remove current theme class
        document.body.classList.remove(`${this.currentTheme}-theme`);
        
        // Add new theme class
        document.body.classList.add(`${theme}-theme`);
        
        // Update theme buttons
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.theme === theme) {
                btn.classList.add('active');
            }
        });

        // Update theme-specific elements
        if (theme === 'space') {
            this.addCosmicParticles();
        } else {
            this.removeCosmicParticles();
        }

        // Save theme preference
        this.currentTheme = theme;
        localStorage.setItem('my_avatar_beta_theme', theme);
        
        // Show theme change notification
        this.showNotification(`Switched to ${theme} theme!`, 'success');
    }

    toggleTheme() {
        const newTheme = this.currentTheme === 'space' ? 'ocean' : 'space';
        this.switchTheme(newTheme);
    }

    async createNewSession() {
        try {
            console.log('🆕 Creating new training session...');
            
            const response = await fetch('/api/session/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    user_id: this.currentUser?.id || 'auto_user'
                })
            });

            const data = await response.json();
            console.log('📡 Session creation response:', data);
            
            if (data.success) {
                this.currentSession = data.session_id;
                this.currentUser = { id: data.user_id };
                
                // Update UI
                this.updateSessionInfo(data.session_id, data.user_id);
                this.showNotification('New training session created!', 'success');
                
                // Load session data
                await this.loadSessionData(data.session_id);
                
                console.log('✅ Session created successfully:', data);
            } else {
                throw new Error(data.error || 'Failed to create session');
            }
        } catch (error) {
            console.error('❌ Error creating session:', error);
            this.showNotification(`Failed to create session: ${error.message}`, 'error');
        }
    }

    updateSessionInfo(sessionId, userId) {
        const sessionInfo = document.getElementById('session-info');
        const sessionIdElement = document.getElementById('current-session-id');
        const userIdElement = document.getElementById('current-user-id');
        
        if (sessionInfo && sessionIdElement && userIdElement) {
            sessionIdElement.textContent = sessionId.substring(0, 8) + '...';
            userIdElement.textContent = userId.substring(0, 8) + '...';
            sessionInfo.style.display = 'flex';
        }
    }

    async loadSessionData(sessionId) {
        try {
            const response = await fetch(`/api/session/${sessionId}`);
            const data = await response.json();
            
            if (data.success) {
                // Update YAML editor with session data
                const yamlEditor = document.getElementById('yaml-editor');
                if (yamlEditor && data.session.yaml_config) {
                    yamlEditor.value = data.session.yaml_config;
                    
                    // Trigger CodeMirror update if available
                    if (window.yamlEditor && window.yamlEditor.setValue) {
                        window.yamlEditor.setValue(data.session.yaml_config);
                    }
                }
                
                // Update bot name if available
                const botName = document.getElementById('bot-name');
                if (botName && data.session.yaml_config) {
                    try {
                        if (typeof jsyaml !== 'undefined') {
                            const yamlData = jsyaml.load(data.session.yaml_config);
                            if (yamlData.bot_info && yamlData.bot_info.name) {
                                botName.textContent = yamlData.bot_info.name;
                            }
                        }
                    } catch (e) {
                        console.warn('Could not parse YAML for bot name:', e);
                    }
                }
                
                console.log('✅ Session data loaded:', data.session);
            }
        } catch (error) {
            console.error('❌ Error loading session data:', error);
        }
    }

    async saveYAMLConfiguration() {
        if (!this.currentSession) {
            this.showNotification('Please create a session first!', 'warning');
            return;
        }

        try {
            const yamlContent = document.getElementById('yaml-editor').value;
            
            const response = await fetch(`/api/session/${this.currentSession}/yaml`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    yaml_content: yamlContent
                })
            });

            const data = await response.json();
            
            if (data.success) {
                this.showNotification('YAML configuration saved successfully!', 'success');
                
                // Update bot name if changed
                try {
                    const yamlData = jsyaml.load(yamlContent);
                    if (yamlData.bot_info && yamlData.bot_info.name) {
                        const botName = document.getElementById('bot-name');
                        if (botName) {
                            botName.textContent = yamlData.bot_info.name;
                        }
                    }
                } catch (e) {
                    console.warn('Could not parse YAML for bot name update:', e);
                }
            } else {
                throw new Error(data.error || 'Failed to save configuration');
            }
        } catch (error) {
            console.error('❌ Error saving YAML configuration:', error);
            this.showNotification(`Failed to save configuration: ${error.message}`, 'error');
        }
    }

    async saveUserInformation() {
        try {
            const userInfo = {
                name: document.getElementById('user-name').value,
                email: document.getElementById('user-email').value,
                company: document.getElementById('user-company').value,
                role: document.getElementById('user-role').value,
                bio: document.getElementById('user-bio').value,
                expertise: document.getElementById('user-expertise').value,
                timestamp: new Date().toISOString()
            };

            // Validate required fields
            if (!userInfo.name || !userInfo.email) {
                this.showNotification('Name and email are required!', 'warning');
                return;
            }

            // Save to localStorage for now (in production, this would go to the backend)
            localStorage.setItem('my_avatar_beta_user_info', JSON.stringify(userInfo));
            
            // Update display
            this.updateUserInfoDisplay(userInfo);
            
            this.showNotification('User information saved successfully!', 'success');
            
            // Update current user
            this.currentUser = { ...this.currentUser, ...userInfo };
            
        } catch (error) {
            console.error('❌ Error saving user information:', error);
            this.showNotification(`Failed to save user information: ${error.message}`, 'error');
        }
    }

    updateUserInfoDisplay(userInfo) {
        const displayElement = document.getElementById('user-info-display');
        if (displayElement) {
            displayElement.innerHTML = `
                <div class="user-info-item">
                    <strong>Name:</strong> ${userInfo.name}
                </div>
                <div class="user-info-item">
                    <strong>Email:</strong> ${userInfo.email}
                </div>
                <div class="user-info-item">
                    <strong>Company:</strong> ${userInfo.company || 'Not specified'}
                </div>
                <div class="user-info-item">
                    <strong>Role:</strong> ${userInfo.role || 'Not specified'}
                </div>
                <div class="user-info-item">
                    <strong>Bio:</strong> ${userInfo.bio || 'Not specified'}
                </div>
                <div class="user-info-item">
                    <strong>Expertise:</strong> ${userInfo.expertise || 'Not specified'}
                </div>
                <div class="user-info-item">
                    <strong>Last Updated:</strong> ${new Date(userInfo.timestamp).toLocaleString()}
                </div>
            `;
        }
    }



    checkExistingSession() {
        // Check for existing session in localStorage
        const savedSession = localStorage.getItem('my_avatar_beta_session');
        if (savedSession) {
            try {
                const sessionData = JSON.parse(savedSession);
                this.currentSession = sessionData.sessionId;
                this.currentUser = sessionData.user;
                
                if (this.currentSession) {
                    this.updateSessionInfo(this.currentSession, this.currentUser.id);
                    this.loadSessionData(this.currentSession);
                }
            } catch (e) {
                console.warn('Could not restore saved session:', e);
            }
        }

        // Check for saved user info
        const savedUserInfo = localStorage.getItem('my_avatar_beta_user_info');
        if (savedUserInfo) {
            try {
                const userInfo = JSON.parse(savedUserInfo);
                this.currentUser = { ...this.currentUser, ...userInfo };
                
                // Populate form fields
                Object.keys(userInfo).forEach(key => {
                    const element = document.getElementById(`user-${key}`);
                    if (element) {
                        element.value = userInfo[key];
                    }
                });
                
                // Update display
                this.updateUserInfoDisplay(userInfo);
            } catch (e) {
                console.warn('Could not restore saved user info:', e);
            }
        }
    }

    loadUserPreferences() {
        // Load saved theme
        const savedTheme = localStorage.getItem('my_avatar_beta_theme');
        if (savedTheme && (savedTheme === 'space' || savedTheme === 'ocean')) {
            this.switchTheme(savedTheme);
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#00ff88' : type === 'error' ? '#ff4444' : type === 'warning' ? '#ffaa00' : '#00d4ff'};
            color: ${type === 'success' || type === 'warning' ? '#000' : '#fff'};
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 400px;
        `;

        // Add to page
        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Close button functionality
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                notification.remove();
            }, 300);
        });

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.transform = 'translateX(100%)';
                setTimeout(() => {
                    notification.remove();
                }, 300);
            }
        }, 5000);
    }

    // Utility methods
    formatTimestamp(timestamp) {
        return new Date(timestamp).toLocaleString();
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.myAvatarBeta = new MyAvatarBeta();
    console.log('🎉 My_avatar_beta initialized successfully!');
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MyAvatarBeta;
}
