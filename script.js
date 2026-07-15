// ============================================================================
// 3D FOOTBALL PAGE - Professional Interactive Experience
// ============================================================================

class Football3D {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.football = null;
        this.controls = null;
        this.stats = {
            rotationSpeed: 0,
            angularVelocity: 0,
            spinRate: 0
        };
        this.settings = {
            ambientLight: true,
            shadows: true
        };
        this.autoSpin = false;
        this.init();
    }

    init() {
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupLighting();
        this.createFootball();
        this.setupControls();
        this.setupEventListeners();
        this.animate();
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a14);
        this.scene.fog = new THREE.Fog(0x0a0a14, 1000, 5000);
    }

    setupCamera() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 10000);
        this.camera.position.set(0, 0, 4);
    }

    setupRenderer() {
        const canvas = document.getElementById('canvas');
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFShadowShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
    }

    setupLighting() {
        // Ambient Light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);
        this.ambientLight = ambientLight;

        // Main Directional Light
        const directionalLight = new THREE.DirectionalLight(0xff6b6b, 0.8);
        directionalLight.position.set(5, 8, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.left = -20;
        directionalLight.shadow.camera.right = 20;
        directionalLight.shadow.camera.top = 20;
        directionalLight.shadow.camera.bottom = -20;
        this.scene.add(directionalLight);

        // Secondary Light (Blue tone)
        const secondaryLight = new THREE.DirectionalLight(0x00d4ff, 0.4);
        secondaryLight.position.set(-5, 3, -5);
        secondaryLight.castShadow = true;
        this.scene.add(secondaryLight);

        // Point Light for rim lighting
        const pointLight = new THREE.PointLight(0xe94560, 0.5, 100);
        pointLight.position.set(0, 5, 0);
        this.scene.add(pointLight);
    }

    createFootball() {
        // Create football using lathe geometry for a realistic shape
        const points = [];
        for (let i = 0; i <= 10; i++) {
            const y = (i / 10) * 2 - 1;
            // Creates a football-like shape with bulge in the middle
            const radius = 0.5 - Math.abs(y) * 0.15 + 0.2 * Math.exp(-5 * y * y);
            points.push(new THREE.Vector2(radius, y));
        }

        const latheGeometry = new THREE.LatheGeometry(points, 32);
        const material = new THREE.MeshStandardMaterial({
            color: 0x8B4513,
            roughness: 0.3,
            metalness: 0.1,
            emissive: 0x2a2a2a
        });

        this.football = new THREE.Mesh(latheGeometry, material);
        this.football.castShadow = true;
        this.football.receiveShadow = true;
        this.football.scale.set(1.5, 1.5, 1.5);
        this.scene.add(this.football);

        // Add laces to the football
        this.addFootballLaces();

        // Initialize rotation velocity
        this.football.angularVelocity = new THREE.Vector3(0, 0, 0);
    }

    addFootballLaces() {
        const laceMaterial = new THREE.LineBasicMaterial({ color: 0xFFFFFF, linewidth: 2 });
        const lacePoints = [];
        
        for (let i = 0; i <= 20; i++) {
            const angle = (i / 20) * Math.PI * 2;
            const x = Math.sin(i / 20 * Math.PI) * 0.8;
            const y = (i / 20) * 0.5 - 0.25;
            const z = Math.cos(angle) * 0.3;
            lacePoints.push(new THREE.Vector3(x, y, z));
        }

        const laceGeometry = new THREE.BufferGeometry().setFromPoints(lacePoints);
        const laces = new THREE.Line(laceGeometry, laceMaterial);
        laces.scale.set(1.5, 1.5, 1.5);
        this.scene.add(laces);
    }

    setupControls() {
        // Mouse controls for rotation
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.isDragging = false;
        this.previousMousePosition = { x: 0, y: 0 };
    }

    setupEventListeners() {
        window.addEventListener('resize', () => this.onWindowResize());
        window.addEventListener('mousemove', (e) => this.onMouseMove(e));
        window.addEventListener('mousedown', (e) => this.onMouseDown(e));
        window.addEventListener('mouseup', (e) => this.onMouseUp(e));
        window.addEventListener('wheel', (e) => this.onMouseWheel(e), { passive: false });
        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('touchstart', (e) => this.onTouchStart(e));
        window.addEventListener('touchmove', (e) => this.onTouchMove(e));
        window.addEventListener('touchend', (e) => this.onTouchEnd(e));

        // UI Controls
        document.getElementById('spinBtn').addEventListener('click', () => this.spinFootball());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetView());
        document.getElementById('ambientToggle').addEventListener('change', (e) => {
            this.settings.ambientLight = e.target.checked;
            this.ambientLight.intensity = e.target.checked ? 0.4 : 0;
        });
        document.getElementById('shadowToggle').addEventListener('change', (e) => {
            this.settings.shadows = e.target.checked;
            this.renderer.shadowMap.enabled = e.target.checked;
        });
    }

    onMouseMove(event) {
        if (this.isDragging && this.football) {
            const deltaX = event.clientX - this.previousMousePosition.x;
            const deltaY = event.clientY - this.previousMousePosition.y;

            // Apply rotation based on mouse movement
            this.football.rotation.y += deltaX * 0.01;
            this.football.rotation.x += deltaY * 0.01;

            // Set angular velocity for physics-like movement
            this.football.angularVelocity.x = deltaY * 0.02;
            this.football.angularVelocity.y = deltaX * 0.02;

            this.previousMousePosition = { x: event.clientX, y: event.clientY };
        }
    }

    onMouseDown(event) {
        this.isDragging = true;
        this.previousMousePosition = { x: event.clientX, y: event.clientY };
    }

    onMouseUp(event) {
        this.isDragging = false;
    }

    onMouseWheel(event) {
        event.preventDefault();
        const delta = event.deltaY > 0 ? 0.1 : -0.1;
        this.camera.position.z += delta;
        this.camera.position.z = Math.max(2, Math.min(10, this.camera.position.z));
    }

    onKeyDown(event) {
        if (event.code === 'Space') {
            event.preventDefault();
            this.autoSpin = !this.autoSpin;
        }
        if (event.code === 'KeyR') {
            this.resetView();
        }
    }

    onTouchStart(event) {
        if (event.touches.length === 1) {
            this.isDragging = true;
            this.previousMousePosition = {
                x: event.touches[0].clientX,
                y: event.touches[0].clientY
            };
        }
    }

    onTouchMove(event) {
        if (this.isDragging && this.football) {
            const deltaX = event.touches[0].clientX - this.previousMousePosition.x;
            const deltaY = event.touches[0].clientY - this.previousMousePosition.y;

            this.football.rotation.y += deltaX * 0.01;
            this.football.rotation.x += deltaY * 0.01;

            this.football.angularVelocity.x = deltaY * 0.02;
            this.football.angularVelocity.y = deltaX * 0.02;

            this.previousMousePosition = {
                x: event.touches[0].clientX,
                y: event.touches[0].clientY
            };
        }
    }

    onTouchEnd(event) {
        this.isDragging = false;
    }

    spinFootball() {
        if (this.football) {
            this.football.angularVelocity.x = Math.random() * 0.2 - 0.1;
            this.football.angularVelocity.y = Math.random() * 0.3;
            this.football.angularVelocity.z = Math.random() * 0.2 - 0.1;
        }
    }

    resetView() {
        this.camera.position.set(0, 0, 4);
        if (this.football) {
            this.football.rotation.set(0, 0, 0);
            this.football.angularVelocity.set(0, 0, 0);
        }
        this.autoSpin = false;
    }

    updateStats() {
        if (this.football) {
            const speed = Math.sqrt(
                this.football.angularVelocity.x ** 2 +
                this.football.angularVelocity.y ** 2 +
                this.football.angularVelocity.z ** 2
            );
            this.stats.rotationSpeed = speed.toFixed(3);
            this.stats.angularVelocity = speed.toFixed(3);
            this.stats.spinRate = Math.round(speed * 100) + ' RPM';

            document.getElementById('rotationSpeed').textContent = this.stats.rotationSpeed;
            document.getElementById('angularVelocity').textContent = this.stats.angularVelocity;
            document.getElementById('spinRate').textContent = this.stats.spinRate;
        }
    }

    onWindowResize() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        // Apply angular velocity to rotation
        if (this.football) {
            this.football.rotation.x += this.football.angularVelocity.x;
            this.football.rotation.y += this.football.angularVelocity.y;
            this.football.rotation.z += this.football.angularVelocity.z;

            // Apply friction to angular velocity
            this.football.angularVelocity.multiplyScalar(0.98);

            // Auto spin if enabled
            if (this.autoSpin) {
                this.football.angularVelocity.y += 0.01;
                this.football.angularVelocity.x += Math.sin(Date.now() * 0.001) * 0.002;
            }
        }

        this.updateStats();
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize the 3D Football experience when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new Football3D();
    });
} else {
    new Football3D();
}
