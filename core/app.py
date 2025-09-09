#!/usr/bin/env python3
"""
🚀 My_avatar_beta - User Training Portal for Custom Chatbots
Provides a comprehensive training interface for users to configure and test chatbots
Now with enhanced integration to your core chatbot API system
"""

from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import yaml
import uuid
import requests
from datetime import datetime
import logging
import os

# Import our custom modules
from chatbot_connector import ChatbotAPIConnector

# Configuration - simplified for standalone operation
def get_chatbot_url():
    return "http://localhost:5001"  # Agentic chatbot API URL

def get_avatar_port():
    return 5090  # Default avatar portal port

def is_debug_mode():
    return True  # Enable debug mode

class Config:
    def __init__(self):
        self.chatbot_url = get_chatbot_url()
        self.avatar_port = get_avatar_port()
        self.debug = is_debug_mode()
    
    def print_config(self):
        print(f"Chatbot URL: {self.chatbot_url}")
        print(f"Avatar Port: {self.avatar_port}")
        print(f"Debug Mode: {self.debug}")

config = Config()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Configuration
CHATBOT_API_URL = get_chatbot_url()
AVATAR_BETA_PORT = get_avatar_port()

# Initialize chatbot connector
chatbot_connector = ChatbotAPIConnector(CHATBOT_API_URL)

# In-memory storage for sessions and users
sessions = {}
users = {}

class ChatbotTrainer:
    def __init__(self):
        self.sessions = {}
        self.users = {}
        self.load_existing_data()
    
    def load_existing_data(self):
        """Load existing users and sessions from memory"""
        # Initialize with some default data
        if not self.users:
            self.users = {
                'auto_user': {
                    'id': 'auto_user',
                    'name': 'Auto User',
                    'email': 'auto@example.com',
                    'created_at': datetime.now().isoformat()
                }
            }
            logger.info(f"Loaded {len(self.users)} existing users")
    
    def create_session(self, user_id):
        """Create a new training session"""
        session_id = str(uuid.uuid4())
        session_data = {
            'session_id': session_id,
            'user_id': user_id,
            'created_at': datetime.now().isoformat(),
            'yaml_config': self.get_default_yaml_template(),
            'chat_history': [],
            'use_cases': [],
            'actions': [],
            'user_fields': []
        }
        
        self.sessions[session_id] = session_data
        logger.info(f"Session {session_id} saved for user {user_id}")
        return session_data
    
    def get_session(self, session_id):
        """Get session data by ID"""
        return self.sessions.get(session_id)
    
    def update_yaml_config(self, session_id, yaml_content):
        """Update YAML configuration for a session"""
        if session_id in self.sessions:
            self.sessions[session_id]['yaml_config'] = yaml_content
            return True
        return False
    
    def add_chat_message(self, session_id, user_message, bot_response, metadata):
        """Add a chat message to session history"""
        if session_id in self.sessions:
            message_data = {
                'timestamp': datetime.now().isoformat(),
                'user_message': user_message,
                'bot_response': bot_response,
                'metadata': metadata
            }
            self.sessions[session_id]['chat_history'].append(message_data)
            
            # Extract use cases, actions, and user fields from metadata
            if metadata:
                if 'use_cases' in metadata:
                    self.sessions[session_id]['use_cases'] = metadata['use_cases']
                if 'actions' in metadata:
                    self.sessions[session_id]['actions'] = metadata['actions']
                if 'user_fields' in metadata:
                    self.sessions[session_id]['user_fields'] = metadata['user_fields']
    
    def get_default_yaml_template(self):
        """Get default YAML template for chatbot configuration"""
        return """# Chatbot Configuration Template
bot_info:
  name: "My Custom Chatbot"
  description: "A helpful AI assistant for your specific needs"
  version: "1.0.0"

use_cases:
  - name: "general_chat"
    description: "General conversation and assistance"
    triggers: ["hello", "hi", "help", "what can you do"]
  
  - name: "information_query"
    description: "Answering questions and providing information"
    triggers: ["what is", "how to", "tell me about", "explain"]

actions:
  - name: "greet_user"
    description: "Greet the user warmly"
    triggers: ["hello", "hi", "good morning", "good afternoon"]
  
  - name: "provide_help"
    description: "Offer help and guidance"
    triggers: ["help", "assist", "support", "guide"]

user_fields:
  - name: "user_name"
    description: "User's name"
    pattern: "my name is (\\w+)"
  
  - name: "user_interest"
    description: "User's area of interest"
    pattern: "interested in (\\w+)"

# Add more configuration as needed
"""

# Initialize chatbot trainer
chatbot_trainer = ChatbotTrainer()

@app.route('/')
def index():
    """Main page"""
    return render_template('index.html')

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint for the astronaut chatbot"""
    return jsonify({
        'status': 'healthy',
        'service': 'My_avatar_beta',
        'timestamp': datetime.now().isoformat()
    })

@app.route('/api/session/create', methods=['POST'])
def create_session():
    """Create a new training session"""
    try:
        data = request.get_json()
        user_id = data.get('user_id', 'auto_user')
        
        session_data = chatbot_trainer.create_session(user_id)
        
        return jsonify({
            'success': True,
            'message': 'Session created successfully',
            'session_id': session_data['session_id'],
            'user_id': user_id
        })
        
    except Exception as e:
        logger.error(f"Error creating session: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/session/<session_id>', methods=['GET'])
def get_session(session_id):
    """Get session data"""
    try:
        session_data = chatbot_trainer.get_session(session_id)
        if not session_data:
            return jsonify({
                'success': False,
                'error': 'Session not found'
            }), 404
        
        return jsonify(session_data)
        
    except Exception as e:
        logger.error(f"Error getting session: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/session/<session_id>/yaml', methods=['PUT'])
def update_yaml_config(session_id):
    """Update YAML configuration for a session"""
    try:
        data = request.get_json()
        yaml_content = data.get('yaml_config', '')
        
        if chatbot_trainer.update_yaml_config(session_id, yaml_content):
            return jsonify({
                'success': True,
                'message': 'YAML configuration updated successfully'
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Session not found'
            }), 404
        
    except Exception as e:
        logger.error(f"Error updating YAML: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/session/<session_id>/chat', methods=['POST'])
def chat_message(session_id):
    """Process chat message and get response using YAML configuration"""
    try:
        data = request.get_json()
        message = data.get('message', '')
        
        if not message:
            return jsonify({
                'success': False,
                'error': 'Message is required'
            }), 400
        
        # Get session and YAML configuration
        session_data = chatbot_trainer.get_session(session_id)
        if not session_data:
            return jsonify({
                'success': False,
                'error': 'Session not found'
            }), 404
        
        yaml_config = session_data.get('yaml_config', '')
        
        # Create enhanced prompt using YAML configuration
        enhanced_prompt = create_enhanced_prompt(message, yaml_config)
        
        # Send to your chatbot API using the connector
        api_response = chatbot_connector.send_message(
            message=enhanced_prompt,
            session_id=session_id,
            user_id=f"avatar_beta_{session_data.get('user_id', 'user')}",
            yaml_config=yaml_config
        )
        
        if api_response['success']:
            # Extract response from your chatbot API
            chatbot_data = api_response['response']
            response = chatbot_data.get('response', 'No response from chatbot')
            
            # Generate enhanced metadata
            metadata = {
                'use_cases': extract_use_cases_from_yaml(yaml_config, message),
                'user_fields': extract_user_fields_from_yaml(yaml_config, message),
                'actions': extract_actions_from_yaml(yaml_config, message),
                'api_used': api_response.get('api_used', 'core_chatbot_api'),
                'response_time': api_response.get('timestamp'),
                'final_prompt': enhanced_prompt,
                'yaml_config_used': yaml_config,
                'chatbot_session_id': chatbot_data.get('session_id'),
                'context_used': chatbot_data.get('context_used', False),
                'response_time_ms': api_response.get('response_time_ms')
            }
        else:
            # Fallback response if API fails
            response = f"Chatbot API Error: {api_response.get('error', 'Unknown error')}"
            metadata = {
                'error': api_response.get('error'),
                'api_used': 'fallback',
                'yaml_config_used': yaml_config
            }
        
        chatbot_trainer.add_chat_message(session_id, message, response, metadata)
        
        return jsonify({
            'success': True,
            'response': response,
            'metadata': metadata,
            'api_status': api_response
        })
        
    except Exception as e:
        logger.error(f"Error processing chat: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

def create_enhanced_prompt(user_message, yaml_config):
    """Create enhanced prompt using YAML configuration"""
    try:
        if not yaml_config:
            return f"User message: {user_message}"
        
        # Parse YAML configuration
        yaml_data = yaml.safe_load(yaml_config) if yaml_config else {}
        
        # Extract bot information
        bot_info = yaml_data.get('bot_info', {})
        bot_name = bot_info.get('name', 'AI Assistant')
        bot_description = bot_info.get('description', 'A helpful AI assistant')
        
        # Extract use cases and actions
        use_cases = yaml_data.get('use_cases', [])
        actions = yaml_data.get('actions', [])
        
        # Create enhanced prompt
        enhanced_prompt = f"""You are {bot_name}, {bot_description}.

Your configuration includes:
- Use cases: {', '.join([uc.get('name', '') for uc in use_cases]) if use_cases else 'General assistance'}
- Actions: {', '.join([action.get('name', '') for action in actions]) if actions else 'Standard responses'}

User message: {user_message}

Please respond according to your configured personality and capabilities."""
        
        return enhanced_prompt
        
    except Exception as e:
        logger.error(f"Error creating enhanced prompt: {e}")
        return f"User message: {user_message}"

def extract_use_cases_from_yaml(yaml_config, message):
    """Extract relevant use cases from YAML configuration"""
    try:
        if not yaml_config:
            return ['general_chat']
        
        yaml_data = yaml.safe_load(yaml_config) if yaml_config else {}
        use_cases = yaml_data.get('use_cases', [])
        
        # Find relevant use cases based on message content
        relevant_cases = []
        for use_case in use_cases:
            triggers = use_case.get('triggers', [])
            for trigger in triggers:
                if trigger.lower() in message.lower():
                    relevant_cases.append(use_case.get('name', 'unknown'))
                    break
        
        return relevant_cases if relevant_cases else ['general_chat']
        
    except Exception as e:
        logger.error(f"Error extracting use cases: {e}")
        return ['general_chat']

def extract_user_fields_from_yaml(yaml_config, message):
    """Extract relevant user fields from YAML configuration"""
    try:
        if not yaml_config:
            return {'message_content': message}
        
        yaml_data = yaml.safe_load(yaml_config) if yaml_config else {}
        user_fields = yaml_data.get('user_fields', [])
        
        # Extract user field values from message
        extracted_fields = {'message_content': message}
        for field in user_fields:
            field_name = field.get('name', '')
            field_pattern = field.get('pattern', '')
            if field_pattern:
                import re
                match = re.search(field_pattern, message, re.IGNORECASE)
                if match:
                    extracted_fields[field_name] = match.group(1)
        
        return extracted_fields
        
    except Exception as e:
        logger.error(f"Error extracting user fields: {e}")
        return {'message_content': message}

def extract_actions_from_yaml(yaml_config, message):
    """Extract relevant actions from YAML configuration"""
    try:
        if not yaml_config:
            return ['generate_response']
        
        yaml_data = yaml.safe_load(yaml_config) if yaml_config else {}
        actions = yaml_data.get('actions', [])
        
        # Find relevant actions based on message content
        relevant_actions = []
        for action in actions:
            triggers = action.get('triggers', [])
            for trigger in triggers:
                if trigger.lower() in message.lower():
                    relevant_actions.append(action.get('name', 'unknown'))
                    break
        
        return relevant_actions if relevant_actions else ['generate_response']
        
    except Exception as e:
        logger.error(f"Error extracting actions: {e}")
        return ['generate_response']

# New API endpoints for connection monitoring and integration
@app.route('/api/chatbot/status', methods=['GET'])
def chatbot_status():
    """Get chatbot API connection status"""
    try:
        status = chatbot_connector.test_connection()
        return jsonify(status)
    except Exception as e:
        return jsonify({
            'status': 'error',
            'error': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500

@app.route('/api/chatbot/system-status', methods=['GET'])
def chatbot_system_status():
    """Get chatbot system status"""
    try:
        status = chatbot_connector.get_system_status()
        return jsonify(status)
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500

@app.route('/api/session/<session_id>/chatbot-history', methods=['GET'])
def get_chatbot_history(session_id):
    """Get chat history from chatbot API"""
    try:
        history = chatbot_connector.get_session_history(session_id)
        return jsonify(history)
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500

@app.route('/api/chatbot/connection-summary', methods=['GET'])
def get_connection_summary():
    """Get comprehensive connection summary"""
    try:
        summary = chatbot_connector.get_connection_summary()
        return jsonify(summary)
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500

@app.route('/api/ai/yaml-modify', methods=['POST'])
def ai_yaml_modify():
    """AI-powered YAML modification endpoint"""
    try:
        data = request.get_json()
        prompt = data.get('prompt', '')
        current_yaml = data.get('current_yaml', '')
        user_request = data.get('user_request', '')
        
        if not prompt or not current_yaml or not user_request:
            return jsonify({'error': 'Missing required data'}), 400
        
        # Send to AI service for YAML modification using our connector
        try:
            ai_response = chatbot_connector.send_message(
                message=prompt,
                session_id=f"yaml_modify_{uuid.uuid4()}",
                user_id="avatar_beta_ai",
                yaml_config=current_yaml
            )
            
            if ai_response['success']:
                ai_result = ai_response['response']
                ai_text = ai_result.get('response', '')
                
                # Extract YAML from AI response
                modified_yaml = extract_yaml_from_ai_response(ai_text, current_yaml)
                summary = generate_modification_summary(user_request, modified_yaml, current_yaml)
                
                return jsonify({
                    'success': True,
                    'modified_yaml': modified_yaml,
                    'summary': summary,
                    'ai_response': ai_text,
                    'api_used': ai_response.get('api_used', 'unknown')
                })
            else:
                return jsonify({'error': f"AI service error: {ai_response.get('error', 'Unknown error')}"}), 503
                
        except Exception as e:
            logger.error(f"Error calling AI service: {e}")
            return jsonify({'error': 'AI service unavailable'}), 503
        
    except Exception as e:
        logger.error(f"Error in AI YAML modification: {e}")
        return jsonify({'error': str(e)}), 500

def extract_yaml_from_ai_response(ai_text, current_yaml):
    """Extract valid YAML from AI response"""
    try:
        # Look for YAML code blocks
        import re
        yaml_pattern = r'```(?:yaml|yml)?\s*\n(.*?)\n```'
        matches = re.findall(yaml_pattern, ai_text, re.DOTALL)
        
        if matches:
            # Use the first YAML block found
            extracted_yaml = matches[0].strip()
            
            # Validate YAML
            try:
                yaml.safe_load(extracted_yaml)
                return extracted_yaml
            except yaml.YAMLError:
                logger.warning("AI returned invalid YAML, using current YAML")
                return current_yaml
        
        # If no YAML blocks found, try to extract YAML-like content
        lines = ai_text.split('\n')
        yaml_lines = []
        in_yaml = False
        
        for line in lines:
            if line.strip().startswith(('bot_info:', 'actions:', 'use_cases:', 'user_fields:')):
                in_yaml = True
            if in_yaml:
                yaml_lines.append(line)
            if in_yaml and line.strip() == '':
                return current_yaml
        
        if yaml_lines:
            extracted_yaml = '\n'.join(yaml_lines)
            try:
                yaml.safe_load(extracted_yaml)
                return extracted_yaml
            except yaml.YAMLError:
                pass
        
        # Fallback to current YAML
        return current_yaml
        
    except Exception as e:
        logger.error(f"Error extracting YAML: {e}")
        return current_yaml

def generate_modification_summary(user_request, new_yaml, old_yaml):
    """Generate a summary of what was modified"""
    try:
        old_data = yaml.safe_load(old_yaml) if old_yaml else {}
        new_data = yaml.safe_load(new_yaml) if new_yaml else {}
        
        changes = []
        
        # Check bot_info changes
        if old_data.get('bot_info') != new_data.get('bot_info'):
            changes.append("Bot information updated")
        
        # Check actions changes
        old_actions = len(old_data.get('actions', []))
        new_actions = len(new_data.get('actions', []))
        if old_actions != new_actions:
            changes.append(f"Actions: {old_actions} → {new_actions}")
        
        # Check use_cases changes
        old_use_cases = len(old_data.get('use_cases', []))
        new_use_cases = len(new_data.get('use_cases', []))
        if old_use_cases != new_use_cases:
            changes.append(f"Use cases: {old_use_cases} → {new_use_cases}")
        
        if not changes:
            changes.append("Configuration updated based on your request")
        
        return f"Changes made: {'; '.join(changes)}"
        
    except Exception as e:
        logger.error(f"Error generating summary: {e}")
        return "Configuration updated based on your request"

if __name__ == '__main__':
    print("🚀 Starting My_avatar_beta - User Training Portal...")
    print(f"📱 Available at: http://localhost:{AVATAR_BETA_PORT}")
    print(f"🔗 Connected to Chatbot API: {CHATBOT_API_URL}")
    print("🔧 API endpoints available at: http://localhost:5090/api/")
    
    # Print configuration
    config.print_config()
    
    # Test chatbot connection
    print("\n🔍 Testing Chatbot API Connection...")
    status = chatbot_connector.test_connection()
    if status['status'] == 'connected':
        print("✅ Successfully connected to Chatbot API")
        if 'response_time_ms' in status:
            print(f"   Response time: {status['response_time_ms']}ms")
    else:
        print(f"⚠️  Chatbot API connection issue: {status.get('error', 'Unknown')}")
        print("   The app will run with fallback responses")
    
    print(f"\n🌐 Starting server on port {AVATAR_BETA_PORT}...")
    app.run(host='0.0.0.0', port=AVATAR_BETA_PORT, debug=is_debug_mode())
