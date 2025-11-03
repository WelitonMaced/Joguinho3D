// Sistema de Inimigos e IA - CyberStrike 3D
class EnemyManager {
    constructor() {
        this.enemies = [];
        this.spawnPoints = [];
        this.maxEnemies = 15;
        this.spawnRate = 2000; // ms entre spawns
        this.lastSpawnTime = 0;
        this.difficulty = 1;
        
        this.init();
    }
    
    init() {
        this.setupSpawnPoints();
        console.log('Sistema de inimigos inicializado');
    }
    
    setupSpawnPoints() {
        // Definir pontos de spawn ao redor do jogador
        this.spawnPoints = [
            { x: -60, z: -60, radius: 10 },
            { x: 60, z: -60, radius: 10 },
            { x: -60, z: 60, radius: 10 },
            { x: 60, z: 60, radius: 10 },
            { x: 0, z: -80, radius: 15 },
            { x: 80, z: 0, radius: 15 },
            { x: -80, z: 0, radius: 15 },
            { x: 0, z: 80, radius: 15 }
        ];
    }
    
    update(deltaTime) {
        // Atualizar todos os inimigos
        this.enemies.forEach(enemy => {
            enemy.update(deltaTime);
        });
        
        // Remover inimigos mortos
        this.enemies = this.enemies.filter(enemy => !enemy.isDead);
        
        // Spawnar novos inimigos
        this.handleSpawning();
        
        // Atualizar dificuldade
        this.updateDifficulty();
    }
    
    handleSpawning() {
        const currentTime = Date.now();
        
        if (currentTime - this.lastSpawnTime > this.spawnRate && 
            this.enemies.length < this.maxEnemies) {
            this.spawnEnemy();
            this.lastSpawnTime = currentTime;
        }
    }
    
    spawnEnemy() {
        const spawnPoint = this.spawnPoints[Math.floor(Math.random() * this.spawnPoints.length)];
        
        // Adicionar variação aleatória ao spawn
        const offsetX = (Math.random() - 0.5) * spawnPoint.radius;
        const offsetZ = (Math.random() - 0.5) * spawnPoint.radius;
        
        const position = new THREE.Vector3(
            spawnPoint.x + offsetX,
            2,
            spawnPoint.z + offsetZ
        );
        
        // Escolher tipo de inimigo baseado na dificuldade
        const enemyType = this.getRandomEnemyType();
        const enemy = new Enemy(position, enemyType, this.difficulty);
        
        this.enemies.push(enemy);
    }
    
    getRandomEnemyType() {
        const types = ['drone', 'soldier', 'heavy'];
        const weights = [0.5, 0.3, 0.2]; // Probabilidades
        
        const random = Math.random();
        let cumulative = 0;
        
        for (let i = 0; i < weights.length; i++) {
            cumulative += weights[i];
            if (random <= cumulative) {
                return types[i];
            }
        }
        
        return types[0];
    }
    
    updateDifficulty() {
        // Aumentar dificuldade baseado no score
        if (window.gamePlayer) {
            const newDifficulty = Math.floor(window.gamePlayer.score / 1000) + 1;
            this.difficulty = Math.min(newDifficulty, 10);
            
            // Ajustar spawn rate baseado na dificuldade
            this.spawnRate = Math.max(500, 2000 - (this.difficulty * 100));
        }
    }
    
    checkProjectileCollisions(projectiles) {
        projectiles.forEach((projectile, pIndex) => {
            this.enemies.forEach((enemy, eIndex) => {
                if (projectile.checkCollision(enemy)) {
                    enemy.takeDamage(projectile.damage);
                    
                    // Remover projétil
                    projectiles.splice(pIndex, 1);
                    projectile.destroy();
                    
                    // Adicionar score se inimigo morreu
                    if (enemy.isDead) {
                        window.gamePlayer.addScore(enemy.scoreValue);
                        
                        // Chance de dropar item
                        if (Math.random() < 0.3) {
                            this.dropItem(enemy.position);
                        }
                    }
                }
            });
        });
    }
    
    dropItem(position) {
        const itemTypes = ['health', 'ammo', 'powerup'];
        const itemType = itemTypes[Math.floor(Math.random() * itemTypes.length)];
        
        // Criar item (seria implementado no sistema de itens)
        console.log(`Item dropped: ${itemType} at ${position.x}, ${position.z}`);
    }
}

class Enemy {
    constructor(position, type, difficulty = 1) {
        this.position = position.clone();
        this.type = type;
        this.difficulty = difficulty;
        
        this.health = this.getBaseHealth() * difficulty;
        this.maxHealth = this.health;
        this.speed = this.getBaseSpeed() * (1 + difficulty * 0.1);
        this.damage = this.getBaseDamage() * difficulty;
        this.scoreValue = this.getScoreValue() * difficulty;
        
        this.isDead = false;
        this.isActive = false;
        
        this.ai = {
            state: 'patrol', // patrol, chase, attack, dead
            targetPosition: null,
            lastStateChange: Date.now(),
            detectionRange: this.getDetectionRange(),
            attackRange: this.getAttackRange(),
            lastAttackTime: 0,
            attackCooldown: this.getAttackCooldown()
        };
        
        this.mesh = null;
        this.createMesh();
        
        this.boundingSphere = new THREE.Sphere(this.position, this.getBoundingRadius());
    }
    
    getBaseHealth() {
        const healthTable = {
            drone: 30,
            soldier: 50,
            heavy: 100
        };
        return healthTable[this.type] || 30;
    }
    
    getBaseSpeed() {
        const speedTable = {
            drone: 8,
            soldier: 5,
            heavy: 3
        };
        return speedTable[this.type] || 5;
    }
    
    getBaseDamage() {
        const damageTable = {
            drone: 10,
            soldier: 15,
            heavy: 25
        };
        return damageTable[this.type] || 10;
    }
    
    getScoreValue() {
        const scoreTable = {
            drone: 50,
            soldier: 100,
            heavy: 200
        };
        return scoreTable[this.type] || 50;
    }
    
    getDetectionRange() {
        const rangeTable = {
            drone: 25,
            soldier: 20,
            heavy: 15
        };
        return rangeTable[this.type] || 20;
    }
    
    getAttackRange() {
        const rangeTable = {
            drone: 8,
            soldier: 5,
            heavy: 3
        };
        return rangeTable[this.type] || 5;
    }
    
    getAttackCooldown() {
        const cooldownTable = {
            drone: 1000,
            soldier: 1500,
            heavy: 2000
        };
        return cooldownTable[this.type] || 1000;
    }
    
    getBoundingRadius() {
        const radiusTable = {
            drone: 1,
            soldier: 1.2,
            heavy: 1.5
        };
        return radiusTable[this.type] || 1;
    }
    
    createMesh() {
        const group = new THREE.Group();
        
        switch (this.type) {
            case 'drone':
                this.createDroneMesh(group);
                break;
            case 'soldier':
                this.createSoldierMesh(group);
                break;
            case 'heavy':
                this.createHeavyMesh(group);
                break;
            default:
                this.createDroneMesh(group);
        }
        
        group.position.copy(this.position);
        this.mesh = group;
        
        // Adicionar à cena
        if (window.gameRenderer && window.gameRenderer.scene) {
            window.gameRenderer.scene.add(this.mesh);
        }
    }
    
    createDroneMesh(group) {
        // Corpo principal do drone
        const bodyGeometry = new THREE.SphereGeometry(0.8, 8, 6);
        const bodyMaterial = new THREE.MeshPhongMaterial({
            color: 0xff0080,
            emissive: 0x400020,
            shininess: 100
        });
        
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.castShadow = true;
        group.add(body);
        
        // Asas do drone
        const wingGeometry = new THREE.BoxGeometry(2, 0.2, 0.5);
        const wingMaterial = new THREE.MeshPhongMaterial({
            color: 0x800040,
            emissive: 0x200010
        });
        
        const leftWing = new THREE.Mesh(wingGeometry, wingMaterial);
        leftWing.position.set(-0.5, 0, 0);
        leftWing.rotation.z = Math.PI / 6;
        group.add(leftWing);
        
        const rightWing = new THREE.Mesh(wingGeometry, wingMaterial);
        rightWing.position.set(0.5, 0, 0);
        rightWing.rotation.z = -Math.PI / 6;
        group.add(rightWing);
        
        // Olhos/ sensores
        const eyeGeometry = new THREE.SphereGeometry(0.1, 8, 8);
        const eyeMaterial = new THREE.MeshBasicMaterial({
            color: 0xff0000,
            emissive: 0xff0000
        });
        
        const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        leftEye.position.set(-0.3, 0.2, 0.7);
        group.add(leftEye);
        
        const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        rightEye.position.set(0.3, 0.2, 0.7);
        group.add(rightEye);
        
        // Adicionar brilho
        const glowGeometry = new THREE.SphereGeometry(1.2, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xff0080,
            transparent: true,
            opacity: 0.2
        });
        
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        group.add(glow);
    }
    
    createSoldierMesh(group) {
        // Corpo do soldado
        const bodyGeometry = new THREE.CylinderGeometry(0.6, 0.8, 2, 8);
        const bodyMaterial = new THREE.MeshPhongMaterial({
            color: 0x4a4a5a,
            emissive: 0x202030
        });
        
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 1;
        body.castShadow = true;
        group.add(body);
        
        // Cabeça
        const headGeometry = new THREE.SphereGeometry(0.4, 8, 8);
        const headMaterial = new THREE.MeshPhongMaterial({
            color: 0x5a5a6a,
            emissive: 0x202030
        });
        
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.y = 2.2;
        head.castShadow = true;
        group.add(head);
        
        // Arma
        const weaponGeometry = new THREE.BoxGeometry(0.1, 0.1, 1.5);
        const weaponMaterial = new THREE.MeshPhongMaterial({
            color: 0x2a2a3a,
            emissive: 0x101010
        });
        
        const weapon = new THREE.Mesh(weaponGeometry, weaponMaterial);
        weapon.position.set(0.8, 1.5, 0);
        weapon.rotation.z = -Math.PI / 4;
        group.add(weapon);
        
        // Detalhes neon
        const neonGeometry = new THREE.RingGeometry(0.7, 0.75, 8);
        const neonMaterial = new THREE.MeshBasicMaterial({
            color: 0x8a2be2,
            transparent: true,
            opacity: 0.6,
            side: THREE.DoubleSide
        });
        
        const neon = new THREE.Mesh(neonGeometry, neonMaterial);
        neon.position.y = 1.5;
        neon.rotation.x = Math.PI / 2;
        group.add(neon);
    }
    
    createHeavyMesh(group) {
        // Corpo grande e pesado
        const bodyGeometry = new THREE.BoxGeometry(1.5, 2.5, 1);
        const bodyMaterial = new THREE.MeshPhongMaterial({
            color: 0x3a3a4a,
            emissive: 0x301010
        });
        
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 1.25;
        body.castShadow = true;
        group.add(body);
        
        // Braços pesados
        const armGeometry = new THREE.BoxGeometry(0.4, 1.8, 0.4);
        const armMaterial = new THREE.MeshPhongMaterial({
            color: 0x2a2a3a,
            emissive: 0x201010
        });
        
        const leftArm = new THREE.Mesh(armGeometry, armMaterial);
        leftArm.position.set(-1, 1.5, 0);
        leftArm.castShadow = true;
        group.add(leftArm);
        
        const rightArm = new THREE.Mesh(armGeometry, armMaterial);
        rightArm.position.set(1, 1.5, 0);
        rightArm.castShadow = true;
        group.add(rightArm);
        
        // Canhão pesado
        const cannonGeometry = new THREE.CylinderGeometry(0.3, 0.4, 2);
        const cannonMaterial = new THREE.MeshPhongMaterial({
            color: 0x1a1a2a,
            emissive: 0x101010
        });
        
        const cannon = new THREE.Mesh(cannonGeometry, cannonMaterial);
        cannon.position.set(1.2, 1.5, 0);
        cannon.rotation.z = Math.PI / 2;
        group.add(cannon);
        
        // Armadura adicional
        const armorGeometry = new THREE.BoxGeometry(1.8, 0.2, 1.2);
        const armorMaterial = new THREE.MeshPhongMaterial({
            color: 0x5a5a6a,
            emissive: 0x202020
        });
        
        const armor = new THREE.Mesh(armorGeometry, armorMaterial);
        armor.position.y = 2.2;
        group.add(armor);
    }
    
    update(deltaTime) {
        if (this.isDead) return;
        
        this.updateAI(deltaTime);
        this.updatePosition(deltaTime);
        this.updateAnimation(deltaTime);
        this.updateBoundingVolumes();
    }
    
    updateAI(deltaTime) {
        if (!window.gamePlayer) return;
        
        const player = window.gamePlayer;
        const distanceToPlayer = this.position.distanceTo(player.position);
        
        // Máquina de estados da IA
        switch (this.ai.state) {
            case 'patrol':
                this.updatePatrolState(distanceToPlayer);
                break;
            case 'chase':
                this.updateChaseState(distanceToPlayer, player);
                break;
            case 'attack':
                this.updateAttackState(distanceToPlayer, player);
                break;
        }
    }
    
    updatePatrolState(distanceToPlayer) {
        // Verificar se deve perseguir jogador
        if (distanceToPlayer < this.ai.detectionRange) {
            this.changeState('chase');
            return;
        }
        
        // Movimento aleatório de patrulha
        if (!this.ai.targetPosition || 
            this.position.distanceTo(this.ai.targetPosition) < 2) {
            this.setNewPatrolTarget();
        }
    }
    
    updateChaseState(distanceToPlayer, player) {
        // Perder interesse se jogador ficar muito longe
        if (distanceToPlayer > this.ai.detectionRange * 1.5) {
            this.changeState('patrol');
            return;
        }
        
        // Entrar em modo de ataque se estiver próximo
        if (distanceToPlayer < this.ai.attackRange) {
            this.changeState('attack');
            return;
        }
        
        // Perseguir jogador
        this.ai.targetPosition = player.position.clone();
    }
    
    updateAttackState(distanceToPlayer, player) {
        // Voltar a perseguir se jogador se afastar
        if (distanceToPlayer > this.ai.attackRange * 1.2) {
            this.changeState('chase');
            return;
        }
        
        // Atacar jogador
        this.attackPlayer(player);
        
        // Manter distância mínima
        if (distanceToPlayer < 2) {
            // Recuar
            const direction = this.position.clone().sub(player.position).normalize();
            this.ai.targetPosition = this.position.clone().add(direction.multiplyScalar(3));
        }
    }
    
    changeState(newState) {
        this.ai.state = newState;
        this.ai.lastStateChange = Date.now();
    }
    
    setNewPatrolTarget() {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 20 + 10;
        
        this.ai.targetPosition = new THREE.Vector3(
            this.position.x + Math.cos(angle) * distance,
            this.position.y,
            this.position.z + Math.sin(angle) * distance
        );
        
        // Limitar ao mundo de jogo
        this.ai.targetPosition.x = Math.max(-80, Math.min(80, this.ai.targetPosition.x));
        this.ai.targetPosition.z = Math.max(-80, Math.min(80, this.ai.targetPosition.z));
    }
    
    updatePosition(deltaTime) {
        if (!this.ai.targetPosition) return;
        
        const direction = this.ai.targetPosition.clone().sub(this.position);
        const distance = direction.length();
        
        if (distance > 0.1) {
            direction.normalize();
            
            // Movimento suave
            const moveSpeed = this.speed * deltaTime;
            const moveDistance = Math.min(distance, moveSpeed);
            
            this.position.add(direction.multiplyScalar(moveDistance));
            
            // Rotacionar para olhar na direção do movimento
            this.mesh.lookAt(this.ai.targetPosition);
        }
    }
    
    updateAnimation(deltaTime) {
        if (!this.mesh) return;
        
        // Animações baseadas no tipo e estado
        switch (this.type) {
            case 'drone':
                // Rotação das asas
                this.mesh.rotation.y += deltaTime * 2;
                
                // Flutuação
                this.mesh.position.y += Math.sin(Date.now() * 0.005) * 0.02;
                break;
                
            case 'soldier':
                // Animação de caminhada
                if (this.ai.state === 'chase' || this.ai.state === 'patrol') {
                    this.mesh.rotation.x = Math.sin(Date.now() * 0.01) * 0.05;
                }
                break;
                
            case 'heavy':
                // Movimento mais pesado
                if (this.ai.state === 'chase' || this.ai.state === 'patrol') {
                    this.mesh.rotation.x = Math.sin(Date.now() * 0.005) * 0.02;
                }
                break;
        }
    }
    
    attackPlayer(player) {
        const currentTime = Date.now();
        if (currentTime - this.ai.lastAttackTime < this.ai.attackCooldown) {
            return;
        }
        
        this.ai.lastAttackTime = currentTime;
        
        // Criar projétil inimigo (simplificado)
        this.createEnemyProjectile(player);
        
        // Efeito visual
        if (window.gameRenderer) {
            window.gameRenderer.createSparks(this.position.clone(), 3);
        }
    }
    
    createEnemyProjectile(player) {
        const direction = player.position.clone().sub(this.position).normalize();
        
        // Adicionar alguma imprecisão
        direction.x += (Math.random() - 0.5) * 0.1;
        direction.z += (Math.random() - 0.5) * 0.1;
        direction.normalize();
        
        // Criar projétil inimigo (implementação básica)
        console.log('Enemy firing at player');
        
        // Dano ao jogador se acertar
        setTimeout(() => {
            if (player && Math.random() < 0.3) { // 30% de chance de acerto
                player.takeDamage(this.damage);
            }
        }, 500);
    }
    
    takeDamage(amount) {
        this.health -= amount;
        
        // Efeito visual de dano
        if (window.gameRenderer) {
            window.gameRenderer.createSparks(this.position.clone(), 5);
        }
        
        // Feedback visual de dano
        if (this.mesh) {
            this.mesh.traverse((child) => {
                if (child.isMesh) {
                    child.material.emissive = new THREE.Color(0xff0000);
                    setTimeout(() => {
                        child.material.emissive = new THREE.Color(0x000000);
                    }, 100);
                }
            });
        }
        
        if (this.health <= 0) {
            this.die();
        }
    }
    
    die() {
        this.isDead = true;
        
        // Efeito de explosão
        if (window.gameRenderer) {
            window.gameRenderer.createExplosion(this.position.clone(), 0xff0080);
        }
        
        // Remover mesh da cena
        if (this.mesh && window.gameRenderer && window.gameRenderer.scene) {
            window.gameRenderer.scene.remove(this.mesh);
        }
        
        // Limpar recursos
        this.mesh = null;
    }
    
    updateBoundingVolumes() {
        if (this.mesh) {
            this.boundingSphere.center.copy(this.position);
        }
    }
}

// Instância global do gerenciador de inimigos
window.enemyManager = new EnemyManager();