# 🚀 My_avatar_beta Portal

**User Training Portal for Custom Chatbots**

A comprehensive training interface for users to configure and test chatbots with enhanced integration to core chatbot API systems.

## 📁 Directory Structure

```
My_avatar_beta_portal/
├── core/                    # Main application code
│   ├── app.py              # Flask application
│   ├── chatbot_connector.py # API connector
│   ├── static/             # Static assets
│   │   ├── css/           # Stylesheets
│   │   ├── js/            # JavaScript files
│   │   └── images/        # Avatar images
│   └── templates/         # HTML templates
│       └── index.html     # Main portal page
├── data/                   # User data and sessions
├── config/                 # Configuration files
├── docs/                   # Documentation
├── examples/               # Example configurations
├── logs/                   # Application logs
├── scripts/                # Utility scripts
├── launch_portal.py        # Simple launcher script
├── requirements.txt        # Python dependencies
└── README.md              # This file
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Launch the Portal
```bash
python launch_portal.py
```

### 3. Access the Portal
- **Main Portal**: http://localhost:5090
- **API Endpoints**: http://localhost:5090/api/

## 🎯 Features

### **Session Management**
- Create new training sessions
- Session ID and User ID tracking
- Persistent session data

### **YAML Configuration Editor**
- CodeMirror-based YAML editor
- Save, reset, and download YAML configurations
- Real-time configuration editing

### **Configuration Chat Assistant**
- Cursor-type chatbox for YAML modifications
- Natural language to YAML conversion
- Interactive configuration assistance

### **Chatbot Testing System**
- Live chatbot testing interface
- Avatar preview with animated GIF
- Real-time chat testing

### **AI Engine Analysis**
- Final prompt display
- Generated use cases
- User fields extraction
- Actions triggered tracking

### **User Information Database**
- Automatic data capture from conversations
- Personal and professional info extraction
- Chat history storage
- Raw JSON data display

### **Theme System**
- Space theme (default)
- Ocean theme (alternative)
- Dynamic theme switching

## 🔧 Configuration

The portal uses environment variables for configuration:

- `FLASK_APP`: Set to `app.py`
- `FLASK_ENV`: Set to `development` or `production`
- `CHATBOT_API_URL`: URL of the chatbot API (optional)

## 📊 API Endpoints

### Core Endpoints
- `GET /` - Main portal page
- `GET /api/health` - Health check
- `POST /api/session/create` - Create new session
- `GET /api/session/<id>` - Get session data
- `PUT /api/session/<id>/yaml` - Update YAML config
- `POST /api/session/<id>/chat` - Send chat message

### Analysis Endpoints
- `GET /api/chatbot/status` - Chatbot API status
- `GET /api/chatbot/system-status` - System status
- `GET /api/session/<id>/chatbot-history` - Chat history
- `POST /api/ai/yaml-modify` - AI-powered YAML modification

## 🎨 Customization

### Themes
- Edit CSS files in `core/static/css/`
- Space theme: `space-theme.css`
- Ocean theme: `ocean-theme.css`

### Avatars
- Add avatar images to `core/static/images/`
- Update avatar references in `index.html`

### YAML Templates
- Modify default templates in `app.py`
- Add example configurations in `examples/`

## 🛠️ Development

### Running in Development Mode
```bash
cd core
export FLASK_ENV=development
python app.py
```

### Debugging
- Check logs in `logs/` directory
- Enable debug mode in `app.py`
- Monitor API responses in browser console

## 📝 Notes

- This portal is designed to work with your existing chatbot API
- All static file paths have been updated for the new directory structure
- The portal includes fallback responses if the chatbot API is unavailable
- Session data is stored in memory (consider database for production)

## 🔗 Integration

The portal integrates with your core chatbot system through:
- `chatbot_connector.py` - API communication
- YAML configuration processing
- Real-time chat testing
- Data extraction and analysis

---

**Ready to train your custom chatbots!** 🎭