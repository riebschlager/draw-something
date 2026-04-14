const canvas = document.getElementById('sketch-canvas');
const ctx = canvas.getContext('2d', { colorSpace: 'display-p3', pixelFormat: 'float16' });
const currentWordEl = document.getElementById('current-word');

// Config state
const defaultConfig = {
    drawingSpeed: 10,
    fadeSpeed: 0.01,
    spawnRate: 2.0,
    category: 'random',
    minSize: 0.3,
    maxSize: 0.8,
    strokeThickness: 2.0,
    gridMode: false,
    gridSize: 4,
    zDriftVelocity: 0.0,
    cameraSway: 0.0,
    cameraParallax: 0.0,
    cameraEasing: 0.1,
    atmosphereGlow: 0.5,
    atmosphereBrightness: 1.0
};

let storedConfig = {};
try {
    const saved = localStorage.getItem('drawSomethingConfig');
    if (saved) {
        storedConfig = JSON.parse(saved);
    }
} catch (e) {
    console.error('Failed to parse config from localStorage', e);
}

let configObj = { ...defaultConfig, ...storedConfig };

let config = new Proxy(configObj, {
    set(target, prop, val) {
        target[prop] = val;
        localStorage.setItem('drawSomethingConfig', JSON.stringify(target));
        return true;
    }
});

const settingsToggle = document.getElementById('settings-toggle');
const settingsPanel = document.getElementById('settings-panel');
let availableCategories = [];
const categoryPrompt = document.getElementById('category-prompt');
const autocompleteSuggestions = document.getElementById('autocomplete-suggestions');
let activeSuggestionIndex = -1;

const drawingSpeedInput = document.getElementById('drawing-speed');
const drawingSpeedVal = document.getElementById('drawing-speed-val');

const fadeSpeedInput = document.getElementById('fade-speed');
const fadeSpeedVal = document.getElementById('fade-speed-val');

const spawnRateInput = document.getElementById('spawn-rate');
const spawnRateVal = document.getElementById('spawn-rate-val');

const minSizeInput = document.getElementById('min-size');
const minSizeVal = document.getElementById('min-size-val');

const maxSizeInput = document.getElementById('max-size');
const maxSizeVal = document.getElementById('max-size-val');

const strokeThicknessInput = document.getElementById('stroke-thickness');
const strokeThicknessVal = document.getElementById('stroke-thickness-val');

const gridModeInput = document.getElementById('grid-mode');
const gridDensityInput = document.getElementById('grid-density');
const gridDensityVal = document.getElementById('grid-density-val');
const gridDensityGroup = document.getElementById('grid-density-group');
const zDriftVelInput = document.getElementById('z-drift-vel');
const zDriftVelVal = document.getElementById('z-drift-vel-val');

const cameraSwayInput = document.getElementById('camera-sway');
const cameraSwayVal = document.getElementById('camera-sway-val');
const cameraParallaxInput = document.getElementById('camera-parallax');
const cameraParallaxVal = document.getElementById('camera-parallax-val');
const cameraEasingInput = document.getElementById('camera-easing');
const cameraEasingVal = document.getElementById('camera-easing-val');
const atmosphereGlowInput = document.getElementById('atmosphere-glow');
const atmosphereGlowVal = document.getElementById('atmosphere-glow-val');
const atmosphereBrightnessInput = document.getElementById('atmosphere-brightness');
const atmosphereBrightnessVal = document.getElementById('atmosphere-brightness-val');

// Sync UI inputs with loaded config
function syncUI() {
    drawingSpeedInput.value = config.drawingSpeed;
    drawingSpeedVal.textContent = config.drawingSpeed;

    fadeSpeedInput.value = config.fadeSpeed;
    fadeSpeedVal.textContent = config.fadeSpeed.toFixed(3);

    spawnRateInput.value = config.spawnRate;
    spawnRateVal.textContent = config.spawnRate.toFixed(1);

    minSizeInput.value = config.minSize;
    minSizeVal.textContent = config.minSize.toFixed(1);

    maxSizeInput.value = config.maxSize;
    maxSizeVal.textContent = config.maxSize.toFixed(1);

    strokeThicknessInput.value = config.strokeThickness;
    strokeThicknessVal.textContent = config.strokeThickness.toFixed(1);

    gridModeInput.checked = config.gridMode;
    if (config.gridMode) {
        gridDensityGroup.classList.remove('hidden');
    } else {
        gridDensityGroup.classList.add('hidden');
    }

    gridDensityInput.value = config.gridSize;
    gridDensityVal.textContent = config.gridSize;

    zDriftVelInput.value = config.zDriftVelocity;
    zDriftVelVal.textContent = config.zDriftVelocity.toFixed(1);

    cameraSwayInput.value = config.cameraSway;
    cameraSwayVal.textContent = config.cameraSway.toFixed(1);

    cameraParallaxInput.value = config.cameraParallax;
    cameraParallaxVal.textContent = config.cameraParallax.toFixed(1);

    cameraEasingInput.value = config.cameraEasing;
    cameraEasingVal.textContent = config.cameraEasing.toFixed(2);

    atmosphereGlowInput.value = config.atmosphereGlow;
    atmosphereGlowVal.textContent = config.atmosphereGlow.toFixed(2);

    atmosphereBrightnessInput.value = config.atmosphereBrightness;
    atmosphereBrightnessVal.textContent = config.atmosphereBrightness.toFixed(1);
}

syncUI();

// UI bindings
settingsToggle.addEventListener('click', () => {
    settingsPanel.classList.toggle('hidden');
});

drawingSpeedInput.addEventListener('input', (e) => {
    config.drawingSpeed = parseFloat(e.target.value);
    drawingSpeedVal.textContent = config.drawingSpeed;
});

fadeSpeedInput.addEventListener('input', (e) => {
    config.fadeSpeed = parseFloat(e.target.value);
    fadeSpeedVal.textContent = config.fadeSpeed.toFixed(3);
});

spawnRateInput.addEventListener('input', (e) => {
    config.spawnRate = parseFloat(e.target.value);
    spawnRateVal.textContent = config.spawnRate.toFixed(1);
});

minSizeInput.addEventListener('input', (e) => {
    config.minSize = parseFloat(e.target.value);
    minSizeVal.textContent = config.minSize.toFixed(1);
    if (config.minSize > config.maxSize) {
        config.maxSize = config.minSize;
        maxSizeVal.textContent = config.maxSize.toFixed(1);
        maxSizeInput.value = config.maxSize;
    }
});

maxSizeInput.addEventListener('input', (e) => {
    config.maxSize = parseFloat(e.target.value);
    maxSizeVal.textContent = config.maxSize.toFixed(1);
    if (config.maxSize < config.minSize) {
        config.minSize = config.maxSize;
        minSizeVal.textContent = config.minSize.toFixed(1);
        minSizeInput.value = config.minSize;
    }
});

strokeThicknessInput.addEventListener('input', (e) => {
    config.strokeThickness = parseFloat(e.target.value);
    strokeThicknessVal.textContent = config.strokeThickness.toFixed(1);
});


gridModeInput.addEventListener('change', (e) => {
    config.gridMode = e.target.checked;
    if (config.gridMode) {
        gridDensityGroup.classList.remove('hidden');
    } else {
        gridDensityGroup.classList.add('hidden');
    }
});

gridDensityInput.addEventListener('input', (e) => {
    config.gridSize = parseInt(e.target.value);
    gridDensityVal.textContent = config.gridSize;
});

zDriftVelInput.addEventListener('input', (e) => {
    config.zDriftVelocity = parseFloat(e.target.value);
    zDriftVelVal.textContent = config.zDriftVelocity.toFixed(1);
});

cameraSwayInput.addEventListener('input', (e) => {
    config.cameraSway = parseFloat(e.target.value);
    cameraSwayVal.textContent = config.cameraSway.toFixed(1);
});

cameraParallaxInput.addEventListener('input', (e) => {
    config.cameraParallax = parseFloat(e.target.value);
    cameraParallaxVal.textContent = config.cameraParallax.toFixed(1);
});

cameraEasingInput.addEventListener('input', (e) => {
    config.cameraEasing = parseFloat(e.target.value);
    cameraEasingVal.textContent = config.cameraEasing.toFixed(3);
});

atmosphereGlowInput.addEventListener('input', (e) => {
    config.atmosphereGlow = parseFloat(e.target.value);
    atmosphereGlowVal.textContent = config.atmosphereGlow.toFixed(2);
});

atmosphereBrightnessInput.addEventListener('input', (e) => {
    config.atmosphereBrightness = parseFloat(e.target.value);
    atmosphereBrightnessVal.textContent = config.atmosphereBrightness.toFixed(1);
});

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let targetMouseX = mouseX;
let targetMouseY = mouseY;

window.addEventListener('mousemove', (e) => {
    targetMouseX = e.clientX;
    targetMouseY = e.clientY;
});

async function fetchCategories() {
    try {
        const response = await fetch('/api/categories');
        availableCategories = await response.json();
        
        // initialize UI state with current config
        categoryPrompt.value = config.category === 'random' ? 'everything' : config.category.split(',').join(' and ');
    } catch (e) {
        console.error('Failed to load categories', e);
    }
}

// Function to find matches from text
function parseCategoriesFromText(text) {
    text = text.toLowerCase();
    if (text.includes('everything')) {
        return 'random';
    }
    
    // Check which categories are mentioned in the text.
    let found = [];
    for (let cat of availableCategories) {
        // Need to escape some dash values like t-shirt if there are any, but regex \b is safe enough typically
        const safeCat = cat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`\\b${safeCat}\\b`, 'i');
        if (regex.test(text)) {
            found.push(cat);
        }
    }
    
    if (found.length > 0) {
        return found.join(',');
    }
    return null; // No change
}

function updateSuggestions(wordPart) {
    if (!wordPart || wordPart.trim() === '') {
        autocompleteSuggestions.classList.add('hidden');
        return;
    }

    const lowerPart = wordPart.toLowerCase();
    let matches = availableCategories.filter(c => c.toLowerCase().includes(lowerPart));
    matches = matches.slice(0, 8); // limit to 8 suggestions

    autocompleteSuggestions.innerHTML = '';
    
    if (matches.length > 0) {
        matches.forEach((match, index) => {
            const div = document.createElement('div');
            div.className = 'suggestion-item';
            div.textContent = match;
            div.dataset.value = match;
            div.addEventListener('click', () => {
                applySuggestion(match);
            });
            autocompleteSuggestions.appendChild(div);
        });
        autocompleteSuggestions.classList.remove('hidden');
        activeSuggestionIndex = -1;
    } else {
        autocompleteSuggestions.classList.add('hidden');
    }
}

function applySuggestion(suggestion) {
    const text = categoryPrompt.value;
    const words = text.split(/\s+/);
    words.pop(); // Remove the partial word
    words.push(suggestion);
    words.push(""); // space after
    categoryPrompt.value = words.join(" ");
    
    autocompleteSuggestions.classList.add('hidden');
    categoryPrompt.focus();
    
    triggerCategoryUpdate();
}

function triggerCategoryUpdate() {
    const text = categoryPrompt.value;
    const newCat = parseCategoriesFromText(text);
    if (newCat && newCat !== config.category) {
        config.category = newCat;
        drawingsQueue = []; // Clear queue to switch immediately
        updateCustomCursor();
    }
}

categoryPrompt.addEventListener('input', (e) => {
    const text = e.target.value;
    triggerCategoryUpdate();
    
    const words = text.split(/\s+/);
    const lastWord = words[words.length - 1]; // what they are currently typing
    
    // Only suggest if not typing exactly a match
    updateSuggestions(lastWord);
});

categoryPrompt.addEventListener('keydown', (e) => {
    const items = document.querySelectorAll('.suggestion-item');
    if (!autocompleteSuggestions.classList.contains('hidden') && items.length > 0) {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            activeSuggestionIndex = (activeSuggestionIndex + 1) % items.length;
            updateActiveSuggestion(items);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            activeSuggestionIndex = (activeSuggestionIndex - 1 + items.length) % items.length;
            updateActiveSuggestion(items);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (activeSuggestionIndex >= 0 && activeSuggestionIndex < items.length) {
                applySuggestion(items[activeSuggestionIndex].dataset.value);
            } else {
                triggerCategoryUpdate();
                autocompleteSuggestions.classList.add('hidden');
                categoryPrompt.blur();
            }
        } else if (e.key === 'Escape') {
            autocompleteSuggestions.classList.add('hidden');
            categoryPrompt.blur();
        }
    } else if (e.key === 'Enter') {
        e.preventDefault();
        triggerCategoryUpdate();
        categoryPrompt.blur();
    }
});

function updateActiveSuggestion(items) {
    items.forEach(item => item.classList.remove('active'));
    if (activeSuggestionIndex >= 0) {
        items[activeSuggestionIndex].classList.add('active');
        items[activeSuggestionIndex].scrollIntoView({ block: 'nearest' });
    }
}

document.addEventListener('click', (e) => {
    if (!categoryPrompt.contains(e.target) && !autocompleteSuggestions.contains(e.target)) {
        autocompleteSuggestions.classList.add('hidden');
    }
});

const randomBtn = document.getElementById('random-category-btn');
let slotMachineTimer = null;

randomBtn.addEventListener('click', () => {
    if (availableCategories.length === 0) return;
    
    if (slotMachineTimer) clearTimeout(slotMachineTimer);
    
    autocompleteSuggestions.classList.add('hidden');
    categoryPrompt.blur();
    
    // Add a spin animation to the button
    randomBtn.style.transform = 'scale(1.1) rotate(360deg)';
    setTimeout(() => {
        randomBtn.style.transform = '';
    }, 500);

    let spins = 0;
    const maxSpins = 20;
    let delay = 30; // Start really fast
    
    function spin() {
        const randomCat = availableCategories[Math.floor(Math.random() * availableCategories.length)];
        categoryPrompt.value = randomCat;
        
        spins++;
        if (spins < maxSpins) {
            // Easing the delay out to slow down
            delay *= 1.12; 
            slotMachineTimer = setTimeout(spin, delay);
        } else {
            // Settle on the last one
            triggerCategoryUpdate();
        }
    }
    
    spin();
});

let cursorCanvas = document.createElement('canvas');
let cursorCtx = cursorCanvas.getContext('2d');

async function updateCustomCursor() {
    let cat = config.category;
    if (cat && cat !== 'random') {
        cat = cat.split(',')[0];
    } else {
        cat = 'random';
    }
    
    try {
        const response = await fetch(`/api/drawing/random?category=${encodeURIComponent(cat)}&count=1`);
        if (!response.ok) return;
        const data = await response.json();
        
        if (data && data.length > 0 && data[0].drawing) {
            const drawing = data[0].drawing;
            const size = 48; // cursor image size
            cursorCanvas.width = size;
            cursorCanvas.height = size;
            cursorCtx.clearRect(0, 0, size, size);
            
            // Drop shadow for visibility on dark/light background
            cursorCtx.shadowColor = 'rgba(0, 0, 0, 0.8)';
            cursorCtx.shadowBlur = 4;
            cursorCtx.shadowOffsetX = 1;
            cursorCtx.shadowOffsetY = 1;
            
            cursorCtx.strokeStyle = '#f8fafc'; // white-ish
            cursorCtx.lineWidth = 2.5;
            cursorCtx.lineCap = "round";
            cursorCtx.lineJoin = "round";
            
            const padding = 6;
            const scale = (size - padding * 2) / 255;
            cursorCtx.translate(padding, padding);
            
            for (let s = 0; s < drawing.length; s++) {
                const stroke = drawing[s];
                const xs = stroke[0];
                const ys = stroke[1];
                if (xs.length === 0) continue;
                cursorCtx.beginPath();
                cursorCtx.moveTo(xs[0] * scale, ys[0] * scale);
                for (let p = 1; p < xs.length; p++) {
                    cursorCtx.lineTo(xs[p] * scale, ys[p] * scale);
                }
                cursorCtx.stroke();
            }
            
            const dataUrl = cursorCanvas.toDataURL("image/png");
            document.body.style.cursor = `url(${dataUrl}) ${size/2} ${size/2}, auto`;
        }
    } catch (e) {
        console.error("Failed to fetch cursor drawing", e);
    }
}

fetchCategories();
updateCustomCursor();

// Handle sizing
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const CANVAS_SIZE = 255;
const COLORS = [
    '#38bdf8', '#fbbf24', '#f472b6', '#34d399',
    '#a78bfa', '#fb923c', '#2dd4bf', '#f87171'
];

let activeDrawings = [];
let drawingsQueue = [];

// Animation loop
function animate() {
    // Apply easing to mouse position
    mouseX += (targetMouseX - mouseX) * config.cameraEasing;
    mouseY += (targetMouseY - mouseY) * config.cameraEasing;

    // Calculate normalized mouse offset (-1 to 1)
    const normUserX = (mouseX - canvas.width / 2) / (canvas.width / 2);
    const normUserY = (mouseY - canvas.height / 2) / (canvas.height / 2);

    // Shift vanishing point based on Camera Sway
    const maxSwayX = canvas.width * 0.25;
    const maxSwayY = canvas.height * 0.25;
    const cx = (canvas.width / 2) + normUserX * maxSwayX * config.cameraSway;
    const cy = (canvas.height / 2) + normUserY * maxSwayY * config.cameraSway;

    // Dynamic Atmospheric Background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    
    // Shift the "atmosphere" based on camera sway and user intensity
    const atmosphereCenter = (cy / canvas.height);
    const glowWidth = 0.5 * config.atmosphereGlow;

    const stop1 = Math.min(1, Math.max(0, atmosphereCenter - glowWidth));
    const stop2 = Math.min(1, Math.max(0, atmosphereCenter + glowWidth));
    
    const adjust = (hex) => {
        const r = Math.round(parseInt(hex.slice(1, 3), 16) * config.atmosphereBrightness);
        const g = Math.round(parseInt(hex.slice(3, 5), 16) * config.atmosphereBrightness);
        const b = Math.round(parseInt(hex.slice(5, 7), 16) * config.atmosphereBrightness);
        return `rgb(${Math.min(255, r)}, ${Math.min(255, g)}, ${Math.min(255, b)})`;
    };

    gradient.addColorStop(0, '#020617'); // Keep top space deep
    gradient.addColorStop(stop1, '#020617'); 
    gradient.addColorStop(atmosphereCenter, adjust('#0f172a')); // Scaled Atmosphere Core
    gradient.addColorStop(stop2, adjust('#1e293b')); // Scaled Horizon Glow
    gradient.addColorStop(1, '#020617'); // Back to deep space bottom
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = activeDrawings.length - 1; i >= 0; i--) {
        const ad = activeDrawings[i];

        // Apply Z-Drift
        ad.z += (config.zDriftVelocity * 0.005);

        // Allow it to pass behind the camera, culling it right before Z=0 to prevent divide-by-zero
        if (ad.z <= 0.01) {
            activeDrawings.splice(i, 1);
            continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, ad.opacity);
        ctx.strokeStyle = ad.transform.color;

        const activeScale = ad.transform.scale / ad.z;

        ctx.lineWidth = config.strokeThickness * activeScale;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";

        // Map through perspective from screen center
        // Shift vanishing point based on Camera Sway (REUSING cx, cy calculated at top)
        const originalW = CANVAS_SIZE * ad.transform.scale;
        const originalH = CANVAS_SIZE * ad.transform.scale;

        // Offset drawing center based on Camera Parallax
        const maxTranslateX = canvas.width * 0.5;
        const maxTranslateY = canvas.height * 0.5;
        const centerX = ad.transform.x + originalW / 2 - (normUserX * maxTranslateX * config.cameraParallax);
        const centerY = ad.transform.y + originalH / 2 - (normUserY * maxTranslateY * config.cameraParallax);

        const dx = centerX - cx;
        const dy = centerY - cy;

        const perspectiveDx = dx / ad.z;
        const perspectiveDy = dy / ad.z;

        const newCenterX = cx + perspectiveDx;
        const newCenterY = cy + perspectiveDy;

        const newTopLeftX = newCenterX - (CANVAS_SIZE * activeScale) / 2;
        const newTopLeftY = newCenterY - (CANVAS_SIZE * activeScale) / 2;

        const tx = (val) => newTopLeftX + val * activeScale;
        const ty = (val) => newTopLeftY + val * activeScale;

        // Draw up to the current progress
        for (let s = 0; s <= ad.strokeIndex && s < ad.drawing.length; s++) {
            const currentStroke = ad.drawing[s];
            const xArray = currentStroke[0];
            const yArray = currentStroke[1];

            if (xArray.length === 0) continue;

            ctx.beginPath();
            ctx.moveTo(tx(xArray[0]), ty(yArray[0]));

            let limit = (s === ad.strokeIndex) ? ad.pointIndex : xArray.length;

            for (let p = 1; p < limit; p++) {
                ctx.lineTo(tx(xArray[p]), ty(yArray[p]));
            }
            ctx.stroke();
        }
        ctx.restore();

        // Update progress
        if (ad.state === 'drawing') {
            if (ad.strokeIndex < ad.drawing.length) {
                const currentStroke = ad.drawing[ad.strokeIndex];
                const xArray = currentStroke[0];
                const baseSpeed = Math.max(0.1, xArray.length / 10);
                const speed = baseSpeed * (config.drawingSpeed / 10);

                ad.pointIndex += speed;

                if (ad.pointIndex >= xArray.length) {
                    ad.strokeIndex++;
                    if (ad.strokeIndex < ad.drawing.length) {
                        ad.pointIndex = 0;
                    } else {
                        ad.state = 'fading';
                    }
                }
            }
        } else if (ad.state === 'fading') {
            ad.opacity -= config.fadeSpeed;
            if (ad.opacity <= 0) {
                activeDrawings.splice(i, 1);
            }
        }
    }

    requestAnimationFrame(animate);
}

// Fetch drawing from our API
async function fetchRandomDrawing() {
    try {
        const response = await fetch(`/api/drawing/random?category=${encodeURIComponent(config.category)}&count=50`);
        if (!response.ok) throw new Error('API Error');
        const data = await response.json();

        if (Array.isArray(data)) {
            data.forEach(item => {
                if (item.word && item.drawing) {
                    drawingsQueue.push(item);
                }
            });
        }
    } catch (e) {
        console.error("Failed to fetch drawings, retrying...", e);
    }
}

// Determine offset and scale for new sketch
function generateTransform() {
    let x, y, scale;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];

    if (config.gridMode) {
        const cellSize = Math.min(canvas.width, canvas.height) / config.gridSize;
        const cols = Math.floor(canvas.width / cellSize);
        const rows = Math.floor(canvas.height / cellSize);
        const offsetX = (canvas.width - cols * cellSize) / 2;
        const offsetY = (canvas.height - rows * cellSize) / 2;

        const col = Math.floor(Math.random() * cols);
        const row = Math.floor(Math.random() * rows);

        // Calculate max scale that fits in the cell (with padding)
        const padding = 20;
        const targetSize = cellSize - padding * 2;

        // Canvas drawings are 255x255 base
        scale = targetSize / CANVAS_SIZE;

        // Center drawing in cell
        const drawSize = CANVAS_SIZE * scale;
        x = offsetX + col * cellSize + (cellSize - drawSize) / 2;
        y = offsetY + row * cellSize + (cellSize - drawSize) / 2;
    } else {
        const minScale = config.minSize;
        const maxScale = config.maxSize;
        scale = Math.random() * (maxScale - minScale) + minScale;
        const maxW = CANVAS_SIZE * scale;
        const maxH = CANVAS_SIZE * scale;

        // Bounds ensuring we draw inside the window
        x = Math.random() * (canvas.width - maxW - 40) + 20;
        y = Math.random() * (canvas.height - maxH - 40) + 20;
    }

    return { x, y, scale, color };
}

// Drawing state is now handled by the animate loop

async function mainLoop() {
    // Keep queue populated
    if (drawingsQueue.length < 5) {
        fetchRandomDrawing();
    }

    if (drawingsQueue.length > 0) {
        const drawingObj = drawingsQueue.shift();
        const transform = generateTransform();

        currentWordEl.textContent = drawingObj.word;

        activeDrawings.push({
            drawing: drawingObj.drawing,
            word: drawingObj.word,
            transform: transform,
            strokeIndex: 0,
            pointIndex: 0,
            opacity: 1,
            state: 'drawing',
            z: 1.0
        });

        // Wait based on spawn rate
        const delay = 1000 / config.spawnRate;
        setTimeout(mainLoop, delay);
    } else {
        setTimeout(mainLoop, 200);
    }
}

// Initialization
animate();
mainLoop();
