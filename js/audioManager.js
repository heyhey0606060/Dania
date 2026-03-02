/* ============================================
   AUDIO MANAGER - Sound and Music Control
   ============================================ */

class AudioManager {
    constructor() {
        // Audio elements
        this.introMusic = document.getElementById('introMusic');
        this.gameMusic = document.getElementById('gameMusic');
        this.finalMusic = document.getElementById('finalMusic');
        this.heartCollectSound = document.getElementById('heartCollect');
        this.surpriseSound = document.getElementById('surprise');

        // Volume settings
        this.musicVolume = 0.7;
        this.sfxVolume = 1;

        // State
        this.currentTrack = null;
        this.isMuted = false;

        // promise that resolves when init has completed
        this.initPromise = this.init();
    }

    async init() {
        this.setupVolumeControls();
        this.setVolumes();

        // detect single background track by attempting to load candidate names
        const single = await this.findSingleMusic();
        if (single) {
            [this.introMusic, this.gameMusic, this.finalMusic].forEach(el => {
                el.src = single;
            });
        }
    }

    setupVolumeControls() {
        const musicVolumeControl = document.getElementById('musicVolume');
        const sfxVolumeControl = document.getElementById('sfxVolume');

        if (musicVolumeControl) {
            musicVolumeControl.addEventListener('input', (e) => {
                this.musicVolume = e.target.value / 100;
                this.setVolumes();
            });
        }

        if (sfxVolumeControl) {
            sfxVolumeControl.addEventListener('input', (e) => {
                this.sfxVolume = e.target.value / 100;
                this.setVolumes();
            });
        }
    }

    setVolumes() {
        this.introMusic.volume = this.musicVolume;
        this.gameMusic.volume = this.musicVolume;
        this.finalMusic.volume = this.musicVolume;
        this.heartCollectSound.volume = this.sfxVolume;
        this.surpriseSound.volume = this.sfxVolume;
    }

    playIntroMusic() {
        const doPlay = () => {
            if (this.currentTrack === this.introMusic && !this.introMusic.paused) return;
            this.stopAllMusic();
            this.currentTrack = this.introMusic;
            this.introMusic.currentTime = 0;
            this.introMusic.play().catch(err => console.log('Cannot play intro music:', err));
        };
        if (this.initPromise) {
            this.initPromise.then(doPlay);
        } else {
            doPlay();
        }
    }

    playGameMusic() {
        const doPlay = () => {
            if (this.currentTrack === this.gameMusic && !this.gameMusic.paused) return;
            this.stopAllMusic();
            this.currentTrack = this.gameMusic;
            this.gameMusic.currentTime = 0;
            this.gameMusic.play().catch(err => console.log('Cannot play game music:', err));
        };
        if (this.initPromise) {
            this.initPromise.then(doPlay);
        } else {
            doPlay();
        }
    }

    playFinalMusic() {
        const doPlay = () => {
            if (this.currentTrack === this.finalMusic && !this.finalMusic.paused) return;
            this.stopAllMusic();
            this.currentTrack = this.finalMusic;
            this.finalMusic.currentTime = 0;
            this.finalMusic.play().catch(err => console.log('Cannot play final music:', err));
        };
        if (this.initPromise) {
            this.initPromise.then(doPlay);
        } else {
            doPlay();
        }
    }

    playHeartCollectSound() {
        this.heartCollectSound.currentTime = 0;
        this.heartCollectSound.play().catch(err => console.log('Cannot play heart sound:', err));
    }

    playSurpriseSound() {
        this.surpriseSound.currentTime = 0;
        this.surpriseSound.play().catch(err => console.log('Cannot play surprise sound:', err));
    }

    stopAllMusic() {
        this.introMusic.pause();
        this.gameMusic.pause();
        this.finalMusic.pause();
    }

    pauseMusic() {
        if (this.currentTrack) {
            this.currentTrack.pause();
        }
    }

    // try to locate a single background music file
    async findSingleMusic() {
        // try loading each candidate via an Audio element (works over file://)
        const names = ['universal.mp3', 'background.mp3', 'bg.mp3', 'main.mp3', 'music.mp3'];
        for (const name of names) {
            const url = `assets/music/${name}`;
            const test = new Audio();
            test.src = url;
            try {
                await new Promise((resolve, reject) => {
                    const cleanup = () => {
                        test.removeEventListener('canplaythrough', onload);
                        test.removeEventListener('error', onerror);
                    };
                    const onload = () => { cleanup(); resolve(true); };
                    const onerror = () => { cleanup(); reject(); };
                    test.addEventListener('canplaythrough', onload);
                    test.addEventListener('error', onerror);
                });
                return url;
            } catch {
                // ignore
            }
        }
        return null;
    }

    resumeMusic() {
        if (this.currentTrack) {
            this.currentTrack.play().catch(err => console.log('Cannot resume music:', err));
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.isMuted) {
            this.setVolumes();
        } else {
            this.musicVolume = 0.7;
            this.sfxVolume = 1;
            this.setVolumes();
        }
        return this.isMuted;
    }

    fadeOutMusic(duration = 1000) {
        return new Promise((resolve) => {
            if (!this.currentTrack) {
                resolve();
                return;
            }

            const startVolume = this.currentTrack.volume;
            const startTime = Date.now();
            const interval = setInterval(() => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);
                this.currentTrack.volume = startVolume * (1 - progress);

                if (progress === 1) {
                    clearInterval(interval);
                    this.currentTrack.pause();
                    resolve();
                }
            }, 16);
        });
    }

    fadeInMusic(duration = 1000) {
        return new Promise((resolve) => {
            if (!this.currentTrack) {
                resolve();
                return;
            }

            const endVolume = this.musicVolume;
            this.currentTrack.volume = 0;
            this.currentTrack.play().catch(err => console.log('Cannot play music:', err));

            const startTime = Date.now();
            const interval = setInterval(() => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);
                this.currentTrack.volume = endVolume * progress;

                if (progress === 1) {
                    clearInterval(interval);
                    resolve();
                }
            }, 16);
        });
    }
}

// Create global audio manager instance
const audioManager = new AudioManager();
