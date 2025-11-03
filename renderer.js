// Sistema de Renderização 3D - CyberStrike 3D
class GameRenderer {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.composer = null;
        this.bloomPass = null;
        
        this.lights = {
            ambient: null,
            directional: null,
            pointLights: []
        };
        
        this.particles = {
            explosion: [],
            sparks: [],
            energy: []
        };
        
        this.postProcessing = {
            enabled: true,
            bloomIntensity: 1.5,
            bloomRadius: 0.4,
            bloomThreshold: 0.6
        };
        
        this.init();
    }
    
    init() {
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupLighting();
        this.setupPostProcessing();
        this.setupEnvironment();
        this.setupParticleSystems();
        
        console.log('Sistema de renderização inicializado');
    }
    
    setupScene() {
        // Criar cena principal
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0a);
        this.scene.fog = new THREE.Fog(0x0a0a0a, 50, 200);
        
        // Adicionar grupo para objetos de jogo
        this.gameObjects = new THREE.Group();
        this.scene.add(this.gameObjects);
        
        // Adicionar grupo para efeitos de partículas
        this.particleGroup = new THREE.Group();
        this.scene.add(this.particleGroup);
        
        // Adicionar grupo para UI 3D
        this.uiGroup = new THREE.Group();
        this.scene.add(this.uiGroup);
    }
    
    setupCamera() {
        const canvas = document.getElementById('gameCanvas');
        const aspect = window.innerWidth / window.innerHeight;
        
        this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
        this.camera.position.set(0, 8, 12);
        this.camera.lookAt(0, 0, 0);
        
        // Configurar câmera para seguir jogador
        this.cameraTarget = new THREE.Vector3(0, 0, 0);
        this.cameraOffset = new THREE.Vector3(0, 8, 12);
    }
    
    setupRenderer() {
        const canvas = document.getElementById('gameCanvas');
        
        this.renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            antialias: true,
            alpha: true,
            powerPreference: "high-performance"
        });
        
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        // Configurar renderizador para efeitos visuais
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        
        // Habilitar física de luz
        this.renderer.physicallyCorrectLights = true;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
    }
    
    setupLighting() {
        // Luz ambiente cyberpunk
        this.lights.ambient = new THREE.AmbientLight(0x404080, 0.3);
        this.scene.add(this.lights.ambient);
        
        // Luz direcional principal (lua/neon)
        this.lights.directional = new THREE.DirectionalLight(0x00ffff, 1);
        this.lights.directional.position.set(10, 20, 10);
        this.lights.directional.castShadow = true;
        
        // Configurar sombras
        this.lights.directional.shadow.mapSize.width = 2048;
        this.lights.directional.shadow.mapSize.height = 2048;
        this.lights.directional.shadow.camera.near = 0.5;
        this.lights.directional.shadow.camera.far = 100;
        this.lights.directional.shadow.camera.left = -50;
        this.lights.directional.shadow.camera.right = 50;
        this.lights.directional.shadow.camera.top = 50;
        this.lights.directional.shadow.camera.bottom = -50;
        
        this.scene.add(this.lights.directional);
        
        // Adicionar luzes pontuais neon pelo ambiente
        this.addNeonLights();
    }
    
    addNeonLights() {
        const neonColors = [0x00ffff, 0xff0080, 0x8a2be2, 0x00ff80];
        const positions = [
            [-20, 5, -20], [20, 5, -20], [-20, 5, 20], [20, 5, 20],
            [0, 10, -30], [30, 8, 0], [-30, 8, 0], [0, 15, 30]
        ];
        
        positions.forEach((pos, index) => {
            const color = neonColors[index % neonColors.length];
            const light = new THREE.PointLight(color, 2, 50);
            light.position.set(pos[0], pos[1], pos[2]);
            
            // Adicionar efeito de brilho
            light.userData = {
                originalIntensity: 2,
                flickerSpeed: Math.random() * 0.02 + 0.01,
                flickerAmount: Math.random() * 0.5 + 0.2
            };
            
            this.lights.pointLights.push(light);
            this.scene.add(light);
            
            // Adicionar mesh visual para a luz
            this.addLightMesh(light.position, color);
        });
    }
    
    addLightMesh(position, color) {
        const geometry = new THREE.SphereGeometry(0.5, 8, 8);
        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.8
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.copy(position);
        this.scene.add(mesh);
        
        // Adicionar glow effect
        const glowGeometry = new THREE.SphereGeometry(1, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.2
        });
        
        const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
        glowMesh.position.copy(position);
        this.scene.add(glowMesh);
    }
    
    setupPostProcessing() {
        if (!this.postProcessing.enabled) return;
        
        // Configurar Effect Composer
        this.composer = new THREE.EffectComposer(this.renderer);
        
        // Render pass principal
        const renderPass = new THREE.RenderPass(this.scene, this.camera);
        this.composer.addPass(renderPass);
        
        // Bloom pass para efeitos de brilho
        this.bloomPass = new THREE.UnrealBloomPass(
            new THREE.Vector2(window.innerWidth, window.innerHeight),
            this.postProcessing.bloomIntensity,
            this.postProcessing.bloomRadius,
            this.postProcessing.bloomThreshold
        );
        this.composer.addPass(this.bloomPass);
        
        // Copy pass final
        const copyPass = new THREE.ShaderPass(THREE.CopyShader);
        copyPass.renderToScreen = true;
        this.composer.addPass(copyPass);
    }
    
    setupEnvironment() {
        // Criar chão
        const groundGeometry = new THREE.PlaneGeometry(200, 200);
        const groundMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x1a1a2e,
            transparent: true,
            opacity: 0.8
        });
        
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
        
        // Adicionar grid pattern no chão
        this.addGroundGrid();
        
        // Criar prédios ao redor
        this.createBuildings();
        
        // Adicionar plataformas
        this.createPlatforms();
    }
    
    addGroundGrid() {
        const gridHelper = new THREE.GridHelper(200, 40, 0x00ffff, 0x004080);
        gridHelper.position.y = 0.1;
        gridHelper.material.opacity = 0.3;
        gridHelper.material.transparent = true;
        this.scene.add(gridHelper);
        
        // Adicionar linhas de neon no chão
        for (let i = -100; i <= 100; i += 20) {
            const geometry = new THREE.BoxGeometry(200, 0.1, 0.5);
            const material = new THREE.MeshBasicMaterial({
                color: 0x00ffff,
                transparent: true,
                opacity: 0.6
            });
            
            const line = new THREE.Mesh(geometry, material);
            line.position.set(0, 0.05, i);
            this.scene.add(line);
        }
    }
    
    createBuildings() {
        const buildingPositions = [
            [-40, 0, -40], [40, 0, -40], [-40, 0, 40], [40, 0, 40],
            [-60, 0, 0], [60, 0, 0], [0, 0, -60], [0, 0, 60]
        ];
        
        buildingPositions.forEach((pos, index) => {
            const height = Math.random() * 30 + 20;
            const geometry = new THREE.BoxGeometry(15, height, 15);
            
            // Material com efeito de janelas neon
            const material = new THREE.MeshPhongMaterial({
                color: 0x2a2a3a,
                emissive: 0x002040,
                shininess: 100
            });
            
            const building = new THREE.Mesh(geometry, material);
            building.position.set(pos[0], height / 2, pos[2]);
            building.castShadow = true;
            building.receiveShadow = true;
            
            // Adicionar janelas neon
            this.addBuildingWindows(building, height);
            
            this.scene.add(building);
        });
    }
    
    addBuildingWindows(building, height) {
        const windowGeometry = new THREE.PlaneGeometry(1, 1);
        const windowColors = [0x00ffff, 0xff0080, 0x8a2be2];
        
        for (let floor = 2; floor < height - 2; floor += 3) {
            for (let side = 0; side < 4; side++) {
                const color = windowColors[Math.floor(Math.random() * windowColors.length)];
                const windowMaterial = new THREE.MeshBasicMaterial({
                    color: color,
                    transparent: true,
                    opacity: Math.random() * 0.8 + 0.2
                });
                
                const window = new THREE.Mesh(windowGeometry, windowMaterial);
                window.position.y = floor;
                
                // Posicionar nas diferentes faces do prédio
                switch(side) {
                    case 0: // Frente
                        window.position.x = 7.6;
                        window.position.z = Math.random() * 10 - 5;
                        break;
                    case 1: // Direita
                        window.position.x = Math.random() * 10 - 5;
                        window.position.z = 7.6;
                        window.rotation.y = Math.PI / 2;
                        break;
                    case 2: // Trás
                        window.position.x = -7.6;
                        window.position.z = Math.random() * 10 - 5;
                        window.rotation.y = Math.PI;
                        break;
                    case 3: // Esquerda
                        window.position.x = Math.random() * 10 - 5;
                        window.position.z = -7.6;
                        window.rotation.y = -Math.PI / 2;
                        break;
                }
                
                building.add(window);
            }
        }
    }
    
    createPlatforms() {
        const platformPositions = [
            [-25, 5, -25], [25, 5, -25], [-25, 5, 25], [25, 5, 25],
            [0, 8, -15], [15, 8, 0], [-15, 8, 0], [0, 8, 15]
        ];
        
        platformPositions.forEach(pos => {
            const geometry = new THREE.CylinderGeometry(3, 3, 0.5, 8);
            const material = new THREE.MeshPhongMaterial({
                color: 0x00ffff,
                emissive: 0x004040,
                transparent: true,
                opacity: 0.8
            });
            
            const platform = new THREE.Mesh(geometry, material);
            platform.position.set(pos[0], pos[1], pos[2]);
            platform.castShadow = true;
            platform.receiveShadow = true;
            
            // Adicionar efeito de brilho
            const glowGeometry = new THREE.CylinderGeometry(3.5, 3.5, 0.2, 8);
            const glowMaterial = new THREE.MeshBasicMaterial({
                color: 0x00ffff,
                transparent: true,
                opacity: 0.3
            });
            
            const glow = new THREE.Mesh(glowGeometry, glowMaterial);
            glow.position.y = -0.3;
            platform.add(glow);
            
            this.scene.add(platform);
        });
    }
    
    setupParticleSystems() {
        // Sistema de partículas para explosões
        this.createExplosionParticleSystem();
        
        // Sistema de partículas para faíscas
        this.createSparkParticleSystem();
        
        // Sistema de partículas para energia
        this.createEnergyParticleSystem();
    }
    
    createExplosionParticleSystem() {
        const particleCount = 100;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = 0;
            positions[i * 3 + 1] = 0;
            positions[i * 3 + 2] = 0;
            
            colors[i * 3] = 1;     // R
            colors[i * 3 + 1] = 0.5; // G
            colors[i * 3 + 2] = 0;   // B
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 0.5,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });
        
        this.explosionParticles = new THREE.Points(geometry, material);
        this.explosionParticles.visible = false;
        this.particleGroup.add(this.explosionParticles);
    }
    
    createSparkParticleSystem() {
        const particleCount = 50;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = 0;
            positions[i * 3 + 1] = 0;
            positions[i * 3 + 2] = 0;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const material = new THREE.PointsMaterial({
            size: 0.2,
            color: 0x00ffff,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending
        });
        
        this.sparkParticles = new THREE.Points(geometry, material);
        this.sparkParticles.visible = false;
        this.particleGroup.add(this.sparkParticles);
    }
    
    createEnergyParticleSystem() {
        const particleCount = 30;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = 0;
            positions[i * 3 + 1] = 0;
            positions[i * 3 + 2] = 0;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const material = new THREE.PointsMaterial({
            size: 0.3,
            color: 0x8a2be2,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });
        
        this.energyParticles = new THREE.Points(geometry, material);
        this.energyParticles.visible = false;
        this.particleGroup.add(this.energyParticles);
    }
    
    update(deltaTime) {
        // Atualizar efeitos de luz
        this.updateLights(deltaTime);
        
        // Atualizar partículas
        this.updateParticles(deltaTime);
        
        // Atualizar câmera
        this.updateCamera(deltaTime);
        
        // Atualizar pós-processamento
        this.updatePostProcessing(deltaTime);
    }
    
    updateLights(deltaTime) {
        // Efeito de flicker nas luzes neon
        this.lights.pointLights.forEach(light => {
            const userData = light.userData;
            const flicker = Math.sin(Date.now() * userData.flickerSpeed) * userData.flickerAmount;
            light.intensity = userData.originalIntensity + flicker;
        });
    }
    
    updateParticles(deltaTime) {
        // Atualizar partículas de explosão
        if (this.explosionParticles.visible) {
            const positions = this.explosionParticles.geometry.attributes.position.array;
            
            for (let i = 0; i < positions.length; i += 3) {
                positions[i] += (Math.random() - 0.5) * 0.5;
                positions[i + 1] += Math.random() * 0.3;
                positions[i + 2] += (Math.random() - 0.5) * 0.5;
            }
            
            this.explosionParticles.geometry.attributes.position.needsUpdate = true;
            
            // Fade out
            this.explosionParticles.material.opacity -= deltaTime * 2;
            if (this.explosionParticles.material.opacity <= 0) {
                this.explosionParticles.visible = false;
                this.explosionParticles.material.opacity = 0.8;
            }
        }
        
        // Atualizar partículas de faísca
        if (this.sparkParticles.visible) {
            const positions = this.sparkParticles.geometry.attributes.position.array;
            
            for (let i = 0; i < positions.length; i += 3) {
                positions[i] += (Math.random() - 0.5) * 0.2;
                positions[i + 1] += Math.random() * 0.1;
                positions[i + 2] += (Math.random() - 0.5) * 0.2;
            }
            
            this.sparkParticles.geometry.attributes.position.needsUpdate = true;
        }
    }
    
    updateCamera(deltaTime) {
        // Smooth camera follow (será implementado com o sistema do jogador)
        const targetPosition = this.cameraTarget.clone().add(this.cameraOffset);
        this.camera.position.lerp(targetPosition, deltaTime * 2);
        this.camera.lookAt(this.cameraTarget);
    }
    
    updatePostProcessing(deltaTime) {
        if (this.bloomPass) {
            // Efeitos dinâmicos no bloom
            const time = Date.now() * 0.001;
            this.bloomPass.intensity = this.postProcessing.bloomIntensity + Math.sin(time) * 0.2;
        }
    }
    
    render() {
        if (this.postProcessing.enabled && this.composer) {
            this.composer.render();
        } else {
            this.renderer.render(this.scene, this.camera);
        }
    }
    
    // Métodos para criar efeitos visuais
    createExplosion(position, color = 0xff8000) {
        this.explosionParticles.position.copy(position);
        this.explosionParticles.visible = true;
        this.explosionParticles.material.opacity = 0.8;
        
        // Resetar posições
        const positions = this.explosionParticles.geometry.attributes.position.array;
        for (let i = 0; i < positions.length; i += 3) {
            positions[i] = 0;
            positions[i + 1] = 0;
            positions[i + 2] = 0;
        }
        this.explosionParticles.geometry.attributes.position.needsUpdate = true;
        
        // Mudar cor se especificada
        if (color !== 0xff8000) {
            const colors = this.explosionParticles.geometry.attributes.color.array;
            const r = (color >> 16) & 255;
            const g = (color >> 8) & 255;
            const b = color & 255;
            
            for (let i = 0; i < colors.length; i += 3) {
                colors[i] = r / 255;
                colors[i + 1] = g / 255;
                colors[i + 2] = b / 255;
            }
            this.explosionParticles.geometry.attributes.color.needsUpdate = true;
        }
    }
    
    createSparks(position, count = 20) {
        this.sparkParticles.position.copy(position);
        this.sparkParticles.visible = true;
        
        // Resetar posições
        const positions = this.sparkParticles.geometry.attributes.position.array;
        for (let i = 0; i < Math.min(count * 3, positions.length); i += 3) {
            positions[i] = (Math.random() - 0.5) * 2;
            positions[i + 1] = Math.random() * 2;
            positions[i + 2] = (Math.random() - 0.5) * 2;
        }
        this.sparkParticles.geometry.attributes.position.needsUpdate = true;
        
        // Esconder após tempo
        setTimeout(() => {
            this.sparkParticles.visible = false;
        }, 500);
    }
    
    resize(width, height) {
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        
        this.renderer.setSize(width, height);
        
        if (this.composer) {
            this.composer.setSize(width, height);
        }
        
        // Ajustar pixel ratio para mobile
        const pixelRatio = Math.min(window.devicePixelRatio, 2);
        this.renderer.setPixelRatio(pixelRatio);
    }
    
    // Métodos utilitários
    screenToWorld(screenX, screenY, z = 0) {
        const vector = new THREE.Vector3(
            (screenX / window.innerWidth) * 2 - 1,
            -(screenY / window.innerHeight) * 2 + 1,
            z
        );
        
        vector.unproject(this.camera);
        return vector;
    }
    
    worldToScreen(worldPosition) {
        const vector = worldPosition.clone();
        vector.project(this.camera);
        
        return {
            x: (vector.x + 1) * window.innerWidth / 2,
            y: (-vector.y + 1) * window.innerHeight / 2
        };
    }
}

// Instância global do renderizador
window.gameRenderer = new GameRenderer();