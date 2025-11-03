// Sistema do Jogador - CyberStrike 3D
class Player {
    constructor() {
        this.mesh = null;
        this.weapon = null;
        this.health = 100;
        this.maxHealth = 100;
        this.ammo = 100;
        this.maxAmmo = 100;
        this.score = 0;
        
        this.movement = {
            velocity: new THREE.Vector3(0, 0, 0),
            speed: 8,
            jumpForce: 12,
            isGrounded: false,
            isJumping: false
        };
        
        this.combat = {
            currentWeapon: 'laser',
            fireRate: 0.1,
            lastFireTime: 0,
            isFiring: false,
            damage: 25
        };
        
        this.abilities = {
            dash: {
                cooldown: 3000,
                lastUse: 0,
                distance: 15,
                duration: 200
            },
            shield: {
                cooldown: 10000,
                lastUse: 0,
                duration: 3000,
                active: false
            }
        };
        
        this.position = new THREE.Vector3(0, 2, 0);
        this.rotation = new THREE.Euler(0, 0, 0);
        
        this.init();
    }
    
    init() {
        this.createMesh();
        this.createWeapon();
        this.setupPhysics();
        this.setupControls();
        
        console.log('Jogador inicializado');
    }
    
    createMesh() {
        // Criar corpo do jogador (personagem cyberpunk)
        const group = new THREE.Group();
        
        // Corpo principal
        const bodyGeometry = new THREE.CylinderGeometry(0.8, 1, 2.5, 8);
        const bodyMaterial = new THREE.MeshPhongMaterial({
            color: 0x2a2a3a,
            emissive: 0x004040,
            shininess: 100
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 1.25;
        body.castShadow = true;
        group.add(body);
        
        // Cabeça
        const headGeometry = new THREE.SphereGeometry(0.6, 16, 16);
        const headMaterial = new THREE.MeshPhongMaterial({
            color: 0x3a3a4a,
            emissive: 0x002040
        });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.y = 3;
        head.castShadow = true;
        group.add(head);
        
        // Visor neon
        const visorGeometry = new THREE.RingGeometry(0.5, 0.7, 8);
        const visorMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        const visor = new THREE.Mesh(visorGeometry, visorMaterial);
        visor.position.y = 3.2;
        visor.rotation.x = Math.PI / 2;
        group.add(visor);
        
        // Braços
        const armGeometry = new THREE.CylinderGeometry(0.2, 0.3, 1.5, 6);
        const armMaterial = new THREE.MeshPhongMaterial({
            color: 0x2a2a3a,
            emissive: 0x004040
        });
        
        const leftArm = new THREE.Mesh(armGeometry, armMaterial);
        leftArm.position.set(-1.2, 1.8, 0);
        leftArm.rotation.z = Math.PI / 6;
        leftArm.castShadow = true;
        group.add(leftArm);
        
        const rightArm = new THREE.Mesh(armGeometry, armMaterial);
        rightArm.position.set(1.2, 1.8, 0);
        rightArm.rotation.z = -Math.PI / 6;
        rightArm.castShadow = true;
        group.add(rightArm);
        
        // Pernas
        const legGeometry = new THREE.CylinderGeometry(0.3, 0.4, 1.5, 6);
        const legMaterial = new THREE.MeshPhongMaterial({
            color: 0x1a1a2a,
            emissive: 0x002020
        });
        
        const leftLeg = new THREE.Mesh(legGeometry, legMaterial);
        leftLeg.position.set(-0.4, -0.75, 0);
        leftLeg.castShadow = true;
        group.add(leftLeg);
        
        const rightLeg = new THREE.Mesh(legGeometry, legMaterial);
        rightLeg.position.set(0.4, -0.75, 0);
        rightLeg.castShadow = true;
        group.add(rightLeg);
        
        // Adicionar detalhes neon
        this.addNeonDetails(group);
        
        group.position.copy(this.position);
        this.mesh = group;
        
        // Adicionar à cena
        if (window.gameRenderer && window.gameRenderer.scene) {
            window.gameRenderer.scene.add(this.mesh);
        }
    }
    
    addNeonDetails(group) {
        // Linhas de neon no corpo
        const neonGeometries = [
            new THREE.RingGeometry(0.85, 0.9, 8),
            new THREE.RingGeometry(0.85, 0.9, 8),
            new THREE.RingGeometry(0.85, 0.9, 8)
        ];
        
        const neonPositions = [1.5, 2, 2.5];
        const neonColors = [0x00ffff, 0xff0080, 0x8a2be2];
        
        neonGeometries.forEach((geometry, index) => {
            const material = new THREE.MeshBasicMaterial({
                color: neonColors[index],
                transparent: true,
                opacity: 0.8,
                side: THREE.DoubleSide
            });
            
            const neon = new THREE.Mesh(geometry, material);
            neon.position.y = neonPositions[index];
            neon.rotation.x = Math.PI / 2;
            group.add(neon);
        });
    }
    
    createWeapon() {
        const weaponGroup = new THREE.Group();
        
        // Arma laser principal
        const weaponGeometry = new THREE.BoxGeometry(0.2, 0.2, 2);
        const weaponMaterial = new THREE.MeshPhongMaterial({
            color: 0x3a3a4a,
            emissive: 0x002040,
            shininess: 200
        });
        
        const weapon = new THREE.Mesh(weaponGeometry, weaponMaterial);
        weapon.position.set(1.5, 2, 0);
        weapon.rotation.z = -Math.PI / 4;
        weapon.castShadow = true;
        weaponGroup.add(weapon);
        
        // Mira laser
        const laserGeometry = new THREE.CylinderGeometry(0.02, 0.02, 3);
        const laserMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ff00,
            transparent: true,
            opacity: 0.6
        });
        
        const laserSight = new THREE.Mesh(laserGeometry, laserMaterial);
        laserSight.position.set(1.5, 2, 1.5);
        laserSight.rotation.x = Math.PI / 2;
        weaponGroup.add(laserSight);
        
        // Efeito de brilho na ponta
        const muzzleGeometry = new THREE.SphereGeometry(0.1, 8, 8);
        const muzzleMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.8
        });
        
        const muzzle = new THREE.Mesh(muzzleGeometry, muzzleMaterial);
        muzzle.position.set(1.5, 2, 2);
        weaponGroup.add(muzzle);
        
        this.weapon = weaponGroup;
        this.mesh.add(this.weapon);
    }
    
    setupPhysics() {
        // Configurar física básica para colisões
        this.boundingBox = new THREE.Box3();
        this.boundingSphere = new THREE.Sphere(this.position, 1.5);
        
        // Velocidade e gravidade
        this.gravity = -20;
        this.groundLevel = 0;
    }
    
    setupControls() {
        // Controles serão gerenciados pelo sistema UI
        this.input = {
            moveX: 0,
            moveZ: 0,
            jump: false,
            fire: false,
            dash: false,
            special: false
        };
    }
    
    update(deltaTime) {
        this.handleInput(deltaTime);
        this.updatePhysics(deltaTime);
        this.updateCombat(deltaTime);
        this.updateAbilities(deltaTime);
        this.updateAnimation(deltaTime);
        
        // Atualizar posição do mesh
        if (this.mesh) {
            this.mesh.position.copy(this.position);
            this.mesh.rotation.copy(this.rotation);
        }
        
        // Atualizar bounding volumes
        this.updateBoundingVolumes();
    }
    
    handleInput(deltaTime) {
        const moveVector = new THREE.Vector3();
        
        // Movimento horizontal
        if (this.input.moveX !== 0 || this.input.moveZ !== 0) {
            moveVector.x = this.input.moveX;
            moveVector.z = this.input.moveZ;
            moveVector.normalize();
            
            // Aplicar velocidade
            moveVector.multiplyScalar(this.movement.speed * deltaTime);
            
            // Rotacionar de acordo com direção do movimento
            if (moveVector.length() > 0) {
                this.rotation.y = Math.atan2(moveVector.x, moveVector.z);
            }
        }
        
        // Aplicar movimento
        this.position.x += moveVector.x;
        this.position.z += moveVector.z;
        
        // Limitar área de jogo
        this.position.x = Math.max(-80, Math.min(80, this.position.x));
        this.position.z = Math.max(-80, Math.min(80, this.position.z));
        
        // Pulo
        if (this.input.jump && this.movement.isGrounded && !this.movement.isJumping) {
            this.jump();
        }
    }
    
    updatePhysics(deltaTime) {
        // Aplicar gravidade
        if (!this.movement.isGrounded) {
            this.movement.velocity.y += this.gravity * deltaTime;
        }
        
        // Atualizar posição Y
        this.position.y += this.movement.velocity.y * deltaTime;
        
        // Verificar colisão com o chão
        if (this.position.y <= this.groundLevel + 2) {
            this.position.y = this.groundLevel + 2;
            this.movement.velocity.y = 0;
            this.movement.isGrounded = true;
            this.movement.isJumping = false;
        } else {
            this.movement.isGrounded = false;
        }
        
        // Verificar colisão com plataformas
        this.checkPlatformCollisions();
    }
    
    checkPlatformCollisions() {
        // Verificar colisão com plataformas (simplificado)
        const platformPositions = [
            [-25, 5, -25], [25, 5, -25], [-25, 5, 25], [25, 5, 25],
            [0, 8, -15], [15, 8, 0], [-15, 8, 0], [0, 8, 15]
        ];
        
        platformPositions.forEach(platform => {
            const distance = Math.sqrt(
                Math.pow(this.position.x - platform[0], 2) +
                Math.pow(this.position.z - platform[2], 2)
            );
            
            if (distance < 3 && Math.abs(this.position.y - platform[1] - 2) < 1) {
                this.position.y = platform[1] + 2;
                this.movement.velocity.y = 0;
                this.movement.isGrounded = true;
            }
        });
    }
    
    updateCombat(deltaTime) {
        // Sistema de disparo
        if (this.input.fire && this.ammo > 0) {
            this.fire();
        }
        
        // Atualizar cooldowns
        this.combat.lastFireTime += deltaTime;
    }
    
    updateAbilities(deltaTime) {
        // Dash
        if (this.input.dash && this.canUseDash()) {
            this.dash();
        }
        
        // Escudo especial
        if (this.input.special && this.canUseShield()) {
            this.activateShield();
        }
        
        // Atualizar duração do escudo
        if (this.abilities.shield.active) {
            this.abilities.shield.duration -= deltaTime * 1000;
            if (this.abilities.shield.duration <= 0) {
                this.deactivateShield();
            }
        }
    }
    
    updateAnimation(deltaTime) {
        // Animações simples baseadas em estado
        if (this.mesh) {
            // Animação de caminhada
            if (this.input.moveX !== 0 || this.input.moveZ !== 0) {
                this.mesh.rotation.x = Math.sin(Date.now() * 0.01) * 0.05;
            }
            
            // Animação de recuo ao atirar
            if (this.combat.isFiring) {
                this.weapon.position.z = Math.sin(Date.now() * 0.05) * 0.1;
            }
        }
    }
    
    jump() {
        this.movement.velocity.y = this.movement.jumpForce;
        this.movement.isGrounded = false;
        this.movement.isJumping = true;
        
        // Efeito de partículas
        if (window.gameRenderer) {
            window.gameRenderer.createSparks(this.position.clone(), 10);
        }
    }
    
    fire() {
        const currentTime = Date.now();
        if (currentTime - this.combat.lastFireTime < this.combat.fireRate * 1000) {
            return;
        }
        
        this.combat.lastFireTime = currentTime;
        this.combat.isFiring = true;
        this.ammo = Math.max(0, this.ammo - 1);
        
        // Criar projétil
        this.createProjectile();
        
        // Efeito de muzzle flash
        if (window.gameRenderer) {
            const muzzlePosition = this.position.clone();
            muzzlePosition.x += Math.sin(this.rotation.y) * 2;
            muzzlePosition.z += Math.cos(this.rotation.y) * 2;
            muzzlePosition.y += 2;
            
            window.gameRenderer.createSparks(muzzlePosition, 5);
        }
        
        // Resetar estado de disparo após curto período
        setTimeout(() => {
            this.combat.isFiring = false;
        }, 100);
    }
    
    createProjectile() {
        const projectilePosition = this.position.clone();
        projectilePosition.x += Math.sin(this.rotation.y) * 2;
        projectilePosition.z += Math.cos(this.rotation.y) * 2;
        projectilePosition.y += 2;
        
        const projectile = new Projectile(
            projectilePosition,
            new THREE.Vector3(Math.sin(this.rotation.y), 0, Math.cos(this.rotation.y)),
            this.combat.damage
        );
        
        // Adicionar projétil ao sistema de jogo
        if (window.game && window.game.projectiles) {
            window.game.projectiles.push(projectile);
        }
    }
    
    dash() {
        const currentTime = Date.now();
        if (currentTime - this.abilities.dash.lastUse < this.abilities.dash.cooldown) {
            return;
        }
        
        this.abilities.dash.lastUse = currentTime;
        
        // Calcular direção do dash
        const direction = new THREE.Vector3(
            Math.sin(this.rotation.y),
            0,
            Math.cos(this.rotation.y)
        );
        
        // Aplicar dash
        this.position.x += direction.x * this.abilities.dash.distance;
        this.position.z += direction.z * this.abilities.dash.distance;
        
        // Efeito visual de dash
        if (window.gameRenderer) {
            window.gameRenderer.createExplosion(this.position.clone(), 0x00ffff);
        }
        
        // Invulnerabilidade temporária durante dash
        this.setInvulnerable(this.abilities.dash.duration);
    }
    
    activateShield() {
        const currentTime = Date.now();
        if (currentTime - this.abilities.shield.lastUse < this.abilities.shield.cooldown) {
            return;
        }
        
        this.abilities.shield.lastUse = currentTime;
        this.abilities.shield.active = true;
        this.abilities.shield.duration = 3000;
        
        // Criar visual do escudo
        this.createShieldVisual();
    }
    
    deactivateShield() {
        this.abilities.shield.active = false;
        this.removeShieldVisual();
    }
    
    createShieldVisual() {
        const shieldGeometry = new THREE.SphereGeometry(2, 16, 16);
        const shieldMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide
        });
        
        this.shieldMesh = new THREE.Mesh(shieldGeometry, shieldMaterial);
        this.shieldMesh.position.copy(this.position);
        this.mesh.add(this.shieldMesh);
    }
    
    removeShieldVisual() {
        if (this.shieldMesh) {
            this.mesh.remove(this.shieldMesh);
            this.shieldMesh = null;
        }
    }
    
    takeDamage(amount) {
        // Verificar escudo
        if (this.abilities.shield.active) {
            return;
        }
        
        // Verificar invulnerabilidade
        if (this.isInvulnerable) {
            return;
        }
        
        this.health = Math.max(0, this.health - amount);
        
        // Efeito visual de dano
        if (window.gameRenderer) {
            window.gameRenderer.createSparks(this.position.clone(), 15);
        }
        
        // Invulnerabilidade breve após tomar dano
        this.setInvulnerable(500);
        
        // Verificar morte
        if (this.health <= 0) {
            this.die();
        }
    }
    
    setInvulnerable(duration) {
        this.isInvulnerable = true;
        
        // Efeito visual de invulnerabilidade
        if (this.mesh) {
            this.mesh.traverse((child) => {
                if (child.isMesh) {
                    child.material.transparent = true;
                    child.material.opacity = 0.5;
                }
            });
        }
        
        setTimeout(() => {
            this.isInvulnerable = false;
            if (this.mesh) {
                this.mesh.traverse((child) => {
                    if (child.isMesh) {
                        child.material.opacity = 1;
                    }
                });
            }
        }, duration);
    }
    
    die() {
        // Efeito de explosão na morte
        if (window.gameRenderer) {
            window.gameRenderer.createExplosion(this.position.clone(), 0xff0080);
        }
        
        // Notificar sistema de jogo
        if (window.game) {
            window.game.gameOver();
        }
    }
    
    updateBoundingVolumes() {
        if (this.mesh) {
            this.boundingBox.setFromObject(this.mesh);
            this.boundingSphere.center.copy(this.position);
        }
    }
    
    // Métodos de utilidade
    canUseDash() {
        return Date.now() - this.abilities.dash.lastUse >= this.abilities.dash.cooldown;
    }
    
    canUseShield() {
        return Date.now() - this.abilities.shield.lastUse >= this.abilities.shield.cooldown;
    }
    
    addScore(points) {
        this.score += points;
        this.updateUI();
    }
    
    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
        this.updateUI();
    }
    
    addAmmo(amount) {
        this.ammo = Math.min(this.maxAmmo, this.ammo + amount);
        this.updateUI();
    }
    
    updateUI() {
        // Atualizar elementos da UI
        const healthFill = document.getElementById('healthFill');
        const ammoCounter = document.getElementById('ammoCounter');
        const scoreDisplay = document.getElementById('scoreDisplay');
        
        if (healthFill) {
            healthFill.style.width = `${(this.health / this.maxHealth) * 100}%`;
        }
        
        if (ammoCounter) {
            ammoCounter.textContent = this.ammo;
        }
        
        if (scoreDisplay) {
            scoreDisplay.textContent = this.score;
        }
    }
    
    setInput(input) {
        this.input = { ...this.input, ...input };
    }
}

// Classe para projéteis
class Projectile {
    constructor(position, direction, damage, speed = 50) {
        this.position = position.clone();
        this.velocity = direction.clone().multiplyScalar(speed);
        this.damage = damage;
        this.speed = speed;
        this.lifeTime = 3000; // 3 segundos
        this.createTime = Date.now();
        
        this.mesh = this.createMesh();
        this.boundingSphere = new THREE.Sphere(this.position, 0.3);
        
        // Adicionar à cena
        if (window.gameRenderer && window.gameRenderer.scene) {
            window.gameRenderer.scene.add(this.mesh);
        }
    }
    
    createMesh() {
        const geometry = new THREE.SphereGeometry(0.2, 8, 8);
        const material = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.8
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.copy(this.position);
        
        // Adicionar efeito de brilho
        const glowGeometry = new THREE.SphereGeometry(0.4, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.3
        });
        
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        mesh.add(glow);
        
        return mesh;
    }
    
    update(deltaTime) {
        // Atualizar posição
        this.position.add(this.velocity.clone().multiplyScalar(deltaTime));
        this.mesh.position.copy(this.position);
        
        // Atualizar bounding sphere
        this.boundingSphere.center.copy(this.position);
        
        // Verificar tempo de vida
        if (Date.now() - this.createTime > this.lifeTime) {
            this.destroy();
            return false;
        }
        
        // Verificar limites do mundo
        if (this.position.length() > 200) {
            this.destroy();
            return false;
        }
        
        return true;
    }
    
    destroy() {
        if (this.mesh && window.gameRenderer && window.gameRenderer.scene) {
            window.gameRenderer.scene.remove(this.mesh);
        }
        
        // Criar efeito de destruição
        if (window.gameRenderer) {
            window.gameRenderer.createSparks(this.position, 5);
        }
    }
    
    checkCollision(target) {
        if (target.boundingSphere) {
            return this.boundingSphere.intersectsSphere(target.boundingSphere);
        }
        return false;
    }
}

// Instância global do jogador
window.gamePlayer = null;

// Inicializar jogador quando o jogo começar
window.addEventListener('gameStart', () => {
    window.gamePlayer = new Player();
});