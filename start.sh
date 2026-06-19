#!/bin/bash
echo ""
echo "🚀 Starting Invoice App..."
echo ""

# Check Node
if ! command -v node &> /dev/null; then
  echo "❌ Node.js is not installed."
  echo "   Download it at https://nodejs.org (LTS version)"
  exit 1
fi

echo "✅ Node.js $(node -v) found"
echo ""

# Install root deps
echo "📦 Installing server dependencies..."
npm install --silent

# Install client deps
echo "📦 Installing client dependencies (this may take a minute)..."
cd client && npm install --silent && cd ..

echo ""
echo "✅ All dependencies installed!"
echo ""
echo "🌐 Starting app..."
echo "   → App will open at http://localhost:3000"
echo "   → API running at http://localhost:3001"
echo ""

npm run dev
