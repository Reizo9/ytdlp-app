#!/bin/bash

# YouTube Audio Downloader - Start Script

echo "🎵 YouTube Audio Downloader"
echo "============================"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 no está instalado"
    exit 1
fi

# Check if pip is installed
if ! command -v pip3 &> /dev/null; then
    echo "❌ pip3 no está instalado"
    exit 1
fi

# Install backend dependencies
echo "📦 Instalando dependencias del backend..."
cd backend
pip3 install -r requirements.txt -q

if [ $? -ne 0 ]; then
    echo "❌ Error al instalar dependencias"
    exit 1
fi

echo "✅ Dependencias instaladas"
echo ""

# Check if ffmpeg is installed
if ! command -v ffmpeg &> /dev/null; then
    echo "⚠️  Advertencia: ffmpeg no está instalado"
    echo "   La conversión de audio puede no funcionar correctamente"
    echo "   Instálalo con: sudo apt install ffmpeg (Ubuntu/Debian)"
    echo "                  brew install ffmpeg (macOS)"
    echo ""
fi

# Start backend server
echo "🚀 Iniciando servidor backend..."
echo "   URL: http://localhost:5000"
echo ""

python3 app.py &
BACKEND_PID=$!

# Wait for backend to start
sleep 2

# Check if backend started successfully
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo "❌ Error al iniciar el servidor backend"
    exit 1
fi

echo "✅ Servidor backend iniciado"
echo ""

# Open frontend
echo "🌐 Abriendo frontend..."
echo ""

# Try to open browser (cross-platform)
if command -v xdg-open &> /dev/null; then
    xdg-open ../frontend/index.html
elif command -v open &> /dev/null; then
    open ../frontend/index.html
elif command -v start &> /dev/null; then
    start ../frontend/index.html
else
    echo "📂 Por favor abre manualmente: frontend/index.html"
fi

echo "✅ Aplicación lista!"
echo ""
echo "Presiona Ctrl+C para detener el servidor"
echo ""

# Wait for interrupt
trap "kill $BACKEND_PID 2>/dev/null; exit" INT
wait $BACKEND_PID
