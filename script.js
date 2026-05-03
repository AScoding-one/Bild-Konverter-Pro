// ===== DOM Elements =====
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const uploadSection = document.getElementById('uploadSection');
const previewSection = document.getElementById('previewSection');
const previewWrapper = document.getElementById('previewWrapper');
const imagePreview = document.getElementById('imagePreview');
const batchInfo = document.getElementById('batchInfo');
const batchCount = document.getElementById('batchCount');
const themeToggle = document.getElementById('themeToggle');
const infoBtn = document.getElementById('infoBtn');
const shortcutsModal = document.getElementById('shortcutsModal');
const modalClose = document.getElementById('modalClose');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const loadingOverlay = document.getElementById('loadingOverlay');

// Sliders and Values
const qualityRange = document.getElementById('qualityRange');
const qualityValue = document.getElementById('qualityValue');
const scaleRange = document.getElementById('scaleRange');
const scaleValue = document.getElementById('scaleValue');

// Info Elements
const fileName = document.getElementById('fileName');
const dimensions = document.getElementById('dimensions');
const fileSize = document.getElementById('fileSize');
const fileFormat = document.getElementById('fileFormat');
const overlayDimensions = document.getElementById('overlayDimensions');
const overlaySize = document.getElementById('overlaySize');
const originalSize = document.getElementById('originalSize');
const newSize = document.getElementById('newSize');

// Buttons
const zoomIn = document.getElementById('zoomIn');
const zoomOut = document.getElementById('zoomOut');
const resetZoom = document.getElementById('resetZoom');
const fitScreen = document.getElementById('fitScreen');
const convertBtn = document.getElementById('convertBtn');
const resetBtn = document.getElementById('resetBtn');

// Tabs
const tabBtns = document.querySelectorAll('.tab-btn');

// Presets, Formats, Filters
const presetBtns = document.querySelectorAll('.preset-btn');
const formatBtns = document.querySelectorAll('.format-btn');
const filterBtns = document.querySelectorAll('.filter-btn');

// ===== State =====
let originalImage = null;
let originalFile = null;
let currentZoom = 1;
let selectedFormat = 'png';
let selectedFilter = 'none';
let currentPreset = 'original';

// ===== Presets Configuration =====
const presets = {
    original: { quality: 100, scale: 100 },
    web: { quality: 80, scale: 100 },
    social: { quality: 85, scale: 100 },
    print: { quality: 95, scale: 100 },
    thumbnail: { quality: 70, scale: 50 }
};

// ===== Format Information =====
const formatInfo = {
    png: { name: 'PNG', description: 'Verlustfrei' },
    jpeg: { name: 'JPG', description: 'Kleinere Datei' },
    webp: { name: 'WebP', description: 'Modern & Effizient' }
};

// ===== Event Listeners =====

// Upload Area Click
uploadArea.addEventListener('click', () => {
    fileInput.click();
});

// File Input Change
fileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
        loadFiles(files);
    }
});

// Drag & Drop
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');

    const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
    if (files.length > 0) {
        loadFiles(files);
    }
});

// Theme Toggle
themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);

    const icon = themeToggle.querySelector('i');
    icon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';

    showToast(`${newTheme === 'dark' ? 'Dunkler' : 'Heller'} Modus aktiviert`);
});

// Info Button
infoBtn.addEventListener('click', () => {
    shortcutsModal.classList.add('active');
});

// Modal Close
modalClose.addEventListener('click', () => {
    shortcutsModal.classList.remove('active');
});

// Close modal on outside click
shortcutsModal.addEventListener('click', (e) => {
    if (e.target === shortcutsModal) {
        shortcutsModal.classList.remove('active');
    }
});

// Tab Buttons
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const tab = btn.dataset.tab;
        showTab(tab);
    });
});

// Preset Buttons
presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        presetBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const preset = btn.dataset.preset;
        applyPreset(preset);
    });
});

// Format Buttons
formatBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        formatBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        selectedFormat = btn.dataset.format;
        updateConvertedInfo();
    });
});

// Filter Buttons
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        selectedFilter = btn.dataset.filter;
        applyFilter();
    });
});

// Quality Slider
qualityRange.addEventListener('input', () => {
    qualityValue.textContent = qualityRange.value + '%';
    updateConvertedInfo();
    currentPreset = 'custom';
    presetBtns.forEach(b => b.classList.remove('active'));
});

// Scale Slider
scaleRange.addEventListener('input', () => {
    scaleValue.textContent = scaleRange.value + '%';
    updateSizeInfo();
    updateConvertedInfo();
    currentPreset = 'custom';
    presetBtns.forEach(b => b.classList.remove('active'));
});

// Zoom Controls
zoomIn.addEventListener('click', () => {
    currentZoom = Math.min(currentZoom + 0.2, 3);
    applyZoom();
});

zoomOut.addEventListener('click', () => {
    currentZoom = Math.max(currentZoom - 0.2, 0.2);
    applyZoom();
});

resetZoom.addEventListener('click', () => {
    currentZoom = 1;
    applyZoom();
});

fitScreen.addEventListener('click', () => {
    currentZoom = 1;
    applyZoom();
});

// Convert Button
convertBtn.addEventListener('click', () => {
    if (!originalImage) return;

    showLoading();

    setTimeout(() => {
        convertImage();
    }, 500);
});

// Reset Button
resetBtn.addEventListener('click', () => {
    resetApp();
});

// ===== Keyboard Shortcuts =====
document.addEventListener('keydown', (e) => {
    // Ctrl + O: Open file
    if (e.ctrlKey && e.key === 'o') {
        e.preventDefault();
        fileInput.click();
    }

    // Ctrl + S: Convert & Save
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        if (originalImage) {
            convertBtn.click();
        }
    }

    // Ctrl + R: Reset
    if (e.ctrlKey && e.key === 'r') {
        e.preventDefault();
        resetApp();
    }

    // +: Zoom In
    if (e.key === '+' || e.key === '=') {
        if (originalImage) {
            zoomIn.click();
        }
    }

    // -: Zoom Out
    if (e.key === '-') {
        if (originalImage) {
            zoomOut.click();
        }
    }

    // 0: Reset Zoom
    if (e.key === '0') {
        if (originalImage) {
            resetZoom.click();
        }
    }

    // ESC: Close modal
    if (e.key === 'Escape') {
        shortcutsModal.classList.remove('active');
    }
});

// ===== Functions =====

// Load Files
function loadFiles(files) {
    if (files.length === 1) {
        loadSingleFile(files[0]);
    } else {
        // Batch processing - load first file
        loadSingleFile(files[0]);
        batchInfo.classList.add('active');
        batchCount.textContent = `${files.length} Bilder ausgewählt`;
    }
}

// Load Single File
function loadSingleFile(file) {
    originalFile = file;
    const reader = new FileReader();

    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            originalImage = img;
            imagePreview.src = e.target.result;

            // Update UI
            uploadSection.classList.add('hidden');
            previewSection.classList.add('active');

            // Update file info
            updateFileInfo(file, img);
            updateSizeInfo();

            // Reset state
            currentZoom = 1;
            selectedFilter = 'none';
            currentPreset = 'original';

            // Reset controls
            qualityRange.value = 80;
            qualityValue.textContent = '80%';
            scaleRange.value = 100;
            scaleValue.textContent = '100%';

            // Reset buttons
            presetBtns.forEach(b => b.classList.remove('active'));
            presetBtns[0].classList.add('active');
            filterBtns.forEach(b => b.classList.remove('active'));
            filterBtns[0].classList.add('active');
            formatBtns.forEach(b => b.classList.remove('active'));
            formatBtns[0].classList.add('active');
            selectedFormat = 'png';

            // Show tab
            showTab('original');
        };
        img.src = e.target.result;
    };

    reader.readAsDataURL(file);
}

// Update File Info
function updateFileInfo(file, img) {
    fileName.textContent = file.name;
    dimensions.textContent = `${img.width} × ${img.height} px`;
    fileSize.textContent = formatFileSize(file.size);
    fileFormat.textContent = file.type.split('/')[1].toUpperCase();

    overlayDimensions.textContent = `${img.width} × ${img.height}`;
    overlaySize.textContent = formatFileSize(file.size);
}

// Update Size Info
function updateSizeInfo() {
    if (!originalImage) return;

    const scale = scaleRange.value / 100;
    const newWidth = Math.round(originalImage.width * scale);
    const newHeight = Math.round(originalImage.height * scale);

    originalSize.textContent = `Original: ${originalImage.width} × ${originalImage.height}`;
    newSize.textContent = `Neu: ${newWidth} × ${newHeight}`;
}

// Update Converted Info
function updateConvertedInfo() {
    // Calculate estimated file size
    if (!originalFile) return;

    const quality = qualityRange.value / 100;
    const scale = scaleRange.value / 100;

    // Rough estimation
    const originalSize = originalFile.size;
    const estimatedSize = Math.round(originalSize * scale * scale * quality);

    overlaySize.textContent = `~${formatFileSize(estimatedSize)} (${formatInfo[selectedFormat].name})`;
}

// Apply Preset
function applyPreset(preset) {
    if (!presets[preset]) return;

    currentPreset = preset;
    const { quality, scale } = presets[preset];

    qualityRange.value = quality;
    qualityValue.textContent = quality + '%';
    scaleRange.value = scale;
    scaleValue.textContent = scale + '%';

    updateSizeInfo();
    updateConvertedInfo();

    showToast(`Preset "${preset}" angewendet`);
}

// Apply Filter
function applyFilter() {
    if (!originalImage) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    canvas.width = originalImage.width;
    canvas.height = originalImage.height;

    // Apply filter effects
    switch (selectedFilter) {
        case 'grayscale':
            ctx.filter = 'grayscale(100%)';
            break;
        case 'sepia':
            ctx.filter = 'sepia(100%)';
            break;
        case 'blur':
            ctx.filter = 'blur(3px)';
            break;
        case 'brightness':
            ctx.filter = 'brightness(1.3)';
            break;
        case 'contrast':
            ctx.filter = 'contrast(1.5)';
            break;
        default:
            ctx.filter = 'none';
    }

    ctx.drawImage(originalImage, 0, 0);

    imagePreview.src = canvas.toDataURL();
}

// Show Tab
function showTab(tab) {
    switch (tab) {
        case 'original':
            imagePreview.src = originalImage ? URL.createObjectURL(originalFile) : '';
            break;
        case 'converted':
            if (originalImage) {
                showConvertedPreview();
            }
            break;
        case 'compare':
            if (originalImage) {
                showCompareView();
            }
            break;
    }
}

// Show Converted Preview
function showConvertedPreview() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    const scale = scaleRange.value / 100;
    const quality = qualityRange.value / 100;

    canvas.width = originalImage.width * scale;
    canvas.height = originalImage.height * scale;

    // Apply filter if selected
    switch (selectedFilter) {
        case 'grayscale':
            ctx.filter = 'grayscale(100%)';
            break;
        case 'sepia':
            ctx.filter = 'sepia(100%)';
            break;
        case 'blur':
            ctx.filter = 'blur(3px)';
            break;
        case 'brightness':
            ctx.filter = 'brightness(1.3)';
            break;
        case 'contrast':
            ctx.filter = 'contrast(1.5)';
            break;
    }

    ctx.drawImage(originalImage, 0, 0, canvas.width, canvas.height);

    const mimeTypes = {
        'png': 'image/png',
        'jpeg': 'image/jpeg',
        'webp': 'image/webp'
    };

    canvas.toBlob((blob) => {
        if (blob) {
            imagePreview.src = URL.createObjectURL(blob);
        }
    }, mimeTypes[selectedFormat], quality);
}

// Show Compare View
function showCompareView() {
    // For now, show converted preview
    showConvertedPreview();
}

// Apply Zoom
function applyZoom() {
    imagePreview.style.transform = `scale(${currentZoom})`;
}

// Convert Image
function convertImage() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    const scale = scaleRange.value / 100;
    const quality = qualityRange.value / 100;

    canvas.width = originalImage.width * scale;
    canvas.height = originalImage.height * scale;

    // Apply filter if selected
    switch (selectedFilter) {
        case 'grayscale':
            ctx.filter = 'grayscale(100%)';
            break;
        case 'sepia':
            ctx.filter = 'sepia(100%)';
            break;
        case 'blur':
            ctx.filter = 'blur(3px)';
            break;
        case 'brightness':
            ctx.filter = 'brightness(1.3)';
            break;
        case 'contrast':
            ctx.filter = 'contrast(1.5)';
            break;
    }

    ctx.drawImage(originalImage, 0, 0, canvas.width, canvas.height);

    const mimeTypes = {
        'png': 'image/png',
        'jpeg': 'image/jpeg',
        'webp': 'image/webp'
    };

    canvas.toBlob((blob) => {
        if (blob) {
            downloadBlob(blob);
            hideLoading();
            showToast('Bild erfolgreich konvertiert!');

            // Update converted info
            const sizeKB = (blob.size / 1024).toFixed(2);
            overlaySize.textContent = `${sizeKB} KB (${formatInfo[selectedFormat].name})`;
        }
    }, mimeTypes[selectedFormat], quality);
}

// Download Blob
function downloadBlob(blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;

    const fileNameNoExt = originalFile.name.replace(/\.[^/.]+$/, '');
    a.download = `${fileNameNoExt}_converted.${selectedFormat === 'jpeg' ? 'jpg' : selectedFormat}`;

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Reset App
function resetApp() {
    originalImage = null;
    originalFile = null;
    fileInput.value = '';
    currentZoom = 1;
    selectedFilter = 'none';
    currentPreset = 'original';

    uploadSection.classList.remove('hidden');
    previewSection.classList.remove('active');
    batchInfo.classList.remove('active');

    imagePreview.style.transform = 'scale(1)';
}

// Show Loading
function showLoading() {
    loadingOverlay.classList.add('active');
}

// Hide Loading
function hideLoading() {
    loadingOverlay.classList.remove('active');
}

// Show Toast
function showToast(message) {
    toastMessage.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Format File Size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('Bild-Konverter Pro loaded!');
});
