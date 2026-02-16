# 🎵 YouTube Audio Downloader

Aplicación web para descargar audio de videos de YouTube en formatos de alta calidad (MP3, FLAC, WAV, AAC, OGG, OPUS, M4A).

![Preview](preview.png)

## ✨ Características

- 🎧 **Descarga de audio** desde videos de YouTube
- 🎯 **Múltiples formatos**: MP3 (320kbps), FLAC (Lossless), WAV, AAC, OGG, OPUS, M4A
- 📊 **Alta calidad** - Configuraciones optimizadas para cada formato
- 🖼️ **Interfaz moderna** - Diseño oscuro elegante y responsive
- ⚡ **Progreso en tiempo real** - Barra de progreso animada
- 📱 **Responsive** - Funciona en móviles y escritorio
- 🚀 **Rápido** - Usa yt-dlp para descargas eficientes

## 🛠️ Tecnologías

- **Backend**: Python + Flask + yt-dlp
- **Frontend**: HTML5 + CSS3 + JavaScript Vanilla
- **Conversión**: FFmpeg (para conversión de formatos)

## 📋 Requisitos

- Python 3.8+
- pip3
- FFmpeg (opcional pero recomendado para mejor calidad)

## 🚀 Instalación

### Opción 1: Desplegar en Render (Gratuito) - Desde Celular

1. **Fork** este repositorio en GitHub
2. Crea cuenta gratuita en [Render](https://render.com)
3. Conecta tu cuenta de GitHub
4. Crea un nuevo **Web Service** desde tu repositorio
5. Configura:
   - **Build Command**: `pip install -r backend/requirements.txt`
   - **Start Command**: `cd backend && gunicorn app:app --bind 0.0.0.0:$PORT`
6. ¡Listo! Render desplegará automáticamente

📱 **Guía detallada para celular**: Ver `GUIA-CELULAR.md`

### Opción 2: Instalación Local

#### 1. Clonar o descargar el proyecto

```bash
cd ytdlp-app
```

#### 2. Instalar FFmpeg (recomendado)

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install ffmpeg
```

**macOS:**
```bash
brew install ffmpeg
```

**Windows:**
Descarga desde [ffmpeg.org](https://ffmpeg.org/download.html) y añade al PATH

#### 3. Iniciar la aplicación

```bash
chmod +x start.sh
./start.sh
```

O manualmente:

```bash
# Backend
cd backend
pip3 install -r requirements.txt
python3 app.py

# Frontend (abrir en navegador)
# Abre frontend/index.html en tu navegador
```

## 📖 Uso

1. **Abre** la aplicación en tu navegador
2. **Pega** la URL de un video de YouTube
3. **Haz clic** en "Buscar Video"
4. **Selecciona** el formato de audio deseado
5. **Haz clic** en "Descargar Audio"
6. **Espera** a que termine la conversión
7. **Guarda** tu archivo de audio

## 🔧 API Endpoints

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/info` | POST | Obtiene información del video |
| `/api/download` | POST | Inicia la descarga de audio |
| `/api/progress/<id>` | GET | Obtiene el progreso de descarga |
| `/api/download/file/<id>` | GET | Descarga el archivo de audio |
| `/api/formats` | GET | Lista formatos disponibles |
| `/api/cleanup/<id>` | DELETE | Elimina el archivo descargado |

## 📁 Estructura del Proyecto

```
ytdlp-app/
├── backend/
│   ├── app.py              # Servidor Flask
│   ├── requirements.txt    # Dependencias Python
│   └── downloads/          # Archivos descargados (creado automáticamente)
├── frontend/
│   ├── index.html          # Página principal
│   ├── css/
│   │   └── style.css       # Estilos
│   └── js/
│       └── app.js          # Lógica del frontend
├── start.sh                # Script de inicio
└── README.md               # Este archivo
```

## 🎨 Formatos Soportados

| Formato | Calidad | Descripción |
|---------|---------|-------------|
| MP3 | 320 kbps | Formato universal, buena calidad |
| FLAC | Lossless | Calidad sin pérdida, archivo grande |
| WAV | Lossless | Sin compresión, máxima calidad |
| AAC | 256 kbps | Buena calidad, menor tamaño |
| OGG | Q10 | Código abierto, buena calidad |
| OPUS | 256 kbps | Excelente para streaming |
| M4A | 256 kbps | Formato Apple, buena calidad |

## ⚠️ Notas Legales

Esta aplicación es solo para **uso personal**. Respeta los derechos de autor y las políticas de YouTube. No uses esta herramienta para distribuir contenido protegido sin permiso.

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/nueva-funcion`)
3. Commit tus cambios (`git commit -am 'Añadir nueva función'`)
4. Push a la rama (`git push origin feature/nueva-funcion`)
5. Abre un Pull Request

## 📄 Licencia

MIT License - Libre para uso personal y educativo.

---

Hecho con ❤️ usando yt-dlp
