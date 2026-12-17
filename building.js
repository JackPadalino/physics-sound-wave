// A school entrance behind the clapping figure, modelled loosely on a modern campus:
// a two-tier yellow block cantilevered over the glass entrance on a canopy, a skinny
// dark-blue slab, a glass stair tower with yellow bands, and silver
// metal-panel wings on a brick base either side, facing a paved plaza.
// Everything is simple boxes with painted (canvas) textures, so there are no image files.
import * as THREE from 'three';

const ZF = -28;          // front wall of the building (the figure stands at z = 0, facing +z)

// ---------- painted textures ----------
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const rnd = (a, b) => a + Math.random() * (b - a);
function noise(g, w, h, n, alpha, light) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(${light ? '255,255,255' : '0,0,0'},${rnd(0, alpha)})`;
    g.fillRect(Math.random() * w, Math.random() * h, rnd(1, 3), rnd(1, 3));
  }
}

const TEX = {
  // 2 m × 1 m of running-bond brick
  brick: () => canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#b3a596'; g.fillRect(0, 0, w, h);
    const cols = ['#8e3b2e', '#9c4532', '#7d3428', '#a3503a', '#88402f'];
    const bw = w / 10, bh = h / 15;
    for (let r = 0; r < 15; r++) for (let i = -1; i < 11; i++) {
      g.fillStyle = cols[(Math.random() * cols.length) | 0];
      g.fillRect(i * bw + (r % 2) * bw / 2 + 1.5, r * bh + 1.5, bw - 3, bh - 3);
    }
    noise(g, w, h, 3000, 0.15, false);
  }),
  // 3 m × 3 m of silver metal panels, 0.75 m tall, staggered seams
  metal: () => canvasTex(256, 256, (g, w, h) => {
    const rh = h / 4;
    for (let r = 0; r < 4; r++) {
      const k = rnd(-8, 8) | 0;
      g.fillStyle = `rgb(${200 + k},${203 + k},${208 + k})`; g.fillRect(0, r * rh, w, rh);
      const grd = g.createLinearGradient(0, r * rh, 0, (r + 1) * rh);
      grd.addColorStop(0, 'rgba(255,255,255,0.12)'); grd.addColorStop(1, 'rgba(0,0,0,0.08)');
      g.fillStyle = grd; g.fillRect(0, r * rh, w, rh);
      g.fillStyle = '#8f949c'; g.fillRect(0, r * rh, w, 2);
      const off = (r % 2) * w / 4;
      for (const x of [off, off + w / 2]) g.fillRect(x, r * rh, 2, rh);
    }
    noise(g, w, h, 600, 0.05, false);
  }),
  // 3 m × 2.1 m of dark ribbon window
  ribbon: () => canvasTex(256, 180, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#5b7da3'); grd.addColorStop(0.5, '#2c4564'); grd.addColorStop(1, '#1b2d44');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.fillStyle = '#9aa1aa'; g.fillRect(0, 0, 4, h); g.fillRect(w / 2 - 2, 0, 4, h);
    g.fillRect(0, 0, w, 5); g.fillRect(0, h - 5, w, 5);
  }),
  // 3 m × 3 m of bright green cladding
  green: () => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#76cc35'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#5fae29'; g.fillRect(0, 0, w, 2); g.fillRect(0, h / 2, w, 2); g.fillRect(0, 0, 2, h);
    noise(g, w, h, 500, 0.05, true);
  }),
  // 4 m × 4 m of asphalt
  asphalt: () => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#26292f'; g.fillRect(0, 0, w, h);
    const img = g.getImageData(0, 0, w, h), d = img.data;      // fine, even grain (no blotches when it tiles)
    for (let i = 0; i < d.length; i += 4) { const k = (Math.random() - 0.5) * 14; d[i] += k; d[i + 1] += k; d[i + 2] += k; }
    g.putImageData(img, 0, 0);
  }),
  // 2 m × 2 m concrete paving slab
  concrete: () => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#9d9b94'; g.fillRect(0, 0, w, h);
    noise(g, w, h, 3000, 0.12, false); noise(g, w, h, 1500, 0.12, true);
    g.fillStyle = '#7d7b75'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h);
  }),
  // 3 m × 3 m of big glossy blue panels
  bluePanel: () => canvasTex(256, 256, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, h);
    grd.addColorStop(0, '#2a74e6'); grd.addColorStop(1, '#1d5fd0');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.fillStyle = '#174ca8'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h);
  }),
  // 3 m × 1.5 m of yellow panels
  yellowPanel: () => canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#f4d22a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#d8b414'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h);
    noise(g, w, h, 300, 0.04, true);
  }),
  // 5.3 m × 1.6 m of stair-tower glass: a thick yellow band under each strip of glass
  stair: () => canvasTex(256, 96, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#a9c8e6'); grd.addColorStop(1, '#4b78a8');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f4d22a'; g.fillRect(0, h - 26, w, 26);
    g.fillStyle = '#5d6670';
    for (const x of [0, w / 4, w / 2, 3 * w / 4]) g.fillRect(x - 1.5, 0, 3, h - 26);
  }),
  // 3 m × 2.4 m of window with yellow frames
  windowYellow: () => canvasTex(256, 205, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#5b7da3'); grd.addColorStop(1, '#22364f');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f4d22a';
    g.fillRect(0, 0, 6, h); g.fillRect(w / 2 - 3, 0, 6, h);
    g.fillRect(0, 0, w, 6); g.fillRect(0, h / 2 - 3, w, 6); g.fillRect(0, h - 6, w, 6);
  }),
  // 1 m × 1 m of grey paving stones
  pavers: () => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#6f6f6c'; g.fillRect(0, 0, w, h);
    const s = w / 2;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const k = rnd(-10, 10) | 0;
      g.fillStyle = `rgb(${128 + k},${128 + k},${124 + k})`;
      g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
    }
    noise(g, w, h, 1500, 0.1, false);
  }),
  hedge: () => canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#2d5a26'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = Math.random() < 0.5 ? 'rgba(90,150,60,0.5)' : 'rgba(10,30,10,0.5)';
      g.beginPath(); g.arc(Math.random() * w, Math.random() * h, rnd(1, 3), 0, 7); g.fill();
    }
  }),
};

// A material whose texture covers tileW × tileH metres; offX/offY (metres) line the pattern up with an edge.
function texMat(make, tileW, tileH, props = {}, offX = 0, offY = 0) {
  const map = make();
  map.repeat.set(1 / tileW, 1 / tileH);
  map.offset.set(-offX / tileW, -offY / tileH);
  return new THREE.MeshStandardMaterial({ map, roughness: 0.8, metalness: 0, ...props });
}

// A box from min/max corners, with UVs in world metres so textures tile at true size and line up across boxes.
function box(x0, x1, y0, y1, z0, z1, mat) {
  const geo = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  geo.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return withWorldUV(new THREE.Mesh(geo, mat));
}
function withWorldUV(mesh) {
  const geo = mesh.geometry;
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    if (ax > 0.5) uv.setXY(i, p.getZ(i) * -Math.sign(n.getX(i)), p.getY(i));
    else if (ay > 0.5) uv.setXY(i, p.getX(i), p.getZ(i));
    else uv.setXY(i, p.getX(i) * Math.sign(n.getZ(i)), p.getY(i));
  }
  uv.needsUpdate = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function addCampus(scene, renderer, ground, grid) {
  const campus = new THREE.Group();
  campus.name = 'campus';
  scene.add(campus);
  const put = (...a) => { const m = box(...a); m.receiveShadow = true; campus.add(m); return m; };

  // ---------- sky, fog and a reflection map for the glass ----------
  const SKY_TOP = new THREE.Color(0x0c2552), SKY_HORIZON = new THREE.Color(0x46709f);
  scene.background = SKY_HORIZON.clone();
  scene.fog.color.copy(SKY_HORIZON);
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(170, 32, 16),
    new THREE.ShaderMaterial({
      uniforms: { top: { value: SKY_TOP }, horizon: { value: SKY_HORIZON } },
      vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 top, horizon; varying vec3 vP;
        void main(){ float h = clamp(normalize(vP).y, 0.0, 1.0); gl_FragColor = vec4(mix(horizon, top, pow(h, 0.55)), 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    })
  );
  sky.renderOrder = -1;
  campus.add(sky);

  const envTex = canvasTex(512, 256, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#1a3a70'); grd.addColorStop(0.47, '#9fc3e8'); grd.addColorStop(0.5, '#c9d4dc');
    grd.addColorStop(0.53, '#4a4c50'); grd.addColorStop(1, '#202226');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
  });
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(envTex).texture;
  pmrem.dispose();

  // ---------- the ground becomes a parking lot ----------
  ground.material = texMat(TEX.asphalt, 4, 4, { roughness: 0.95 });
  grid.material.opacity = 0.35;

  // ---------- materials ----------
  const M = {
    brick: texMat(TEX.brick, 2, 1),
    metal: texMat(TEX.metal, 3, 3, { roughness: 0.45, metalness: 0.35, envMap: env, envMapIntensity: 0.6 }),
    ribbon: texMat(TEX.ribbon, 3, 2.1, { roughness: 0.12, metalness: 0.3, envMap: env }, 0, 7.2),
    green: texMat(TEX.green, 3, 3, { roughness: 0.6 }),
    concrete: texMat(TEX.concrete, 2, 2, { roughness: 0.9 }),
    hedge: texMat(TEX.hedge, 1, 1, { roughness: 1 }),
    yellow: new THREE.MeshStandardMaterial({ color: 0xf4d22a, roughness: 0.5, emissive: 0xf4d22a, emissiveIntensity: 0.45 }),
    blue: texMat(TEX.bluePanel, 3, 3, { roughness: 0.35, metalness: 0.25, envMap: env, envMapIntensity: 0.5 }),
    yellowPanel: texMat(TEX.yellowPanel, 3, 1.5, { roughness: 0.45, emissive: 0xf4d22a, emissiveIntensity: 0.45 }),
    stair: texMat(TEX.stair, 5.3, 1.6, { roughness: 0.15, metalness: 0.25, envMap: env }, 8.3, 6.0),
    windowYellow: texMat(TEX.windowYellow, 3, 2.4, { roughness: 0.15, metalness: 0.2, envMap: env }),
    winUpper: texMat(TEX.windowYellow, 9.2 / 3, 3.4, { roughness: 0.15, metalness: 0.2, envMap: env }, -1.7, 8.2),
    winLower: texMat(TEX.windowYellow, 9.2 / 3, 2.0, { roughness: 0.15, metalness: 0.2, envMap: env }, -1.7, 5.0),
    doorGlass: new THREE.MeshStandardMaterial({ color: 0x3a4a5c, roughness: 0.1, metalness: 0.3 }),
    pavers: texMat(TEX.pavers, 1, 1, { roughness: 0.9 }),
    lime: new THREE.MeshStandardMaterial({ color: 0xc4d94a, roughness: 0.5 }),
    white: new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.5 }),
    recess: new THREE.MeshStandardMaterial({ color: 0x2a2620, roughness: 0.9 }),
    roof: new THREE.MeshStandardMaterial({ color: 0x6d7077, roughness: 0.9 }),
    rail: new THREE.MeshStandardMaterial({ color: 0xc8ccd2, roughness: 0.4, metalness: 0.6, envMap: env }),
    darkGlass: new THREE.MeshStandardMaterial({ color: 0x1c2a3c, roughness: 0.1, metalness: 0.4, envMap: env }),
    stone: new THREE.MeshStandardMaterial({ color: 0xcfc8ba, roughness: 0.85 }),
    red: new THREE.MeshStandardMaterial({ color: 0xff3020, emissive: 0xff2010, emissiveIntensity: 2 }),
    bark: new THREE.MeshStandardMaterial({ color: 0x4a3a2c, roughness: 1 }),
    leaves: new THREE.MeshStandardMaterial({ color: 0x2f5f2a, roughness: 1, flatShading: true }),
  };
  const D = -18;                 // building depth
  const ZB = ZF + D;             // back wall
  const roofed = (m) => [m, m, M.roof, M.roof, m, m];

  const EL = -2.2;               // left edge of the yellow block (1.5 m / 5 ft left of the doors)
  // roof railing: posts every 1.5 m with a top and middle rail
  function railing(x0, x1, y, z) {
    put(x0, x1, y + 0.6, y + 0.66, z - 0.05, z + 0.05, M.rail);
    put(x0, x1, y + 0.3, y + 0.34, z - 0.05, z + 0.05, M.rail);
    const n = Math.floor((x1 - x0) / 1.5) + 1;
    const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.66, 0.05), M.rail, n);
    for (let i = 0; i < n; i++) posts.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x0 + i * 1.5, y + 0.33, z));
    campus.add(posts);
  }

  // ---------- left wing: silver panels with yellow-green stripes ----------
  put(-34, EL, 0, 3.6, ZB, ZF, M.brick);
  put(-34, EL, 3.6, 3.85, ZB, ZF + 0.12, M.stone);
  put(-34, EL, 3.85, 12.5, ZB, ZF, roofed(M.metal));
  for (const y of [6.6, 10.4]) put(-34, EL, y, y + 0.14, ZF, ZF + 0.08, M.lime);
  for (const x of [-31, -25, -19, -13, -7]) put(x, x + 3, 7.2, 9.6, ZF, ZF + 0.05, M.windowYellow);
  for (let x = -32; x <= -5; x += 4.5) put(x, x + 1.4, 1.2, 2.6, ZF, ZF + 0.05, M.darkGlass);

  // ---------- skinny dark-blue slab between the yellow block and the stair tower ----------
  // skinny dark-blue slab, from the back of the building to the edge of the pavement. It is
  // cantilevered: it starts 3 m up, so it hangs over the pavement without touching the ground.
  put(7.4, 8.3, 3, 25.6, ZB, ZF + 9, M.blue);
  put(7.4, 8.3, 0, 3, ZB, ZF, M.brick);                                      // wall below it, inside the building line
  put(EL, 7.4, 4.4, 12.2, ZB, ZF - 1, [M.metal, M.metal, M.roof, M.recess, M.metal, M.metal]);  // building behind the yellow block

  // ---------- entrance: brick piers either side, four yellow doors set back between them ----------
  // doors sit close to the blue slab; the yellow block's left edge is 1.5 m past the doors
  put(EL, -1.0, 0, 4.4, ZB, ZF, M.brick);                                    // left pier
  put(7.0, 7.4, 0, 4.4, ZB, ZF, M.brick);                                    // thin right pier against the blue slab
  put(-1.0, 7.0, 0, 4.4, ZB, ZF - 2.5, M.recess);                            // dark hall behind the doors
  put(-0.7, 6.7, 0, 3.0, ZF - 2.6, ZF - 2.45, M.yellow);                     // door frames
  for (let i = 0; i < 4; i++) {
    const x = -0.4 + i * 1.8;
    put(x, x + 1.4, 0.1, 2.8, ZF - 2.45, ZF - 2.4, M.darkGlass);
    put(x + 0.25, x + 1.15, 0.9, 2.5, ZF - 2.4, ZF - 2.37, M.doorGlass);
  }

  // ---------- two-tier yellow block over the entrance, windows all the way across ----------
  put(EL, 7.4, 4.4, 7.6, ZF - 1, ZF + 4.2, M.yellowPanel);                   // lower box: sticks out furthest; its underside is the canopy
  put(EL, 7.4, 7.6, 12.2, ZF - 1, ZF + 2.6, M.yellowPanel);                  // upper box
  put(EL + 0.5, 6.9, 5.0, 7.0, ZF + 4.2, ZF + 4.26, M.winLower);             // window bands, front
  put(EL + 0.5, 6.9, 8.2, 11.6, ZF + 2.6, ZF + 2.66, M.winUpper);
  put(EL - 0.06, EL, 5.0, 7.0, ZF - 0.6, ZF + 3.8, M.winLower);              // and down the left side
  put(EL - 0.06, EL, 8.2, 11.6, ZF - 0.6, ZF + 2.2, M.winUpper);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 4.4, 16), M.blue);
  col.position.set(EL + 0.9, 2.2, ZF + 3.5);                                     // blue column under the canopy
  campus.add(col);

  // railings along the front of every roof
  railing(-34, EL, 12.5, ZF + 0.2);
  railing(EL, 7.4, 12.2, ZF + 2.4);
  railing(13.6, 44, 11.5, ZF + 0.2);

  // ---------- glass stair tower with thick yellow bands ----------
  put(8.3, 13.6, 0, 4.4, ZF - 1, ZF + 1.2, M.brick);
  put(8.1, 13.8, 4.4, 6.0, ZF - 1.1, ZF + 1.4, M.yellowPanel);               // yellow band, level with the bottom of the yellow block
  put(8.3, 13.6, 6.0, 21.5, ZF - 1, ZF + 1.2, [M.stair, M.stair, M.roof, M.roof, M.stair, M.stair]);
  put(8.1, 13.8, 21.5, 23, ZF - 1.1, ZF + 1.4, M.yellowPanel);               // yellow cap

  // ---------- right wing: silver panels, ribbon window, green corner ----------
  put(11.8, 44, 0, 3.6, ZB, ZF, M.brick);
  put(11.8, 44, 3.6, 3.85, ZB, ZF + 0.12, M.stone);
  put(11.8, 44, 3.85, 11.5, ZB, ZF, roofed(M.metal));
  put(15, 39, 6.0, 8.4, ZF, ZF + 0.06, M.windowYellow);
  put(11.8, 44, 9.6, 9.74, ZF, ZF + 0.08, M.lime);
  put(38, 44, 11.5, 13.5, ZB, ZF - 3, roofed(M.green));
  for (let x = 14; x <= 40; x += 4.5) put(x, x + 1.4, 1.2, 2.6, ZF, ZF + 0.05, M.darkGlass);

  // ---------- plaza, planters, bollards ----------
  put(-40, 46, 0, 0.1, ZF, ZF + 9, M.pavers);
  put(-40, 46, 0, 0.13, ZF + 9, ZF + 9.25, M.stone);                          // curb
  for (const [x0, x1] of [[-32, -12], [14, 34]]) {
    put(x0, x1, 0, 0.45, ZF + 0.4, ZF + 1.8, M.stone);                        // planter
    put(x0 + 0.15, x1 - 0.15, 0.45, 1.15, ZF + 0.55, ZF + 1.65, M.hedge);
  }
  const bx = [-12.6, -10, -7.4, -4.8, -2.2, 0.4, 3.0, 5.6, 10.0, 12.6];            // none where the blue slab meets the curb
  const bollards = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 12), M.white, bx.length);
  bx.forEach((x, i) => bollards.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 0.45, ZF + 8.6)));
  campus.add(bollards);

  // ---------- a few trees off to the right ----------
  for (const [x, z, s] of [[38, -25, 1.1], [43, -21, 0.9], [-44, -23, 1]]) {
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.25 * s, 3.5 * s, 8), M.bark);
    trunk.position.y = 1.75 * s; t.add(trunk);
    for (const [dx, dy, dz, r] of [[0, 4.6, 0, 2.0], [1.1, 4.0, 0.4, 1.5], [-1.0, 4.2, -0.3, 1.6], [0.2, 5.6, 0.2, 1.4]]) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), M.leaves);
      b.position.set(dx * s, dy * s, dz * s); t.add(b);
    }
    t.position.set(x, 0, z);
    campus.add(t);
  }

  return campus;
}
