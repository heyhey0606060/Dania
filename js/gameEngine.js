/* ============================================
   GAME ENGINE - Core Game Logic
   ============================================ */

class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 40;
        this.vx = 0;
        this.vy = 0;
        this.speed = 5;
        this.friction = 0.85;
        this.angle = 0;
    }

    update() {
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.x += this.vx;
        this.y += this.vy;

        // Boundary check
        const padding = 30;
        if (this.x < padding) this.x = padding;
        if (this.x > window.innerWidth - padding) this.x = window.innerWidth - padding;
        if (this.y < padding) this.y = padding;
        if (this.y > window.innerHeight - padding) this.y = window.innerHeight - padding;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // Draw player as a glowing orb with heart
        ctx.fillStyle = '#ff6b9d';
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 2 + 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
        ctx.fill();

        // Draw heart symbol
        ctx.fillStyle = '#ff6b9d';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('♥', 0, 0);

        ctx.restore();
    }

    moveLeft() {
        this.vx = -this.speed;
    }

    moveRight() {
        this.vx = this.speed;
    }

    moveUp() {
        this.vy = -this.speed;
    }

    moveDown() {
        this.vy = this.speed;
    }

    distanceTo(x, y) {
        const dx = this.x - x;
        const dy = this.y - y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}

class Heart {
    constructor(x, y, id, data) {
        this.x = x;
        this.y = y;
        this.id = id;
        this.data = data;
        this.size = 30;
        this.pulse = 0;
        this.collected = false;
        this.hidden = data.hidden || false;
        this.difficulty = data.difficulty || 'normal'; // normal, medium, hard
        this.challengeProgress = 0;
        this.challengeType = data.challenge || null; // 'movement', 'timing', null
    }

    update() {
        this.pulse += 0.05;
        this.challengeProgress = Math.max(0, this.challengeProgress - 0.01);
    }

    draw(ctx, playerDistance = null) {
        ctx.save();

        // Pulse effect
        const scaleMultiplier = 1 + Math.sin(this.pulse) * 0.2;
        const drawSize = this.size * scaleMultiplier;

        ctx.translate(this.x, this.y);

        // Glow effect
        if (!this.hidden) {
            const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, drawSize * 1.5);
            gradient.addColorStop(0, 'rgba(255, 107, 157, 0.6)');
            gradient.addColorStop(0.7, 'rgba(255, 107, 157, 0.2)');
            gradient.addColorStop(1, 'rgba(255, 107, 157, 0)');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(0, 0, drawSize * 1.5, 0, Math.PI * 2);
            ctx.fill();
        }

        // Heart shape
        ctx.fillStyle = '#ff6b9d';
        this.drawHeart(ctx, 0, 0, drawSize);

        // Sparkles for hidden hearts
        if (this.hidden) {
            ctx.globalAlpha = 0.3;
            ctx.fillStyle = '#ffd700';
            for (let i = 0; i < 3; i++) {
                const sparkleAngle = (this.pulse + i) % (Math.PI * 2);
                const sparkleX = Math.cos(sparkleAngle) * (drawSize + 15);
                const sparkleY = Math.sin(sparkleAngle) * (drawSize + 15);
                ctx.beginPath();
                ctx.arc(sparkleX, sparkleY, 2, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        ctx.restore();
    }

    drawHeart(ctx, x, y, size) {
        ctx.beginPath();
        ctx.moveTo(x, y + size / 4);

        // Left curve
        ctx.bezierCurveTo(
            x - size / 2, y - size / 4,
            x - size / 2, y + size / 4,
            x, y + size / 2
        );

        // Right curve
        ctx.bezierCurveTo(
            x + size / 2, y + size / 4,
            x + size / 2, y - size / 4,
            x, y + size / 4
        );

        ctx.fill();
    }

    isNearPlayer(distance) {
        return distance < 100;
    }

    distanceTo(x, y) {
        const dx = this.x - x;
        const dy = this.y - y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    isCollected(player) {
        return player.distanceTo(this.x, this.y) < 50;
    }
}

class GameEngine {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();

        this.player = new Player(window.innerWidth / 2, window.innerHeight / 2);
        this.hearts = [];
        this.collectedHearts = 0;
        this.gameState = 'playing'; // playing, paused, won

        this.keys = {};
        this.touchInput = { x: 0, y: 0 };

        this.environmentColor = { r: 107, g: 96, b: 152 }; // Start color
        this.targetColor = { r: 192, g: 108, b: 132 };
        this.backgroundGradientPhase = 0;

        this.midwayTriggered = false;

        this.initHearts();
        this.setupInputs();
        this.animate();
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    initHearts() {
        const heartData = [
            { id: 0, title: '🌙 First Moment', message: 'The moment I first saw you Dania, everything changed. My heart knew before my mind did that you were special.', difficulty: 'normal', hidden: false },
            { id: 1, title: '💫 Your Smile', message: 'Your smile, ya zeyna te3i, has the power to light up my darkest days and make everything feel possible.', difficulty: 'normal', hidden: false },
           { id: 2, title: '👁️ Your Gaze', message: 'Just one look from you, Dania, and my world stands still. Your eyes are my favorite destination, ya zeyna te3i.', difficulty: 'normal', hidden: false },
            { id: 3, title: '🌸 Gentle Touch', message: 'When you hold my hand, the world feels perfect. Your touch is home to my heart.', difficulty: 'normal', hidden: false },
            { id: 4, title: '✨ Your Laughter', message: 'Your laughter, ya la3ziza, is my favorite sound in this universe. It fills my heart with pure joy.', difficulty: 'medium', hidden: false },
            { id: 5, title: '🌊 Waves of Love', message: 'Like waves on the shore, my love for you, Dania, is endless and grows stronger every day.', difficulty: 'medium', hidden: true },
            { id: 6, title: '🌹 Promise', message: 'I promise to love you, cherish you, and never let you go, my little Dania. Forever is not long enough for us.', difficulty: 'medium', hidden: false },
            { id: 7, title: '🎆 Why I Love You', message: 'I love you, ya zeyna te3i, for all your perfections and imperfections. You are everything I never knew I needed.', difficulty: 'hard', hidden: true },
            { id: 8, title: '💎 Forever', message: 'With you Dania, forever is not enough. You are my eternity, my love, la3ziza te3i , my everything.', difficulty: 'hard', hidden: false }
        ];

        // Distribute hearts across screen
        const cols = 3;
        const rows = 3;
        const padding = 100;
        const colWidth = (window.innerWidth - padding * 2) / cols;
        const rowHeight = (window.innerHeight - padding * 2) / rows;

        heartData.forEach((data, index) => {
            const col = index % cols;
            const row = Math.floor(index / cols);
            const x = padding + colWidth * col + colWidth / 2 + (Math.random() - 0.5) * 50;
            const y = padding + rowHeight * row + rowHeight / 2 + (Math.random() - 0.5) * 50;
            this.hearts.push(new Heart(x, y, data.id, data));
        });
    }

    setupInputs() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });

        window.addEventListener('touchstart', (e) => {
            const touch = e.touches[0];
            this.touchInput.x = touch.clientX;
            this.touchInput.y = touch.clientY;
        });

        window.addEventListener('touchmove', (e) => {
            const touch = e.touches[0];
            this.touchInput.x = touch.clientX;
            this.touchInput.y = touch.clientY;
        });

        window.addEventListener('resize', () => this.resizeCanvas());
    }

    handleInput() {
        // Keyboard input
        if (this.keys['arrowup'] || this.keys['w']) this.player.moveUp();
        if (this.keys['arrowdown'] || this.keys['s']) this.player.moveDown();
        if (this.keys['arrowleft'] || this.keys['a']) this.player.moveLeft();
        if (this.keys['arrowright'] || this.keys['d']) this.player.moveRight();

        // Touch input
        if (this.touchInput.x > 0 && this.touchInput.y > 0) {
            const dx = this.touchInput.x - this.player.x;
            const dy = this.touchInput.y - this.player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > 10) {
                this.player.vx = (dx / distance) * this.player.speed;
                this.player.vy = (dy / distance) * this.player.speed;
            }
        }
    }

    updateEnvironment() {
        // Smoothly transition colors as hearts are collected
        const progress = this.collectedHearts / 9;
        this.environmentColor.r = 107 + (192 - 107) * progress;
        this.environmentColor.g = 96 + (108 - 96) * progress;
        this.environmentColor.b = 152 + (132 - 152) * progress;
    }

    checkHeartCollisions() {
        for (let heart of this.hearts) {
            if (heart.collected) continue;

            if (heart.isCollected(this.player)) {
                this.collectHeart(heart);
            }
        }
    }

    collectHeart(heart) {
        heart.collected = true;
        this.collectedHearts++;

        // Emit particles
        if (gameParticles) {
            gameParticles.emitExplosion(heart.x, heart.y, 30, {
                color: '#ff6b9d',
                maxLife: 1.5,
                speed: 8
            });
            gameParticles.emitStars(heart.x, heart.y, 20);
        }

        // Play sound
        audioManager.playHeartCollectSound();

        // Show message
        this.showHeartMessage(heart);

        // Update progress
        this.updateProgress();

        // Check for midway surprise
        if (this.collectedHearts === 5 && !this.midwayTriggered) {
            this.triggerMidwaySuprise();
        }

        // Vibration on mobile
        if (navigator.vibrate && document.getElementById('vibrationToggle')?.checked) {
            navigator.vibrate([200, 100, 200]);
        }
    }

    showHeartMessage(heart) {
        const messageEl = document.getElementById('heartMessage');
        document.getElementById('heartTitle').textContent = heart.data.title;
        document.getElementById('heartText').textContent = heart.data.message;

        // pause gameplay until message disappears
        const prevState = this.gameState;
        this.gameState = 'paused';

        messageEl.classList.remove('hidden');

        setTimeout(() => {
            messageEl.classList.add('hidden');
            this.gameState = prevState || 'playing';
        }, 8000);
    }

    triggerMidwaySuprise() {
        this.midwayTriggered = true;
        this.gameState = 'paused';
        audioManager.playSurpriseSound();

        const surpriseEl = document.getElementById('midwaySurprise');
        document.getElementById('surpriseTitle').textContent = 'Halfway There, Dania';
        document.getElementById('surpriseText').textContent = 'You\'ve collected half of our memories together, my litlle Dania... Keep going, just a little more. The best is yet to come. I love you, ya zeyna te3i, every single moment with you, ya la3ziza.';
        surpriseEl.classList.remove('hidden');

        setTimeout(() => {
            surpriseEl.classList.add('hidden');
            this.gameState = 'playing';
        }, 8000);
    }

    updateProgress() {
        const heartsCount = document.getElementById('heartsCount');
        heartsCount.textContent = `${this.collectedHearts}`;

        const progressFill = document.getElementById('progressFill');
        const progress = (this.collectedHearts / 9) * 100;
        progressFill.style.width = progress + '%';

        if (this.collectedHearts === 9) {
            // wait for the last heart message to fully display before ending
            // the game; showHeartMessage pauses for 8s so delay accordingly
            setTimeout(() => {
                // guard against multiple invocations
                if (this.gameState !== 'won') {
                    this.gameWon();
                }
            }, 8000);
        }
    }

    gameWon() {
        this.gameState = 'won';
        // music continues playing; if you want to stop use settings or reload
        // audioManager.fadeOutMusic(1000);
        setTimeout(() => {
            this.endGame();
        }, 500);
    }

    endGame() {
        // This will be called from main.js
        window.dispatchEvent(new CustomEvent('gameWon'));
    }

    drawBackground() {
        // Create dynamic gradient background
        const gradient = this.ctx.createLinearGradient(0, 0, window.innerWidth, window.innerHeight);

        this.backgroundGradientPhase += 0.005;
        const color1 = `rgb(${Math.floor(this.environmentColor.r)}, 
                              ${Math.floor(this.environmentColor.g)}, 
                              ${Math.floor(this.environmentColor.b)})`;

        const color2 = `rgb(${Math.floor(this.environmentColor.r * 0.8)}, 
                             ${Math.floor(this.environmentColor.g * 0.8)}, 
                             ${Math.floor(this.environmentColor.b * 0.8)})`;

        gradient.addColorStop(0, color1);
        gradient.addColorStop(1, color2);

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

        // Draw stars/particles background
        this.drawBackgroundElements();
    }

    drawBackgroundElements() {
        // Draw subtle moving background elements
        this.ctx.globalAlpha = 0.05;
        this.ctx.fillStyle = '#ffffff';

        for (let i = 0; i < 50; i++) {
            const x = (i * 150 + Date.now() * 0.01 * (i % 10)) % (window.innerWidth + 200) - 100;
            const y = (i * 100 + Math.sin(i)) * window.innerHeight / 50;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 1, 0, Math.PI * 2);
            this.ctx.fill();
        }

        this.ctx.globalAlpha = 1;
    }

    drawHearts() {
        for (let heart of this.hearts) {
            if (!heart.collected) {
                heart.update();
                const distance = this.player.distanceTo(heart.x, heart.y);
                heart.draw(this.ctx, distance);
            }
        }
    }

    animate() {
        // Clear and draw
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (this.gameState === 'playing') {
            this.handleInput();
            this.player.update();
            this.checkHeartCollisions();
            this.updateEnvironment();
        }

        // Draw everything
        this.drawBackground();
        this.drawHearts();
        this.player.draw(this.ctx);

        requestAnimationFrame(() => this.animate());
    }
}

// Create game engine on window load
let gameEngine;
window.addEventListener('DOMContentLoaded', () => {
    // gameEngine will be initialized by main.js
});
