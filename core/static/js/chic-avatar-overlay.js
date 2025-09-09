/**
 * 🎭 Chic Avatar Overlay System
 * 
 * How it works:
 * 1. Creates an overlay layer on top of your webpage
 * 2. Large Chic avatar on the left side
 * 3. Chat bubbles appear above the avatar (like she's speaking)
 * 4. Input field at the bottom of the overlay
 * 5. Integrated with your existing chatbot API
 * 
 * Features:
 * - Overlay layer (not split screen)
 * - Large avatar on left
 * - Chat bubbles above avatar
 * - Input field at bottom
 * - Clean, integrated design
 */

class ChicAvatarOverlay {
    constructor(config = {}) {
        this.config = {
            avatarGifUrl: config.avatarGifUrl || 'static/images/20250819-1937-Chic-Animated-Co-unscreen.gif',
            avatarName: config.avatarName || 'Chic Assistant',
            primaryColor: config.primaryColor || '#ff6b6b',
            secondaryColor: config.secondaryColor || '#ff8e8e',
            avatarSize: config.avatarSize || 270,
            ...config
        };
        
        this.isOpen = false;
        this.currentSessionId = null;
        this.init();
    }

    init() {
        this.createOverlay();
        this.createAvatar();
        this.createChatBubbles();
        this.createInputField();
        this.createConversationInterface();
        this.initializeChat();
        this.showFirstPrompt();
    }

    createOverlay() {
        // Create main overlay container - integrated with main screen
        const overlay = document.createElement('div');
        overlay.className = 'chic-avatar-overlay';
        overlay.id = 'chic-avatar-overlay';
        
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            z-index: 999999;
            display: none;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            pointer-events: none;
        `;

        document.body.appendChild(overlay);
    }

    createAvatar() {
        // Create avatar container on the left side
        const avatarContainer = document.createElement('div');
        avatarContainer.className = 'chic-avatar-container';
        avatarContainer.id = 'chic-avatar-container';
        
        avatarContainer.style.cssText = `
            position: fixed;
            right: 20px;
            bottom: 60px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 10px;
            z-index: 1000000;
            width: 250px;
            height: 240px;
        `;

        // Create large avatar image - no circular container
        const avatarImg = document.createElement('img');
        avatarImg.src = this.config.avatarGifUrl;
        avatarImg.alt = this.config.avatarName;
        avatarImg.className = 'chic-avatar-img';
        
        avatarImg.style.cssText = `
            width: ${this.config.avatarSize}px;
            height: ${this.config.avatarSize}px;
            object-fit: contain;
            filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.3));
            transition: all 0.3s ease;
            cursor: pointer;
        `;

        // Add hover effect - no circular container
        avatarImg.addEventListener('mouseenter', () => {
            avatarImg.style.transform = 'scale(1.05)';
            avatarImg.style.filter = 'drop-shadow(0 12px 24px rgba(0, 0, 0, 0.5))';
        });

        avatarImg.addEventListener('mouseleave', () => {
            avatarImg.style.transform = 'scale(1)';
            avatarImg.style.filter = 'drop-shadow(0 8px 16px rgba(0, 0, 0, 0.3))';
        });

        // Add click to toggle overlay
        avatarImg.addEventListener('click', () => {
            this.toggleOverlay();
        });

        // No text label - just the avatar

        avatarContainer.appendChild(avatarImg);
        document.body.appendChild(avatarContainer);
    }

    createChatBubbles() {
        // Create chat bubbles container above avatar
        const bubblesContainer = document.createElement('div');
        bubblesContainer.className = 'chic-chat-bubbles';
        bubblesContainer.id = 'chic-chat-bubbles';
        
        bubblesContainer.style.cssText = `
            position: fixed;
            right: 20px;
            bottom: ${this.config.avatarSize + 250}px;
            width: 250px;
            height: 200px;
            pointer-events: none;
            z-index: 1000001;
            transform: translateX(0px);
        `;

        document.body.appendChild(bubblesContainer);
    }

    createConversationInterface() {
        // Create stylish conversation documentation interface on the left
        const conversationInterface = document.createElement('div');
        conversationInterface.className = 'chic-conversation-interface';
        conversationInterface.id = 'chic-conversation-interface';
        
        conversationInterface.style.cssText = `
            position: fixed;
            left: 20px;
            bottom: 20px;
            width: 300px;
            max-height: 300px;
            background: rgba(0, 0, 0, 0.9);
            border: 2px solid rgba(255, 107, 107, 0.5);
            border-radius: 15px;
            padding: 20px;
            overflow-y: auto;
            z-index: 1000003;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            display: none;
        `;

        conversationInterface.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid rgba(255, 107, 107, 0.3);">
                <h3 style="margin: 0; color: #ff6b6b; font-size: 16px;">💬 Conversation Log</h3>
                <div>
                    <button onclick="chicAvatarOverlay.clearConversation()" style="background: none; border: none; color: #ff6b6b; font-size: 14px; cursor: pointer; padding: 5px 10px; border-radius: 10px; transition: all 0.3s ease; margin-right: 10px;">Clear</button>
                    <button onclick="chicAvatarOverlay.toggleConversationLog()" style="background: none; border: none; color: #ff6b6b; font-size: 14px; cursor: pointer; padding: 5px 10px; border-radius: 10px; transition: all 0.3s ease;">✕</button>
                </div>
            </div>
            <div id="chic-conversation-log" style="max-height: 200px; overflow-y: auto;">
                <!-- Conversation entries will be added here -->
            </div>
        `;

        document.body.appendChild(conversationInterface);
        
        // Create toggle button to open conversation log
        const toggleButton = document.createElement('button');
        toggleButton.innerHTML = '📝';
        toggleButton.onclick = () => this.toggleConversationLog();
        toggleButton.style.cssText = `
            position: fixed;
            left: 20px;
            bottom: 20px;
            width: 50px;
            height: 50px;
            background: #ff6b6b;
            color: white;
            border: none;
            border-radius: 50%;
            cursor: pointer;
            font-size: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000004;
            transition: all 0.3s ease;
        `;
        
        document.body.appendChild(toggleButton);
    }

    createInputField() {
        // Create input field at the bottom of the overlay
        const inputContainer = document.createElement('div');
        inputContainer.className = 'chic-input-container';
        inputContainer.id = 'chic-input-container';
        
        inputContainer.style.cssText = `
            position: fixed;
            right: 20px;
            bottom: 20px;
            display: flex;
            gap: 15px;
            align-items: center;
            z-index: 1000002;
        `;

        // Create input field
        const input = document.createElement('input');
        input.type = 'text';
        input.id = 'chic-chat-input';
        input.placeholder = 'Type your message...';
        input.onkeypress = (e) => this.handleKeyPress(e);
        
        input.style.cssText = `
            width: 200px;
            padding: 10px 15px;
            border: 2px solid rgba(255, 107, 107, 0.5);
            border-radius: 20px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            font-size: 14px;
            outline: none;
            transition: all 0.3s ease;
        `;

        // Create send button - small arrow icon, light blue color
        const sendBtn = document.createElement('button');
        sendBtn.innerHTML = '→';
        sendBtn.onclick = () => this.sendMessage();
        
        sendBtn.style.cssText = `
            padding: 8px;
            background: #4da6ff;
            color: white;
            border: none;
            border-radius: 50%;
            cursor: pointer;
            font-size: 18px;
            font-weight: bold;
            width: 35px;
            height: 35px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
        `;

        // Add hover effects
        input.addEventListener('focus', () => {
            input.style.borderColor = 'rgba(255, 107, 107, 1)';
            input.style.boxShadow = '0 0 20px rgba(255, 107, 107, 0.3)';
        });

        input.addEventListener('blur', () => {
            input.style.borderColor = 'rgba(255, 107, 107, 0.5)';
            input.style.boxShadow = 'none';
        });

        sendBtn.addEventListener('mouseenter', () => {
            sendBtn.style.transform = 'translateY(-2px)';
            sendBtn.style.boxShadow = '0 5px 15px rgba(255, 107, 107, 0.4)';
        });

        sendBtn.addEventListener('mouseleave', () => {
            sendBtn.style.transform = 'translateY(0)';
            sendBtn.style.boxShadow = 'none';
        });

        inputContainer.appendChild(input);
        inputContainer.appendChild(sendBtn);
        document.body.appendChild(inputContainer);
    }

    initializeChat() {
        // Get existing session ID from the page
        const sessionElement = document.getElementById('current-session-id');
        if (sessionElement) {
            this.currentSessionId = sessionElement.textContent;
        } else {
            // Try to get session ID from the main app
            if (window.currentSessionId) {
                this.currentSessionId = window.currentSessionId;
            } else {
                // Wait a bit and try again
                setTimeout(() => {
                    const sessionElement = document.getElementById('current-session-id');
                    if (sessionElement) {
                        this.currentSessionId = sessionElement.textContent;
                    } else if (window.currentSessionId) {
                        this.currentSessionId = window.currentSessionId;
                    }
                }, 1000);
            }
        }
    }

    toggleOverlay() {
        const overlay = document.getElementById('chic-avatar-overlay');
        const inputContainer = document.getElementById('chic-input-container');
        
        if (overlay.style.display === 'none') {
            overlay.style.display = 'block';
            inputContainer.style.display = 'flex';
            document.getElementById('chic-chat-input').focus();
        } else {
            overlay.style.display = 'none';
            inputContainer.style.display = 'none';
            this.hideAllChatBubbles();
        }
    }

    async createSession() {
        try {
            const response = await fetch('/api/session/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ user_id: 'avatar_beta_user' })
            });
            
            const data = await response.json();
            if (data.success) {
                this.currentSessionId = data.session_id;
                console.log('✅ Session created:', this.currentSessionId);
            }
        } catch (error) {
            console.error('❌ Error creating session:', error);
        }
    }

    async sendMessage() {
        const input = document.getElementById('chic-chat-input');
        const message = input.value.trim();
        if (!message) return;

        // Don't show user message as bubble - just clear input
        input.value = '';

        // Ensure we have a session ID
        if (!this.currentSessionId) {
            await this.createSession();
        }

        try {
            // Send to your chatbot API
            const response = await fetch(`/api/session/${this.currentSessionId}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: message })
            });

            const data = await response.json();
            
            if (data.success) {
                // Show bot response as bubble above avatar
                this.showChatBubble(data.response, 'bot');
                // Log the conversation
                this.logConversation(message, data.response);
            } else {
                // Handle error
                const errorMsg = 'Sorry, I encountered an error. Please try again.';
                this.showChatBubble(errorMsg, 'bot');
                this.logConversation(message, errorMsg);
                console.error('Chic Chat API Error:', data.error);
            }
        } catch (error) {
            console.error('Chic Chat: Error sending message:', error);
            const errorMsg = 'Sorry, I\'m having trouble connecting. Please try again.';
            this.showChatBubble(errorMsg, 'bot');
        }
    }

    showChatBubble(content, type) {
        const bubblesContainer = document.getElementById('chic-chat-bubbles');
        const bubble = document.createElement('div');
        bubble.className = `chic-chat-bubble ${type}`;
        bubble.innerHTML = `<p style="margin: 0; word-wrap: break-word;">${content}</p>`;
        
        // Style the bubble - black color, smaller size
        bubble.style.cssText = `
            position: absolute;
            max-width: 200px;
            padding: 12px 16px;
            border-radius: 18px;
            font-size: 14px;
            line-height: 1.3;
            opacity: 0;
            transform: translateY(-20px);
            transition: all 0.3s ease;
            pointer-events: none;
            ${type === 'user' ? 
                'background: rgba(0, 0, 0, 0.9); color: white; text-align: right; right: 0;' : 
                'background: rgba(0, 0, 0, 0.9); color: white; border: 2px solid rgba(255, 107, 107, 0.3); left: 0;'
            }
        `;
        
        // Position bubble above avatar
        const avatar = document.getElementById('chic-avatar-container');
        if (avatar) {
            const avatarRect = avatar.getBoundingClientRect();
            bubble.style.top = (avatarRect.top - 100) + 'px';
        } else {
            bubble.style.top = '100px';
        }
        
        bubblesContainer.appendChild(bubble);
        
        // Animate bubble appearance
        setTimeout(() => {
            bubble.style.opacity = '1';
            bubble.style.transform = 'translateY(0)';
        }, 100);
        
        // Auto-remove bubble after 6 seconds
        setTimeout(() => {
            bubble.style.opacity = '0';
            bubble.style.transform = 'translateY(-20px)';
            setTimeout(() => {
                if (bubble.parentNode) {
                    bubble.parentNode.removeChild(bubble);
                }
            }, 300);
        }, 6000);
    }

    hideAllChatBubbles() {
        const bubblesContainer = document.getElementById('chic-chat-bubbles');
        if (bubblesContainer) {
            bubblesContainer.innerHTML = '';
        }
    }

    showFirstPrompt() {
        // First message prompt removed - no initial message shown
        // Chat bubbles will only appear when user sends messages
    }

    logConversation(userMessage, botResponse) {
        const conversationLog = document.getElementById('chic-conversation-log');
        if (conversationLog) {
            const timestamp = new Date().toLocaleTimeString();
            const entry = document.createElement('div');
            entry.style.cssText = `
                margin-bottom: 15px;
                padding: 15px;
                background: rgba(255, 255, 255, 0.05);
                border-radius: 10px;
                border-left: 3px solid #ff6b6b;
            `;
            
            entry.innerHTML = `
                <div style="color: #ff6b6b; font-size: 12px; margin-bottom: 5px;">${timestamp}</div>
                <div style="color: #ccc; margin-bottom: 8px;"><strong>You:</strong> ${userMessage}</div>
                <div style="color: white;"><strong>Chic:</strong> ${botResponse}</div>
            `;
            
            conversationLog.appendChild(entry);
            conversationLog.scrollTop = conversationLog.scrollHeight;
        }
    }

    clearConversation() {
        const conversationLog = document.getElementById('chic-conversation-log');
        if (conversationLog) {
            conversationLog.innerHTML = '';
        }
    }

    toggleConversationLog() {
        const conversationInterface = document.getElementById('chic-conversation-interface');
        if (conversationInterface) {
            if (conversationInterface.style.display === 'none') {
                conversationInterface.style.display = 'block';
            } else {
                conversationInterface.style.display = 'none';
            }
        }
    }

    handleKeyPress(event) {
        if (event.key === 'Enter') {
            this.sendMessage();
        }
    }
}

// Initialize when DOM is ready
let chicAvatarOverlay;
document.addEventListener('DOMContentLoaded', () => {
    chicAvatarOverlay = new ChicAvatarOverlay();
    window.chicAvatarOverlay = chicAvatarOverlay;
});

        // Add CSS animations
        const style = document.createElement('style');
        style.textContent = `
            @keyframes pulse {
                0% { opacity: 0.6; }
                50% { opacity: 1; }
                100% { opacity: 0.6; }
            }
            
            .chic-chat-bubble {
                animation: bubbleIn 0.3s ease;
            }
            
            @keyframes bubbleIn {
                from { 
                    opacity: 0; 
                    transform: translateY(-20px) scale(0.8); 
                }
                to { 
                    opacity: 1; 
                    transform: translateY(0) scale(1); 
                }
            }
        `;
        document.head.appendChild(style);
