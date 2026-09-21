const container = document.getElementById('logo-bg');

function canCreateWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

if (!container || window.innerWidth < 768 || !canCreateWebGL()) {
  // Skip quietly on mobile, missing markup, or missing WebGL.
} else if (typeof requestIdleCallback === 'function') {
  requestIdleCallback(() => {
    init().catch((err) => {
      console.warn('[SANGSAENG] 3D logo background skipped:', err);
    });
  }, { timeout: 1500 });
} else {
  setTimeout(() => {
    init().catch((err) => {
      console.warn('[SANGSAENG] 3D logo background skipped:', err);
    });
  }, 200);
}

async function init() {
  const THREE = await import('three');
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = null;

  const camera = new THREE.PerspectiveCamera(26, 1, 0.01, 100);
  camera.position.set(0, 0, 5.4);
  camera.lookAt(0, 0, 0);

  const key = new THREE.DirectionalLight(0xfff4e8, 8.0);
  key.position.set(0, 6, 0);
  key.target.position.set(0, 0, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0015;
  key.shadow.normalBias = 0.02;
  const sc = key.shadow.camera;
  sc.left = -1.6;
  sc.right = 1.6;
  sc.top = 1.6;
  sc.bottom = -1.6;
  sc.near = 0.1;
  sc.far = 12;
  sc.updateProjectionMatrix();
  scene.add(key, key.target);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.25;

  const pivot = new THREE.Group();
  scene.add(pivot);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clock = new THREE.Clock();

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);

    const visibleHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const visibleWidth = visibleHeight * camera.aspect;
    pivot.position.x = visibleWidth * 0.12;
  }

  function tick() {
    const delta = clock.getDelta();
    if (reducedMotion.matches) pivot.rotation.y = 0;
    else pivot.rotation.y += 0.24 * delta;
    renderer.render(scene, camera);
  }

  function startLoop() {
    clock.getDelta();
    renderer.setAnimationLoop(tick);
  }

  function stopLoop() {
    renderer.setAnimationLoop(null);
  }

  new ResizeObserver(resize).observe(container);
  resize();

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') stopLoop();
    else startLoop();
  });

  let model;
  try {
    const gltf = await new GLTFLoader().loadAsync('./sangsaeng_logo_stone.glb');
    model = gltf.scene;
  } catch (err) {
    console.warn('[SANGSAENG] Failed to load sangsaeng_logo_stone.glb', err);
    renderer.dispose();
    renderer.domElement.remove();
    return;
  }

  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  model.traverse((object) => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach((material) => {
      if (!material) return;
      ['map', 'normalMap', 'roughnessMap', 'metalnessMap'].forEach((slot) => {
        const texture = material[slot];
        if (!texture) return;
        texture.anisotropy = anisotropy;
        texture.needsUpdate = true;
      });
    });
  });

  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  model.position.sub(center);
  const maxSide = Math.max(size.x, size.y, size.z, 1e-6);
  model.scale.setScalar(2 / maxSide);
  pivot.add(model);

  if (reducedMotion.matches) pivot.rotation.y = 0;
  renderer.render(scene, camera);
  if (document.visibilityState !== 'hidden') startLoop();
}
