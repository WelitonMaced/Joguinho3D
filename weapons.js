// Sistema de Armas e Projéteis - CyberStrike 3D
class WeaponSystem {
    constructor() {
        this.weapons = {
            laser: new LaserGun(),
            plasma: new PlasmaRifle(),
            shotgun: new Shotgun(),
            sniper: new SniperRifle()
        };
        
        this.currentWeapon = 'laser';
        this.projectiles = [];
        this.effects = [];
        
        this.init();
    }
    
    init() {
        console.log('Sistema de armas inicializado');
    }
    
    switchWeapon(weaponType) {
        if (this.weapons[weaponType]) {
            this.currentWeapon = weaponType;
            console.log(`Arma trocada para: ${weaponType}`);
        }
    }
    
    fire(position, direction, player) {
        const weapon = this.weapons[this.currentWeapon];
        return weapon.fire(position, direction, this.projectiles, player);
    }
    
    update(deltaTime) {
        // Atualizar projéteis
        this.updateProjectiles(deltaTime);
        
        // Atualizar efeitos visuais
        this.updateEffects(deltaTime);
        
        // Atualizar armas
        Object.values(this.weapons).forEach(weapon => {
            weapon.update(deltaTime);
        });
    }
    
    updateProjectiles(deltaTime) {
        this.projectiles = this.projectiles.filter(projectile => {
            const alive = projectile.update(deltaTime);
            
            if (!alive) {
                projectile.destroy();
                return false;
            }
            
            return true;
        });
    }
    
    updateEffects(deltaTime) {
        this.effects = this.effects.filter(effect => {
            const alive = effect.update(deltaTime);
            
            if (!alive) {
                effect.destroy();
                return false;
            }
            
            return true;
        });
    }
    
    checkCollisions(targets) {
        const hits = [];
        
        this.projectiles.forEach((projectile, pIndex) => {
            targets.forEach(target => {
                if (projectile.checkCollision(target)) {
                    hits.push({
                        projectile: projectile,
                        target: target,
                        damage: projectile.damage
                    });
                    
                    // Remover projétil
                    projectile.destroy();
                    this.projectiles.splice(pIndex, 1);
                }
            });
        });
        
        return hits;
    }
}

// Classe base para armas
class Weapon {
    constructor() {
        this.damage = 25;
        this.fireRate = 0.1; // segundos entre tiros
        this.lastFireTime = 0;
        this.ammoCost = 1;
        this.range = 50;
        this.speed = 50;
        
        this.audio = {
            fire: null,
            reload: null
        };
    }
    
    canFire() {
        const currentTime = Date.now();
        return (currentTime - this.lastFireTime) >= (this.fireRate * 1000);
    }
    
    fire(position, direction, projectiles, player) {
        if (!this.canFire() || !player || player.ammo < this.ammoCost) {
            return false;
        }
        
        this.lastFireTime = Date.now();
        player.ammo -= this.ammoCost;
        
        this.createProjectile(position, direction, projectiles);
        this.createMuzzleEffect(position);
        this.playFireSound();
        
        return true;
    }
    
    createProjectile(position, direction, projectiles) {
        const projectile = new WeaponProjectile(
            position.clone(),
            direction.clone(),
            this.damage,
            this.speed,
            this.range
        );
        
        projectiles.push(projectile);
    }
    
    createMuzzleEffect(position) {
        if (window.gameRenderer) {
            window.gameRenderer.createSparks(position, 3);
        }
    }
    
    playFireSound() {
        // Implementar sistema de áudio
        console.log(`Fire sound: ${this.constructor.name}`);
    }
    
    update(deltaTime) {
        // Atualizar cooldowns e estados
    }
}

// Arma Laser
class LaserGun extends Weapon {
    constructor() {
        super();
        this.damage = 25;
        this.fireRate = 0.1;
        this.ammoCost = 1;
        this.speed = 60;
        this.color = 0x00ffff;
        
        this.name = 'Laser Gun';
        this.description = 'Arma básica de alta precisão';
    }
    
    createProjectile(position, direction, projectiles) {
        const projectile = new LaserProjectile(
            position.clone(),
            direction.clone(),
            this.damage,
            this.speed,
            this.color
        );
        
        projectiles.push(projectile);
    }
}

// Rifle de Plasma
class PlasmaRifle extends Weapon {
    constructor() {
        super();
        this.damage = 40;
        this.fireRate = 0.3;
        this.ammoCost = 3;
        this.speed = 45;
        this.color = 0x8a2be2;
        
        this.name = 'Plasma Rifle';
        this.description = 'Rajada de 3 projéteis de plasma';
    }
    
    fire(position, direction, projectiles, player) {
        if (!this.canFire() || !player || player.ammo < this.ammoCost) {
            return false;
        }
        
        this.lastFireTime = Date.now();
        player.ammo -= this.ammoCost;
        
        // Criar 3 projéteis em rajada
        for (let i = 0; i < 3; i++) {
            const spread = (i - 1) * 0.1; // Spread de 0.1 radianos
            const newDirection = direction.clone();
            newDirection.applyAxisAngle(new THREE.Vector3(0, 1, 0), spread);
            
            const projectile = new PlasmaProjectile(
                position.clone(),
                newDirection,
                this.damage,
                this.speed,
                this.color
            );
            
            projectiles.push(projectile);
        }
        
        this.createMuzzleEffect(position);
        this.playFireSound();
        
        return true;
    }
}

// Shotgun Elétrico
class Shotgun extends Weapon {
    constructor() {
        super();
        this.damage = 60;
        this.fireRate = 0.8;
        this.ammoCost = 5;
        this.speed = 35;
        this.color = 0xffff00;
        
        this.name = 'Electric Shotgun';
        this.description = 'Dispersão em cone, curto alcance';
    }
    
    fire(position, direction, projectiles, player) {
        if (!this.canFire() || !player || player.ammo < this.ammoCost) {
            return false;
        }
        
        this.lastFireTime = Date.now();
        player.ammo -= this.ammoCost;
        
        // Criar múltiplos projéteis em cone
        const pelletCount = 8;
        const coneAngle = Math.PI / 6; // 30 graus
        
        for (let i = 0; i < pelletCount; i++) {
            const angle = (i / (pelletCount - 1) - 0.5) * coneAngle;
            const newDirection = direction.clone();
            newDirection.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
            
            const projectile = new ShotgunProjectile(
                position.clone(),
                newDirection,
                this.damage / pelletCount, // Dividir dano entre projéteis
                this.speed,
                this.color
            );
            
            projectiles.push(projectile);
        }
        
        this.createMuzzleEffect(position);
        this.playFireSound();
        
        return true;
    }
}

// Sniper de Partículas
class SniperRifle extends Weapon {
    constructor() {
        super();
        this.damage = 150;
        this.fireRate = 1.5;
        this.ammoCost = 10;
        this.speed = 80;
        this.color = 0xff0080;
        
        this.name = 'Particle Sniper';
        this.description = 'Tiro carregado, penetrante';
        
        this.isCharging = false;
        this.chargeTime = 0;
        this.maxChargeTime = 2000; // 2 segundos
    }
    
    startCharge() {
        this.isCharging = true;
        this.chargeTime = 0;
    }
    
    stopCharge() {
        this.isCharging = false;
        this.chargeTime = 0;
    }
    
    fire(position, direction, projectiles, player) {
        if (!this.canFire() || !player || player.ammo < this.ammoCost) {
            return false;
        }
        
        // Calcular dano baseado no carregamento
        const chargeMultiplier = Math.min(1 + (this.chargeTime / this.maxChargeTime), 2);
        const finalDamage = this.damage * chargeMultiplier;
        
        this.lastFireTime = Date.now();
        player.ammo -= this.ammoCost;
        
        const projectile = new SniperProjectile(
            position.clone(),
            direction.clone(),
            finalDamage,
            this.speed,
            this.color
        );
        
        projectiles.push(projectile);
        this.createMuzzleEffect(position);
        this.playFireSound();
        
        this.stopCharge();
        return true;
    }
    
    update(deltaTime) {
        if (this.isCharging) {
            this.chargeTime += deltaTime * 1000;
        }
    }
}

// Classe base para projéteis
class WeaponProjectile {
    constructor(position, direction, damage, speed, range, color = 0x00ffff) {
        this.position = position.clone();
        this.velocity = direction.clone().multiplyScalar(speed);
        this.damage = damage;
        this.speed = speed;
        this.range = range;
        this.color = color;
        
        this.traveledDistance = 0;
        this.lifeTime = range / speed;
        this.age = 0;
        
        this.mesh = this.createMesh();
        this.boundingSphere = new THREE.Sphere(this.position, 0.2);
        
        // Adicionar à cena
        if (window.gameRenderer && window.gameRenderer.scene) {
            window.gameRenderer.scene.add(this.mesh);
        }
    }
    
    createMesh() {
        const geometry = new THREE.SphereGeometry(0.1, 8, 8);
        const material = new THREE.MeshBasicMaterial({
            color: this.color,
            transparent: true,
            opacity: 0.8
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.copy(this.position);
        
        // Adicionar efeito de brilho
        const glowGeometry = new THREE.SphereGeometry(0.2, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: this.color,
            transparent: true,
            opacity: 0.3
        });
        
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        mesh.add(glow);
        
        return mesh;
    }
    
    update(deltaTime) {
        this.age += deltaTime;
        
        // Atualizar posição
        const displacement = this.velocity.clone().multiplyScalar(deltaTime);
        this.position.add(displacement);
        this.traveledDistance += displacement.length();
        
        // Atualizar mesh
        if (this.mesh) {
            this.mesh.position.copy(this.position);
        }
        
        // Atualizar bounding sphere
        this.boundingSphere.center.copy(this.position);
        
        // Verificar tempo de vida ou distância percorrida
        if (this.age >= this.lifeTime || this.traveledDistance >= this.range) {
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
            window.gameRenderer.createSparks(this.position, 3);
        }
    }
    
    checkCollision(target) {
        if (target.boundingSphere) {
            return this.boundingSphere.intersectsSphere(target.boundingSphere);
        }
        return false;
    }
}

// Projétil Laser
class LaserProjectile extends WeaponProjectile {
    constructor(position, direction, damage, speed, color) {
        super(position, direction, damage, speed, 50, color);
        this.penetration = 1;
    }
    
    createMesh() {
        const geometry = new THREE.CylinderGeometry(0.05, 0.05, 0.8);
        const material = new THREE.MeshBasicMaterial({
            color: this.color,
            transparent: true,
            opacity: 0.9
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.copy(this.position);
        
        // Orientar na direção do movimento
        mesh.lookAt(this.position.clone().add(this.velocity));
        mesh.rotateX(Math.PI / 2);
        
        // Adicionar brilho
        const glowGeometry = new THREE.SphereGeometry(0.15, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: this.color,
            transparent: true,
            opacity: 0.4
        });
        
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        mesh.add(glow);
        
        return mesh;
    }
}

// Projétil de Plasma
class PlasmaProjectile extends WeaponProjectile {
    constructor(position, direction, damage, speed, color) {
        super(position, direction, damage, speed, 40, color);
        this.explosionRadius = 2;
    }
    
    createMesh() {
        const geometry = new THREE.SphereGeometry(0.15, 12, 12);
        const material = new THREE.MeshBasicMaterial({
            color: this.color,
            transparent: true,
            opacity: 0.7
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.copy(this.position);
        
        // Efeito de plasma flutuante
        const coreGeometry = new THREE.SphereGeometry(0.08, 8, 8);
        const coreMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.8
        });
        
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        mesh.add(core);
        
        return mesh;
    }
    
    destroy() {
        super.destroy();
        
        // Criar explosão de área
        if (window.gameRenderer) {
            window.gameRenderer.createExplosion(this.position, this.color);
        }
        
        // Dano em área (implementar sistema de dano em área)
        console.log(`Plasma explosion at ${this.position.x}, ${this.position.z}`);
    }
}

// Projétil de Shotgun
class ShotgunProjectile extends WeaponProjectile {
    constructor(position, direction, damage, speed, color) {
        super(position, direction, damage, speed, 20, color);
        this.decayRate = 0.1; // Perder dano com distância
    }
    
    createMesh() {
        const geometry = new THREE.SphereGeometry(0.08, 6, 6);
        const material = new THREE.MeshBasicMaterial({
            color: this.color,
            transparent: true,
            opacity: 0.6
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.copy(this.position);
        
        // Efeito elétrico
        const electricGeometry = new THREE.RingGeometry(0.05, 0.12, 6);
        const electricMaterial = new THREE.MeshBasicMaterial({
            color: this.color,
            transparent: true,
            opacity: 0.4,
            side: THREE.DoubleSide
        });
        
        const electric = new THREE.Mesh(electricGeometry, electricMaterial);
        electric.rotation.x = Math.PI / 2;
        mesh.add(electric);
        
        return mesh;
    }
    
    update(deltaTime) {
        const alive = super.update(deltaTime);
        
        if (alive) {
            // Reduzir dano com distância
            this.damage *= (1 - this.decayRate * deltaTime);
        }
        
        return alive;
    }
}

// Projétil de Sniper
class SniperProjectile extends WeaponProjectile {
    constructor(position, direction, damage, speed, color) {
        super(position, direction, damage, speed, 100, color);
        this.penetration = 3; // Penetrar múltiplos alvos
        this.penetratedTargets = [];
    }
    
    createMesh() {
        const geometry = new THREE.CylinderGeometry(0.02, 0.02, 1);
        const material = new THREE.MeshBasicMaterial({
            color: this.color,
            transparent: true,
            opacity: 1
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.copy(this.position);
        
        // Orientar na direção do movimento
        mesh.lookAt(this.position.clone().add(this.velocity));
        mesh.rotateX(Math.PI / 2);
        
        // Trail effect
        const trailGeometry = new THREE.CylinderGeometry(0.01, 0.02, 2);
        const trailMaterial = new THREE.MeshBasicMaterial({
            color: this.color,
            transparent: true,
            opacity: 0.3
        });
        
        const trail = new THREE.Mesh(trailGeometry, trailMaterial);
        trail.position.z = -1;
        trail.rotation.x = Math.PI / 2;
        mesh.add(trail);
        
        return mesh;
    }
    
    checkCollision(target) {
        // Verificar se já penetrou este alvo
        if (this.penetratedTargets.includes(target)) {
            return false;
        }
        
        const collision = super.checkCollision(target);
        
        if (collision) {
            this.penetratedTargets.push(target);
            this.penetration--;
            
            // Destruir se não houver mais penetração
            if (this.penetration <= 0) {
                this.destroy();
                return true;
            }
        }
        
        return collision;
    }
}

// Instância global do sistema de armas
window.weaponSystem = new WeaponSystem();