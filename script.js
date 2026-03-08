const imageInput = document.getElementById('imageInput');
const uploadBtnLabel = document.getElementById('uploadBtnLabel');
const previewContainer = document.getElementById('previewContainer');
const originalImage = document.getElementById('originalImage');
const outputCanvas = document.getElementById('outputCanvas');
const controls = document.getElementById('controls');
const generateBtn = document.getElementById('generateBtn');
const resultArea = document.getElementById('resultArea');
const downloadBtn = document.getElementById('downloadBtn');
const funnyMessage = document.getElementById('funnyMessage');
const stickerBtns = document.querySelectorAll('.sticker-btn');

let ctx = outputCanvas.getContext('2d');
let imgLoaded = false;
let selectedEffect = -1;

const effectNames = [
    "Big Head 👽", 
    "Tiny Face 🐭", 
    "Twisted 🌀", 
    "Mirror Left 🪞", 
    "Mirror Right 🪞"
];

// --- Sticker Definitions ---
const stickerIcons = {
    mustache: `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgNDAiIHdpZHRoPSIxMDAiIGhlaWdodD0iNDAiPjxwYXRoIGQ9Ik0gMTAgMjAgUSAyNSAwIDUwIDE1IFEgNzUgMCA5MCAyMCBRIDgwIDQwIDUwIDI1IFEgMjAgNDAgMTAgMjAgWiIgZmlsbD0iIzMzMyIvPjwvc3ZnPg==`,
    rabbitEars: `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCI+PGVsbGlwc2UgY3g9IjMwIiBjeT0iNDAiIHJ4PSIxNSIgcnk9IjQwIiBmaWxsPSIjZmZmIiBzdHJva2U9IiNjY2MiIHN0cm9rZS13aWR0aD0iMiIvPjxlbGxpcHNlIGN4PSIzMCIgY3k9IjQ1IiByeD0iOCIgcnk9IjMwIiBmaWxsPSIjZmZiNmMxIi8+PGVsbGlwc2UgY3g9IjcwIiBjeT0iNDAiIHJ4PSIxNSIgcnk9IjQwIiBmaWxsPSIjZmZmIiBzdHJva2U9IiNjY2MiIHN0cm9rZS13aWR0aD0iMiIvPjxlbGxpcHNlIGN4PSI3MCIgY3k9IjQ1IiByeD0iOCIgcnk9IjMwIiBmaWxsPSIjZmZiNmMxIi8+PC9zdmc+`,
    glasses: `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMzAiIHdpZHRoPSIxMDAiIGhlaWdodD0iMzAiPjxyZWN0IHg9IjUiIHk9IjUiIHdpZHRoPSI0MCIgaGVpZ2h0PSIyMCIgcng9IjMiIGZpbGw9IiMxMTEiLz48cmVjdCB4PSI1NSIgeT0iNSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjIwIiByeD0iMyIgZmlsbD0iIzExMSIvPjxyZWN0IHg9IjQ1IiB5PSIxMCIgd2lkdGg9IjEwIiBoZWlnaHQ9IjUiIGZpbGw9IiMxMTEiLz48cmVjdCB4PSIxNSIgeT0iOCIgd2lkdGg9IjEwIiBoZWlnaHQ9IjQiIGZpbGw9IiNmZmYiIG9wYWNpdHk9IjAuNiIvPjxyZWN0IHg9IjY1IiB5PSI4IiB3aWR0aD0iMTAiIGhlaWdodD0iNCIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iMC42Ii8+PC9zdmc+`,
    clownNose: `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCI+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDUiIGZpbGw9IiNmZjAwMDAiLz48Y2lyY2xlIGN4PSIzNSIgY3k9IjM1IiByPSIxNSIgZmlsbD0iI2ZmODg4OCIvPjxlbGxpcHNlIGN4PSI0MCIgY3k9IjI1IiByeD0iMTAiIHJ5PSI1IiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIwLjgiIHRyYW5zZm9ybT0icm90YXRlKC0zMCA0MCAyNSkiLz48L3N2Zz4=`
};

const loadedStickers = {};
for (const key in stickerIcons) {
    const img = new Image();
    img.src = stickerIcons[key];
    loadedStickers[key] = img;
}

let activeStickers = [];
let isDragging = false;
let draggingSticker = null;
let dragOffsetX = 0;
let dragOffsetY = 0;

// --- Handle File Upload ---
imageInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(event) {
        originalImage.onload = function() {
            imgLoaded = true;
            activeStickers = [];
            selectedEffect = -1;

            const MAX_SIZE = 800;
            let width = originalImage.width;
            let height = originalImage.height;

            if (width > MAX_SIZE || height > MAX_SIZE) {
                if (width > height) {
                    height = (height / width) * MAX_SIZE;
                    width = MAX_SIZE;
                } else {
                    width = (width / height) * MAX_SIZE;
                    height = MAX_SIZE;
                }
            }

            outputCanvas.width = width;
            outputCanvas.height = height;

            drawCanvas();

            uploadBtnLabel.innerHTML = '<span class="btn-icon">🔄</span> Change Photo';
            uploadBtnLabel.style.padding = '1rem';
            uploadBtnLabel.style.borderStyle = 'solid';
            
            previewContainer.classList.remove('hidden');
            controls.classList.remove('hidden');
            resultArea.classList.add('hidden');
        }
        originalImage.src = event.target.result;
    }
    reader.readAsDataURL(file);
});

// --- Handle Generation Effects ---
generateBtn.addEventListener('click', () => {
    if (!imgLoaded) return;

    let newEffect;
    do {
        newEffect = Math.floor(Math.random() * effectNames.length);
    } while (newEffect === selectedEffect);
    selectedEffect = newEffect;

    drawCanvas();

    funnyMessage.innerHTML = `😂 Ha Ha! You look so funny!<br><small style="font-size: 1.1rem; color: #cbd5e1; font-weight: 500; display:block; margin-top:0.5rem; text-shadow:none;">Applied Effect: ${effectNames[selectedEffect]}</small>`;
    resultArea.classList.remove('hidden');
});

// --- Handle Adding Stickers ---
stickerBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        if (!imgLoaded) return;
        const type = btn.dataset.sticker;
        
        // Define sizes based on type
        let sw = 150, sh = 150;
        if (type === 'mustache') { sw = 180; sh = 70; }
        else if (type === 'glasses') { sw = 200; sh = 60; }
        else if (type === 'clownNose') { sw = 100; sh = 100; }
        else if (type === 'rabbitEars') { sw = 200; sh = 200; }

        activeStickers.push({
            img: loadedStickers[type],
            x: (outputCanvas.width / 2) - (sw / 2),
            y: (outputCanvas.height / 2) - (sh / 2),
            width: sw,
            height: sh
        });
        
        drawCanvas();
        resultArea.classList.remove('hidden');
    });
});

// --- Master Draw Loop ---
function drawCanvas() {
    if (!imgLoaded) return;

    // Reset base image
    ctx.clearRect(0, 0, outputCanvas.width, outputCanvas.height);
    ctx.drawImage(originalImage, 0, 0, outputCanvas.width, outputCanvas.height);

    // Apply distortion effect if selected
    if (selectedEffect !== -1) {
        const imageData = ctx.getImageData(0, 0, outputCanvas.width, outputCanvas.height);
        const effectData = applyEffect(imageData, selectedEffect);
        ctx.putImageData(effectData, 0, 0);
    }

    // Draw stickers
    for (const st of activeStickers) {
        ctx.drawImage(st.img, st.x, st.y, st.width, st.height);
        
        if (st === draggingSticker) {
            ctx.strokeStyle = '#FF416C';
            ctx.lineWidth = 3;
            ctx.setLineDash([6, 6]);
            ctx.strokeRect(st.x, st.y, st.width, st.height);
            ctx.setLineDash([]);
        }
    }
}

// --- Interaction / Dragging ---
function getMousePos(e) {
    const rect = outputCanvas.getBoundingClientRect();
    const scaleX = outputCanvas.width / rect.width;
    const scaleY = outputCanvas.height / rect.height;
    
    let clientX = e.clientX;
    let clientY = e.clientY;
    
    if (e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
    }

    return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY
    };
}

function handleStart(e) {
    e.preventDefault();
    const pos = getMousePos(e);

    // Iterate backwards to get the top-most sticker
    for (let i = activeStickers.length - 1; i >= 0; i--) {
        const st = activeStickers[i];
        if (pos.x >= st.x && pos.x <= st.x + st.width &&
            pos.y >= st.y && pos.y <= st.y + st.height) {
            
            isDragging = true;
            draggingSticker = st;
            dragOffsetX = pos.x - st.x;
            dragOffsetY = pos.y - st.y;
            
            // Move selected to end of array (top of stack)
            activeStickers.splice(i, 1);
            activeStickers.push(st);
            
            drawCanvas();
            return;
        }
    }
    draggingSticker = null;
    drawCanvas();
}

function handleMove(e) {
    if (!isDragging || !draggingSticker) return;
    e.preventDefault();
    const pos = getMousePos(e);

    draggingSticker.x = pos.x - dragOffsetX;
    draggingSticker.y = pos.y - dragOffsetY;
    drawCanvas();
}

function handleEnd(e) {
    if (!isDragging) return;
    e.preventDefault();
    isDragging = false;
    draggingSticker = null;
    drawCanvas();
}

outputCanvas.addEventListener('mousedown', handleStart);
window.addEventListener('mousemove', handleMove);
window.addEventListener('mouseup', handleEnd);

outputCanvas.addEventListener('touchstart', handleStart, {passive: false});
window.addEventListener('touchmove', handleMove, {passive: false});
window.addEventListener('touchend', handleEnd, {passive: false});

// --- Effect Algorithm ---
function applyEffect(imgData, effectIndex) {
    const width = imgData.width;
    const height = imgData.height;
    const data = imgData.data;
    
    const newImgData = ctx.createImageData(width, height);
    const newData = newImgData.data;

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.5;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let srcX = x;
            let srcY = y;

            const dx = x - centerX;
            const dy = y - centerY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            switch (effectIndex) {
                case 0: // Bulge
                    if (distance < radius) {
                        const amount = distance / radius;
                        const distortion = Math.pow(amount, 2.5) * radius;
                        const angle = Math.atan2(dy, dx);
                        srcX = centerX + Math.cos(angle) * distortion;
                        srcY = centerY + Math.sin(angle) * distortion;
                    }
                    break;
                case 1: // Pinch
                    if (distance < radius) {
                        const amount = distance / radius;
                        const distortion = Math.pow(amount, 0.4) * radius;
                        const angle = Math.atan2(dy, dx);
                        srcX = centerX + Math.cos(angle) * distortion;
                        srcY = centerY + Math.sin(angle) * distortion;
                    }
                    break;
                case 2: // Swirl
                    if (distance < radius) {
                        const amount = 1 - (distance / radius);
                        const angle = Math.atan2(dy, dx) + amount * 2.5;
                        srcX = centerX + Math.cos(angle) * distance;
                        srcY = centerY + Math.sin(angle) * distance;
                    }
                    break;
                case 3: // Mirror Left to Right
                    if (x > centerX) {
                        srcX = centerX - (x - centerX);
                    }
                    break;
                case 4: // Mirror Right to Left
                    if (x < centerX) {
                        srcX = centerX + (centerX - x);
                    }
                    break;
            }

            // Boundary checks
            srcX = Math.floor(Math.max(0, Math.min(width - 1, srcX)));
            srcY = Math.floor(Math.max(0, Math.min(height - 1, srcY)));

            const srcPixel = (srcY * width + srcX) * 4;
            const dstPixel = (y * width + x) * 4;

            newData[dstPixel] = data[srcPixel];     // R
            newData[dstPixel + 1] = data[srcPixel + 1]; // G
            newData[dstPixel + 2] = data[srcPixel + 2]; // B
            newData[dstPixel + 3] = data[srcPixel + 3]; // A
        }
    }

    return newImgData;
}

// --- Download image ---
downloadBtn.addEventListener('click', () => {
    // Clear selection box from dragging sticker before downloading
    const prevDragging = draggingSticker;
    draggingSticker = null;
    drawCanvas();

    const link = document.createElement('a');
    link.download = 'funny-photo.png';
    link.href = outputCanvas.toDataURL('image/png');
    link.click();

    // Restore dragging state if needed
    draggingSticker = prevDragging;
    if (draggingSticker) drawCanvas();
});
