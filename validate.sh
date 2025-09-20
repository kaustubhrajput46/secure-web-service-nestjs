#!/bin/bash

echo "🚀 Starting NestJS Security Demo Validation"
echo "==========================================="

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Start the server in background
echo "🔧 Starting server..."
npm start &
SERVER_PID=$!

# Wait for server to start
echo "⏳ Waiting for server to start..."
sleep 5

# Run validation
echo "🧪 Running endpoint validation..."
node validate-endpoints.js

# Stop the server
echo "🛑 Stopping server..."
kill $SERVER_PID

echo "✅ Validation complete!"
