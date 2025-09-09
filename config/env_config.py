#!/usr/bin/env python3
"""
Environment Configuration for My_avatar_beta
Centralized configuration management for the avatar beta app
"""

import os
from typing import Dict, Any

class EnvConfig:
    """Environment configuration manager"""
    
    def __init__(self):
        self.load_config()
    
    def load_config(self):
        """Load configuration from environment variables with defaults"""
        # Chatbot API Configuration
        self.CHATBOT_API_URL = os.getenv('CHATBOT_API_URL', 'http://localhost:5000')
        
        # Avatar Beta App Configuration
        self.AVATAR_BETA_PORT = int(os.getenv('AVATAR_BETA_PORT', '5090'))
        
        # Optional: Chatbot API Authentication
        self.CHATBOT_API_KEY = os.getenv('CHATBOT_API_KEY', None)
        self.CHATBOT_API_SECRET = os.getenv('CHATBOT_API_SECRET', None)
        
        # Logging Configuration
        self.LOG_LEVEL = os.getenv('LOG_LEVEL', 'INFO')
        
        # Development Settings
        self.DEBUG_MODE = os.getenv('DEBUG_MODE', 'false').lower() == 'true'
        self.AUTO_RECONNECT = os.getenv('AUTO_RECONNECT', 'true').lower() == 'true'
        self.CONNECTION_TIMEOUT = int(os.getenv('CONNECTION_TIMEOUT', '30'))
    
    def get_chatbot_endpoints(self) -> Dict[str, str]:
        """Get chatbot API endpoints based on base URL"""
        return {
            'chat': f"{self.CHATBOT_API_URL}/chat/send",
            'session_history': f"{self.CHATBOT_API_URL}/chat/history",
            'system_status': f"{self.CHATBOT_API_URL}/admin/status",
            'health': f"{self.CHATBOT_API_URL}/health",
            'local_chatbot': f"{self.CHATBOT_API_URL}/chat/send"
        }
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert configuration to dictionary"""
        return {
            'CHATBOT_API_URL': self.CHATBOT_API_URL,
            'AVATAR_BETA_PORT': self.AVATAR_BETA_PORT,
            'CHATBOT_API_KEY': '***' if self.CHATBOT_API_KEY else None,
            'LOG_LEVEL': self.LOG_LEVEL,
            'DEBUG_MODE': self.DEBUG_MODE,
            'AUTO_RECONNECT': self.AUTO_RECONNECT,
            'CONNECTION_TIMEOUT': self.CONNECTION_TIMEOUT
        }
    
    def print_config(self):
        """Print current configuration"""
        print("🔧 My_avatar_beta Configuration:")
        print(f"   Chatbot API URL: {self.CHATBOT_API_URL}")
        print(f"   Avatar Beta Port: {self.AVATAR_BETA_PORT}")
        print(f"   Log Level: {self.LOG_LEVEL}")
        print(f"   Debug Mode: {self.DEBUG_MODE}")
        print(f"   Auto Reconnect: {self.AUTO_RECONNECT}")
        print(f"   Connection Timeout: {self.CONNECTION_TIMEOUT}s")

# Global configuration instance
config = EnvConfig()

# Convenience functions
def get_chatbot_url() -> str:
    """Get chatbot API base URL"""
    return config.CHATBOT_API_URL

def get_avatar_port() -> int:
    """Get avatar beta app port"""
    return config.AVATAR_BETA_PORT

def is_debug_mode() -> bool:
    """Check if debug mode is enabled"""
    return config.DEBUG_MODE
