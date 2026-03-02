/* ============================================
   MAIN - Application Entry Point & Screen Manager
   ============================================ */

class Application {
    constructor() {
        this.currentScreen = null;
        this.gameEngine = null;
        this.screens = {
            intro: document.getElementById('introScreen'),
            game: document.getElementById('gameScreen'),
            final: document.getElementById('finalScreen')
        };

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.simulateLoading();
    }

    simulateLoading() {
        // Simulate resource loading
        const loadingScreen = document.getElementById('loadingScreen');
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            this.showIntroScreen();
        }, 2500);
    }

    setupEventListeners() {
        // Start button
        document.getElementById('startBtn').addEventListener('click', () => {
            this.startGame();
        });

        // Restart button
        document.getElementById('restartBtn').addEventListener('click', () => {
            this.resetGame();
        });

        // Settings button
        document.getElementById('settingsBtn').addEventListener('click', () => {
            this.toggleSettings();
        });

        // Particle toggle
        document.getElementById('particlesToggle')?.addEventListener('change', (e) => {
            if (gameParticles) gameParticles.setEnabled(e.target.checked);
            if (introParticles) introParticles.setEnabled(e.target.checked);
            if (finalParticles) finalParticles.setEnabled(e.target.checked);
        });

        // Game won event
        window.addEventListener('gameWon', () => {
            this.showFinalScreen();
        });

        // Close settings when clicking outside
        document.addEventListener('click', (e) => {
            const settingsMenu = document.getElementById('settingsMenu');
            const settingsBtn = document.getElementById('settingsBtn');
            if (!settingsMenu.classList.contains('hidden') && !e.target.closest('.settings-panel')) {
                settingsMenu.classList.add('hidden');
            }
        });
    }

    showIntroScreen() {
        this.hideAllScreens();
        this.screens.intro.classList.remove('hidden');
        this.currentScreen = 'intro';

        // Play intro music
        audioManager.playIntroMusic();

        // Emit particles for intro
        if (introParticles) {
            this.emitIntroParticles();
        }
    }

    emitIntroParticles() {
        // Create continuous particle emissions during intro
        const interval = setInterval(() => {
            if (this.currentScreen !== 'intro') {
                clearInterval(interval);
                return;
            }

            const x = Math.random() * window.innerWidth;
            const y = window.innerHeight;
            introParticles.emit(x, y, 5, {
                color: '#ff6b9d',
                maxLife: 3,
                speed: 2,
                gravity: -0.05
            });
        }, 300);
    }

    startGame() {
        this.hideAllScreens();
        this.screens.game.classList.remove('hidden');
        this.currentScreen = 'game';

        // keep playing current track; audioManager.playGameMusic() will only switch if different
        audioManager.playGameMusic();

        // Initialize game engine
        this.gameEngine = new GameEngine();

        // Hide tutorial after 15 seconds
        setTimeout(() => {
            const tutorial = document.getElementById('floatingTutorial');
            tutorial.style.opacity = '0';
            tutorial.style.pointerEvents = 'none';
        }, 15000);
    }

    showFinalScreen() {
        this.hideAllScreens();
        this.screens.final.classList.remove('hidden');
        this.currentScreen = 'final';

        // continue playing same track; final music will only start if it's different
        audioManager.playFinalMusic();

        // Show personal message after delay
        setTimeout(() => {
            const personalMsg = document.getElementById('personalMessage');
            personalMsg.classList.remove('hidden');
        }, 2000);

        // Emit final particles
        if (finalParticles) {
            this.emitFinalParticles();
        }
    }

    emitFinalParticles() {
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;

        const interval = setInterval(() => {
            if (this.currentScreen !== 'final') {
                clearInterval(interval);
                return;
            }

            // Emit stars
            finalParticles.emitStars(centerX, centerY, 10);

            // Emit explosion-like particles
            finalParticles.emitExplosion(centerX, centerY, 15, {
                color: '#ffd700',
                maxLife: 2,
                speed: 4
            });
        }, 500);
    }

    resetGame() {
        // Clear game engine
        if (this.gameEngine) {
            this.gameEngine = null;
        }

        // Reload page or restart
        this.showIntroScreen();
    }

    hideAllScreens() {
        Object.values(this.screens).forEach(screen => {
            screen.classList.add('hidden');
        });
    }

    toggleSettings() {
        const settingsMenu = document.getElementById('settingsMenu');
        settingsMenu.classList.toggle('hidden');
    }
}

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new Application();

    // Make it globally accessible for debugging
    window.app = app;
    window.audioManager = audioManager;

    // Prevent context menu on game canvas
    document.getElementById('gameCanvas').addEventListener('contextmenu', (e) => e.preventDefault());
});

// Prevent accidental page exit
window.addEventListener('beforeunload', (e) => {
    if (window.app?.currentScreen === 'game') {
        e.preventDefault();
        e.returnValue = '';
    }
});
