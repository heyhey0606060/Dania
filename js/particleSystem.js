/* ============================================
   PARTICLE SYSTEM - Visual Effects Engine
   ============================================ */

class Particle {
    constructor(x, y, options = {}) {
        this.x = x;
        this.y = y;
        this.vx = options.vx || (Math.random() - 0.5) * 4;
        this.vy = options.vy || (Math.random() - 0.5) * 4;
        this.ax = options.ax || 0;
        this.ay = options.ay || 0;
        this.life = options.life || 1;
        this.maxLife = options.maxLife || 1;
        this.size = options.size || Math.random() * 3 + 1;
        this.maxSize = this.size;
        this.color = options.color || `hsl(${Math.random() * 60 + 320}, 100%, 60%)`;
        this.decay = options.decay || 0.98;
    }

    update() {
        this.vx += this.ax;
        this.vy += this.ay;
        this.x += this.vx;
        this.y += this.vy;
        this.life -= 1 / this.maxLife;
        this.size = this.maxSize * Math.max(0, this.life);
        this.vy *= this.decay;
        this.vx *= this.decay;
    }

    draw(ctx) {
        ctx.globalAlpha = Math.max(0, this.life);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    isDead() {
        return this.life <= 0;
    }
}

class ParticleSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d', { alpha: true });
        this.particles = [];
        this.enabled = true;

        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        this.animate();
    }

    resizeCanvas() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    emit(x, y, count = 10, options = {}) {
        if (!this.enabled) return;

        for (let i = 0; i < count; i++) {
            const particle = new Particle(x, y, {
                maxLife: options.maxLife || 2,
                size: options.size || Math.random() * 3 + 1,
                color: options.color || this.getRandomColor(),
                vx: (Math.random() - 0.5) * (options.speed || 4),
                vy: (Math.random() - 0.5) * (options.speed || 4),
                ay: options.gravity || -0.1,
                decay: options.decay || 0.98
            });
            this.particles.push(particle);
        }
    }

    emitExplosion(x, y, count = 30, options = {}) {
        if (!this.enabled) return;

        const angle = 360 / count;
        for (let i = 0; i < count; i++) {
            const rad = (angle * i) * Math.PI / 180;
            const speed = options.speed || 6;
            const particle = new Particle(x, y, {
                maxLife: options.maxLife || 1.5,
                size: options.size || Math.random() * 4 + 2,
                color: options.color || this.getRandomColor(),
                vx: Math.cos(rad) * speed,
                vy: Math.sin(rad) * speed,
                decay: options.decay || 0.98
            });
            this.particles.push(particle);
        }
    }

    emitRain(x, y, count = 50, options = {}) {
        if (!this.enabled) return;

        for (let i = 0; i < count; i++) {
            const particle = new Particle(x + (Math.random() - 0.5) * 200, y - Math.random() * 100, {
                maxLife: options.maxLife || 3,
                size: options.size || Math.random() * 2 + 0.5,
                color: options.color || 'rgba(255, 255, 255, 0.8)',
                vx: (Math.random() - 0.5) * 2,
                vy: 2 + Math.random() * 2,
                decay: 0.995
            });
            this.particles.push(particle);
        }
    }

    emitHeartBeat(x, y, count = 15, color = '#ff6b9d') {
        if (!this.enabled) return;

        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 / count) * i;
            const speed = 3 + Math.random() * 2;
            const particle = new Particle(x, y, {
                maxLife: 1.5,
                size: Math.random() * 3 + 2,
                color: color,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                decay: 0.96
            });
            this.particles.push(particle);
        }
    }

    emitStars(x, y, count = 20, options = {}) {
        if (!this.enabled) return;

        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3 + 1;
            const particle = new Particle(x, y, {
                maxLife: options.maxLife || 2.5,
                size: Math.random() * 2 + 1,
                color: '#ffd700',
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                ay: 0.05,
                decay: 0.995
            });
            this.particles.push(particle);
        }
    }

    getRandomColor() {
        const colors = ['#ff6b9d', '#ffd700', '#ff69b4', '#ff1493', '#ffb6c1'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    clear() {
        this.particles = [];
    }

    animate() {
        if (!this.canvas) return;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.update();
            particle.draw(this.ctx);

            if (particle.isDead()) {
                this.particles.splice(i, 1);
            }
        }

        requestAnimationFrame(() => this.animate());
    }

    setEnabled(enabled) {
        this.enabled = enabled;
    }
}

// Create global particle systems
let introParticles, gameParticles, finalParticles;

document.addEventListener('DOMContentLoaded', () => {
    introParticles = new ParticleSystem('introParticles');
    gameParticles = new ParticleSystem('gameCanvas');
    finalParticles = new ParticleSystem('finalParticles');
});
