/**
 * HARMONIOUS FLOW - ELEGANT GALLERY EDITION
 * Features: 4 Pattern Modes (Nebula, Vortex, Lattice, Ripple)
 * Refined Logic: Reinforced Vortex logic, corrected Edge handling.
 */

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d', { alpha: false });
const patternLabel = document.getElementById('patternName');

// --- CONFIGURATION ---
const PARTICLE_COUNT = 4500;
const NOISE_SCALE = 0.001;
const TRAIL_OPACITY = 0.15;

// Resolution
let width = 1920;
let height = 1080;
let isPortrait = false;

// Pattern State
const PATTERNS = ['Nebula', 'Lattice', 'Vortex', 'Ripple'];
let currentPatternIndex = 0;

let particles = [];
let time = 0;

// Mouse state 
const mouse = { x: -1000, y: -1000, active: false };

// --- MEDIA RECORDER ---
let mediaRecorder;
let recordedChunks = [];
let isRecording = false;

// --- NOISE GENERATOR ---
const Noise = (function () {
    const p = new Uint8Array(512);
    const permutation = [151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225, 140, 36, 103, 30, 69, 142, 8, 99, 37, 240, 21, 10, 23, 190, 6, 148, 247, 120, 234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32, 57, 177, 33, 88, 237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175, 74, 165, 71, 134, 139, 48, 27, 166, 77, 146, 158, 231, 83, 111, 229, 122, 60, 211, 133, 230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54, 65, 25, 63, 161, 1, 216, 80, 73, 209, 76, 132, 187, 208, 89, 18, 169, 200, 196, 135, 130, 116, 188, 159, 86, 164, 100, 109, 198, 173, 186, 3, 64, 52, 217, 226, 250, 124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212, 207, 206, 59, 227, 47, 16, 58, 17, 182, 189, 28, 42, 223, 183, 170, 213, 119, 248, 152, 2, 44, 154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9, 129, 22, 39, 253, 19, 98, 108, 110, 79, 113, 224, 232, 178, 185, 112, 104, 218, 246, 97, 228, 251, 34, 242, 193, 238, 210, 144, 12, 191, 179, 162, 241, 81, 51, 145, 235, 249, 14, 239, 107, 49, 192, 214, 31, 181, 199, 106, 157, 184, 84, 204, 176, 115, 121, 50, 45, 127, 4, 150, 254, 138, 236, 205, 93, 222, 114, 67, 29, 24, 72, 243, 141, 128, 195, 78, 66, 215, 61, 156, 180];
    for (let i = 0; i < 256; i++) p[256 + i] = p[i] = permutation[i];
    function fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
    function lerp(t, a, b) { return a + t * (b - a); }
    function grad(hash, x, y, z) {
        const h = hash & 15;
        const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z;
        return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
    }
    return {
        perlin3: function (x, y, z) {
            const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
            x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
            const u = fade(x), v = fade(y), w = fade(z);
            const A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z, B = p[X + 1] + Y, BA = p[B] + Z, BB = p[B + 1] + Z;
            return lerp(w, lerp(v, lerp(u, grad(p[AA], x, y, z), grad(p[BA], x - 1, y, z)),
                lerp(u, grad(p[AB], x, y - 1, z), grad(p[BB], x - 1, y - 1, z))),
                lerp(v, lerp(u, grad(p[AA + 1], x, y, z - 1), grad(p[BA + 1], x - 1, y, z - 1)),
                    lerp(u, grad(p[AB + 1], x, y - 1, z - 1), grad(p[BB + 1], x - 1, y - 1, z - 1))));
        }
    };
})();

// --- MATH HELPERS FOR PATTERNS ---

function getFlowAngle(x, y, z, time) {
    const pattern = PATTERNS[currentPatternIndex];

    if (pattern === 'Nebula') {
        const noiseVal = Noise.perlin3(x * NOISE_SCALE, y * NOISE_SCALE, time * 0.3);
        return noiseVal * Math.PI * 4;
    }
    else if (pattern === 'Vortex') {
        const centerX = width / 2;
        const centerY = height / 2;
        const dx = x - centerX;
        const dy = y - centerY;
        const angle = Math.atan2(dy, dx);
        // Spiral out
        return angle + Math.PI / 2 + 0.2;
    }
    else if (pattern === 'Lattice') {
        const scale = 0.008;
        return Math.sin(x * scale + time * 0.5) + Math.cos(y * scale);
    }
    else if (pattern === 'Ripple') {
        const centerX = width / 2;
        const centerY = height / 2;
        const dx = x - centerX;
        const dy = y - centerY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        // Concentric waves
        return Math.sin(dist * 0.01 - time * 1.5) + Math.atan2(dy, dx);
    }
    return 0;
}


// --- PARTICLE SYSTEM ---

class Particle {
    constructor() {
        this.reset(true);
    }

    reset(randomizeLoc = false) {
        const pattern = PATTERNS[currentPatternIndex];

        // --- SMART SPAWN LOGIC ---
        if (randomizeLoc) {
            // For Vortex: Bias towards center to create "fountain" source
            if (pattern === 'Vortex') {
                const r = Math.random() * 200; // Start near center
                const theta = Math.random() * Math.PI * 2;
                this.x = width / 2 + Math.cos(theta) * r;
                this.y = height / 2 + Math.sin(theta) * r;
            }
            // For Lattice, Nebula, Ripple: Bias towards active zone (center 70%)
            else {
                this.x = width * 0.15 + Math.random() * width * 0.7;
                this.y = height * 0.15 + Math.random() * height * 0.7;
            }
        }

        this.vx = 0;
        this.vy = 0;
        this.z = Math.random() * 1.4 + 0.8;
        this.speedOffset = Math.random() + 0.5;

        // Palette Group
        if (Math.random() > 0.2) {
            this.colorType = 'cool';
            this.hueBase = 190 + Math.random() * 40;
        } else {
            this.colorType = 'warm';
            this.hueBase = 35 + Math.random() * 15;
        }
    }

    update(currentTime) {
        const pattern = PATTERNS[currentPatternIndex];
        const angle = getFlowAngle(this.x, this.y, this.z, currentTime);

        const depthMult = this.z * 0.4;
        this.vx += Math.cos(angle) * 0.12 * depthMult;
        this.vy += Math.sin(angle) * 0.12 * depthMult;

        // --- PATTERN SPECIFIC BEHAVIORS ---

        // GRAVITY (Lattice, Nebula, Ripple): Gently pull back to center
        // This prevents the "empty screen" issue
        if (['Lattice', 'Nebula', 'Ripple'].includes(pattern)) {
            const dx = width / 2 - this.x;
            const dy = height / 2 - this.y;
            this.vx += dx * 0.00015; // Subtle gravity
            this.vy += dy * 0.00015;
        }

        // Mouse Attraction (Only when active/hovering)
        if (mouse.active) {
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const interactionRadius = 900;

            if (dist < interactionRadius) {
                const force = (interactionRadius - dist) / interactionRadius;
                const angleToMouse = Math.atan2(dy, dx);
                this.vx += Math.cos(angleToMouse) * force * 0.25;
                this.vy += Math.sin(angleToMouse) * force * 0.25;
            }
        }

        // Physics
        this.vx *= 0.965;
        this.vy *= 0.965;

        const currSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        const maxSpeed = 3.0 * this.speedOffset * this.z;

        if (currSpeed > maxSpeed) {
            this.vx = (this.vx / currSpeed) * maxSpeed;
            this.vy = (this.vy / currSpeed) * maxSpeed;
        }

        this.prevX = this.x;
        this.prevY = this.y;
        this.x += this.vx;
        this.y += this.vy;

        this.handleEdges(pattern);
    }

    handleEdges(pattern) {
        let wrapped = false;

        if (pattern === 'Vortex') {
            // Vortex Logic: Infinite Fountain
            // Reset ONLY if it goes too far. 
            // Use a radius that covers the corners so they don't clip early.
            const dx = this.x - width / 2;
            const dy = this.y - height / 2;
            const distFromCenter = Math.sqrt(dx * dx + dy * dy);

            // 0.8 * max dim ensures it covers corners of 16:9 screen
            if (distFromCenter > Math.max(width, height) * 0.8) {
                this.reset(true);
                this.prevX = this.x;
                this.prevY = this.y;
                return;
            }
            return;
        }

        // Logic for Nebula, Lattice, Ripple:
        let resetRequired = false;

        if (this.x < 0) {
            this.x = width; wrapped = true;
            resetRequired = true;
        }
        if (this.x > width) {
            this.x = 0; wrapped = true;
            resetRequired = true;
        }
        if (this.y < 0) {
            this.y = height; wrapped = true;
            resetRequired = true;
        }
        if (this.y > height) {
            this.y = 0; wrapped = true;
            resetRequired = true;
        }

        if (resetRequired && ['Lattice', 'Nebula', 'Ripple'].includes(pattern)) {
            // Respawn in active zone to maintain density
            this.reset(true);
            this.prevX = this.x;
            this.prevY = this.y;
        } else if (wrapped) {
            // Fallback
            this.prevX = this.x;
            this.prevY = this.y;
        }
    }

    draw() {
        // Color Logic
        let hue = this.hueBase;
        let saturation = 70;
        let lightness = 50;
        hue += Math.sin(time * 0.1) * 5;

        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);

        if (this.colorType === 'warm') {
            lightness = 40 + (speed * 10) + (this.z * 10);
            saturation = 80;
        } else {
            lightness = 20 + (speed * 15) + (this.z * 15);
        }

        ctx.strokeStyle = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
        ctx.lineWidth = Math.max(0.2, this.z * 0.8);

        ctx.beginPath();
        ctx.moveTo(this.prevX, this.prevY);
        ctx.lineTo(this.x, this.y);
        ctx.stroke();
    }
}

// --- INIT & RESIZE ---

function setResolution(w, h) {
    width = w;
    height = h;
    canvas.width = width;
    canvas.height = height;
    canvas.style.aspectRatio = `${width}/${height}`;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(new Particle());
    }
}

function init() {
    setResolution(1920, 1080);
}

// --- ANIMATION ---

function animate() {
    ctx.fillStyle = `rgba(0, 0, 0, ${TRAIL_OPACITY})`;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
        particles[i].update(time);
        particles[i].draw();
    }

    time += 0.002;
    requestAnimationFrame(animate);
}

// --- INTERACTION ---

function getCanvasCoordinates(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY
    };
}

// 1. MOUSE ENTER: Just track coordinates, NO explosion
canvas.addEventListener('mouseenter', (e) => {
    const pos = getCanvasCoordinates(e);
    mouse.x = pos.x;
    mouse.y = pos.y;
    mouse.active = true;
});

// 2. MOUSE MOVE: Update coordinates, maintain magnetic pull
canvas.addEventListener('mousemove', (e) => {
    const pos = getCanvasCoordinates(e);
    mouse.x = pos.x;
    mouse.y = pos.y;
    mouse.active = true;
});

// 3. MOUSE LEAVE: Trigger Explosion Effect & Stop Pull
canvas.addEventListener('mouseleave', () => {
    // Trigger "Goodbye" Explosion at last known location
    particles.forEach(p => {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Stronger kick for the exit release
        let force = 3000 / (dist + 80);
        if (force > 15) force = 15; // Cap max force

        const angle = Math.atan2(dy, dx);
        // Push outward
        p.vx += Math.cos(angle) * force * 5;
        p.vy += Math.sin(angle) * force * 5;
    });

    // Stop attraction immediately
    mouse.active = false;
});

// --- UI & CONTROLS ---

const resetBtn = document.getElementById('resetBtn');
const recordBtn = document.getElementById('recordBtn');
const formatBtn = document.getElementById('formatBtn');
const recIndicator = document.getElementById('rec-indicator');

resetBtn.addEventListener('click', () => {
    // 1. Jump Time
    time += 20.0;

    // 2. Clear Screen
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, width, height);

    // 3. Change Pattern - Circular navigation: Nebula → Lattice → Vortex → Ripple → Nebula
    currentPatternIndex = (currentPatternIndex + 1) % PATTERNS.length;

    // Update Text
    patternLabel.textContent = `Theme: ${PATTERNS[currentPatternIndex]}`;

    // 4. Randomize Particles (Uses new pattern logic for spawn location)
    particles.forEach(p => {
        p.reset(true);
        // Don't apply random velocity for Vortex, let it flow from center
        if (PATTERNS[currentPatternIndex] !== 'Vortex') {
            p.vx = (Math.random() - 0.5) * 10;
            p.vy = (Math.random() - 0.5) * 10;
        }
    });

    // Flash effect on text
    patternLabel.style.opacity = 0;
    setTimeout(() => patternLabel.style.opacity = 0.6, 100);
});

formatBtn.addEventListener('click', () => {
    if (isRecording) {
        alert("Please stop recording before changing format.");
        return;
    }

    isPortrait = !isPortrait;
    if (isPortrait) {
        setResolution(1080, 1920);
        formatBtn.textContent = "Format: 9:16";
    } else {
        setResolution(1920, 1080);
        formatBtn.textContent = "Format: 16:9";
    }
});

// --- RECORDING ---

recordBtn.addEventListener('click', toggleRecording);

function toggleRecording() {
    if (!isRecording) {
        startRecording();
    } else {
        stopRecording();
    }
}

function startRecording() {
    const stream = canvas.captureStream(60);
    const mimeTypes = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    let options = { mimeType: '' };

    for (let type of mimeTypes) {
        if (MediaRecorder.isTypeSupported(type)) {
            options.mimeType = type;
            break;
        }
    }

    try {
        mediaRecorder = new MediaRecorder(stream, options);
    } catch (e) {
        alert('MediaRecorder not supported on this browser.');
        return;
    }

    recordedChunks = [];
    mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
            recordedChunks.push(e.data);
        }
    };

    mediaRecorder.start();
    isRecording = true;

    recordBtn.textContent = "Stop & Save Video";
    recordBtn.classList.add('recording');
    recIndicator.classList.add('visible');

    formatBtn.style.opacity = "0.5";
    formatBtn.style.cursor = "not-allowed";
}

function stopRecording() {
    mediaRecorder.stop();
    isRecording = false;

    recordBtn.textContent = "Processing...";
    recordBtn.classList.remove('recording');
    recIndicator.classList.remove('visible');

    formatBtn.style.opacity = "1";
    formatBtn.style.cursor = "pointer";

    mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        const resTag = isPortrait ? "9x16" : "16x9";
        a.download = `flow-art-${resTag}-${Date.now()}.webm`;
        document.body.appendChild(a);
        a.click();

        setTimeout(() => {
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            recordBtn.textContent = "Start Recording";
        }, 100);
    };
}

// Start App
init();
animate();
