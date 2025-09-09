# 🚀 My_avatar_beta - Quick Start Guide

> **Get up and running in under 5 minutes!**

## ⚡ **Super Quick Start**

### **Option 1: Use the Launch Script (Recommended)**
```bash
./launch.sh
```

### **Option 2: Manual Setup**
```bash
# 1. Create virtual environment
python3 -m venv venv

# 2. Activate it
source venv/bin/activate  # On Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Run the app
python3 app.py
```

## 🌐 **Access Your Portal**

- **Main Portal**: http://localhost:5000
- **API Health**: http://localhost:5000/health

## 🎯 **First Steps**

1. **Create Session** → Click "Create New Session"
2. **Edit YAML** → Use the built-in editor to configure your bot
3. **Test Chatbot** → Use the testing interface to chat with your bot
4. **Customize Avatar** → Click the floating avatar to upload custom GIFs
5. **Switch Themes** → Try Space 🚀 and Ocean 🌊 themes

## 🔑 **Key Features Ready to Use**

- ✅ **YAML Editor** with syntax highlighting
- ✅ **Configuration Chat Assistant** 
- ✅ **Real-time Chatbot Testing**
- ✅ **Avatar Upload System**
- ✅ **Dual Theme System** (Space/Ocean)
- ✅ **Session Management**
- ✅ **User Information Database**

## 📱 **What You Can Do Right Now**

### **Train Your Chatbot**
- Edit YAML configurations in real-time
- Test responses immediately
- See use cases and actions in action
- Monitor AI engine analysis

### **Customize Your Experience**
- Upload custom avatar GIFs
- Switch between cosmic themes
- Save user preferences
- Manage training sessions

### **Analyze Performance**
- View final prompts sent to LLM
- Track use case generation
- Monitor user field extraction
- Review action triggers

## 🚨 **Troubleshooting**

### **Port Already in Use**
```bash
# Find what's using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

### **Dependencies Issues**
```bash
# Upgrade pip first
pip install --upgrade pip

# Install with verbose output
pip install -r requirements.txt -v
```

### **Avatar Upload Problems**
- Ensure file is GIF format
- Check file size (max 5MB)
- Verify write permissions

## 🎨 **Theme Switching**

- **Space Theme**: Futuristic, cosmic colors with animated stars
- **Ocean Theme**: Calming, underwater tones with wave effects
- **Switch**: Use the theme buttons in the header

## ⌨️ **Keyboard Shortcuts**

- **Ctrl/Cmd + S**: Save YAML configuration
- **Ctrl/Cmd + N**: Create new session  
- **Ctrl/Cmd + T**: Toggle themes
- **Escape**: Close modals

## 🔮 **Next Steps**

1. **Integrate with Your RAG System** - Modify `app.py` to connect to your actual chatbot API
2. **Add More YAML Templates** - Create industry-specific configurations
3. **Implement User Authentication** - Add login/registration system
4. **Add Analytics Dashboard** - Track bot performance metrics

## 📞 **Need Help?**

- Check the full `README.md` for detailed documentation
- Review inline code comments for implementation details
- Check browser console for JavaScript debugging
- Monitor `logs/` directory for backend issues

---

**🎉 You're all set! Start training your custom chatbots with My_avatar_beta!**
