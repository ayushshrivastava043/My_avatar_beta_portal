#!/usr/bin/env python3
"""
🚀 My_avatar_beta Portal Launcher
Simple launcher for the My_avatar_beta portal in the new directory structure
"""

import os
import sys
import subprocess
from pathlib import Path

def main():
    print("🚀 My_avatar_beta Portal Launcher")
    print("=" * 40)
    
    # Get the directory of this script
    script_dir = Path(__file__).parent
    core_dir = script_dir / "core"
    
    # Check if core directory exists
    if not core_dir.exists():
        print("❌ Core directory not found!")
        print(f"Expected: {core_dir}")
        return 1
    
    # Check if app.py exists
    app_file = core_dir / "app.py"
    if not app_file.exists():
        print("❌ app.py not found!")
        print(f"Expected: {app_file}")
        return 1
    
    # Change to core directory
    os.chdir(core_dir)
    print(f"📁 Working directory: {core_dir}")
    
    # Check Python dependencies
    print("\n🔍 Checking dependencies...")
    try:
        import flask
        print("✅ Flask found")
    except ImportError as e:
        print(f"❌ Missing Flask: {e}")
        print("Installing Flask...")
        subprocess.run([sys.executable, "-m", "pip", "install", "Flask"], check=True)
    
    try:
        import yaml
        print("✅ PyYAML found")
    except ImportError as e:
        print(f"❌ Missing PyYAML: {e}")
        print("Installing PyYAML...")
        subprocess.run([sys.executable, "-m", "pip", "install", "PyYAML"], check=True)
    
    try:
        import requests
        print("✅ Requests found")
    except ImportError as e:
        print(f"❌ Missing Requests: {e}")
        print("Installing Requests...")
        subprocess.run([sys.executable, "-m", "pip", "install", "requests"], check=True)
    
    print("✅ Dependencies ready")
    
    # Set environment variables
    os.environ['FLASK_APP'] = 'app.py'
    os.environ['FLASK_ENV'] = 'development'
    
    print("\n🌐 Starting My_avatar_beta Portal...")
    print("📍 URL: http://localhost:5090")
    print("🔧 API: http://localhost:5090/api/")
    print("\nPress Ctrl+C to stop the server")
    print("-" * 40)
    
    # Start the Flask app
    try:
        subprocess.run([sys.executable, 'app.py'], check=True)
    except KeyboardInterrupt:
        print("\n\n🛑 Server stopped by user")
    except subprocess.CalledProcessError as e:
        print(f"\n❌ Error starting server: {e}")
        return 1
    
    return 0

if __name__ == "__main__":
    sys.exit(main())
