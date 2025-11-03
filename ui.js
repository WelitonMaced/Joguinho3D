// Sistema de Interface e Controles Mobile - CyberStrike 3D
class UIController {
    constructor() {
        this.touchControls = {
            joystick: {
                active: false,
                center: { x: 0, y: 0 },
                position: { x: 0, y: 0 },
                radius: 40,
                maxDistance: 60,
                element: null,
                stick: null
            },
            buttons: {
                fire: { pressed: false, element: null },
                jump: { pressed: false, element: null },
                special: { pressed: false, element: null }
            },
            gestures: {
                lastTap: 0,
                doubleTapThreshold: 300,
                swipeThreshold: 50,
                lastSwipe: { x: 0, y: 0 }
            }
        };
        
        this.gameState = {
            paused: false,
            menuVisible: false,
            gameOver: false
        };
        
        this.hud = {
            healthBar: null,
            ammoCounter: null,
            scoreDisplay: null,
            comboDisplay: null
        };
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.setupHUD();
        this.setupTouchControls();
        this.setupMenuSystem();
        
        console.log('Sistema de UI inicializado');
    }
    
    setupEventListeners() {
        // Eventos de toque
        document.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
        document.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
        document.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });
        
        // Eventos de mouse (para desenvolvimento desktop)
        document.addEventListener('mousedown', this.handleMouseDown.bind(this));
        document.addEventListener('mousemove', this.handleMouseMove.bind(this));
        document.addEventListener('mouseup', this.handleMouseUp.bind(this));
        
        // Eventos de teclado
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
        document.addEventListener('keyup', this.handleKeyUp.bind(this));
        
        // Eventos de janela
        window.addEventListener('resize', this.handleResize.bind(this));
        window.addEventListener('orientationchange', this.handleOrientationChange.bind(this));
        
        // Botões do menu
        this.setupMenuButtons();
    }
    
    setupTouchControls() {
        // Referências aos elementos de controle
        this.touchControls.joystick.element = document.getElementById('joystickContainer');
        this.touchControls.joystick.stick = document.getElementById('joystickStick');
        this.touchControls.buttons.fire.element = document.getElementById('fireButton');
        this.touchControls.buttons.jump.element = document.getElementById('jumpButton');
        this.touchControls.buttons.special.element = document.getElementById('specialButton');
        
        // Calcular posição do joystick
        if (this.touchControls.joystick.element) {
            const rect = this.touchControls.joystick.element.getBoundingClientRect();
            this.touchControls.joystick.center = {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2
            };
        }
    }
    
    setupHUD() {
        this.hud.healthBar = document.getElementById('healthFill');
        this.hud.ammoCounter = document.getElementById('ammoCounter');
        this.hud.scoreDisplay = document.getElementById('scoreDisplay');
    }
    
    setupMenuButtons() {
        const startButton = document.getElementById('startButton');
        const restartButton = document.getElementById('restartButton');
        const menuButton = document.getElementById('menuButton');
        const settingsButton = document.getElementById('settingsButton');
        const aboutButton = document.getElementById('aboutButton');
        
        if (startButton) {
            startButton.addEventListener('click', () => this.startGame());
        }
        
        if (restartButton) {
            restartButton.addEventListener('click', () => this.restartGame());
        }
        
        if (menuButton) {
            menuButton.addEventListener('click', () => this.showMainMenu());
        }
        
        if (settingsButton) {
            settingsButton.addEventListener('click', () => this.showSettings());
        }
        
        if (aboutButton) {
            aboutButton.addEventListener('click', () => this.showAbout());
        }
    }
    
    handleTouchStart(event) {
        event.preventDefault();
        
        const touches = event.touches;
        
        for (let i = 0; i < touches.length; i++) {
            const touch = touches[i];
            const element = document.elementFromPoint(touch.clientX, touch.clientY);
            
            // Verificar se é o joystick
            if (this.isJoystickArea(touch.clientX, touch.clientY)) {
                this.touchControls.joystick.active = true;
                this.updateJoystick(touch.clientX, touch.clientY);
            }
            
            // Verificar botões de ação
            if (element) {
                this.handleButtonTouchStart(element);
            }
            
            // Detectar gestos
            this.detectGestures(touch);
        }
    }
    
    handleTouchMove(event) {
        event.preventDefault();
        
        const touches = event.touches;
        
        for (let i = 0; i < touches.length; i++) {
            const touch = touches[i];
            
            if (this.touchControls.joystick.active) {
                this.updateJoystick(touch.clientX, touch.clientY);
            }
        }
    }
    
    handleTouchEnd(event) {
        event.preventDefault();
        
        const touches = event.changedTouches;
        
        for (let i = 0; i < touches.length; i++) {
            const touch = touches[i];
            const element = document.elementFromPoint(touch.clientX, touch.clientY);
            
            // Resetar joystick
            if (this.touchControls.joystick.active) {
                this.resetJoystick();
                this.touchControls.joystick.active = false;
            }
            
            // Resetar botões
            if (element) {
                this.handleButtonTouchEnd(element);
            }
        }
    }
    
    handleMouseDown(event) {
        // Simular toque com mouse (para desenvolvimento)
        if (this.isJoystickArea(event.clientX, event.clientY)) {
            this.touchControls.joystick.active = true;
            this.updateJoystick(event.clientX, event.clientY);
        }
        
        const element = document.elementFromPoint(event.clientX, event.clientY);
        if (element) {
            this.handleButtonTouchStart(element);
        }
    }
    
    handleMouseMove(event) {
        if (this.touchControls.joystick.active) {
            this.updateJoystick(event.clientX, event.clientY);
        }
    }
    
    handleMouseUp(event) {
        if (this.touchControls.joystick.active) {
            this.resetJoystick();
            this.touchControls.joystick.active = false;
        }
        
        const element = document.elementFromPoint(event.clientX, event.clientY);
        if (element) {
            this.handleButtonTouchEnd(element);
        }
    }
    
    handleKeyDown(event) {
        // Controles de teclado para desenvolvimento
        const input = {};
        
        switch (event.key.toLowerCase()) {
            case 'w':
            case 'arrowup':
                input.moveZ = -1;
                break;
            case 's':
            case 'arrowdown':
                input.moveZ = 1;
                break;
            case 'a':
            case 'arrowleft':
                input.moveX = -1;
                break;
            case 'd':
            case 'arrowright':
                input.moveX = 1;
                break;
            case ' ':
                input.jump = true;
                break;
            case 'j':
            case 'enter':
                input.fire = true;
                break;
            case 'k':
                input.dash = true;
                break;
            case 'l':
                input.special = true;
                break;
        }
        
        if (window.gamePlayer) {
            window.gamePlayer.setInput(input);
        }
    }
    
    handleKeyUp(event) {
        const input = {};
        
        switch (event.key.toLowerCase()) {
            case 'w':
            case 'arrowup':
            case 's':
            case 'arrowdown':
                input.moveZ = 0;
                break;
            case 'a':
            case 'arrowleft':
            case 'd':
            case 'arrowright':
                input.moveX = 0;
                break;
            case ' ':
                input.jump = false;
                break;
            case 'j':
            case 'enter':
                input.fire = false;
                break;
            case 'k':
                input.dash = false;
                break;
            case 'l':
                input.special = false;
                break;
        }
        
        if (window.gamePlayer) {
            window.gamePlayer.setInput(input);
        }
    }
    
    isJoystickArea(x, y) {
        if (!this.touchControls.joystick.element) return false;
        
        const rect = this.touchControls.joystick.element.getBoundingClientRect();
        return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    }
    
    updateJoystick(clientX, clientY) {
        if (!this.touchControls.joystick.active) return;
        
        const center = this.touchControls.joystick.center;
        const deltaX = clientX - center.x;
        const deltaY = clientY - center.y;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        
        // Limitar distância máxima
        const maxDistance = this.touchControls.joystick.maxDistance;
        const limitedDistance = Math.min(distance, maxDistance);
        
        // Calcular posição limitada
        let limitedX = deltaX;
        let limitedY = deltaY;
        
        if (distance > maxDistance) {
            limitedX = (deltaX / distance) * maxDistance;
            limitedY = (deltaY / distance) * maxDistance;
        }
        
        // Atualizar posição do stick
        if (this.touchControls.joystick.stick) {
            this.touchControls.joystick.stick.style.transform = 
                `translate(${limitedX}px, ${limitedY}px)`;
        }
        
        // Calcular input normalizado
        const inputX = limitedX / maxDistance;
        const inputY = limitedY / maxDistance;
        
        // Aplicar deadzone
        const deadzone = 0.1;
        const magnitude = Math.sqrt(inputX * inputX + inputY * inputY);
        
        let finalInputX = 0;
        let finalInputZ = 0;
        
        if (magnitude > deadzone) {
            finalInputX = inputX;
            finalInputZ = inputY; // Y na tela é Z no mundo 3D
        }
        
        // Enviar input para o jogador
        if (window.gamePlayer) {
            window.gamePlayer.setInput({
                moveX: finalInputX,
                moveZ: finalInputZ
            });
        }
    }
    
    resetJoystick() {
        if (this.touchControls.joystick.stick) {
            this.touchControls.joystick.stick.style.transform = 'translate(0px, 0px)';
        }
        
        // Resetar input
        if (window.gamePlayer) {
            window.gamePlayer.setInput({
                moveX: 0,
                moveZ: 0
            });
        }
    }
    
    handleButtonTouchStart(element) {
        switch (element.id) {
            case 'fireButton':
                this.touchControls.buttons.fire.pressed = true;
                element.classList.add('active');
                if (window.gamePlayer) {
                    window.gamePlayer.setInput({ fire: true });
                }
                break;
            case 'jumpButton':
                this.touchControls.buttons.jump.pressed = true;
                element.classList.add('active');
                if (window.gamePlayer) {
                    window.gamePlayer.setInput({ jump: true });
                }
                break;
            case 'specialButton':
                this.touchControls.buttons.special.pressed = true;
                element.classList.add('active');
                if (window.gamePlayer) {
                    window.gamePlayer.setInput({ special: true });
                }
                break;
        }
    }
    
    handleButtonTouchEnd(element) {
        switch (element.id) {
            case 'fireButton':
                this.touchControls.buttons.fire.pressed = false;
                element.classList.remove('active');
                if (window.gamePlayer) {
                    window.gamePlayer.setInput({ fire: false });
                }
                break;
            case 'jumpButton':
                this.touchControls.buttons.jump.pressed = false;
                element.classList.remove('active');
                if (window.gamePlayer) {
                    window.gamePlayer.setInput({ jump: false });
                }
                break;
            case 'specialButton':
                this.touchControls.buttons.special.pressed = false;
                element.classList.remove('active');
                if (window.gamePlayer) {
                    window.gamePlayer.setInput({ special: false });
                }
                break;
        }
    }
    
    detectGestures(touch) {
        const currentTime = Date.now();
        
        // Detectar duplo toque para dash
        if (currentTime - this.touchControls.gestures.lastTap < this.touchControls.gestures.doubleTapThreshold) {
            if (window.gamePlayer) {
                window.gamePlayer.setInput({ dash: true });
            }
            
            // Resetar para evitar múltiplos dashs
            this.touchControls.gestures.lastTap = 0;
        } else {
            this.touchControls.gestures.lastTap = currentTime;
        }
        
        // Detectar swipe (implementação básica)
        const deltaX = touch.clientX - this.touchControls.gestures.lastSwipe.x;
        const deltaY = touch.clientY - this.touchControls.gestures.lastSwipe.y;
        
        if (Math.abs(deltaX) > this.touchControls.gestures.swipeThreshold ||
            Math.abs(deltaY) > this.touchControls.gestures.swipeThreshold) {
            // Swipe detectado - poderia ser usado para esquiva
            console.log('Swipe detected');
        }
        
        this.touchControls.gestures.lastSwipe = {
            x: touch.clientX,
            y: touch.clientY
        };
    }
    
    handleResize() {
        // Recalcular posição do joystick
        if (this.touchControls.joystick.element) {
            const rect = this.touchControls.joystick.element.getBoundingClientRect();
            this.touchControls.joystick.center = {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2
            };
        }
        
        // Ajustar UI para diferentes tamanhos de tela
        this.adjustUILayout();
    }
    
    handleOrientationChange() {
        // Ajustar UI para mudança de orientação
        setTimeout(() => {
            this.handleResize();
        }, 100);
    }
    
    adjustUILayout() {
        const isPortrait = window.innerHeight > window.innerWidth;
        
        // Ajustar tamanho dos controles baseado na orientação
        const controls = document.querySelector('.mobile-controls');
        if (controls) {
            if (isPortrait) {
                controls.style.bottom = '20px';
            } else {
                controls.style.bottom = '10px';
            }
        }
    }
    
    startGame() {
        // Esconder menu e iniciar jogo
        document.getElementById('menuScreen').style.display = 'none';
        this.gameState.menuVisible = false;
        
        // Inicializar jogador se ainda não existe
        if (!window.gamePlayer) {
            window.gamePlayer = new Player();
        }
        
        // Inicializar sistema de jogo
        if (!window.game) {
            window.game = new Game();
        }
        
        window.game.start();
        
        // Disparar evento de início do jogo
        window.dispatchEvent(new Event('gameStart'));
    }
    
    restartGame() {
        // Resetar estado do jogo
        this.gameState.gameOver = false;
        document.getElementById('gameOverScreen').style.display = 'none';
        
        // Resetar jogador
        if (window.gamePlayer) {
            window.gamePlayer.health = window.gamePlayer.maxHealth;
            window.gamePlayer.ammo = window.gamePlayer.maxAmmo;
            window.gamePlayer.score = 0;
            window.gamePlayer.position.set(0, 2, 0);
        }
        
        // Resetar inimigos
        if (window.enemyManager) {
            window.enemyManager.enemies = [];
        }
        
        // Resetar projéteis
        if (window.weaponSystem) {
            window.weaponSystem.projectiles = [];
        }
        
        // Reiniciar jogo
        if (window.game) {
            window.game.start();
        }
    }
    
    showMainMenu() {
        document.getElementById('gameOverScreen').style.display = 'none';
        document.getElementById('menuScreen').style.display = 'flex';
        this.gameState.menuVisible = true;
        
        if (window.game) {
            window.game.pause();
        }
    }
    
    showSettings() {
        alert('Configurações - Em desenvolvimento');
    }
    
    showAbout() {
        alert('CyberStrike 3D v1.0\nDesenvolvido com Three.js\nMobile Action Game');
    }
    
    showGameOver(score) {
        this.gameState.gameOver = true;
        document.getElementById('gameOverScreen').style.display = 'flex';
        
        const finalScore = document.getElementById('finalScore');
        if (finalScore) {
            finalScore.textContent = `Pontuação Final: ${score}`;
        }
        
        if (window.game) {
            window.game.pause();
        }
    }
    
    update(deltaTime) {
        // Atualizar estado da UI
        if (window.gamePlayer) {
            this.updateHUD();
        }
        
        // Atualizar efeitos visuais da UI
        this.updateVisualEffects(deltaTime);
    }
    
    updateHUD() {
        if (!window.gamePlayer) return;
        
        // Atualizar barra de vida
        if (this.hud.healthBar) {
            const healthPercent = (window.gamePlayer.health / window.gamePlayer.maxHealth) * 100;
            this.hud.healthBar.style.width = `${healthPercent}%`;
            
            // Mudar cor baseado na vida
            if (healthPercent < 25) {
                this.hud.healthBar.style.background = 'linear-gradient(90deg, #ff0000 0%, #ff4040 100%)';
            } else if (healthPercent < 50) {
                this.hud.healthBar.style.background = 'linear-gradient(90deg, #ffff00 0%, #ffaa00 100%)';
            } else {
                this.hud.healthBar.style.background = 'linear-gradient(90deg, #00ffff 0%, #0080ff 100%)';
            }
        }
        
        // Atualizar munição
        if (this.hud.ammoCounter) {
            this.hud.ammoCounter.textContent = window.gamePlayer.ammo;
            
            // Piscar quando baixa
            if (window.gamePlayer.ammo < 20) {
                this.hud.ammoCounter.classList.add('pulse');
            } else {
                this.hud.ammoCounter.classList.remove('pulse');
            }
        }
        
        // Atualizar pontuação
        if (this.hud.scoreDisplay) {
            this.hud.scoreDisplay.textContent = window.gamePlayer.score;
        }
    }
    
    updateVisualEffects(deltaTime) {
        // Efeitos de brilho nos elementos da UI
        const glowingElements = document.querySelectorAll('.glow');
        glowingElements.forEach(element => {
            const time = Date.now() * 0.001;
            const intensity = 0.5 + Math.sin(time * 2) * 0.3;
            element.style.opacity = intensity;
        });
    }
    
    vibrate(pattern = [100]) {
        // Vibração para feedback tátil (quando suportado)
        if ('vibrate' in navigator) {
            navigator.vibrate(pattern);
        }
    }
    
    showNotification(message, duration = 3000) {
        // Criar notificação temporária
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 255, 255, 0.9);
            color: #000;
            padding: 20px;
            border-radius: 10px;
            font-weight: bold;
            z-index: 1000;
            pointer-events: none;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, duration);
    }
}

// Instância global do controlador de UI
window.uiController = new UIController();