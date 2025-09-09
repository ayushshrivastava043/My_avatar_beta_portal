#!/usr/bin/env python3
"""
Chatbot API Connector - Bridges My_avatar_beta with your core chatbot system
Provides robust connection management, error handling, and fallback responses
"""

import requests
import json
import logging
from typing import Dict, Any, Optional
from datetime import datetime
import time

logger = logging.getLogger(__name__)

class ChatbotAPIConnector:
    """Connects to your core chatbot API system with robust error handling"""
    
    def __init__(self, base_url: str = "http://localhost:5001"):
        self.base_url = base_url
        self.endpoints = {
            'chat': f"{base_url}/chat",
            'session_history': f"{base_url}/session",
            'system_status': f"{base_url}/status",
            'health': f"{base_url}/status",
            'tools': f"{base_url}/tools",
            'local_chatbot': f"{base_url}/chat"  # Fallback to chat endpoint
        }
        self.session = requests.Session()
        self.session.timeout = 30
        self.last_connection_test = None
        self.connection_status = 'unknown'
        
        # Fallback responses when API is unavailable
        self.fallback_responses = {
            'greeting': "Hello! I'm your AI assistant. I'm currently running in offline mode.",
            'help': "I can help you with general questions. My full capabilities are available when connected to the main chatbot API.",
            'error': "I'm experiencing connection issues. Please try again later or contact support.",
            'default': "I'm here to help! What would you like to know?"
        }
    
    def test_connection(self) -> Dict[str, Any]:
        """Test connection to chatbot API with detailed status"""
        try:
            start_time = time.time()
            response = self.session.get(self.endpoints['health'])
            response_time = round((time.time() - start_time) * 1000, 2)
            
            if response.status_code == 200:
                self.connection_status = 'connected'
                self.last_connection_test = datetime.now()
                
                return {
                    'status': 'connected',
                    'response': response.json(),
                    'response_time_ms': response_time,
                    'timestamp': datetime.now().isoformat(),
                    'api_url': self.base_url
                }
            else:
                self.connection_status = 'error'
                return {
                    'status': 'error',
                    'error': f"HTTP {response.status_code}: {response.text}",
                    'response_time_ms': response_time,
                    'timestamp': datetime.now().isoformat(),
                    'api_url': self.base_url
                }
                
        except requests.exceptions.ConnectionError as e:
            self.connection_status = 'disconnected'
            return {
                'status': 'disconnected',
                'error': f"Connection refused: {str(e)}",
                'timestamp': datetime.now().isoformat(),
                'api_url': self.base_url
            }
        except requests.exceptions.Timeout as e:
            self.connection_status = 'timeout'
            return {
                'status': 'timeout',
                'error': f"Request timeout: {str(e)}",
                'timestamp': datetime.now().isoformat(),
                'api_url': self.base_url
            }
        except requests.exceptions.RequestException as e:
            self.connection_status = 'error'
            return {
                'status': 'error',
                'error': f"Request error: {str(e)}",
                'timestamp': datetime.now().isoformat(),
                'api_url': self.base_url
            }
    
    def send_message(self, message: str, session_id: str, 
                    user_id: str = "avatar_beta_user",
                    yaml_config: str = "") -> Dict[str, Any]:
        """Send message to chatbot API with enhanced context"""
        try:
            # Create enhanced payload with YAML configuration context
            payload = {
                'message': message,
                'session_id': session_id,
                'user_id': user_id,
                'metadata': {
                    'source': 'avatar_beta',
                    'yaml_config': yaml_config,
                    'timestamp': datetime.now().isoformat()
                }
            }
            
            start_time = time.time()
            response = self.session.post(
                self.endpoints['chat'],
                json=payload
            )
            response_time = round((time.time() - start_time) * 1000, 2)
            
            if response.status_code == 200:
                response_data = response.json()
                return {
                    'success': True,
                    'response': {
                        'response': response_data.get('response', 'No response'),
                        'session_id': response_data.get('session_id'),
                        'metadata': response_data.get('metadata', {}),
                        'confidence_score': response_data.get('confidence_score', 0.0),
                        'suggested_actions': response_data.get('suggested_actions', []),
                        'workflow_status': response_data.get('workflow_status', 'unknown')
                    },
                    'response_time_ms': response_time,
                    'api_used': 'agentic_chatbot_api',
                    'timestamp': datetime.now().isoformat()
                }
            else:
                # Try fallback to local chatbot endpoint
                return self._try_fallback_chatbot(message, session_id, user_id, yaml_config)
                
        except requests.exceptions.RequestException as e:
            logger.warning(f"Primary API failed, trying fallback: {e}")
            return self._try_fallback_chatbot(message, session_id, user_id, yaml_config)
    
    def _try_fallback_chatbot(self, message: str, session_id: str, 
                             user_id: str, yaml_config: str) -> Dict[str, Any]:
        """Try fallback chatbot or generate offline response"""
        try:
            # Try local chatbot endpoint
            payload = {
                'message': message,
                'session_id': session_id,
                'user_id': user_id
            }
            
            response = self.session.post(
                self.endpoints['local_chatbot'],
                json=payload,
                timeout=10
            )
            
            if response.status_code == 200:
                return {
                    'success': True,
                    'response': response.json(),
                    'api_used': 'local_chatbot_fallback',
                    'timestamp': datetime.now().isoformat()
                }
            else:
                return self._generate_offline_response(message, yaml_config)
                
        except requests.exceptions.RequestException:
            return self._generate_offline_response(message, yaml_config)
    
    def _generate_offline_response(self, message: str, yaml_config: str) -> Dict[str, Any]:
        """Generate offline response when no API is available"""
        message_lower = message.lower()
        
        # Simple keyword-based responses
        if any(word in message_lower for word in ['hello', 'hi', 'hey', 'greetings']):
            response_text = self.fallback_responses['greeting']
        elif any(word in message_lower for word in ['help', 'assist', 'support']):
            response_text = self.fallback_responses['help']
        elif any(word in message_lower for word in ['error', 'problem', 'issue']):
            response_text = self.fallback_responses['error']
        else:
            response_text = self.fallback_responses['default']
        
        return {
            'success': True,
            'response': {
                'response': response_text,
                'session_id': 'offline_session',
                'timestamp': datetime.now().isoformat(),
                'api_used': 'offline_fallback'
            },
            'api_used': 'offline_fallback',
            'timestamp': datetime.now().isoformat()
        }
    
    def get_session_history(self, session_id: str) -> Dict[str, Any]:
        """Get chat history for a session"""
        try:
            response = self.session.get(
                f"{self.endpoints['session_history']}/{session_id}"
            )
            
            if response.status_code == 200:
                return {
                    'success': True,
                    'history': response.json().get('history', []),
                    'timestamp': datetime.now().isoformat()
                }
            else:
                return {
                    'success': False,
                    'error': f"HTTP {response.status_code}",
                    'timestamp': datetime.now().isoformat()
                }
                
        except requests.exceptions.RequestException as e:
            return {
                'success': False,
                'error': f"Connection error: {str(e)}",
                'timestamp': datetime.now().isoformat()
            }
    
    def get_system_status(self) -> Dict[str, Any]:
        """Get chatbot system status"""
        try:
            response = self.session.get(self.endpoints['system_status'])
            
            if response.status_code == 200:
                return {
                    'success': True,
                    'status': response.json(),
                    'timestamp': datetime.now().isoformat()
                }
            else:
                return {
                    'success': False,
                    'error': f"HTTP {response.status_code}",
                    'timestamp': datetime.now().isoformat()
                }
                
        except requests.exceptions.RequestException as e:
            return {
                'success': False,
                'error': f"Connection error: {str(e)}",
                'timestamp': datetime.now().isoformat()
            }
    
    def get_connection_summary(self) -> Dict[str, Any]:
        """Get comprehensive connection status summary"""
        return {
            'base_url': self.base_url,
            'current_status': self.connection_status,
            'last_test': self.last_connection_test.isoformat() if self.last_connection_test else None,
            'endpoints': list(self.endpoints.keys()),
            'timestamp': datetime.now().isoformat()
        }
