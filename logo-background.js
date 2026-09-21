const container = document.getElementById('logo-bg');

function canCreateWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function showStill() {
  if (!container) return;
  const mobile = window.innerWidth < 768;
  container.style.backgroundImage = 'url("./images/sangsaeng-symbol.png")';
  container.style.backgroundRepeat = 'no-repeat';
  container.style.backgroundPosition = mobile ? '70% 38%' : '72% 50%';
  container.style.backgroundSize = mobile ? 'min(92vw, 440px)' : 'min(38vw, 520px)';
}

if (!container) {
  // Skip quietly when markup is missing.
} else if (!canCreateWebGL()) {
  showStill();
} else if (typeof requestIdleCallback === 'function') {
  requestIdleCallback(() => {
    init().catch((err) => {
      console.warn('[SANGSAENG] 3D logo background skipped:', err);
      showStill();
    });
  }, { timeout: 1500 });
} else {
  setTimeout(() => {
    init().catch((err) => {
      console.warn('[SANGSAENG] 3D logo background skipped:', err);
      showStill();
    });
  }, 200);
}

async function init() {
  const THREE = await import('three');
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const narrow = window.innerWidth < 768;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, narrow ? 1.5 : 2));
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
  const shadowSize = narrow ? 1024 : 2048;
  key.shadow.mapSize.set(shadowSize, shadowSize);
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
  let layoutWidth = 0;

  function placePivot(width, height) {
    const visibleHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const visibleWidth = visibleHeight * (width / height);
    if (width < 768) {
      pivot.position.set(visibleWidth * 0.05, -visibleHeight * 0.06, 0);
      pivot.scale.setScalar(0.78);
    } else {
      pivot.position.set(visibleWidth * 0.12, 0, 0);
      pivot.scale.setScalar(1);
    }
  }

  function resize() {
    const width = Math.round(container.clientWidth);
    const height = Math.round(container.clientHeight);
    if (!width || !height) return;
    // Mobile URL bars change height on the first scroll. Ignore that jitter so
    // the logo does not jump in size; only relayout on a real width change.
    if (layoutWidth && Math.abs(width - layoutWidth) < 2) return;
    layoutWidth = width;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = `${width}px`;
    renderer.domElement.style.height = `${height}px`;
    placePivot(width, height);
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
    showStill();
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
  container.style.backgroundImage = 'none';

  if (reducedMotion.matches) pivot.rotation.y = 0;
  renderer.render(scene, camera);
  if (document.visibilityState !== 'hidden') startLoop();
}
