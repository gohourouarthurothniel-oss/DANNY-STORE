/* =========================================================
   Danny Store : poussière fine en fond du héros (Three.js)
   Points discrets qui dérivent lentement, légère répulsion
   au pointeur. Rien si mouvement réduit ou WebGL indisponible.
   ========================================================= */

import * as THREE from './vendor/three.module.js';

(function initHeroDust() {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = document.getElementById('hero-canvas');
  var hero = document.querySelector('.hero');
  if (reduce || !canvas || !hero) return;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
  } catch (e) {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 0, 14);

  var COUNT = 260;
  var positions = new Float32Array(COUNT * 3);
  var speeds = new Float32Array(COUNT);
  for (var i = 0; i < COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 26;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
    speeds[i] = 0.08 + Math.random() * 0.22;
  }
  var geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  var material = new THREE.PointsMaterial({
    color: 0x8f8c84,
    size: 0.055,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    sizeAttenuation: true
  });
  var points = new THREE.Points(geometry, material);
  scene.add(points);

  var targetX = 0;
  var targetY = 0;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function resize() {
    var rect = hero.getBoundingClientRect();
    renderer.setSize(Math.max(2, rect.width), Math.max(2, rect.height), false);
    camera.aspect = rect.width / Math.max(1, rect.height);
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  if (fine) {
    window.addEventListener('pointermove', function (e) {
      targetX = (e.clientX / window.innerWidth - 0.5) * 1.4;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.9;
    }, { passive: true });
  }

  var visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries.some(function (e) { return e.isIntersecting; });
    }, { threshold: 0.02 }).observe(hero);
  }

  var clock = new THREE.Clock();
  var raf = 0;
  function tick() {
    raf = window.requestAnimationFrame(tick);
    if (!visible) return;
    var dt = Math.min(clock.getDelta(), 0.05);
    var pos = geometry.attributes.position;
    for (var i = 0; i < COUNT; i++) {
      var y = pos.getY(i) + speeds[i] * dt;
      if (y > 7.5) y = -7.5;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;
    points.rotation.y += (targetX * 0.12 - points.rotation.y) * 0.04;
    points.rotation.x += (targetY * 0.08 - points.rotation.x) * 0.04;
    renderer.render(scene, camera);
  }
  raf = window.requestAnimationFrame(tick);

  window.addEventListener('pagehide', function () {
    cancelAnimationFrame(raf);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  }, { once: true });
})();
