/**
 * 📝 YAML Editor - My_avatar_beta
 * ================================
 * 
 * CodeMirror-based YAML editor with syntax highlighting and validation
 * Author: Ayush's Assistant
 * Version: 1.0.0-beta
 */

class YAMLEditor {
    constructor() {
        this.editor = null;
        this.isInitialized = false;
        this.init();
    }

    init() {
        console.log('📝 Initializing YAML Editor...');
        this.setupCodeMirror();
        this.setupEventListeners();
        this.loadDefaultTemplate();
    }

    setupCodeMirror() {
        const textarea = document.getElementById('yaml-editor');
        if (!textarea) {
            console.warn('YAML editor textarea not found');
            return;
        }

        try {
            // Initialize CodeMirror
            this.editor = CodeMirror.fromTextArea(textarea, {
                mode: 'yaml',
                theme: 'monokai',
                lineNumbers: true,
                autoCloseBrackets: true,
                matchBrackets: true,
                indentUnit: 2,
                tabSize: 2,
                lineWrapping: true,
                foldGutter: true,
                gutters: ['CodeMirror-linenumbers', 'CodeMirror-foldgutter'],
                extraKeys: {
                    'Ctrl-S': () => this.saveConfiguration(),
                    'Cmd-S': () => this.saveConfiguration(),
                    'Ctrl-Z': 'undo',
                    'Cmd-Z': 'undo',
                    'Ctrl-Y': 'redo',
                    'Cmd-Y': 'redo',
                    'Tab': 'indentMore',
                    'Shift-Tab': 'indentLess'
                }
            });

            // Store reference globally for other modules
            window.yamlEditor = this.editor;
            
            this.isInitialized = true;
            console.log('✅ CodeMirror YAML editor initialized');
            
        } catch (error) {
            console.error('❌ Error initializing CodeMirror:', error);
            this.fallbackToTextarea();
        }
    }

    fallbackToTextarea() {
        console.log('🔄 Falling back to textarea editor');
        const textarea = document.getElementById('yaml-editor');
        if (textarea) {
            textarea.style.fontFamily = 'monospace';
            textarea.style.fontSize = '14px';
            textarea.style.lineHeight = '1.5';
            textarea.style.backgroundColor = '#1e1e1e';
            textarea.style.color = '#00ff88';
            textarea.style.border = '1px solid #00d4ff';
            textarea.style.borderRadius = '8px';
            textarea.style.padding = '1rem';
        }
    }

    setupEventListeners() {
        // Save button
        document.getElementById('save-yaml-btn')?.addEventListener('click', () => {
            this.saveConfiguration();
        });

        // Reset button
        document.getElementById('reset-yaml-btn')?.addEventListener('click', () => {
            this.resetToDefault();
        });

        // Download button
        document.getElementById('download-yaml-btn')?.addEventListener('click', () => {
            this.downloadConfiguration();
        });

        // Auto-save on changes (debounced)
        if (this.editor) {
            this.editor.on('change', this.debounce(() => {
                this.autoSave();
            }, 2000));
        }
    }

    loadDefaultTemplate() {
        const defaultTemplate = `# 🤖 Chatbot Configuration Template
# ======================================

# Basic Information
bot_info:
  name: "My Custom Chatbot"
  version: "1.0.0"
  description: "A personalized AI assistant"
  author: "User"
  created: "${new Date().toISOString().split('T')[0]}"

# Actions Configuration
actions:
  - action_group_id: greeting
    group_actions:
      - action_id: greet_user
        effect:
          effect_type: string_to_prompt
          prompt_string: "Greet the user warmly and introduce yourself."
        trigger: conv_count:0:1
        weight: 100
    group_strategy: only_once

# Cached Responses
cached_response:
  "Hello":
    response: "Hi there! I'm your AI assistant. How can I help you today?"
    tags: ["greeting", "introduction"]
    use_case: "greeting"
  
  "How are you?":
    response: "I'm doing great! How about you?"
    tags: ["wellbeing", "conversation"]
    use_case: "wellbeing"

# Environment
env: "production"

# User Fields (will be populated during training)
user_fields: {}

# Use Cases (will be populated during training)
use_cases: []

# RAG Configuration
rag_config:
  enabled: true
  vector_db: "faiss"
  embedding_model: "sentence-transformers"
  similarity_threshold: 0.7
`;

        if (this.editor) {
            this.editor.setValue(defaultTemplate);
        } else {
            const textarea = document.getElementById('yaml-editor');
            if (textarea) {
                textarea.value = defaultTemplate;
            }
        }
    }

    getYAMLContent() {
        if (this.editor) {
            return this.editor.getValue();
        } else {
            const textarea = document.getElementById('yaml-editor');
            return textarea ? textarea.value : '';
        }
    }

    setYAMLContent(content) {
        if (this.editor) {
            this.editor.setValue(content);
        } else {
            const textarea = document.getElementById('yaml-editor');
            if (textarea) {
                textarea.value = content;
            }
        }
    }

    async saveConfiguration() {
        if (!window.myAvatarBeta?.currentSession) {
            this.showNotification('Please create a session first!', 'warning');
            return;
        }

        try {
            const yamlContent = this.getYAMLContent();
            
            // Validate YAML syntax
            if (!this.validateYAMLSyntax(yamlContent)) {
                this.showNotification('Invalid YAML syntax! Please check your configuration.', 'error');
                return;
            }

            // Save using main application
            await window.myAvatarBeta.saveYAMLConfiguration();
            
        } catch (error) {
            console.error('❌ Error saving configuration:', error);
            this.showNotification(`Failed to save: ${error.message}`, 'error');
        }
    }

    resetToDefault() {
        if (confirm('Are you sure you want to reset to the default template? This will lose all your changes.')) {
            this.loadDefaultTemplate();
            this.showNotification('Configuration reset to default template', 'info');
        }
    }

    downloadConfiguration() {
        try {
            const yamlContent = this.getYAMLContent();
            const botName = this.extractBotName(yamlContent) || 'my_chatbot';
            const timestamp = new Date().toISOString().split('T')[0];
            const filename = `${botName}_config_${timestamp}.yaml`;

            // Create blob and download
            const blob = new Blob([yamlContent], { type: 'text/yaml' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            URL.revokeObjectURL(url);
            
            this.showNotification(`Configuration downloaded as ${filename}`, 'success');
            
        } catch (error) {
            console.error('❌ Error downloading configuration:', error);
            this.showNotification('Failed to download configuration', 'error');
        }
    }

    autoSave() {
        // Auto-save to localStorage for recovery
        const yamlContent = this.getYAMLContent();
        localStorage.setItem('my_avatar_beta_yaml_autosave', yamlContent);
        console.log('💾 Auto-saved YAML configuration');
    }

    validateYAMLSyntax(yamlContent) {
        try {
            // Try to parse YAML
            if (typeof jsyaml !== 'undefined') {
                jsyaml.load(yamlContent);
            } else {
                // Basic validation without jsyaml
                const lines = yamlContent.split('\n');
                let indentLevel = 0;
                let isValid = true;

                for (let line of lines) {
                    line = line.trim();
                    if (line === '' || line.startsWith('#')) continue;
                    
                    if (line.startsWith('-')) {
                        // List item
                        if (indentLevel === 0) {
                            isValid = false;
                            break;
                        }
                    } else if (line.includes(':')) {
                        // Key-value pair
                        const colonIndex = line.indexOf(':');
                        const key = line.substring(0, colonIndex).trim();
                        if (key === '') {
                            isValid = false;
                            break;
                        }
                    }
                }
                
                return isValid;
            }
            return true;
        } catch (error) {
            console.warn('YAML validation error:', error);
            return false;
        }
    }

    extractBotName(yamlContent) {
        try {
            if (typeof jsyaml !== 'undefined') {
                const data = jsyaml.load(yamlContent);
                return data?.bot_info?.name || 'my_chatbot';
            } else {
                // Basic extraction without jsyaml
                const lines = yamlContent.split('\n');
                for (let line of lines) {
                    if (line.includes('name:') && line.includes('bot_info')) {
                        const match = line.match(/name:\s*["']?([^"\n]+)["']?/);
                        if (match) {
                            return match[1].replace(/[^a-zA-Z0-9_-]/g, '_');
                        }
                    }
                }
                return 'my_chatbot';
            }
        } catch (error) {
            console.warn('Could not extract bot name:', error);
            return 'my_chatbot';
        }
    }

    formatYAML() {
        try {
            if (this.editor) {
                const content = this.editor.getValue();
                const formatted = this.formatYAMLContent(content);
                this.editor.setValue(formatted);
                this.showNotification('YAML formatted successfully', 'success');
            }
        } catch (error) {
            console.error('❌ Error formatting YAML:', error);
            this.showNotification('Failed to format YAML', 'error');
        }
    }

    formatYAMLContent(content) {
        // Basic YAML formatting (in production, use a proper YAML formatter)
        const lines = content.split('\n');
        const formatted = [];
        let indentLevel = 0;
        
        for (let line of lines) {
            const trimmed = line.trim();
            if (trimmed === '' || trimmed.startsWith('#')) {
                formatted.push(trimmed);
                continue;
            }
            
            if (trimmed.startsWith('-')) {
                // List item
                formatted.push('  '.repeat(indentLevel) + trimmed);
                indentLevel++;
            } else if (trimmed.includes(':')) {
                // Key-value pair
                if (trimmed.endsWith(':')) {
                    // Key only (section header)
                    formatted.push('  '.repeat(indentLevel) + trimmed);
                    indentLevel++;
                } else {
                    // Key with value
                    formatted.push('  '.repeat(indentLevel) + trimmed);
                }
            } else {
                // Other content
                formatted.push('  '.repeat(indentLevel) + trimmed);
            }
        }
        
        return formatted.join('\n');
    }

    showNotification(message, type = 'info') {
        if (window.myAvatarBeta?.showNotification) {
            window.myAvatarBeta.showNotification(message, type);
        } else {
            // Fallback notification
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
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

    // Public methods for external use
    getEditor() {
        return this.editor;
    }

    isEditorReady() {
        return this.isInitialized;
    }

    focus() {
        if (this.editor) {
            this.editor.focus();
        }
    }

    getCursorPosition() {
        if (this.editor) {
            return this.editor.getCursor();
        }
        return { line: 0, ch: 0 };
    }

    setCursorPosition(line, ch) {
        if (this.editor) {
            this.editor.setCursor(line, ch);
        }
    }

    // Search and replace functionality
    findText(searchText) {
        if (this.editor) {
            this.editor.execCommand('find');
            // Note: This is a basic implementation
            // In production, you'd want more sophisticated search
        }
    }

    replaceText(searchText, replaceText) {
        if (this.editor) {
            const content = this.editor.getValue();
            const newContent = content.replace(new RegExp(searchText, 'g'), replaceText);
            this.editor.setValue(newContent);
        }
    }
}

// Initialize YAML editor when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.yamlEditorInstance = new YAMLEditor();
    console.log('📝 YAML Editor initialized successfully!');
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = YAMLEditor;
}
