/**
 * 주말 출근 잔혹사 - Main Logic (app.js)
 * Modern dynamic interactions, synth audio, keyboard shotgun, and retro game
 */

// --- Audio Manager ---
class AudioManager {
    constructor() {
        this.ctx = null;
        this.ambientNode = null;
        this.ambientGain = null;
        this.isAmbientPlaying = false;
        this.tearsElement = document.getElementById('tearsCounter');
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    incrementTears() {
        let count = parseInt(localStorage.getItem('tearsCount') || '0', 10);
        count += 1;
        localStorage.setItem('tearsCount', count);
        if (this.tearsElement) {
            this.tearsElement.textContent = `${count} 방울`;
        }
    }

    // Synthesize Slack Alert Sound (PTSD triggering bell)
    playSlack() {
        this.init();
        const now = this.ctx.currentTime;
        
        // Slack chime is two quick frequencies (e.g. 520Hz then 660Hz)
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(520, now);
        osc1.frequency.exponentialRampToValueAtTime(530, now + 0.1);

        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(659, now + 0.08);
        osc2.frequency.exponentialRampToValueAtTime(665, now + 0.25);

        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.3, now + 0.02);
        gainNode.gain.setValueAtTime(0.3, now + 0.08);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        osc1.start(now);
        osc1.stop(now + 0.15);
        osc2.start(now + 0.08);
        osc2.stop(now + 0.45);
    }

    // Synthesize Desk Smash (Shotgun) sound
    playShotgun() {
        this.init();
        const now = this.ctx.currentTime;

        // Base slam low frequency hum
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(20, now + 0.3);
        
        oscGain.gain.setValueAtTime(0.8, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

        // Noise buffer for the sharp impact/clack
        const bufferSize = this.ctx.sampleRate * 0.25; // 0.25 sec
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const noiseNode = this.ctx.createBufferSource();
        noiseNode.buffer = noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, now);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.6, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

        osc.connect(oscGain);
        oscGain.connect(this.ctx.destination);

        noiseNode.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.3);
        noiseNode.start(now);
        noiseNode.stop(now + 0.25);
    }

    // Synthesize Sigh (heavy white noise breath)
    playSigh() {
        this.init();
        const now = this.ctx.currentTime;
        const duration = 1.6;

        const bufferSize = this.ctx.sampleRate * duration;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const noiseNode = this.ctx.createBufferSource();
        noiseNode.buffer = noiseBuffer;

        // Bandpass filter to sweep down resembling breathing out
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.setValueAtTime(1.5, now);
        filter.frequency.setValueAtTime(600, now);
        filter.frequency.exponentialRampToValueAtTime(180, now + duration);

        const gainNode = this.ctx.createGain();
        gainNode.gain.setValueAtTime(0.01, now);
        gainNode.gain.linearRampToValueAtTime(0.2, now + 0.3);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

        noiseNode.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        noiseNode.start(now);
        noiseNode.stop(now + duration);
    }

    // Synthesize Shattering Screen (glass metallic clatters)
    playGlass() {
        this.init();
        const now = this.ctx.currentTime;

        // Make high frequency FM synth pings
        const freqs = [1800, 2400, 3200, 4500, 6000];
        freqs.forEach((freq, idx) => {
            const delay = idx * 0.02 * Math.random();
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now + delay);
            osc.frequency.exponentialRampToValueAtTime(freq / 2, now + delay + 0.15);

            gain.gain.setValueAtTime(0.15, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.15);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + 0.2);
        });

        // Add a lowpass noise blast
        const bufferSize = this.ctx.sampleRate * 0.4;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const noiseNode = this.ctx.createBufferSource();
        noiseNode.buffer = noiseBuffer;

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.3, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        noiseNode.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);
        noiseNode.start(now);
        noiseNode.stop(now + 0.4);
    }

    // Synthesize Scream (pitch modulated scream)
    playScream() {
        this.init();
        const now = this.ctx.currentTime;
        const duration = 0.8;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // Modulator for vibrato
        const mod = this.ctx.createOscillator();
        const modGain = this.ctx.createGain();

        mod.frequency.value = 35; // fast modulation
        modGain.gain.value = 80;

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(350, now);
        osc.frequency.exponentialRampToValueAtTime(850, now + 0.2);
        osc.frequency.exponentialRampToValueAtTime(280, now + duration);

        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.25, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        // Filter to make it sound a bit muffled/vocal
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 2.0;
        filter.frequency.setValueAtTime(1000, now);
        filter.frequency.exponentialRampToValueAtTime(400, now + duration);

        mod.connect(modGain);
        modGain.connect(osc.frequency);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        mod.start(now);
        mod.stop(now + duration);
        osc.start(now);
        osc.stop(now + duration);
    }

    // White Noise generator for blocking boss
    playBlockBoss(start) {
        this.init();
        if (start) {
            if (this.isAmbientPlaying) return;
            
            const bufferSize = this.ctx.sampleRate * 2;
            const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            
            // Soft brown noise generation for a comforting rumble
            let lastOut = 0.0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                output[i] = (lastOut + (0.02 * white)) / 1.02;
                lastOut = output[i];
                output[i] *= 3.5;
            }

            this.ambientNode = this.ctx.createBufferSource();
            this.ambientNode.buffer = noiseBuffer;
            this.ambientNode.loop = true;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 400; // block high freqs

            this.ambientGain = this.ctx.createGain();
            const initialVolume = document.getElementById('ambientVolume').value;
            this.ambientGain.gain.setValueAtTime(initialVolume * 0.15, this.ctx.currentTime); // keep it soft

            this.ambientNode.connect(filter);
            filter.connect(this.ambientGain);
            this.ambientGain.connect(this.ctx.destination);

            this.ambientNode.start(0);
            this.isAmbientPlaying = true;
        } else {
            if (this.ambientNode) {
                try { this.ambientNode.stop(); } catch (e) {}
                this.ambientNode = null;
            }
            this.isAmbientPlaying = false;
        }
    }

    updateAmbientVolume(volume) {
        if (this.ambientGain && this.isAmbientPlaying) {
            this.ambientGain.gain.setValueAtTime(volume * 0.15, this.ctx.currentTime);
        }
    }

    playClack() {
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // High frequency transient
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1000 + Math.random() * 800, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.05);

        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.06);
    }
}

const audio = new AudioManager();

// --- Interactive Soundboard Event Listeners ---
document.querySelectorAll('.sound-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const soundType = btn.getAttribute('data-sound');
        
        // Trigger visually active class
        btn.classList.add('playing');
        setTimeout(() => btn.classList.remove('playing'), 500);

        audio.incrementTears();

        switch (soundType) {
            case 'slack': audio.playSlack(); break;
            case 'shotgun': audio.playShotgun(); break;
            case 'sigh': audio.playSigh(); break;
            case 'glass': audio.playGlass(); break;
            case 'scream': audio.playScream(); break;
            case 'blockBoss': 
                // Toggle action
                if (btn.classList.contains('active')) {
                    btn.classList.remove('active');
                    btn.style.borderColor = 'rgba(255, 255, 255, 0.05)';
                    btn.style.boxShadow = 'none';
                } else {
                    btn.classList.add('active');
                    btn.style.borderColor = 'var(--neon-blue)';
                    btn.style.boxShadow = '0 0 15px var(--neon-blue-glow)';
                    audio.playScream(); // mini scream to confirm
                }
                break;
        }
    });
});

// Ambient Controller
const ambientToggle = document.getElementById('ambientToggle');
const ambientVolume = document.getElementById('ambientVolume');

ambientToggle.addEventListener('change', (e) => {
    audio.playBlockBoss(e.target.checked);
});

ambientVolume.addEventListener('input', (e) => {
    audio.updateAmbientVolume(parseFloat(e.target.value));
});


// --- Sarcastic Countdowns & Timers ---
function initTimers() {
    // 1. Holiday Countdown (Target: End of Monday, which is Tuesday 00:00:00 local time)
    // For general coding correctness, find next Tuesday, or set a dynamic end-of-Monday target based on current year/month
    const now = new Date();
    
    // Target is upcoming Monday 23:59:59 local time.
    // Calculate days to Monday: Monday is day 1 (Sunday=0, Sat=6, Fri=5)
    const dayOfWeek = now.getDay();
    let daysToMondayEnd = 0;
    if (dayOfWeek === 1) {
        // It is already Monday
        daysToMondayEnd = 0;
    } else {
        // Days until next Monday: if Fri(5) -> 3 days. if Sat(6) -> 2 days. if Sun(0) -> 1 day.
        daysToMondayEnd = (8 - dayOfWeek) % 7;
        if (daysToMondayEnd === 0) daysToMondayEnd = 7;
    }

    const holidayTarget = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysToMondayEnd, 23, 59, 59);
    
    // 2. Overtime working duration
    // Retrieve shift start time or create new one starting 8 hours ago (sarcastic mock)
    let shiftStart = localStorage.getItem('shiftStartTime');
    if (!shiftStart) {
        // Started 8 hours ago
        const eightHoursAgo = Date.now() - (8 * 60 * 60 * 1000) - (23 * 60 * 1000);
        localStorage.setItem('shiftStartTime', eightHoursAgo);
        shiftStart = eightHoursAgo;
    } else {
        shiftStart = parseInt(shiftStart, 10);
    }

    // Initialize Tears counter from storage
    let tears = localStorage.getItem('tearsCount');
    if (!tears) {
        tears = '34'; // funny default start
        localStorage.setItem('tearsCount', tears);
    }
    document.getElementById('tearsCounter').textContent = `${tears} 방울`;

    function updateCounters() {
        const timeNow = Date.now();

        // 1. Holiday Countdown update
        const holidayDiff = holidayTarget.getTime() - timeNow;
        const countdownEl = document.getElementById('holidayCountdown');
        if (holidayDiff <= 0) {
            countdownEl.textContent = "00:00:00:00";
            countdownEl.nextElementSibling.textContent = "연휴가 끝났습니다... 다 같이 지옥으로.";
        } else {
            const days = Math.floor(holidayDiff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((holidayDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const mins = Math.floor((holidayDiff % (1000 * 60 * 60)) / (1000 * 60));
            const secs = Math.floor((holidayDiff % (1000 * 60)) / 1000);
            
            const pad = (n) => String(n).padStart(2, '0');
            countdownEl.textContent = `${pad(days)}:${pad(hours)}:${pad(mins)}:${pad(secs)}`;
        }

        // 2. Work duration update
        const workDiff = timeNow - shiftStart;
        const workEl = document.getElementById('workDuration');
        const wHours = Math.floor(workDiff / (1000 * 60 * 60));
        const wMins = Math.floor((workDiff % (1000 * 60 * 60)) / (1000 * 60));
        const wSecs = Math.floor((workDiff % (1000 * 60)) / 1000);
        
        const pad = (n) => String(n).padStart(2, '0');
        workEl.textContent = `${pad(wHours)}:${pad(wMins)}:${pad(wSecs)}`;

        // Sarcastic sub-label changing based on how long worked
        const subLabel = workEl.nextElementSibling;
        if (wHours < 4) {
            subLabel.textContent = "아직은 버틸 만한 강제 노동 시간";
        } else if (wHours < 8) {
            subLabel.textContent = "슬슬 한계가 옵니다. 집에 갈까요?";
        } else if (wHours < 12) {
            subLabel.textContent = "부장님이 악마로 보이기 시작합니다";
        } else {
            subLabel.textContent = "영혼 탈곡 완료. 퇴사 원서 작성 중...";
        }
    }

    updateCounters();
    setInterval(updateCounters, 1000);

    // Auto-leak tears slowly (simulating passive crying)
    setInterval(() => {
        // Only if page is active
        if (document.visibilityState === 'visible') {
            audio.incrementTears();
        }
    }, 4500);
}


// --- Keyboard Smasher Panel ---
const smasherTarget = document.getElementById('smasherTarget');
const smasherPlaceholder = document.getElementById('smasherPlaceholder');
const particleContainer = document.getElementById('particleContainer');
const rageFill = document.getElementById('rageFill');
const ragePercent = document.getElementById('ragePercent');
const btnResetRage = document.getElementById('btnResetRage');
const glitchOverlay = document.getElementById('glitchOverlay');
const rageVignette = document.getElementById('rageVignette');

let rageLevel = 0;
let lastTypingTime = 0;

const ragePhrases = [
    "집에 갈래!!!", "월요일도 출근이라니", "왜 나만 일해?!", "남들은 캠핑 가는데...",
    "부장님 저 마음에 안 들죠", "노동청 신고 각", "내 주말 돌려줘!", "퇴사한다 진짜",
    "식빵!!!!!!!!!", "아니 진짜로", "살려줘", "지옥의 월요일", "커피 수액 시급함",
    "돈 벌기 개힘드네", "왜 출근?", "주 7일 근무냐?", "멘탈 폭발 직전", "과로사 직전",
    "월급도둑 될거다", "노동 착취", "내 황금 주말...", "월화수목금금금", "노예의 삶"
];

// Screen Shake Trigger
function triggerShake(duration = 150) {
    document.body.classList.add('shake-element');
    setTimeout(() => {
        document.body.classList.remove('shake-element');
    }, duration);
}

// Red Flash Overlay Trigger
function triggerRedFlash() {
    glitchOverlay.classList.add('red-flash');
    setTimeout(() => {
        glitchOverlay.classList.remove('red-flash');
    }, 150);
}

// Spawn floating rage phrase
function spawnRageWord(e) {
    const word = document.createElement('div');
    word.className = 'floating-word';
    word.textContent = ragePhrases[Math.floor(Math.random() * ragePhrases.length)];
    
    // Choose coordinate inside target area
    const rect = smasherTarget.getBoundingClientRect();
    const x = Math.random() * rect.width;
    const y = Math.random() * rect.height;
    
    word.style.left = `${x}px`;
    word.style.top = `${y}px`;
    
    // Random directions for animation
    const rot = (Math.random() * 30 - 15) + 'deg';
    const dx = (Math.random() * 200 - 100) + 'px';
    
    word.style.setProperty('--rot', rot);
    word.style.setProperty('--dx', dx);
    
    // Set custom style
    const size = (0.8 + Math.random() * 0.8) + 'rem';
    word.style.fontSize = size;
    
    // Colors depending on rage status
    if (rageLevel > 80) {
        word.style.color = '#ff2a5f';
        word.style.textShadow = '0 0 8px rgba(255, 42, 95, 0.8)';
        word.style.fontWeight = '900';
    } else if (rageLevel > 50) {
        word.style.color = '#ff9f1c';
    } else {
        word.style.color = '#00f0ff';
    }

    particleContainer.appendChild(word);
    
    // Auto cleanup
    setTimeout(() => {
        word.remove();
    }, 800);
}

// Handle typing smashes
smasherTarget.addEventListener('keydown', (e) => {
    e.preventDefault(); // Stop normal key input
    
    audio.init();
    audio.playClack();
    audio.incrementTears();
    
    // Hide placeholder
    smasherPlaceholder.style.opacity = '0.05';
    
    // Calculate typing speed/interval to increase rage
    const now = Date.now();
    const speedBonus = (now - lastTypingTime < 250) ? 2.5 : 1.0;
    lastTypingTime = now;
    
    // Update Rage Level
    rageLevel = Math.min(100, rageLevel + speedBonus);
    updateRageUI();
    
    // Dynamic effects based on current rage
    if (rageLevel > 85) {
        triggerShake(200);
        triggerRedFlash();
        if (Math.random() < 0.2) {
            audio.playShotgun();
        }
    } else if (rageLevel > 50) {
        triggerShake(100);
        if (Math.random() < 0.08) {
            audio.playSigh();
        }
    }
    
    // Spawn float text
    spawnRageWord(e);
});

function updateRageUI() {
    rageFill.style.width = `${rageLevel}%`;
    ragePercent.textContent = `${Math.round(rageLevel)}%`;
    
    // Vignette opacity based on rage level
    rageVignette.style.boxShadow = `inset 0 0 100px rgba(255, 42, 95, ${rageLevel / 100 * 0.75})`;
    
    // Check for Burnout Overload
    if (rageLevel >= 100) {
        ragePercent.innerHTML = `<span class="text-neon-red blink">BURNOUT OVERLIMIT!</span>`;
        smasherTarget.style.borderColor = 'var(--neon-red)';
        smasherTarget.style.animation = 'screenShake 0.1s linear infinite';
        
        // Sarcastic sound blast
        audio.playShotgun();
        audio.playGlass();
        triggerShake(500);
        
        // Spawn extra particles
        for(let i=0; i<15; i++) {
            setTimeout(() => spawnRageWord(), i*50);
        }
        
        // Sarcastic notification prompt
        setTimeout(() => {
            alert("⚠️ 경고: 극심한 분노 임계치 도달! ⚠️\n잠시 부장님의 눈치를 본 뒤 다시 샷건을 날리십시오.");
            rageLevel = 90; // slightly step down
            smasherTarget.style.animation = 'none';
            smasherTarget.style.borderColor = 'rgba(255, 42, 95, 0.3)';
            updateRageUI();
        }, 550);
    }
}

// Reset rage
btnResetRage.addEventListener('click', () => {
    rageLevel = 0;
    updateRageUI();
    smasherPlaceholder.style.opacity = '0.8';
    smasherTarget.style.borderColor = 'rgba(255, 42, 95, 0.2)';
    smasherTarget.style.animation = 'none';
});

// Cool down rage level slowly over time
setInterval(() => {
    if (Date.now() - lastTypingTime > 1500 && rageLevel > 0) {
        rageLevel = Math.max(0, rageLevel - 3);
        updateRageUI();
    }
}, 1000);


// --- Escape the Office Mini Game ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gameOverlay = document.getElementById('gameOverlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayDesc = document.getElementById('overlayDesc');
const btnStartGame = document.getElementById('btnStartGame');
const gameSanityFill = document.getElementById('gameSanityFill');
const gameScoreEl = document.getElementById('gameScore');
const highScoreEl = document.getElementById('highScore');

// Game state variables
let gameActive = false;
let score = 0;
let highScore = parseInt(localStorage.getItem('officeGameHighScore') || '0', 10);
highScoreEl.textContent = highScore;
let sanity = 100;
let playerX = 180;
const playerWidth = 35;
const playerHeight = 35;
const playerSpeed = 6;
let keys = {};

// Falling obstacles and collectibles
let gameObjects = [];
let spawnTimer = 0;
let difficultyFactor = 1.0;

// Object types
const DANGERS = [
    { text: '📊', label: '보고서', damage: 15, speed: 2.2, color: '#ff2a5f' },
    { text: '💬', label: '슬랙 호출', damage: 20, speed: 2.8, color: '#ff2a5f' },
    { text: '📧', label: '긴급 메일', damage: 15, speed: 2.5, color: '#ff2a5f' },
    { text: '👴', label: '부장님', damage: 35, speed: 3.5, color: '#ff4c00' } // fast boss
];

const POWERUPS = [
    { text: '☕', label: '아메리카노', heal: 25, scoreBonus: 10, speed: 1.8, color: '#00f0ff' },
    { text: '💵', label: '야근수당', heal: 0, scoreBonus: 50, speed: 2.0, color: '#ffdf00' },
    { text: '🚪', label: '퇴근문', heal: 50, scoreBonus: 100, speed: 1.5, color: '#00ff66' }
];

// Event Listeners for Keyboard
window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) {
        keys[e.code] = true;
        // Prevent window scroll
        e.preventDefault();
    }
});

window.addEventListener('keyup', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) {
        keys[e.code] = false;
    }
});

// Mobile button listeners
const btnMoveLeft = document.getElementById('btnMoveLeft');
const btnMoveRight = document.getElementById('btnMoveRight');

btnMoveLeft.addEventListener('mousedown', () => { keys['ArrowLeft'] = true; });
btnMoveLeft.addEventListener('mouseup', () => { keys['ArrowLeft'] = false; });
btnMoveLeft.addEventListener('touchstart', (e) => { e.preventDefault(); keys['ArrowLeft'] = true; });
btnMoveLeft.addEventListener('touchend', () => { keys['ArrowLeft'] = false; });

btnMoveRight.addEventListener('mousedown', () => { keys['ArrowRight'] = true; });
btnMoveRight.addEventListener('mouseup', () => { keys['ArrowRight'] = false; });
btnMoveRight.addEventListener('touchstart', (e) => { e.preventDefault(); keys['ArrowRight'] = true; });
btnMoveRight.addEventListener('touchend', () => { keys['ArrowRight'] = false; });

// Start game
btnStartGame.addEventListener('click', () => {
    audio.init();
    startGame();
});

function startGame() {
    gameObjects = [];
    score = 0;
    sanity = 100;
    playerX = canvas.width / 2 - playerWidth / 2;
    difficultyFactor = 1.0;
    spawnTimer = 0;
    
    gameActive = true;
    gameOverlay.classList.add('hidden');
    
    // Reset UI
    gameScoreEl.textContent = '0';
    gameSanityFill.style.width = '100%';
    gameSanityFill.style.backgroundColor = 'var(--neon-blue)';
    
    // Play sound check
    audio.playSlack();

    // Start loop
    requestAnimationFrame(gameLoop);
}

function gameOver() {
    gameActive = false;
    gameOverlay.classList.remove('hidden');
    overlayTitle.textContent = "야근 확정... (Game Over)";
    overlayTitle.style.color = "var(--neon-red)";
    overlayTitle.style.textShadow = "0 0 10px var(--neon-red-glow)";
    
    let comment = "정신력이 바닥나 야근의 늪에 빠졌습니다.";
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('officeGameHighScore', highScore);
        highScoreEl.textContent = highScore;
        comment += " 🎉 최고 기록 경신!";
    }
    
    overlayDesc.innerHTML = `생존 시간(점수): <span class="text-neon-yellow" style="font-size: 1.2rem; font-weight: 800">${score}점</span><br>${comment}`;
    btnStartGame.textContent = "다시 탈출 시도";
}

// Game Loop
function gameLoop() {
    if (!gameActive) return;

    // Clear Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update Difficulty over time
    difficultyFactor += 0.0003;

    // 1. Move Player
    if (keys['ArrowLeft'] || keys['KeyA']) {
        playerX = Math.max(0, playerX - playerSpeed);
    }
    if (keys['ArrowRight'] || keys['KeyD']) {
        playerX = Math.min(canvas.width - playerWidth, playerX + playerSpeed);
    }

    // 2. Spawn Objects
    spawnTimer++;
    // Spawn interval decreases as difficulty increases
    const spawnInterval = Math.max(18, 45 - Math.floor(difficultyFactor * 8));
    if (spawnTimer >= spawnInterval) {
        spawnTimer = 0;
        
        const isPowerup = Math.random() < 0.25; // 25% chance of item
        let objType;
        if (isPowerup) {
            objType = POWERUPS[Math.floor(Math.random() * POWERUPS.length)];
        } else {
            objType = DANGERS[Math.floor(Math.random() * DANGERS.length)];
        }

        gameObjects.push({
            x: Math.random() * (canvas.width - 30),
            y: -30,
            width: 28,
            height: 28,
            text: objType.text,
            speed: objType.speed * difficultyFactor,
            type: isPowerup ? 'powerup' : 'danger',
            meta: objType
        });
    }

    // 3. Update & Draw Objects
    for (let i = gameObjects.length - 1; i >= 0; i--) {
        const obj = gameObjects[i];
        obj.y += obj.speed;

        // Draw Object
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(obj.text, obj.x + obj.width / 2, obj.y + obj.height / 2);

        // Check Out of Bounds
        if (obj.y > canvas.height) {
            gameObjects.splice(i, 1);
            if (obj.type === 'danger') {
                // Score increases slightly by dodging tasks
                score += 5;
                gameScoreEl.textContent = score;
            }
            continue;
        }

        // Check Collision with Player
        if (
            playerX < obj.x + obj.width &&
            playerX + playerWidth > obj.x &&
            canvas.height - 45 < obj.y + obj.height &&
            canvas.height - 45 + playerHeight > obj.y
        ) {
            // Collision triggered!
            gameObjects.splice(i, 1);
            
            if (obj.type === 'danger') {
                sanity = Math.max(0, sanity - obj.meta.damage);
                audio.playShotgun();
                triggerShake(200);
                audio.incrementTears();
                
                // Show floating warning text on screen
                const rect = canvas.getBoundingClientRect();
                const floatX = obj.x + rect.left;
                
                // Flash canvas background red briefly
                ctx.fillStyle = 'rgba(255, 42, 95, 0.15)';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            } else {
                // Powerup collected
                sanity = Math.min(100, sanity + obj.meta.heal);
                score += obj.meta.scoreBonus;
                gameScoreEl.textContent = score;
                audio.playSlack(); // sweet chime
            }

            // Update sanity UI
            gameSanityFill.style.width = `${sanity}%`;
            if (sanity < 30) {
                gameSanityFill.style.backgroundColor = 'var(--neon-red)';
            } else if (sanity < 60) {
                gameSanityFill.style.backgroundColor = 'var(--neon-yellow)';
            } else {
                gameSanityFill.style.backgroundColor = 'var(--neon-blue)';
            }

            if (sanity <= 0) {
                gameOver();
                return;
            }
        }
    }

    // Draw Player (Tired Dev Face / Emoji)
    let playerEmoji = '🏃‍♂️';
    if (sanity < 30) playerEmoji = '🥵';
    else if (sanity < 60) playerEmoji = '🥱';
    
    ctx.font = '32px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(playerEmoji, playerX + playerWidth / 2, canvas.height - 25);

    // Draw Ground Line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height - 5);
    ctx.lineTo(canvas.width, canvas.height - 5);
    ctx.stroke();

    requestAnimationFrame(gameLoop);
}

// Initialize components when DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
    initTimers();
});
