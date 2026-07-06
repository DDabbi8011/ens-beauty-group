/* =============================================================
   ENS Beauty Group — real-time 3D bottle (Three.js)
   Procedural glass model (no external 3D assets), drag-to-rotate,
   recolours per house. Graceful fallback if WebGL is unavailable.
   ============================================================= */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const container = document.getElementById('bottle3d');

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); }
  catch (e) { return false; }
}

function boot() {
  if (!hasWebGL()) { showFallback(); return; }
  try { init(); } catch (e) { console.warn('[ENS] 3D bottle failed, using fallback:', e); showFallback(); }
}

function showFallback() {
  const fb = document.getElementById('bottle3dFallback');
  if (fb) { fb.style.backgroundImage = "url('assets/products/whamisa/flowers-oil.jpg')"; fb.classList.add('on'); }
}

/* House palettes: [glass, liquid, cap] */
const HOUSES = {
  whamisa:  { glass: 0xE7B98A, liquid: 0xC77F3C, cap: 0x2c2114, name: 'WHAMISA' },
  oolu:     { glass: 0xE6D9A6, liquid: 0xBFA24E, cap: 0x2b2415, name: '1655H OOLU' },
  beausome: { glass: 0xE7B7A6, liquid: 0xC98B7A, cap: 0x3a251c, name: 'BEAUSOME' },
  ausome:   { glass: 0xAEC9BE, liquid: 0x5f8a7a, cap: 0x1c2f29, name: 'AUSOME' },
  newdays:  { glass: 0xBBD3A6, liquid: 0x6e9a4a, cap: 0x233417, name: 'NEW DAYS' }
};

function makeLabelTexture(name, accent) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const x = c.getContext('2d');
  // cream label ground
  x.fillStyle = '#F4EFE3'; x.fillRect(0, 0, c.width, c.height);
  // the cylinder wraps 360°, so keep art centred with wide margins
  x.textAlign = 'center';
  x.fillStyle = '#2E3A26';
  x.font = '600 92px Georgia, serif';
  x.fillText(name, c.width / 2, 250);
  // rule + subtitle
  x.strokeStyle = accent; x.lineWidth = 5;
  x.beginPath(); x.moveTo(c.width / 2 - 150, 300); x.lineTo(c.width / 2 + 150, 300); x.stroke();
  x.fillStyle = '#6b6250';
  x.font = '400 34px Georgia, serif';
  x.fillText('SCIENTIFICALLY NATURAL', c.width / 2, 360);
  x.font = '400 26px Georgia, serif';
  x.fillStyle = '#9c9480';
  x.fillText('ORGANIC FERMENTED', c.width / 2, 405);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function init() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = container.clientWidth || 480;
  let h = container.clientHeight || 520;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
  camera.position.set(0, 0.25, 7.4);

  // Studio environment (procedural — no external HDR)
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;

  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe4b0, 1.6); rim.position.set(-4, 1.5, -3); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xdfeaff, 0.8); fill.position.set(0, -3, 4); scene.add(fill);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));

  // ---- Bottle geometry ----
  const group = new THREE.Group();
  group.position.y = -0.15;
  scene.add(group);

  const bodyProfile = [
    [0.001, -1.45], [0.55, -1.45], [0.63, -1.36], [0.66, -1.18],
    [0.66, 0.82], [0.6, 1.0], [0.33, 1.18], [0.3, 1.42]
  ].map(p => new THREE.Vector2(p[0], p[1]));

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xE7B98A, roughness: 0.05, metalness: 0, transmission: 1, thickness: 1.3,
    ior: 1.47, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.5,
    attenuationColor: new THREE.Color(0xC77F3C), attenuationDistance: 1.4, transparent: true
  });
  const body = new THREE.Mesh(new THREE.LatheGeometry(bodyProfile, 96), glassMat);
  group.add(body);

  // liquid (partial fill)
  const liqProfile = [
    [0.001, -1.4], [0.58, -1.4], [0.6, -1.1], [0.6, 0.35], [0.0, 0.4]
  ].map(p => new THREE.Vector2(p[0], p[1]));
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: 0xC77F3C, roughness: 0.25, transmission: 0.65, ior: 1.34, thickness: 1.0,
    attenuationColor: new THREE.Color(0x8a4f1f), attenuationDistance: 0.7, envMapIntensity: 0.8
  });
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(liqProfile, 80), liquidMat);
  group.add(liquid);

  // label band (front-of-bottle wrap)
  const labelMat = new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0, envMapIntensity: 0.5 });
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.665, 0.665, 0.82, 96, 1, true), labelMat);
  label.position.y = -0.28;
  group.add(label);

  // cap
  const capMat = new THREE.MeshStandardMaterial({ color: 0x2c2114, roughness: 0.42, metalness: 0.35, envMapIntensity: 1 });
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.62, 64), capMat);
  cap.position.y = 1.72; group.add(cap);
  const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.34, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), capMat);
  capTop.position.y = 2.03; group.add(capTop);

  // gold ring at cap base
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xC69A3A, roughness: 0.28, metalness: 1, envMapIntensity: 1.6 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 24, 80), goldMat);
  ring.rotation.x = Math.PI / 2; ring.position.y = 1.42; group.add(ring);

  // soft contact shadow
  const shadowTex = makeShadowTexture();
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 3.2),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.5 })
  );
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.62; scene.add(shadow);

  // ---- Controls ----
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false; controls.enablePan = false;
  controls.enableDamping = true; controls.dampingFactor = 0.07;
  controls.autoRotate = !reduce; controls.autoRotateSpeed = 1.6;
  controls.minPolarAngle = Math.PI * 0.34; controls.maxPolarAngle = Math.PI * 0.64;
  controls.target.set(0, 0, 0);
  container.addEventListener('pointerdown', () => { controls.autoRotate = false; });
  container.addEventListener('pointerup', () => { if (!reduce) setTimeout(() => controls.autoRotate = true, 2500); });

  // ---- recolour API ----
  let curLabelTex = null;
  function applyHouse(key) {
    const h = HOUSES[key] || HOUSES.whamisa;
    glassMat.color.set(h.glass); glassMat.attenuationColor.set(h.liquid);
    liquidMat.color.set(h.liquid);
    capMat.color.set(h.cap);
    if (curLabelTex) curLabelTex.dispose();
    curLabelTex = makeLabelTexture(h.name, '#' + new THREE.Color(h.glass).getHexString());
    labelMat.map = curLabelTex; labelMat.needsUpdate = true;
  }
  applyHouse('whamisa');
  window.__ensBottle = { setBrand: applyHouse };

  // ---- brand colour swatches ----
  const sw = document.getElementById('bottleSwatches');
  if (sw) {
    sw.innerHTML = Object.keys(HOUSES).map((k, i) =>
      `<button class="bswatch${i === 0 ? ' active' : ''}" data-house="${k}" data-cursor
        style="background:#${new THREE.Color(HOUSES[k].glass).getHexString()}"
        aria-label="${HOUSES[k].name}" title="${HOUSES[k].name}"></button>`).join('');
    sw.querySelectorAll('.bswatch').forEach(b => b.addEventListener('click', () => {
      sw.querySelectorAll('.bswatch').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      applyHouse(b.dataset.house);
    }));
  }

  // ---- animate ----
  const clock = new THREE.Clock();
  (function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    if (!reduce) group.position.y = -0.15 + Math.sin(t * 1.1) * 0.06;
    controls.update();
    renderer.render(scene, camera);
  })();

  // ---- resize ----
  function onResize() {
    w = container.clientWidth; h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h; camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(onResize, 150); });

  container.classList.add('ready');
}

function makeShadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 10, 128, 128, 120);
  g.addColorStop(0, 'rgba(26,30,21,0.55)'); g.addColorStop(1, 'rgba(26,30,21,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); return t;
}

// Kick off after all declarations are initialised
if (container) boot();
