#!/usr/bin/env python3
"""
YouTube Audio Downloader Backend
Using yt-dlp for downloading and converting audio
"""

from flask import Flask, request, jsonify, send_file, send_from_directory
from flask_cors import CORS
import yt_dlp
import os
import uuid
import threading
from pathlib import Path

app = Flask(__name__)
CORS(app)

# Configuración
DOWNLOAD_FOLDER = Path("downloads")
DOWNLOAD_FOLDER.mkdir(exist_ok=True)

# Detectar si estamos en producción (Render)
IS_PRODUCTION = os.environ.get('RENDER', False) or os.environ.get('PORT')

# Formatos de audio soportados con configuraciones de alta calidad
AUDIO_FORMATS = {
    "mp3": {
        "format": "bestaudio/best",
        "postprocessors": [{
            "key": "FFmpegExtractAudio",
            "preferredcodec": "mp3",
            "preferredquality": "320",
        }],
        "ext": "mp3"
    },
    "flac": {
        "format": "bestaudio/best",
        "postprocessors": [{
            "key": "FFmpegExtractAudio",
            "preferredcodec": "flac",
            "preferredquality": "0",
        }],
        "ext": "flac"
    },
    "wav": {
        "format": "bestaudio/best",
        "postprocessors": [{
            "key": "FFmpegExtractAudio",
            "preferredcodec": "wav",
            "preferredquality": "0",
        }],
        "ext": "wav"
    },
    "aac": {
        "format": "bestaudio/best",
        "postprocessors": [{
            "key": "FFmpegExtractAudio",
            "preferredcodec": "aac",
            "preferredquality": "256",
        }],
        "ext": "aac"
    },
    "ogg": {
        "format": "bestaudio/best",
        "postprocessors": [{
            "key": "FFmpegExtractAudio",
            "preferredcodec": "vorbis",
            "preferredquality": "10",
        }],
        "ext": "ogg"
    },
    "opus": {
        "format": "bestaudio/best",
        "postprocessors": [{
            "key": "FFmpegExtractAudio",
            "preferredcodec": "opus",
            "preferredquality": "256",
        }],
        "ext": "opus"
    },
    "m4a": {
        "format": "bestaudio/best",
        "postprocessors": [{
            "key": "FFmpegExtractAudio",
            "preferredcodec": "m4a",
            "preferredquality": "256",
        }],
        "ext": "m4a"
    }
}

# Almacenamiento de progreso de descargas
download_progress = {}


def get_video_info(url):
    """Obtiene información del video de YouTube"""
    ydl_opts = {
        "quiet": True,
        "no_warnings": True,
        "extract_flat": False,
    }
    
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            return {
                "success": True,
                "title": info.get("title", "Unknown"),
                "author": info.get("uploader", "Unknown"),
                "duration": info.get("duration", 0),
                "thumbnail": info.get("thumbnail", ""),
                "url": url,
                "formats": list(AUDIO_FORMATS.keys())
            }
    except Exception as e:
        return {"success": False, "error": str(e)}


def download_audio_task(url, format_type, download_id):
    """Tarea de descarga de audio en segundo plano"""
    try:
        format_config = AUDIO_FORMATS.get(format_type, AUDIO_FORMATS["mp3"])
        
        ydl_opts = {
            "format": format_config["format"],
            "postprocessors": format_config["postprocessors"],
            "outtmpl": str(DOWNLOAD_FOLDER / f"%(title)s_{download_id}"),
            "quiet": True,
            "no_warnings": True,
            "progress_hooks": [lambda d: progress_hook(d, download_id)],
        }
        
        download_progress[download_id] = {
            "status": "downloading",
            "progress": 0,
            "filename": None,
            "error": None
        }
        
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=True)
            title = info.get("title", "audio")
            filename = f"{title}_{download_id}.{format_config['ext']}"
            
            # Renombrar archivo para evitar caracteres especiales
            safe_filename = "".join(c for c in filename if c.isalnum() or c in "._- ").strip()
            old_path = DOWNLOAD_FOLDER / filename
            new_path = DOWNLOAD_FOLDER / safe_filename
            
            if old_path.exists():
                old_path.rename(new_path)
            
            download_progress[download_id] = {
                "status": "completed",
                "progress": 100,
                "filename": safe_filename,
                "error": None
            }
            
    except Exception as e:
        download_progress[download_id] = {
            "status": "error",
            "progress": 0,
            "filename": None,
            "error": str(e)
        }


def progress_hook(d, download_id):
    """Hook para actualizar el progreso de descarga"""
    if d["status"] == "downloading":
        if "downloaded_bytes" in d and "total_bytes" in d:
            progress = (d["downloaded_bytes"] / d["total_bytes"]) * 100
            download_progress[download_id]["progress"] = round(progress, 2)
    elif d["status"] == "finished":
        download_progress[download_id]["progress"] = 100


@app.route("/api/info", methods=["POST"])
def get_info():
    """Endpoint para obtener información del video"""
    data = request.get_json()
    url = data.get("url", "").strip()
    
    if not url:
        return jsonify({"success": False, "error": "URL no proporcionada"}), 400
    
    if not ("youtube.com" in url or "youtu.be" in url):
        return jsonify({"success": False, "error": "URL de YouTube inválida"}), 400
    
    info = get_video_info(url)
    return jsonify(info)


@app.route("/api/download", methods=["POST"])
def start_download():
    """Endpoint para iniciar la descarga de audio"""
    data = request.get_json()
    url = data.get("url", "").strip()
    format_type = data.get("format", "mp3").lower()
    
    if not url:
        return jsonify({"success": False, "error": "URL no proporcionada"}), 400
    
    if format_type not in AUDIO_FORMATS:
        return jsonify({"success": False, "error": f"Formato no soportado. Use: {', '.join(AUDIO_FORMATS.keys())}"}), 400
    
    download_id = str(uuid.uuid4())[:8]
    
    # Iniciar descarga en segundo plano
    thread = threading.Thread(
        target=download_audio_task,
        args=(url, format_type, download_id)
    )
    thread.start()
    
    return jsonify({
        "success": True,
        "download_id": download_id,
        "message": "Descarga iniciada"
    })


@app.route("/api/progress/<download_id>", methods=["GET"])
def get_progress(download_id):
    """Endpoint para obtener el progreso de descarga"""
    progress = download_progress.get(download_id, {
        "status": "not_found",
        "progress": 0,
        "filename": None,
        "error": "Descarga no encontrada"
    })
    return jsonify(progress)


@app.route("/api/download/file/<download_id>", methods=["GET"])
def download_file(download_id):
    """Endpoint para descargar el archivo de audio"""
    progress = download_progress.get(download_id)
    
    if not progress or progress["status"] != "completed":
        return jsonify({"success": False, "error": "Archivo no disponible"}), 404
    
    filename = progress["filename"]
    file_path = DOWNLOAD_FOLDER / filename
    
    if not file_path.exists():
        return jsonify({"success": False, "error": "Archivo no encontrado"}), 404
    
    return send_file(
        file_path,
        as_attachment=True,
        download_name=filename,
        mimetype="audio/mpeg"
    )


@app.route("/api/formats", methods=["GET"])
def get_formats():
    """Endpoint para obtener formatos disponibles"""
    formats_info = {
        "mp3": {"name": "MP3", "quality": "320 kbps", "description": "Formato universal, buena calidad"},
        "flac": {"name": "FLAC", "quality": "Lossless", "description": "Calidad sin pérdida, archivo grande"},
        "wav": {"name": "WAV", "quality": "Lossless", "description": "Sin compresión, máxima calidad"},
        "aac": {"name": "AAC", "quality": "256 kbps", "description": "Buena calidad, menor tamaño"},
        "ogg": {"name": "OGG Vorbis", "quality": "Q10", "description": "Código abierto, buena calidad"},
        "opus": {"name": "OPUS", "quality": "256 kbps", "description": "Excelente para streaming"},
        "m4a": {"name": "M4A", "quality": "256 kbps", "description": "Formato Apple, buena calidad"}
    }
    return jsonify(formats_info)


@app.route("/api/cleanup/<download_id>", methods=["DELETE"])
def cleanup_file(download_id):
    """Endpoint para eliminar archivo después de descarga"""
    progress = download_progress.get(download_id)
    if progress and progress.get("filename"):
        file_path = DOWNLOAD_FOLDER / progress["filename"]
        if file_path.exists():
            file_path.unlink()
        del download_progress[download_id]
    return jsonify({"success": True})


# Serve frontend static files
@app.route("/")
def serve_index():
    return send_from_directory("../frontend", "index.html")


@app.route("/<path:path>")
def serve_static(path):
    return send_from_directory("../frontend", path)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=not IS_PRODUCTION)
