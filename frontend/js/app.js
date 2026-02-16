/**
 * YouTube Audio Downloader - Frontend JavaScript
 * Vanilla JS - No frameworks
 */

// ===== Configuration =====
// Usa rutas relativas para funcionar tanto en local como en producción
const API_BASE_URL = '/api';

// ===== DOM Elements =====
const elements = {
    urlInput: document.getElementById('urlInput'),
    pasteBtn: document.getElementById('pasteBtn'),
    fetchBtn: document.getElementById('fetchBtn'),
    loadingState: document.getElementById('loadingState'),
    videoInfo: document.getElementById('videoInfo'),
    thumbnailImg: document.getElementById('thumbnailImg'),
    durationBadge: document.getElementById('durationBadge'),
    videoTitle: document.getElementById('videoTitle'),
    videoAuthor: document.getElementById('videoAuthor'),
    formatGrid: document.getElementById('formatGrid'),
    downloadBtn: document.getElementById('downloadBtn'),
    downloadProgress: document.getElementById('downloadProgress'),
    progressBar: document.getElementById('progressBar'),
    progressText: document.getElementById('progressText'),
    downloadComplete: document.getElementById('downloadComplete'),
    downloadLink: document.getElementById('downloadLink'),
    newDownloadBtn: document.getElementById('newDownloadBtn'),
    errorMessage: document.getElementById('errorMessage'),
    errorText: document.getElementById('errorText'),
    closeError: document.getElementById('closeError')
};

// ===== State =====
let currentState = {
    url: '',
    selectedFormat: 'mp3',
    downloadId: null,
    videoData: null,
    formats: {}
};

// ===== Utility Functions =====
const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const showElement = (el) => el.classList.remove('hidden');
const hideElement = (el) => el.classList.add('hidden');

const showError = (message) => {
    elements.errorText.textContent = message;
    showElement(elements.errorMessage);
    setTimeout(() => hideElement(elements.errorMessage), 5000);
};

// ===== API Functions =====
const fetchVideoInfo = async (url) => {
    try {
        const response = await fetch(`${API_BASE_URL}/info`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url })
        });
        return await response.json();
    } catch (error) {
        throw new Error('Error al conectar con el servidor');
    }
};

const fetchFormats = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/formats`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching formats:', error);
        return {};
    }
};

const startDownload = async (url, format) => {
    try {
        const response = await fetch(`${API_BASE_URL}/download`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url, format })
        });
        return await response.json();
    } catch (error) {
        throw new Error('Error al iniciar la descarga');
    }
};

const checkProgress = async (downloadId) => {
    try {
        const response = await fetch(`${API_BASE_URL}/progress/${downloadId}`);
        return await response.json();
    } catch (error) {
        throw new Error('Error al verificar el progreso');
    }
};

const cleanupFile = async (downloadId) => {
    try {
        await fetch(`${API_BASE_URL}/cleanup/${downloadId}`, {
            method: 'DELETE'
        });
    } catch (error) {
        console.error('Error cleaning up:', error);
    }
};

// ===== UI Functions =====
const createFormatCards = (formats) => {
    elements.formatGrid.innerHTML = '';
    
    const formatOrder = ['mp3', 'flac', 'wav', 'aac', 'm4a', 'ogg', 'opus'];
    
    formatOrder.forEach(key => {
        const format = formats[key];
        if (!format) return;
        
        const card = document.createElement('label');
        card.className = `format-card ${key === currentState.selectedFormat ? 'active' : ''}`;
        card.innerHTML = `
            <input type="radio" name="format" value="${key}" ${key === currentState.selectedFormat ? 'checked' : ''}>
            <div class="format-name">${format.name}</div>
            <div class="format-quality">${format.quality}</div>
            <div class="format-desc">${format.description}</div>
        `;
        
        card.addEventListener('click', () => {
            document.querySelectorAll('.format-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            currentState.selectedFormat = key;
        });
        
        elements.formatGrid.appendChild(card);
    });
};

const displayVideoInfo = (data) => {
    elements.thumbnailImg.src = data.thumbnail;
    elements.durationBadge.textContent = formatDuration(data.duration);
    elements.videoTitle.textContent = data.title;
    elements.videoAuthor.textContent = data.author;
    
    currentState.videoData = data;
};

// ===== Event Handlers =====
const handlePaste = async () => {
    try {
        const text = await navigator.clipboard.readText();
        elements.urlInput.value = text;
        elements.urlInput.focus();
    } catch (error) {
        showError('No se pudo acceder al portapapeles');
    }
};

const handleFetch = async () => {
    const url = elements.urlInput.value.trim();
    
    if (!url) {
        showError('Por favor ingresa una URL de YouTube');
        return;
    }
    
    if (!url.includes('youtube.com') && !url.includes('youtu.be')) {
        showError('Por favor ingresa una URL válida de YouTube');
        return;
    }
    
    currentState.url = url;
    
    hideElement(elements.videoInfo);
    hideElement(elements.errorMessage);
    showElement(elements.loadingState);
    
    try {
        const [videoInfo, formats] = await Promise.all([
            fetchVideoInfo(url),
            fetchFormats()
        ]);
        
        hideElement(elements.loadingState);
        
        if (!videoInfo.success) {
            showError(videoInfo.error || 'No se pudo obtener información del video');
            return;
        }
        
        currentState.formats = formats;
        displayVideoInfo(videoInfo);
        createFormatCards(formats);
        showElement(elements.videoInfo);
        
    } catch (error) {
        hideElement(elements.loadingState);
        showError(error.message);
    }
};

const handleDownload = async () => {
    if (!currentState.url || !currentState.selectedFormat) {
        showError('Por favor selecciona un formato de audio');
        return;
    }
    
    hideElement(elements.videoInfo);
    showElement(elements.downloadProgress);
    
    try {
        const response = await startDownload(currentState.url, currentState.selectedFormat);
        
        if (!response.success) {
            throw new Error(response.error || 'Error al iniciar la descarga');
        }
        
        currentState.downloadId = response.download_id;
        
        // Start polling for progress
        pollProgress(response.download_id);
        
    } catch (error) {
        hideElement(elements.downloadProgress);
        showElement(elements.videoInfo);
        showError(error.message);
    }
};

const pollProgress = (downloadId) => {
    const interval = setInterval(async () => {
        try {
            const progress = await checkProgress(downloadId);
            
            if (progress.status === 'error') {
                clearInterval(interval);
                hideElement(elements.downloadProgress);
                showElement(elements.videoInfo);
                showError(progress.error || 'Error en la descarga');
                return;
            }
            
            // Update progress bar
            elements.progressBar.style.width = `${progress.progress}%`;
            elements.progressText.textContent = `${Math.round(progress.progress)}%`;
            
            if (progress.status === 'completed') {
                clearInterval(interval);
                handleDownloadComplete(downloadId);
            }
            
        } catch (error) {
            clearInterval(interval);
            hideElement(elements.downloadProgress);
            showElement(elements.videoInfo);
            showError('Error al verificar el progreso');
        }
    }, 1000);
};

const handleDownloadComplete = (downloadId) => {
    hideElement(elements.downloadProgress);
    showElement(elements.downloadComplete);
    
    // Set download link
    elements.downloadLink.href = `${API_BASE_URL}/download/file/${downloadId}`;
    
    // Auto-cleanup after download starts
    setTimeout(() => {
        cleanupFile(downloadId);
    }, 5000);
};

const handleNewDownload = () => {
    // Reset state
    currentState = {
        url: '',
        selectedFormat: 'mp3',
        downloadId: null,
        videoData: null,
        formats: {}
    };
    
    // Reset UI
    elements.urlInput.value = '';
    elements.progressBar.style.width = '0%';
    elements.progressText.textContent = '0%';
    
    hideElement(elements.downloadComplete);
    hideElement(elements.videoInfo);
    hideElement(elements.loadingState);
    hideElement(elements.errorMessage);
    
    elements.urlInput.focus();
};

// ===== Event Listeners =====
elements.pasteBtn.addEventListener('click', handlePaste);
elements.fetchBtn.addEventListener('click', handleFetch);
elements.downloadBtn.addEventListener('click', handleDownload);
elements.newDownloadBtn.addEventListener('click', handleNewDownload);
elements.closeError.addEventListener('click', () => hideElement(elements.errorMessage));

// Enter key support
elements.urlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleFetch();
    }
});

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
    elements.urlInput.focus();
    fetchFormats();
});
