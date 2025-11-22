// Initialize Three.js scene
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('canvas') });
renderer.setSize(window.innerWidth, window.innerHeight);

// Cosmic background
const loader = new THREE.TextureLoader();
const nebulaTexture = loader.load('https://threejs.org/examples/textures/cube/SwedishRoyalCastle/px.jpg'); // Placeholder nebula
scene.background = nebulaTexture;

// Add ambient light
const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
scene.add(ambientLight);

// Add point light for stars
const pointLight = new THREE.PointLight(0xffffff, 1, 100);
pointLight.position.set(10, 10, 10);
scene.add(pointLight);

// Create planets
function createPlanet(radius, color, position) {
    const geometry = new THREE.SphereGeometry(radius, 32, 32);
    const material = new THREE.MeshLambertMaterial({ color });
    const planet = new THREE.Mesh(geometry, material);
    planet.position.set(...position);
    scene.add(planet);
    return planet;
}

const planets = [
    createPlanet(1, 0x00ff00, [5, 0, -10]),
    createPlanet(0.8, 0xff0000, [-5, 2, -15]),
    createPlanet(1.2, 0x0000ff, [0, -3, -20])
];

// Create galaxies (simple spirals)
function createGalaxy() {
    const geometry = new THREE.RingGeometry(2, 3, 32);
    const material = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const galaxy = new THREE.Mesh(geometry, material);
    galaxy.position.set(Math.random() * 20 - 10, Math.random() * 20 - 10, -30);
    scene.add(galaxy);
}

for (let i = 0; i < 5; i++) {
    createGalaxy();
}

// Create asteroids for navigation
const asteroids = [];
function createAsteroid(position) {
    const geometry = new THREE.DodecahedronGeometry(0.5);
    const material = new THREE.MeshLambertMaterial({ color: 0x888888 });
    const asteroid = new THREE.Mesh(geometry, material);
    asteroid.position.set(...position);
    asteroid.userData = { isAsteroid: true };
    scene.add(asteroid);
    asteroids.push(asteroid);
}

createAsteroid([3, 1, -5]);
createAsteroid([-3, -1, -5]);
createAsteroid([0, 2, -5]);

// Create stars
const starGeometry = new THREE.BufferGeometry();
const starMaterial = new THREE.PointsMaterial({ color: 0xffffff });
const starVertices = [];
for (let i = 0; i < 1000; i++) {
    starVertices.push(
        (Math.random() - 0.5) * 200,
        (Math.random() - 0.5) * 200,
        (Math.random() - 0.5) * 200
    );
}
starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
const stars = new THREE.Points(starGeometry, starMaterial);
scene.add(stars);

// Particle system for effects
const particleGeometry = new THREE.BufferGeometry();
const particleCount = 1000;
const positions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 100;
}
particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particleMaterial = new THREE.PointsMaterial({ color: 0x00ffff, size: 0.1 });
const particles = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particles);

// Camera position
camera.position.z = 5;

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    // Rotate planets
    planets.forEach(planet => {
        planet.rotation.y += 0.01;
    });

    // Rotate asteroids
    asteroids.forEach(asteroid => {
        asteroid.rotation.x += 0.02;
        asteroid.rotation.y += 0.02;
    });

    // Animate particles
    const positions = particles.geometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
        positions[i * 3 + 1] += Math.sin(Date.now() * 0.001 + i) * 0.01;
    }
    particles.geometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
}
animate();

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Mouse interaction
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(asteroids);

    if (intersects.length > 0) {
        document.getElementById('tooltip').style.display = 'block';
        document.getElementById('tooltip').innerText = 'Click to navigate';
    } else {
        document.getElementById('tooltip').style.display = 'none';
    }
}

window.addEventListener('mousemove', onMouseMove);

// Click interaction for navigation
function onMouseClick(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(asteroids);

    if (intersects.length > 0) {
        const asteroid = intersects[0].object;
        // Simple navigation: change camera position or show content
        camera.position.z -= 1; // Example: zoom in
    }
}

window.addEventListener('click', onMouseClick);

// Parallax scrolling
window.addEventListener('scroll', () => {
    camera.position.z = 5 + window.scrollY * 0.01;
});