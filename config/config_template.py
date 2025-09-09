#!/usr/bin/env python3
"""
Configuration Template for Enhanced Chatbot System
Copy this file to config/my_config.py and customize it for your needs
"""

import os
from typing import Dict, Any

class CustomConfig:
    """Custom configuration for your enhanced chatbot system"""
    
    def __init__(self):
        self.load_custom_config()
    
    def load_custom_config(self):
        """Load your custom configuration"""
        
        # ========================================
        # CHATBOT API CONFIGURATION
        # ========================================
        
        # Your main chatbot API endpoint
        self.CHATBOT_API_URL = os.getenv('CHATBOT_API_URL', 'http://localhost:5000')
        
        # Alternative endpoints (for load balancing or failover)
        self.CHATBOT_API_FALLBACKS = [
            'http://localhost:5001',
            'http://localhost:5002'
        ]
        
        # API authentication (if required)
        self.API_KEY = os.getenv('CHATBOT_API_KEY', None)
        self.API_SECRET = os.getenv('CHATBOT_API_SECRET', None)
        
        # ========================================
        # AVATAR BETA CONFIGURATION
        # ========================================
        
        # Port for the avatar beta interface
        self.AVATAR_BETA_PORT = int(os.getenv('AVATAR_BETA_PORT', '5090'))
        
        # Host binding
        self.HOST = os.getenv('HOST', '0.0.0.0')
        
        # Debug mode
        self.DEBUG_MODE = os.getenv('DEBUG_MODE', 'false').lower() == 'true'
        
        # ========================================
        # PERFORMANCE SETTINGS
        # ========================================
        
        # Connection timeout (seconds)
        self.CONNECTION_TIMEOUT = int(os.getenv('CONNECTION_TIMEOUT', '30'))
        
        # Request timeout (seconds)
        self.REQUEST_TIMEOUT = int(os.getenv('REQUEST_TIMEOUT', '60'))
        
        # Max retries for failed requests
        self.MAX_RETRIES = int(os.getenv('MAX_RETRIES', '3'))
        
        # Retry delay (seconds)
        self.RETRY_DELAY = int(os.getenv('RETRY_DELAY', '1'))
        
        # ========================================
        # LOGGING CONFIGURATION
        # ========================================
        
        # Log level
        self.LOG_LEVEL = os.getenv('LOG_LEVEL', 'INFO')
        
        # Log file path
        self.LOG_FILE = os.getenv('LOG_FILE', 'logs/enhanced_chatbot.log')
        
        # Enable request logging
        self.LOG_REQUESTS = os.getenv('LOG_REQUESTS', 'true').lower() == 'true'
        
        # Enable performance logging
        self.LOG_PERFORMANCE = os.getenv('LOG_PERFORMANCE', 'true').lower() == 'true'
        
        # ========================================
        # SECURITY SETTINGS
        # ========================================
        
        # Enable CORS
        self.ENABLE_CORS = os.getenv('ENABLE_CORS', 'true').lower() == 'true'
        
        # Allowed origins for CORS
        self.CORS_ORIGINS = os.getenv('CORS_ORIGINS', '*').split(',')
        
        # Rate limiting
        self.ENABLE_RATE_LIMITING = os.getenv('ENABLE_RATE_LIMITING', 'false').lower() == 'true'
        self.RATE_LIMIT_REQUESTS = int(os.getenv('RATE_LIMIT_REQUESTS', '100'))
        self.RATE_LIMIT_WINDOW = int(os.getenv('RATE_LIMIT_WINDOW', '3600'))
        
        # ========================================
        # MONITORING & ANALYTICS
        # ========================================
        
        # Enable metrics collection
        self.ENABLE_METRICS = os.getenv('ENABLE_METRICS', 'true').lower() == 'true'
        
        # Metrics endpoint
        self.METRICS_ENDPOINT = os.getenv('METRICS_ENDPOINT', '/metrics')
        
        # Health check interval (seconds)
        self.HEALTH_CHECK_INTERVAL = int(os.getenv('HEALTH_CHECK_INTERVAL', '30'))
        
        # Performance tracking
        self.TRACK_RESPONSE_TIMES = os.getenv('TRACK_RESPONSE_TIMES', 'true').lower() == 'true'
        self.TRACK_ERROR_RATES = os.getenv('TRACK_ERROR_RATES', 'true').lower() == 'true'
        
        # ========================================
        # CACHING SETTINGS
        # ========================================
        
        # Enable response caching
        self.ENABLE_CACHING = os.getenv('ENABLE_CACHING', 'true').lower() == 'true'
        
        # Cache TTL (seconds)
        self.CACHE_TTL = int(os.getenv('CACHE_TTL', '300'))
        
        # Cache size limit
        self.CACHE_SIZE_LIMIT = int(os.getenv('CACHE_SIZE_LIMIT', '1000'))
        
        # ========================================
        # FALLBACK SETTINGS
        # ========================================
        
        # Enable offline mode
        self.ENABLE_OFFLINE_MODE = os.getenv('ENABLE_OFFLINE_MODE', 'true').lower() == 'true'
        
        # Offline response quality
        self.OFFLINE_RESPONSE_QUALITY = os.getenv('OFFLINE_RESPONSE_QUALITY', 'basic')
        
        # Custom offline responses
        self.CUSTOM_OFFLINE_RESPONSES = {
            'greeting': "Hello! I'm currently running in offline mode. I can still help with basic questions.",
            'help': "I'm here to help! While I'm in offline mode, my capabilities are limited, but I'll do my best.",
            'error': "I'm experiencing some technical difficulties. Please try again later.",
            'default': "I'm here to assist you. What would you like to know?"
        }
        
        # ========================================
        # INTEGRATION SETTINGS
        # ========================================
        
        # Webhook endpoints (for external integrations)
        self.WEBHOOK_ENDPOINTS = {
            'slack': os.getenv('SLACK_WEBHOOK', None),
            'discord': os.getenv('DISCORD_WEBHOOK', None),
            'telegram': os.getenv('TELEGRAM_WEBHOOK', None)
        }
        
        # External service timeouts
        self.EXTERNAL_SERVICE_TIMEOUTS = {
            'database': 10,
            'cache': 5,
            'external_api': 30
        }
    
    def get_chatbot_endpoints(self) -> Dict[str, str]:
        """Get all chatbot API endpoints"""
        return {
            'primary': self.CHATBOT_API_URL,
            'fallbacks': self.CHATBOT_API_FALLBACKS,
            'health': f"{self.CHATBOT_API_URL}/health",
            'chat': f"{self.CHATBOT_API_URL}/chat/send",
            'status': f"{self.CHATBOT_API_URL}/admin/status",
            'history': f"{self.CHATBOT_API_URL}/chat/history"
        }
    
    def get_security_config(self) -> Dict[str, Any]:
        """Get security configuration"""
        return {
            'enable_cors': self.ENABLE_CORS,
            'cors_origins': self.CORS_ORIGINS,
            'enable_rate_limiting': self.ENABLE_RATE_LIMITING,
            'rate_limit_requests': self.RATE_LIMIT_REQUESTS,
            'rate_limit_window': self.RATE_LIMIT_WINDOW
        }
    
    def get_performance_config(self) -> Dict[str, Any]:
        """Get performance configuration"""
        return {
            'connection_timeout': self.CONNECTION_TIMEOUT,
            'request_timeout': self.REQUEST_TIMEOUT,
            'max_retries': self.MAX_RETRIES,
            'retry_delay': self.RETRY_DELAY,
            'enable_caching': self.ENABLE_CACHING,
            'cache_ttl': self.CACHE_TTL
        }
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert configuration to dictionary"""
        return {
            'chatbot_api': {
                'url': self.CHATBOT_API_URL,
                'fallbacks': self.CHATBOT_API_FALLBACKS,
                'timeout': self.CONNECTION_TIMEOUT
            },
            'avatar_beta': {
                'port': self.AVATAR_BETA_PORT,
                'host': self.HOST,
                'debug': self.DEBUG_MODE
            },
            'performance': self.get_performance_config(),
            'security': self.get_security_config(),
            'monitoring': {
                'enable_metrics': self.ENABLE_METRICS,
                'log_level': self.LOG_LEVEL,
                'health_check_interval': self.HEALTH_CHECK_INTERVAL
            }
        }
    
    def print_config(self):
        """Print current configuration"""
        print("🔧 Enhanced Chatbot Configuration:")
        print(f"   Chatbot API: {self.CHATBOT_API_URL}")
        print(f"   Avatar Port: {self.AVATAR_BETA_PORT}")
        print(f"   Debug Mode: {self.DEBUG_MODE}")
        print(f"   Log Level: {self.LOG_LEVEL}")
        print(f"   Connection Timeout: {self.CONNECTION_TIMEOUT}s")
        print(f"   Max Retries: {self.MAX_RETRIES}")
        print(f"   Enable Caching: {self.ENABLE_CACHING}")
        print(f"   Enable Metrics: {self.ENABLE_METRICS}")

# Usage example:
# from config.config_template import CustomConfig
# config = CustomConfig()
# config.print_config()
