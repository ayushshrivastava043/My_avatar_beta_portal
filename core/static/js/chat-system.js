/**
 * 💬 Chat System - My_avatar_beta
 * ================================
 * 
 * Handles configuration chat assistant and chatbot testing interface
 * Author: Ayush's Assistant
 * Version: 1.0.0-beta
 */

class ChatSystem {
    constructor() {
        this.configChat = null;
        this.testingChat = null;
        this.init();
    }

    init() {
        console.log('💬 Initializing Chat System...');
        this.setupConfigurationChat();
        this.setupTestingChat();
        this.setupEventListeners();
    }

    setupConfigurationChat() {
        this.configChat = {
            messages: [],
            isProcessing: false,
            container: document.getElementById('config-chat-messages'),
            input: document.getElementById('config-chat-input'),
            sendBtn: document.getElementById('config-chat-send')
        };
    }

    setupTestingChat() {
        this.testingChat = {
            messages: [],
            isProcessing: false,
            container: document.getElementById('testing-chat-messages'),
            input: document.getElementById('testing-chat-input'),
            sendBtn: document.getElementById('testing-chat-send'),
            avatar: document.getElementById('testing-avatar'),
            botName: document.getElementById('bot-name'),
            botStatus: document.getElementById('bot-status')
        };
    }

    setupEventListeners() {
        // Configuration chat
        if (this.configChat?.sendBtn) {
            this.configChat.sendBtn.addEventListener('click', () => {
                this.sendConfigurationMessage();
            });
        }

        if (this.configChat?.input) {
            this.configChat.input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendConfigurationMessage();
                }
            });
        }

        // Testing chat
        if (this.testingChat?.sendBtn) {
            this.testingChat.sendBtn.addEventListener('click', () => {
                this.sendTestingMessage();
            });
        }

        if (this.testingChat?.input) {
            this.testingChat.input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendTestingMessage();
                }
            });
        }
    }

    async sendConfigurationMessage() {
        if (!this.configChat || this.configChat.isProcessing) return;

        const message = this.configChat.input.value.trim();
        if (!message) return;

        try {
            this.configChat.isProcessing = true;
            this.configChat.sendBtn.disabled = true;

            // Add user message
            this.addMessage(this.configChat.container, message, 'user', 'config');

            // Clear input
            this.configChat.input.value = '';

            // Show typing indicator
            this.showTypingIndicator(this.configChat.container, 'config');

            // Process configuration request
            const response = await this.processConfigurationRequest(message);

            // Remove typing indicator
            this.removeTypingIndicator(this.configChat.container);

            // Add bot response
            this.addMessage(this.configChat.container, response, 'bot', 'config');

            // Update YAML if needed
            await this.updateYAMLFromConfigChat(message, response);

        } catch (error) {
            console.error('❌ Error in configuration chat:', error);
            this.removeTypingIndicator(this.configChat.container);
            this.addMessage(this.configChat.container, 'Sorry, I encountered an error processing your request.', 'error', 'config');
        } finally {
            this.configChat.isProcessing = false;
            this.configChat.sendBtn.disabled = false;
            this.configChat.input.focus();
        }
    }

    async sendTestingMessage() {
        if (!this.testingChat || this.testingChat.isProcessing) return;

        const message = this.testingChat.input.value.trim();
        if (!message) return;

        try {
            this.testingChat.isProcessing = true;
            this.testingChat.sendBtn.disabled = true;

            // Add user message
            this.addMessage(this.testingChat.container, message, 'user', 'testing');

            // Clear input
            this.testingChat.input.value = '';

            // Show typing indicator
            this.showTypingIndicator(this.testingChat.container, 'testing');

            // Update bot status
            this.updateBotStatus('Typing...', 'typing');

            // Send message to chatbot API
            const response = await this.sendToChatbotAPI(message);

            // Remove typing indicator
            this.removeTypingIndicator(this.testingChat.container);

            // Update bot status
            this.updateBotStatus('Ready', 'ready');

            // Add bot response
            this.addMessage(this.testingChat.container, response.response, 'bot', 'testing');

            // Update analysis displays
            this.updateAnalysisDisplays(response.metadata);

            // Automatically capture user information from the conversation
            this.captureUserInformation(message, response.response);

        } catch (error) {
            console.error('❌ Error in testing chat:', error);
            this.removeTypingIndicator(this.testingChat.container);
            this.updateBotStatus('Error', 'error');
            this.addMessage(this.testingChat.container, 'Sorry, I encountered an error. Please try again.', 'error', 'testing');
        } finally {
            this.testingChat.isProcessing = false;
            this.testingChat.sendBtn.disabled = false;
            this.testingChat.input.focus();
        }
    }

    async processConfigurationRequest(message) {
        // AI-powered YAML configuration processing
        try {
            console.log('🤖 Processing configuration request:', message);
            
            // Send to AI for YAML modification
            const aiResponse = await this.getAIYAMLModification(message);
            
            if (aiResponse.success) {
                // Apply the YAML changes automatically
                await this.applyYAMLChanges(aiResponse.modifications);
                
                return `✅ I've automatically updated your YAML configuration based on your request: "${message}"

${aiResponse.summary}

The changes have been applied to your configuration. You can review them in the YAML editor above.`;
            } else {
                return `I understand you want to modify your YAML configuration, but I need more context. Could you please be more specific about what changes you'd like me to make?`;
            }
        } catch (error) {
            console.error('❌ Error processing configuration request:', error);
            return `I encountered an error while processing your configuration request. Please try again with a clearer description.`;
        }
    }

    async getAIYAMLModification(userRequest) {
        try {
            // Get current YAML content
            const currentYAML = window.yamlEditor?.getValue() || '';
            
            // Create AI prompt for YAML modification
            const aiPrompt = `You are a YAML configuration expert. The user wants to modify their chatbot configuration.

Current YAML:
${currentYAML}

User Request: "${userRequest}"

Please analyze the request and provide:
1. Specific YAML modifications needed
2. A summary of what was changed
3. Ensure the YAML remains valid

Return only valid YAML that can replace the current configuration.`;

            // Send to AI service for processing
            const response = await fetch('/api/ai/yaml-modify', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    prompt: aiPrompt,
                    current_yaml: currentYAML,
                    user_request: userRequest
                })
            });

            if (response.ok) {
                const result = await response.json();
                return {
                    success: true,
                    modifications: result.modified_yaml,
                    summary: result.summary
                };
            } else {
                throw new Error('AI service unavailable');
            }
        } catch (error) {
            console.error('❌ Error getting AI YAML modification:', error);
            return { success: false, error: error.message };
        }
    }

    async applyYAMLChanges(newYAML) {
        try {
            // Update the YAML editor
            if (window.yamlEditor && window.yamlEditor.setValue) {
                window.yamlEditor.setValue(newYAML);
                console.log('✅ YAML updated in editor');
            }
            
            // Save the configuration
            if (window.myAvatarBeta?.saveYAMLConfiguration) {
                await window.myAvatarBeta.saveYAMLConfiguration();
                console.log('✅ YAML configuration saved');
            }
            
            // Update the bot name display if it changed
            this.updateBotNameFromYAML(newYAML);
            
        } catch (error) {
            console.error('❌ Error applying YAML changes:', error);
        }
    }

    updateBotNameFromYAML(yamlContent) {
        try {
            if (typeof jsyaml !== 'undefined') {
                const yamlData = jsyaml.load(yamlContent);
                if (yamlData.bot_info && yamlData.bot_info.name) {
                    const botNameElement = document.getElementById('bot-name');
                    if (botNameElement) {
                        botNameElement.textContent = yamlData.bot_info.name;
                    }
                }
            }
        } catch (error) {
            console.warn('Could not update bot name from YAML:', error);
        }
    }

    captureUserInformation(userMessage, botResponse) {
        try {
            console.log('📊 Capturing user information from conversation...');
            
            // Extract personal information
            const personalInfo = this.extractPersonalInfo(userMessage, botResponse);
            
            // Extract professional information
            const professionalInfo = this.extractProfessionalInfo(userMessage, botResponse);
            
            // Extract use cases
            const useCases = this.extractUseCases(userMessage, botResponse);
            
            // Store in localStorage for persistence
            this.storeUserData({
                personal: personalInfo,
                professional: professionalInfo,
                use_cases: useCases,
                chat_history: this.getChatHistory(),
                last_updated: new Date().toISOString()
            });
            
            // Update the display
            this.updateUserDatabaseDisplay();
            
            console.log('✅ User information captured and stored');
            
        } catch (error) {
            console.error('❌ Error capturing user information:', error);
        }
    }

    extractPersonalInfo(userMessage, botResponse) {
        const info = {};
        
        // Extract name
        const nameMatch = userMessage.match(/(?:my name is|i'm|i am|call me)\s+([a-zA-Z\s]+)/i);
        if (nameMatch) {
            info.name = nameMatch[1].trim();
        }
        
        // Extract location
        const locationMatch = userMessage.match(/(?:i live in|i'm from|i am from|location)\s+([a-zA-Z\s,]+)/i);
        if (locationMatch) {
            info.location = locationMatch[1].trim();
        }
        
        // Extract interests
        const interestMatch = userMessage.match(/(?:i like|i love|i enjoy|i'm interested in)\s+([a-zA-Z\s,]+)/i);
        if (interestMatch) {
            info.interests = interestMatch[1].trim();
        }
        
        return info;
    }

    extractProfessionalInfo(userMessage, botResponse) {
        const info = {};
        
        // Extract company
        const companyMatch = userMessage.match(/(?:i work at|i work for|company|employer)\s+([a-zA-Z\s&]+)/i);
        if (companyMatch) {
            info.company = companyMatch[1].trim();
        }
        
        // Extract role
        const roleMatch = userMessage.match(/(?:i'm a|i am a|my role is|my job is|position)\s+([a-zA-Z\s]+)/i);
        if (roleMatch) {
            info.role = roleMatch[1].trim();
        }
        
        // Extract skills
        const skillsMatch = userMessage.match(/(?:i can|i know|my skills|expertise)\s+([a-zA-Z\s,]+)/i);
        if (skillsMatch) {
            info.skills = skillsMatch[1].trim();
        }
        
        return info;
    }

    extractUseCases(userMessage, botResponse) {
        const useCases = [];
        
        // Common use case patterns
        const patterns = [
            { pattern: /(?:help me with|i need help|i want to|can you help)/i, type: 'general_help' },
            { pattern: /(?:schedule|appointment|booking)/i, type: 'scheduling' },
            { pattern: /(?:information|details|tell me about)/i, type: 'information_request' },
            { pattern: /(?:problem|issue|trouble)/i, type: 'problem_solving' },
            { pattern: /(?:recommend|suggestion|advice)/i, type: 'recommendation' }
        ];
        
        patterns.forEach(({ pattern, type }) => {
            if (pattern.test(userMessage)) {
                useCases.push({
                    type: type,
                    message: userMessage,
                    timestamp: new Date().toISOString()
                });
            }
        });
        
        return useCases;
    }

    getChatHistory() {
        const messages = [];
        const messageElements = this.testingChat.container.querySelectorAll('.message');
        
        messageElements.forEach(element => {
            const isUser = element.classList.contains('user');
            const content = element.querySelector('.message-content p')?.textContent || '';
            const timestamp = element.querySelector('.timestamp')?.textContent || '';
            
            messages.push({
                type: isUser ? 'user' : 'bot',
                content: content,
                timestamp: timestamp
            });
        });
        
        return messages;
    }

    storeUserData(data) {
        try {
            const existingData = JSON.parse(localStorage.getItem('my_avatar_beta_user_data') || '{}');
            const updatedData = { ...existingData, ...data };
            localStorage.setItem('my_avatar_beta_user_data', JSON.stringify(updatedData));
        } catch (error) {
            console.error('❌ Error storing user data:', error);
        }
    }

    updateUserDatabaseDisplay() {
        try {
            const userData = JSON.parse(localStorage.getItem('my_avatar_beta_user_data') || '{}');
            
            // Update personal info
            const personalInfo = document.getElementById('personal-info');
            if (personalInfo) {
                personalInfo.innerHTML = this.formatUserInfo(userData.personal || {});
            }
            
            // Update professional info
            const professionalInfo = document.getElementById('professional-info');
            if (professionalInfo) {
                professionalInfo.innerHTML = this.formatUserInfo(userData.professional || {});
            }
            
            // Update use cases
            const useCasesInfo = document.getElementById('use-cases');
            if (useCasesInfo) {
                useCasesInfo.innerHTML = this.formatUseCases(userData.use_cases || []);
            }
            
            // Update chat history
            const chatHistoryInfo = document.getElementById('chat-history');
            if (chatHistoryInfo) {
                chatHistoryInfo.innerHTML = this.formatChatHistory(userData.chat_history || []);
            }
            
            // Update raw JSON
            const jsonDisplay = document.getElementById('user-data-json');
            if (jsonDisplay) {
                jsonDisplay.innerHTML = `<pre><code>${JSON.stringify(userData, null, 2)}</code></pre>`;
            }
            
        } catch (error) {
            console.error('❌ Error updating user database display:', error);
        }
    }

    formatUserInfo(info) {
        if (Object.keys(info).length === 0) {
            return '<p class="no-data">No data captured yet</p>';
        }
        
        return Object.entries(info).map(([key, value]) => 
            `<div class="info-item"><strong>${key}:</strong> ${value}</div>`
        ).join('');
    }

    formatUseCases(useCases) {
        if (useCases.length === 0) {
            return '<p class="no-data">No use cases detected yet</p>';
        }
        
        return useCases.map(useCase => 
            `<div class="use-case-item">
                <strong>${useCase.type}:</strong> ${useCase.message}
                <small>${useCase.timestamp}</small>
            </div>`
        ).join('');
    }

    formatChatHistory(chatHistory) {
        if (chatHistory.length === 0) {
            return '<p class="no-data">No chat history yet</p>';
        }
        
        return chatHistory.slice(-5).map(message => 
            `<div class="chat-item ${message.type}">
                <strong>${message.type}:</strong> ${message.content}
                <small>${message.timestamp}</small>
            </div>`
        ).join('');
    }

    async updateYAMLFromConfigChat(message, response) {
        // This would integrate with the YAML editor to make actual changes
        // For now, we'll just log the request
        console.log('📝 Configuration change requested:', { message, response });
        
        // In a full implementation, you'd:
        // 1. Parse the user's request
        // 2. Generate YAML modifications
        // 3. Update the editor content
        // 4. Save the configuration
    }

    async sendToChatbotAPI(message) {
        // If no session exists, create one automatically
        if (!window.myAvatarBeta?.currentSession) {
            console.log('📝 No active session, creating one automatically...');
            try {
                const sessionResponse = await fetch('/api/session/create', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ user_id: 'auto_user' })
                });
                
                if (sessionResponse.ok) {
                    const sessionData = await sessionResponse.json();
                    window.myAvatarBeta.currentSession = sessionData.session_id;
                    console.log('✅ Auto-created session:', sessionData.session_id);
                } else {
                    throw new Error('Failed to create session');
                }
            } catch (error) {
                console.error('❌ Error creating session:', error);
                throw new Error('Failed to create session automatically');
            }
        }

        const response = await fetch(`/api/session/${window.myAvatarBeta.currentSession}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message })
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return await response.json();
    }

    addMessage(container, message, sender, chatType) {
        if (!container) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        const timestamp = new Date().toLocaleTimeString();
        const senderLabel = sender === 'user' ? 'You' : 
                           sender === 'bot' ? 'AI Assistant' : 'System';
        
        messageDiv.innerHTML = `
            <div class="message-header">
                <span class="sender">${senderLabel}</span>
                <span class="timestamp">${timestamp}</span>
            </div>
            <div class="message-content">${this.formatMessage(message)}</div>
        `;

        // Add styling based on chat type
        if (chatType === 'config') {
            messageDiv.style.cssText = `
                margin-bottom: 15px;
                padding: 12px 16px;
                border-radius: 15px;
                max-width: 80%;
                word-wrap: break-word;
                background: ${sender === 'user' ? 'rgba(0, 212, 255, 0.2)' : 'rgba(0, 255, 136, 0.2)'};
                color: white;
                border: 1px solid ${sender === 'user' ? 'rgba(0, 212, 255, 0.5)' : 'rgba(0, 255, 136, 0.5)'};
            `;
        } else if (chatType === 'testing') {
            messageDiv.style.cssText = `
                margin-bottom: 15px;
                padding: 12px 16px;
                border-radius: 15px;
                max-width: 80%;
                word-wrap: break-word;
                background: ${sender === 'user' ? 'rgba(72, 202, 228, 0.2)' : 'rgba(0, 180, 216, 0.2)'};
                color: white;
                border: 1px solid ${sender === 'user' ? 'rgba(72, 202, 228, 0.5)' : 'rgba(0, 180, 216, 0.5)'};
                margin-left: ${sender === 'user' ? 'auto' : '0'};
            `;
        }

        container.appendChild(messageDiv);
        container.scrollTop = container.scrollHeight;
    }

    formatMessage(message) {
        // Basic message formatting
        return message
            .replace(/\n/g, '<br>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code>$1</code>');
    }

    showTypingIndicator(container, chatType) {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'typing-indicator';
        typingDiv.id = `typing-${chatType}`;
        
        const dots = '...';
        let dotCount = 0;
        
        typingDiv.innerHTML = `
            <div class="typing-content">
                <span class="typing-text">AI is thinking</span>
                <span class="typing-dots">${dots}</span>
            </div>
        `;

        typingDiv.style.cssText = `
            padding: 12px 16px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 15px;
            color: #00ff88;
            font-style: italic;
            margin-bottom: 15px;
            max-width: 80%;
        `;

        container.appendChild(typingDiv);
        container.scrollTop = container.scrollHeight;

        // Animate dots
        const dotsElement = typingDiv.querySelector('.typing-dots');
        const dotsInterval = setInterval(() => {
            dotCount = (dotCount + 1) % 4;
            dotsElement.textContent = '.'.repeat(dotCount);
        }, 500);

        // Store interval for cleanup
        typingDiv.dataset.interval = dotsInterval;
    }

    removeTypingIndicator(container) {
        const typingIndicator = container.querySelector('.typing-indicator');
        if (typingIndicator) {
            // Clear interval
            if (typingIndicator.dataset.interval) {
                clearInterval(parseInt(typingIndicator.dataset.interval));
            }
            typingIndicator.remove();
        }
    }

    updateBotStatus(status, type = 'ready') {
        if (!this.testingChat?.botStatus) return;

        this.testingChat.botStatus.textContent = status;
        
        // Update status styling
        const statusElement = this.testingChat.botStatus;
        statusElement.className = `bot-status-${type}`;
        
        // Add status-specific styling
        switch (type) {
            case 'ready':
                statusElement.style.color = '#00ff88';
                break;
            case 'typing':
                statusElement.style.color = '#ffaa00';
                break;
            case 'error':
                statusElement.style.color = '#ff4444';
                break;
            default:
                statusElement.style.color = '#00d4ff';
        }
    }

    updateAnalysisDisplays(metadata) {
        if (!metadata) return;

        // Update final prompt display
        if (metadata.final_prompt) {
            const promptDisplay = document.getElementById('final-prompt-display');
            if (promptDisplay) {
                promptDisplay.textContent = metadata.final_prompt;
            }
        }

        // Update use cases display
        if (metadata.use_cases) {
            const useCasesDisplay = document.getElementById('use-cases-display');
            if (useCasesDisplay) {
                useCasesDisplay.innerHTML = this.formatUseCases(metadata.use_cases);
            }
        }

        // Update user fields display
        if (metadata.user_fields) {
            const userFieldsDisplay = document.getElementById('user-fields-display');
            if (userFieldsDisplay) {
                userFieldsDisplay.innerHTML = this.formatUserFields(metadata.user_fields);
            }
        }

        // Update actions display
        if (metadata.actions) {
            const actionsDisplay = document.getElementById('actions-display');
            if (actionsDisplay) {
                actionsDisplay.innerHTML = this.formatActions(metadata.actions);
            }
        }
    }

    formatUseCases(useCases) {
        if (!Array.isArray(useCases) || useCases.length === 0) {
            return '<p class="no-data">No use cases generated yet.</p>';
        }

        return useCases.map(useCase => 
            `<div class="use-case-item">
                <strong>${useCase.name || 'Unknown'}</strong>
                <p>${useCase.description || 'No description available'}</p>
            </div>`
        ).join('');
    }

    formatUserFields(userFields) {
        if (!userFields || Object.keys(userFields).length === 0) {
            return '<p class="no-data">No user fields extracted yet.</p>';
        }

        return Object.entries(userFields).map(([key, value]) => 
            `<div class="user-field-item">
                <strong>${key}:</strong> ${value}
            </div>`
        ).join('');
    }

    formatActions(actions) {
        if (!Array.isArray(actions) || actions.length === 0) {
            return '<p class="no-data">No actions triggered yet.</p>';
        }

        return actions.map(action => 
            `<div class="action-item">
                <strong>${action.name || 'Unknown Action'}</strong>
                <p>${action.description || 'No description available'}</p>
            </div>`
        ).join('');
    }

    // Public methods for external use
    getChatHistory(chatType) {
        if (chatType === 'config') {
            return this.configChat?.messages || [];
        } else if (chatType === 'testing') {
            return this.testingChat?.messages || [];
        }
        return [];
    }

    clearChat(chatType) {
        if (chatType === 'config' && this.configChat?.container) {
            this.configChat.container.innerHTML = '';
            this.configChat.messages = [];
        } else if (chatType === 'testing' && this.testingChat?.container) {
            this.testingChat.container.innerHTML = '';
            this.testingChat.messages = [];
        }
    }

    addSystemMessage(message, chatType) {
        this.addMessage(
            chatType === 'config' ? this.configChat?.container : this.testingChat?.container,
            message,
            'system',
            chatType
        );
    }

    // Utility methods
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

    showNotification(message, type = 'info') {
        if (window.myAvatarBeta?.showNotification) {
            window.myAvatarBeta.showNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }
}

// Initialize chat system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.chatSystem = new ChatSystem();
    console.log('💬 Chat System initialized successfully!');
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChatSystem;
}
