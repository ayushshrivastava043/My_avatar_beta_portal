#!/bin/bash

echo "🚀 Enhanced Launch Script for My_avatar_beta"
echo "=============================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${NC}"
}

# Check if Python 3 is available
if ! command -v python3 &> /dev/null; then
    print_status $RED "❌ Python 3 is not installed or not in PATH"
    exit 1
fi

print_status $GREEN "✅ Python 3 found: $(python3 --version)"

# Check if required Python packages are installed
echo "🔍 Checking Python dependencies..."
python3 -c "
import sys
required_packages = ['flask', 'flask_cors', 'requests', 'pyyaml']
missing_packages = []

for package in required_packages:
    try:
        __import__(package)
        print(f'✅ {package} - OK')
    except ImportError:
        missing_packages.append(package)
        print(f'❌ {package} - Missing')

if missing_packages:
    print(f'\n⚠️  Missing packages: {', '.join(missing_packages)}')
    print('Install with: pip3 install ' + ' '.join(missing_packages))
    sys.exit(1)
else:
    print('\n✅ All required packages are installed')
"

if [ $? -ne 0 ]; then
    print_status $RED "❌ Please install missing packages first"
    exit 1
fi

# Set environment variables (with defaults)
export CHATBOT_API_URL=${CHATBOT_API_URL:-"http://localhost:5000"}
export AVATAR_BETA_PORT=${AVATAR_BETA_PORT:-5090}
export LOG_LEVEL=${LOG_LEVEL:-"INFO"}
export DEBUG_MODE=${DEBUG_MODE:-"false"}

echo ""
print_status $BLUE "🔧 Configuration:"
echo "   Chatbot API URL: $CHATBOT_API_URL"
echo "   Avatar Beta Port: $AVATAR_BETA_PORT"
echo "   Log Level: $LOG_LEVEL"
echo "   Debug Mode: $DEBUG_MODE"

# Test chatbot API connection
echo ""
print_status $YELLOW "🔍 Testing Chatbot API connection..."
if command -v curl &> /dev/null; then
    if curl -s --max-time 10 "$CHATBOT_API_URL/health" > /dev/null; then
        print_status $GREEN "✅ Chatbot API is accessible at $CHATBOT_API_URL"
    else
        print_status $YELLOW "⚠️  Warning: Chatbot API may not be accessible at $CHATBOT_API_URL"
        echo "   This is okay - the app will run with fallback responses"
    fi
else
    print_status $YELLOW "⚠️  curl not available - skipping API connection test"
fi

# Check if port is available
echo ""
print_status $YELLOW "🔍 Checking if port $AVATAR_BETA_PORT is available..."
if lsof -Pi :$AVATAR_BETA_PORT -t >/dev/null 2>&1; then
    print_status $RED "❌ Port $AVATAR_BETA_PORT is already in use"
    echo "   Please stop the service using this port or change AVATAR_BETA_PORT"
    exit 1
else
    print_status $GREEN "✅ Port $AVATAR_BETA_PORT is available"
fi

# Create logs directory if it doesn't exist
if [ ! -d "logs" ]; then
    mkdir -p logs
    print_status $GREEN "✅ Created logs directory"
fi

# Start the application
echo ""
print_status $GREEN "🚀 Starting My_avatar_beta..."
echo "   Logs will be written to logs/avatar_beta.log"
echo "   Press Ctrl+C to stop the application"
echo ""

# Start with logging
python3 app.py 2>&1 | tee logs/avatar_beta.log
