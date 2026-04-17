let loggedEmotion = null;
import * as faceapi from 'face-api.js';


 // --- CONFIGURATION ---
const VIDEO_WIDTH = 640;
const VIDEO_HEIGHT = 480;
const DETECTION_INTERVAL = 100; // Runs AI every 100ms (10 times/sec) to stop lag
const LOG_COOLDOWN = 2000; // Wait 2 seconds before logging the *same* emotion again (optional)

// --- STATE VARIABLES ---
let lastEmotion = "neutral";
let currentBox = null;    // Tracks where the face is
let video, canvas, ctx;
let isModelLoaded = false;

// --- DATA HELPERS ---
function getPersona(emotion) {
    const personas = {
        happy: "The Cheerful Hero 🌟",
        sad: "The Blue Mystic 🌙",
        angry: "The Flame Warrior 🔥",
        surprised: "The Shock Mage ⚡",
        disgusted: "The Toxic Ninja ☣️",
        fearful: "The Shadow Sentinel 👁️",
        neutral: "The Calm Guardian 🛡️"
    };
    return personas[emotion] || "Unknown";
}

function getEmotionEmoji(emotion) {
    const emojis = {
        happy: '😄', sad: '😢', angry: '😠',
        surprised: '😮', disgusted: '🤢', fearful: '😨', neutral: '😐'
    };
    return emojis[emotion] || '😶';
}

function getEmotionColor(emotion) {
    const colors = {
        happy: "#FFD700",     // Gold
        angry: "#FF4500",     // OrangeRed
        sad: "#1E90FF",       // DodgerBlue
        surprised: "#00FFFF", // Cyan
        disgusted: "#32CD32", // LimeGreen
        fearful: "#8A2BE2",   // BlueViolet
        neutral: "#F5F5F5"    // WhiteSmoke
    };
    return colors[emotion] || "#FFFFFF";
}

// --- INITIALIZATION ---
async function init() {
    video = document.getElementById('video');
    canvas = document.getElementById('overlay');
    ctx = canvas.getContext('2d');

    // 1. Load Models
    await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
    await faceapi.nets.faceExpressionNet.loadFromUri('/models');
    isModelLoaded = true;
    console.log("Models Loaded");

    // 2. Setup Camera (Mobile Optimized)
    const constraints = {
        audio: false,
        video: {
            facingMode: "user", // Prefers Front Camera on Mobile
            width: { ideal: VIDEO_WIDTH },
            height: { ideal: VIDEO_HEIGHT }
        }
    };

    try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = stream;
        video.setAttribute('playsinline', 'true'); // Important for iOS Safari
    } catch (err) {
        console.error("Camera access denied:", err);
        alert("Please allow camera access.");
    }

    // 3. Start Loops when video plays
    video.addEventListener('playing', () => {
        // Match canvas size to video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        // Loop A: Heavy Detection (Throttled)
        setInterval(detectEmotionLogic, DETECTION_INTERVAL);
        
        // Loop B: Smooth Drawing (60fps)
        drawLoop(); 
    });
}

// --- LOGIC: DETECTION & LOGGING ---
async function detectEmotionLogic() {
    if (!isModelLoaded || video.paused || video.ended) return;

    const detections = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 224 }))
        .withFaceExpressions();

    if (detections.length > 0) {
        const res = detections[0];
        const rawBox = res.detection.box;
        
        // Get top emotion
        const sorted = res.expressions.asSortedArray();
        const top = sorted[0];

        if (top.probability > 0.4) {
            lastEmotion = top.expression;
            logToDatabase(lastEmotion); // Attempt to log
        }
        
        currentBox = rawBox;
    } else {
        currentBox = null;
    }
    if (top.probability > 0.4) {
    lastEmotion = top.expression;

    // CALL THE LOG FUNCTION HERE
    logToDatabase(lastEmotion);
}
}

/// --- LOGIC: DATABASE (AJAX) ---
function logToDatabase(emotion) {
    // Prevent spamming: Only log if the emotion CHANGED
    if (emotion === loggedEmotion) return; 

    loggedEmotion = emotion; // Update tracker

    const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');

    // Use window.appUrl to ensure the link is always correct
    fetch(window.appUrl + '/log-emotion', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken
        },
        body: JSON.stringify({ emotion: emotion })
    })
    .then(response => {
        if (response.ok) {
            console.log("✅ Saved to DB:", emotion);
            
            // ✨ NEW: Instantly update the sidebar list!
            updateHistoryPanel(); 
        } else {
            console.error("❌ Server Error");
        }
    })
    .catch(error => console.error("❌ Network Error:", error));
}


// --- LOGIC: VISUALS (DRAWING) ---
function drawLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (currentBox) {
        drawOverlay(currentBox, lastEmotion);
    }

    requestAnimationFrame(drawLoop);
}

function drawOverlay(box, emotion) {
    const emoji = getEmotionEmoji(emotion);
    const persona = getPersona(emotion);
    const color = getEmotionColor(emotion);

    // MATH: Flip the box coordinate horizontally because video is mirrored via CSS
    const mirroredX = canvas.width - box.x - box.width;

    // 1. Draw "Glow" Box
    ctx.shadowBlur = 15;
    ctx.shadowColor = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    
    // Use roundRect if supported, otherwise rect
    if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(mirroredX, box.y, box.width, box.height, 10);
        ctx.stroke();
    } else {
        ctx.strokeRect(mirroredX, box.y, box.width, box.height);
    }

    ctx.shadowBlur = 0; // Reset shadow for text clarity

    // 2. Draw Text Background Badge
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    // A small badge above the face
    ctx.fillRect(mirroredX, box.y - 40, box.width, 35);

    // 3. Draw Text
    ctx.font = "bold 20px Arial";
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    
    // Center text relative to the mirrored box
    const centerX = mirroredX + (box.width / 2);
    ctx.fillText(`${emoji} ${persona}`, centerX, box.y - 15);
}
// --- LOGIC: HISTORY PANEL ---
async function updateHistoryPanel() {
    try {
        // 1. Ask Laravel for the latest data
        const response = await fetch(window.appUrl + '/emotion-history');
        const logs = await response.json();

        // 2. Find the HTML container
        const container = document.getElementById('history-log');
        if (!container) return;

        // 3. Clear current list
        container.innerHTML = '';

        // 4. Loop through data and create "Cyberpunk" list items
        logs.forEach(log => {
            // Create a clean time string (e.g., "10:45:12 PM")
            const time = new Date(log.created_at).toLocaleTimeString();
            
            // Choose color based on emotion
            let colorClass = "text-gray-300";
            if (log.emotion === 'happy') colorClass = "text-yellow-400";
            if (log.emotion === 'angry') colorClass = "text-red-500";
            if (log.emotion === 'sad') colorClass = "text-blue-400";

            // Create the HTML Item
            const item = document.createElement('div');
            item.className = "flex justify-between text-xs border-b border-gray-800 pb-1 mb-1 font-mono";
            item.innerHTML = `
                <span class="opacity-50">[${time}]</span>
                <span class="${colorClass} uppercase tracking-wider">> ${log.emotion}</span>
            `;
            
            container.appendChild(item);
        });

    } catch (error) {
        console.error("History update failed", error);
    }
}

// --- AUTO-UPDATE ---
// Call this once when the page loads
updateHistoryPanel();
// Run
init();