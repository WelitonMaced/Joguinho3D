// Sistema Principal do Jogo - CyberStrike 3D
class Game {
    constructor() {
        this.isRunning = false;
        this.isPaused = false;
        this.lastTime = 0;
        this.deltaTime = 0;
        
        this.gameState = {
            currentLevel: 1,
            score: 0,
            wave: 1,
            enemiesKilled: 0,
            playTime: 0
        };
        
        this.systems = {
            renderer: null,
            player: null,
            enemies: null,
            weapons: null,
            ui: null
        };
        
        this.projectiles = [];
        this.effects = [];
        this.pickups = [];
        
        this.audioContext = null;
        this.backgroundMusic = null;
        
        this.init();
    }
    
    init() {
        console.log('Inicializando CyberStrike 3D...');
        
        // Inicializar sistema de áudio
        this.initAudio();
        
        // Verificar se os sistemas já foram inicializados
        if (window.gameRenderer) {
            this.systems.renderer = window.gameRenderer;
        }
        
        if (window.gamePlayer) {
            this.systems.player = window.gamePlayer;
        }
        
        if (window.enemyManager) {
            this.systems.enemies = window.enemyManager;
        }
        
        if (window.weaponSystem) {
            this.systems.weapons = window.weaponSystem;
        }
        
        if (window.uiController) {
            this.systems.ui = window.uiController;
        }
        
        // Configurar loop principal
        this.gameLoop = this.gameLoop.bind(this);
        
        console.log('Sistema principal inicializado');
    }
    
    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // Criar sons básicos com Web Audio API
            this.createAudioEffects();
            
            console.log('Sistema de áudio inicializado');
        } catch (error) {
            console.warn('Áudio não suportado:', error);
        }
    }
    
    createAudioEffects() {
        // Criar efeitos sonoros básicos
        this.sounds = {
            laser: this.createLaserSound(),
            explosion: this.createExplosionSound(),
            pickup: this.createPickupSound(),
            hit: this.createHitSound()
        };
    }
    
    createLaserSound() {
        return () => {
            if (!this.audioContext) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.1);
        };
    }
    
    createExplosionSound() {
        return () => {
            if (!this.audioContext) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();
            
            oscillator.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(100, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(50, this.audioContext.currentTime + 0.2);
            
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1000, this.audioContext.currentTime);
            
            gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.2);
        };
    }
    
    createPickupSound() {
        return () => {
            if (!this.audioContext) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(440, this.audioContext.currentTime);
            oscillator.frequency.setValueAtTime(554, this.audioContext.currentTime + 0.05);
            oscillator.frequency.setValueAtTime(659, this.audioContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.15);
        };
    }
    
    createHitSound() {
        return () => {
            if (!this.audioContext) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(150, this.audioContext.currentTime);
            oscillator.frequency.setValueAtTime(100, this.audioContext.currentTime + 0.05);
            
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.05);
        };
    }
    
    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.isPaused = false;
        this.lastTime = performance.now();
        
        console.log('Jogo iniciado');
        
        // Iniciar loop principal
        requestAnimationFrame(this.gameLoop);
        
        // Disparar evento de início
        window.dispatchEvent(new Event('gameStart'));
    }
    
    pause() {
        this.isPaused = true;
        console.log('Jogo pausado');
    }
    
    resume() {
        this.isPaused = false;
        this.lastTime = performance.now();
        console.log('Jogo retomado');
        
        requestAnimationFrame(this.gameLoop);
    }
    
    stop() {
        this.isRunning = false;
        this.isPaused = false;
        console.log('Jogo encerrado');
    }
    
    gameLoop(currentTime) {
        if (!this.isRunning) return;
        
        if (this.isPaused) {
            requestAnimationFrame(this.gameLoop);
            return;
        }
        
        // Calcular delta time
        this.deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;
        
        // Limitar delta time para evitar problemas quando a aba está inativa
        this.deltaTime = Math.min(this.deltaTime, 0.1);
        
        // Atualizar tempo de jogo
        this.gameState.playTime += this.deltaTime;
        
        try {
            // Atualizar todos os sistemas
            this.update();
            
            // Renderizar
            this.render();
            
        } catch (error) {
            console.error('Erro no loop principal:', error);
        }
        
        // Continuar loop
        requestAnimationFrame(this.gameLoop);
    }
    
    update() {
        // Atualizar jogador
        if (this.systems.player) {
            this.systems.player.update(this.deltaTime);
        }
        
        // Atualizar inimigos
        if (this.systems.enemies) {
            this.systems.enemies.update(this.deltaTime);
        }
        
        // Atualizar sistema de armas
        if (this.systems.weapons) {
            this.systems.weapons.update(this.deltaTime);
            
            // Verificar colisões entre projéteis e inimigos
            if (this.systems.enemies && this.systems.enemies.enemies.length > 0) {
                this.systems.enemies.checkProjectileCollisions(this.systems.weapons.projectiles);
            }
        }
        
        // Atualizar UI
        if (this.systems.ui) {
            this.systems.ui.update(this.deltaTime);
        }
        
        // Atualizar renderizador
        if (this.systems.renderer) {
            this.systems.renderer.update(this.deltaTime);
        }
        
        // Verificar condições de vitória/derrota
        this.checkGameConditions();
        
        // Spawnar pickups e power-ups
        this.updatePickups();
    }
    
    render() {
        if (this.systems.renderer) {
            this.systems.renderer.render();
        }
    }
    
    checkGameConditions() {
        // Verificar se o jogador morreu
        if (this.systems.player && this.systems.player.health <= 0) {
            this.gameOver();
        }
        
        // Verificar condições de vitória (por exemplo, atingir certa pontuação)
        if (this.systems.player && this.systems.player.score >= 10000) {
            this.victory();
        }
    }
    
    gameOver() {
        this.stop();
        
        console.log('Game Over');
        
        // Mostrar tela de game over
        if (this.systems.ui) {
            this.systems.ui.showGameOver(this.systems.player ? this.systems.player.score : 0);
        }
        
        // Tocar som de game over
        if (this.sounds && this.sounds.explosion) {
            this.sounds.explosion();
        }
    }
    
    victory() {
        this.stop();
        
        console.log('Vitória!');
        
        // Mostrar mensagem de vitória
        if (this.systems.ui) {
            this.systems.ui.showNotification('VITÓRIA!', 5000);
        }
        
        // Tocar som de vitória
        this.playVictorySound();
    }
    
    playVictorySound() {
        if (!this.audioContext) return;
        
        const notes = [523, 659, 784, 1047]; // E, G, B, C (acorde maior)
        let time = 0;
        
        notes.forEach((frequency, index) => {
            setTimeout(() => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
                oscillator.type = 'sine';
                
                gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
                
                oscillator.start(this.audioContext.currentTime);
                oscillator.stop(this.audioContext.currentTime + 0.5);
            }, time);
            
            time += 150;
        });
    }
    
    updatePickups() {
        // Sistema básico de spawn de pickups
        if (Math.random() < 0.001) { // 0.1% de chance por frame
            this.spawnPickup();
        }
    }
    
    spawnPickup() {
        const types = ['health', 'ammo', 'powerup'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        const position = new THREE.Vector3(
            (Math.random() - 0.5) * 100,
            2,
            (Math.random() - 0.5) * 100
        );
        
        const pickup = new Pickup(position, type);
        this.pickups.push(pickup);
    }
    
    fireWeapon() {
        if (!this.systems.player || !this.systems.weapons) return;
        
        const player = this.systems.player;
        const weaponSystem = this.systems.weapons;
        
        // Calcular posição e direção do tiro
        const position = player.position.clone();
        position.y += 2; // Altura da arma
        
        const direction = new THREE.Vector3(
            Math.sin(player.rotation.y),
            0,
            Math.cos(player.rotation.y)
        );
        
        // Disparar arma
        const fired = weaponSystem.fire(position, direction, player);
        
        if (fired && this.sounds && this.sounds.laser) {
            this.sounds.laser();
        }
        
        return fired;
    }
    
    addScore(points) {
        if (this.systems.player) {
            this.systems.player.addScore(points);
        }
    }
    
    getGameState() {
        return {
            ...this.gameState,
            player: this.systems.player ? {
                health: this.systems.player.health,
                ammo: this.systems.player.ammo,
                score: this.systems.player.score,
                position: this.systems.player.position.clone()
            } : null,
            enemies: this.systems.enemies ? this.systems.enemies.enemies.length : 0,
            projectiles: this.systems.weapons ? this.systems.weapons.projectiles.length : 0
        };
    }
}

// Classe para pickups
class Pickup {
    constructor(position, type) {
        this.position = position.clone();
        this.type = type;
        this.collected = false;
        
        this.value = this.getValue();
        this.createMesh();
        this.createBoundingVolume();
    }
    
    getValue() {
        const values = {
            health: 25,
            ammo: 50,
            powerup: 1
        };
        return values[this.type] || 0;
    }
    
    createMesh() {
        const colors = {
            health: 0x00ff00,
            ammo: 0x0080ff,
            powerup: 0xff00ff
        };
        
        const geometry = new THREE.SphereGeometry(0.5, 8, 8);
        const material = new THREE.MeshPhongMaterial({
            color: colors[this.type],
            emissive: colors[this.type],
            emissiveIntensity: 0.3,
            transparent: true,
            opacity: 0.8
        });
        
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(this.position);
        
        // Adicionar à cena
        if (window.gameRenderer && window.gameRenderer.scene) {
            window.gameRenderer.scene.add(this.mesh);
        }
        
        // Adicionar animação de rotação
        this.rotationSpeed = Math.random() * 0.05 + 0.02;
    }
    
    createBoundingVolume() {
        this.boundingSphere = new THREE.Sphere(this.position, 1);
    }
    
    update(deltaTime) {
        if (this.collected) return false;
        
        // Animação de rotação
        if (this.mesh) {
            this.mesh.rotation.y += this.rotationSpeed;
            this.mesh.position.y = this.position.y + Math.sin(Date.now() * 0.005) * 0.3;
        }
        
        // Verificar colisão com jogador
        if (window.gamePlayer && this.checkCollision(window.gamePlayer)) {
            this.collect();
            return false;
        }
        
        return true;
    }
    
    checkCollision(target) {
        if (target.boundingSphere) {
            return this.boundingSphere.intersectsSphere(target.boundingSphere);
        }
        return false;
    }
    
    collect() {
        this.collected = true;
        
        // Aplicar efeito ao jogador
        if (window.gamePlayer) {
            switch (this.type) {
                case 'health':
                    window.gamePlayer.heal(this.value);
                    break;
                case 'ammo':
                    window.gamePlayer.addAmmo(this.value);
                    break;
                case 'powerup':
                    // Ativar power-up temporário
                    this.activatePowerup();
                    break;
            }
        }
        
        // Efeito visual
        if (window.gameRenderer) {
            window.gameRenderer.createExplosion(this.position, 0x00ff00);
        }
        
        // Remover da cena
        if (this.mesh && window.gameRenderer && window.gameRenderer.scene) {
            window.gameRenderer.scene.remove(this.mesh);
        }
        
        // Tocar som
        if (window.game && window.game.sounds && window.game.sounds.pickup) {
            window.game.sounds.pickup();
        }
        
        // Mostrar notificação
        if (window.uiController) {
            window.uiController.showNotification(`${this.type.toUpperCase()} +${this.value}`);
        }
    }
    
    activatePowerup() {
        // Implementar diferentes tipos de power-ups
        const powerups = [
            () => {
                // Velocidade aumentada
                if (window.gamePlayer) {
                    const originalSpeed = window.gamePlayer.movement.speed;
                    window.gamePlayer.movement.speed *= 1.5;
                    
                    setTimeout(() => {
                        window.gamePlayer.movement.speed = originalSpeed;
                    }, 10000);
                }
            },
            () => {
                // Dano aumentado
                if (window.gamePlayer) {
                    window.gamePlayer.combat.damage *= 2;
                    
                    setTimeout(() => {
                        window.gamePlayer.combat.damage /= 2;
                    }, 15000);
                }
            },
            () => {
                // Invulnerabilidade
                if (window.gamePlayer) {
                    window.gamePlayer.setInvulnerable(5000);
                }
            }
        ];
        
        const randomPowerup = powerups[Math.floor(Math.random() * powerups.length)];
        randomPowerup();
    }
}

// Instância global do jogo
window.game = new Game();