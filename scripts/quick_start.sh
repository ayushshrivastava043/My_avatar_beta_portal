#!/bin/bash

echo "🚀 Quick Start Script for Enhanced Chatbot System"
echo "=================================================="

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${NC}"
}

# Check if we're in the right directory
if [ ! -f "core/app.py" ]; then
    print_status $YELLOW "⚠️  Please run this script from the enhanced_chatbot_by_ayush directory"
    exit 1
fi

print_status $GREEN "✅ Starting Enhanced Chatbot System..."

# Set default environment variables
export CHATBOT_API_URL=${CHATBOT_API_URL:-"http://localhost:5000"}
export AVATAR_BETA_PORT=${AVATAR_BETA_PORT:-5090}
export DEBUG_MODE=${DEBUG_MODE:-"false"}

print_status $BLUE "🔧 Configuration:"
echo "   Chatbot API: $CHATBOT_API_URL"
echo "   Avatar Port: $AVATAR_BETA_PORT"
echo "   Debug Mode: $DEBUG_MODE"

# Install dependencies if needed
if [ ! -d "venv" ]; then
    print_status $YELLOW "📦 Creating virtual environment..."
    python3 -m venv venv
    source venv/bin/activate
    pip install -r config/requirements.txt
else
    print_status $GREEN "✅ Virtual environment found"
    source venv/bin/activate
fi

# Test chatbot API connection
print_status $YELLOW "🔍 Testing Chatbot API connection..."
if command -v curl &> /dev/null; then
    if curl -s --max-time 5 "$CHATBOT_API_URL/health" > /dev/null; then
        print_status $GREEN "✅ Chatbot API is accessible"
    else
        print_status $YELLOW "⚠️  Chatbot API may not be accessible"
        echo "   The system will run with fallback responses"
    fi
fi

# Start the application
print_status $GREEN "🚀 Launching Enhanced Chatbot System..."
echo ""
echo "📱 Access your chatbot at: http://localhost:$AVATAR_BETA_PORT"
echo "🔗 API Status: http://localhost:$AVATAR_BETA_PORT/api/chatbot/status"
echo "📚 Documentation: docs/INTEGRATION_README.md"
echo ""
echo "Press Ctrl+C to stop the application"
echo ""

# Start the app
python3 core/app.py
