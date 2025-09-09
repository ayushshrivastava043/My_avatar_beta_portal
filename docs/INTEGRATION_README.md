# 🔗 My_avatar_beta Integration Guide

## **Overview**

My_avatar_beta is now fully integrated with your core chatbot API system! This guide explains how to set up and use the enhanced integration.

## **🚀 What's New**

### **Enhanced Features:**
- ✅ **Real-time API connection monitoring**
- ✅ **Automatic fallback responses** when API is unavailable
- ✅ **Configurable chatbot API endpoints**
- ✅ **Enhanced error handling** and logging
- ✅ **Session synchronization** with core system
- ✅ **Performance metrics** and response time tracking

### **New API Endpoints:**
- `GET /api/chatbot/status` - Check API connection status
- `GET /api/chatbot/system-status` - Get system health
- `GET /api/session/{id}/chatbot-history` - Get chat history
- `GET /api/chatbot/connection-summary` - Get connection details

## **🔧 Setup Instructions**

### **1. Install Dependencies**
```bash
cd My_avatar_beta - user training portal for custom chatbots
pip3 install -r requirements.txt
```

### **2. Configure Chatbot API URL**

**Option A: Environment Variables**
```bash
export CHATBOT_API_URL="http://localhost:5000"
export AVATAR_BETA_PORT=5090
```

**Option B: Direct in Code**
Edit `env_config.py` and change the default URL:
```python
self.CHATBOT_API_URL = os.getenv('CHATBOT_API_URL', 'http://localhost:5000')
```

### **3. Start the Application**

**Using Enhanced Launch Script (Recommended):**
```bash
chmod +x launch_enhanced.sh
./launch_enhanced.sh
```

**Manual Start:**
```bash
python3 app.py
```

## **🔗 Integration Architecture**

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   My_avatar_beta│    │ ChatbotAPIConnector│    │  Core Chatbot  │
│   (Port 5090)   │◄──►│   (Bridge Layer)  │◄──►│   (Port 5000)  │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  YAML Config    │    │  Fallback Mode   │    │  Main Chatbot   │
│  Management     │    │  (Offline)       │    │  API Endpoints  │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## **📊 Connection Status Monitoring**

### **Real-time Status:**
- **🟢 Connected**: Successfully connected to chatbot API
- **🟡 Timeout**: API response timeout
- **🔴 Disconnected**: Cannot reach chatbot API
- **⚪ Unknown**: Connection status not yet tested

### **Performance Metrics:**
- Response time tracking
- API endpoint availability
- Error rate monitoring
- Connection stability

## **🔄 How Messages Flow**

### **1. User sends message in avatar beta**
```
User Input → YAML Enhancement → ChatbotAPIConnector
```

### **2. Connector tries primary API**
```
Primary API (Port 5000) → Success → Return Response
                    ↓
                Failure → Try Fallback
```

### **3. Fallback mechanisms**
```
Fallback 1: Local Chatbot Endpoint
Fallback 2: Offline Response Generation
```

### **4. Response processing**
```
API Response → Metadata Extraction → Session Storage → User Display
```

## **⚙️ Configuration Options**

### **Environment Variables:**
```bash
# Required
CHATBOT_API_URL=http://localhost:5000

# Optional
AVATAR_BETA_PORT=5090
LOG_LEVEL=INFO
DEBUG_MODE=false
AUTO_RECONNECT=true
CONNECTION_TIMEOUT=30
```

### **Chatbot API Endpoints:**
The connector automatically maps these endpoints:
- `/chat/send` - Send messages
- `/chat/history` - Get chat history
- `/admin/status` - System status
- `/health` - Health check

## **🧪 Testing the Integration**

### **1. Test Connection Status**
```bash
curl http://localhost:5090/api/chatbot/status
```

**Expected Response:**
```json
{
  "status": "connected",
  "response": {...},
  "response_time_ms": 45.2,
  "timestamp": "2024-01-01T12:00:00",
  "api_url": "http://localhost:5000"
}
```

### **2. Test Chat Message**
```bash
curl -X POST http://localhost:5090/api/session/test-session/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello, how are you?"}'
```

### **3. Test System Status**
```bash
curl http://localhost:5090/api/chatbot/system-status
```

## **🔍 Troubleshooting**

### **Common Issues:**

**1. Connection Refused**
```
Error: Connection refused
Solution: Check if chatbot API is running on port 5000
```

**2. Timeout Errors**
```
Error: Request timeout
Solution: Increase CONNECTION_TIMEOUT or check network
```

**3. Port Already in Use**
```
Error: Port 5090 is already in use
Solution: Change AVATAR_BETA_PORT or stop conflicting service
```

### **Debug Mode:**
Enable debug mode for detailed logging:
```bash
export DEBUG_MODE=true
```

### **Logs:**
Check logs for detailed error information:
```bash
tail -f logs/avatar_beta.log
```

## **📈 Performance Optimization**

### **Connection Pooling:**
- Automatic session reuse
- Connection timeout management
- Retry logic with exponential backoff

### **Caching:**
- Response caching for repeated queries
- Session state persistence
- YAML configuration caching

### **Fallback Strategy:**
- Primary API → Local Chatbot → Offline Mode
- Graceful degradation
- User experience continuity

## **🔮 Future Enhancements**

### **Planned Features:**
- [ ] **Real-time WebSocket connections**
- [ ] **Advanced retry mechanisms**
- [ ] **Load balancing support**
- [ ] **Metrics dashboard**
- [ ] **Automated failover**

### **Integration Possibilities:**
- [ ] **Multiple chatbot backends**
- [ ] **A/B testing support**
- [ ] **Performance analytics**
- [ ] **User behavior tracking**

## **📞 Support**

### **Getting Help:**
1. Check the logs: `logs/avatar_beta.log`
2. Test connection: `/api/chatbot/status`
3. Review configuration: `env_config.py`
4. Check system requirements: `requirements.txt`

### **Useful Commands:**
```bash
# Check if chatbot API is running
curl http://localhost:5000/health

# Test avatar beta connection
curl http://localhost:5090/api/chatbot/status

# View real-time logs
tail -f logs/avatar_beta.log

# Restart with enhanced logging
DEBUG_MODE=true python3 app.py
```

---

**🎉 Congratulations!** Your My_avatar_beta is now fully integrated with your core chatbot system. Enjoy the enhanced testing and training capabilities!
