import * as THREE from 'three';
import { cutPlan } from './scripts/flight.cjs';

const renderer = new THREE.WebGLRenderer({ antialias: true });
document.body.append(renderer.domElement);
const scene = new THREE.Scene();
const sky = new THREE.Color(0xffcca2);
scene.background = sky;
scene.fog = new THREE.FogExp2(sky, 0.006);
const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 500);
const sun = new THREE.DirectionalLight(0xffdb9f, 2.3);
sun.position.set(-80, 36, 24);
scene.add(sun, new THREE.HemisphereLight(0xfff6ea, 0x647da3, 1.65));

function place(shape, color, x, y, z) {
  const mesh = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ color }));
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}
const block = (x, y, z, w, h, d, color) =>
  place(new THREE.BoxGeometry(w, h, d), color, x, y, z);

// Leave an open channel for the camera. All geometry is deterministic.
block(0, -0.5, 0, 500, 1, 500, 0x367992);
const walls = [0xaa5450, 0xe7a66e, 0xf6d8ad, 0x457082];
for (const side of [-1, 1]) {
  block(side * 108, 0, 0, 196, 2, 380, 0xc3a58a);
  for (let row = 0; row < 7; row++) {
    for (let i = 0; i < 29; i++) {
      const x = side * (18 + 13 * row), z = (i - 14) * 11;
      const h = 4 + ((i * 13 + row * 7 + side) ** 2 % (9 + row * 3));
      block(x, 1 + h / 2, z, 10, h, 8, walls[(i + row + side + 1) % 4]);
      block(x, h + 1, z, 10.4, 0.6, 8.4, 0x344055);
    }
  }
}
block(0, 0.6, 0, 14, 1.3, 14, 0xb37554);
place(new THREE.CylinderGeometry(2, 4, 32, 12), 0xffe6c6, 0, 17, 0);
place(new THREE.CylinderGeometry(4, 4, 2, 12), 0x993c2e, 0, 33, 0);
place(new THREE.CylinderGeometry(2.5, 2.5, 4, 12), 0xffb435, 0, 36, 0);
place(new THREE.ConeGeometry(4, 4, 12), 0x324359, 0, 40, 0);
const boat = block(-5, 0.7, 0, 2.2, 1.4, 6, 0xfcf1dc);

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
resize();
window.addEventListener('resize', resize);

const smooth = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
const planCache = new Map();
function drawFlight(cut, t, duration) {
  const key = cut + '/' + duration;
  if (!planCache.has(key)) planCache.set(key, cutPlan(cut, duration));
  const plan = planCache.get(key);
  const wide = cut === 'wide';
  const summit = plan.cue(wide ? 74 : 26);
  const approach = smooth(0, summit, t);
  const lift = smooth(plan.cue(wide ? 36 : 10), summit, t);
  const turn = smooth(summit, plan.seconds, t);
  camera.fov = wide ? 52 : 70;
  camera.position.set(0, 5 + lift * 55, (wide ? 98 : 72) * (1 - approach));
  camera.rotation.set(0.13 - 0.53 * lift, -turn * Math.PI * (wide ? 2 : 0.42), 0, 'YXZ');
  camera.updateProjectionMatrix();
  boat.position.z = 5 + 65 * t / plan.seconds;
  renderer.render(scene, camera);
  return renderer.domElement;
}

if (location.hash.startsWith('#render-')) {
  window.drawFlight = drawFlight;
} else {
  const cut = location.hash === '#vertical' ? 'vertical' : 'wide';
  const audio = new Audio();
  const footer = document.querySelector('footer');
  const slider = document.querySelector('input');
  const play = document.querySelector('#play');
  const sound = document.querySelector('#sound');
  audio.muted = true;
  let nextFrame;
  function frame() {
    cancelAnimationFrame(nextFrame);
    slider.value = audio.currentTime;
    drawFlight(cut, audio.currentTime, audio.duration);
    if (!audio.paused) nextFrame = requestAnimationFrame(frame);
  }
  audio.onloadedmetadata = () => {
    slider.max = audio.duration;
    footer.hidden = false;
    window.addEventListener('resize', frame);
    frame();
  };
  audio.onerror = () => { footer.hidden = false; footer.textContent = 'Generate ' + cut + '.wav first.'; };
  play.onclick = () => audio.paused ? audio.play() : audio.pause();
  audio.onplay = () => { play.textContent = 'Pause'; frame(); };
  audio.onpause = () => { play.textContent = 'Play'; frame(); };
  audio.onseeked = frame;
  audio.src = cut + '.wav';
  slider.oninput = () => { audio.currentTime = Number(slider.value); };
  sound.onclick = () => {
    audio.muted = !audio.muted;
    sound.textContent = audio.muted ? 'Unmute' : 'Mute';
  };
}
