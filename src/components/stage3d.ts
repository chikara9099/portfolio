/**
 * Stage 3D: the clay desk scene (monitor + printer, desk robot, ATmega32 chip).
 *
 * Loaded lazily by Stage.tsx via dynamic import, so three.js is a separate
 * chunk that never blocks first paint. Kept cheap on purpose:
 *  - renders on demand only (no idle rAF loop), pauses off-screen / hidden tab
 *  - one shadow-casting light, small shadow map, few shadow receivers
 *  - MeshStandardMaterial (no physical/clearcoat lobe), materials cached by colour
 *  - low bevel/curve segment counts, pixel ratio capped at 1.5
 *  - static meshes have matrixAutoUpdate off
 *  - everything (GPU buffers, textures, listeners, observers) disposed on unmount
 */
import {
  BoxGeometry,
  CatmullRomCurve3,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  InstancedMesh,
  Material,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  RepeatWrapping,
  SRGBColorSpace,
  Scene,
  Shape,
  SphereGeometry,
  Texture,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface Stage3D {
  dispose: () => void;
}

/** Spring state for one value: position and velocity */
interface Spring {
  x: number;
  v: number;
}

/**
 * Advance a spring toward `target`, set up the way Apple describes springs:
 * `response` (seconds, how quickly it gets there) and `damping` (1 = no overshoot, < 1 = bounce).
 * Semi-implicit Euler with small substeps stays stable at any frame rate.
 */
function stepSpring(s: Spring, target: number, dt: number, response: number, damping: number) {
  const k = ((2 * Math.PI) / response) ** 2;
  const c = (4 * Math.PI * damping) / response;
  const n = Math.ceil(dt / (1 / 240));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    s.v += (-k * (s.x - target) - c * s.v) * h;
    s.x += s.v * h;
  }
}

const atRest = (s: Spring, target: number) => Math.abs(s.x - target) < 0.0004 && Math.abs(s.v) < 0.002;

/** Progressive resistance past a bound instead of a hard stop */
function rubberband(x: number, limit: number, dimension = 1.4, constant = 0.55) {
  const ax = Math.abs(x);
  if (ax <= limit) return x;
  const over = ax - limit;
  return Math.sign(x) * (limit + (over * dimension * constant) / (dimension + constant * over));
}

export function mountStage3D(
  stage: HTMLElement,
  link: HTMLAnchorElement | null,
  portraitUrl: string,
  reducedMotion: boolean,
): Stage3D | null {
  // Up to 2x so the screen text stays sharp on HiDPI; frames only render on demand
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  // The module owns its canvas so a remount never inherits a lost context
  const canvas = document.createElement('canvas');
  canvas.className = 'stage__gl';
  canvas.setAttribute('aria-hidden', 'true');

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      // High-DPI screens hide aliasing on their own; skip MSAA there
      antialias: dpr < 1.5,
      powerPreference: 'low-power',
    });
  } catch {
    return null; // no WebGL: the CSS scene stays
  }
  stage.append(canvas);
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  const rig = new Group();
  scene.add(rig);

  /* ---------- helpers ---------- */
  const matCache = new Map<string, MeshStandardMaterial>();
  const clay = (color: number, rough = 0.42) => {
    const key = `${color}:${rough}`;
    let m = matCache.get(key);
    if (!m) {
      m = new MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
      matCache.set(key, m);
    }
    return m;
  };

  const roundedShape = (w: number, h: number, r: number) => {
    const s = new Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
    s.lineTo(x + w, y + h - r);
    s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
    s.lineTo(x + r, y + h);
    s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(x, y + r);
    s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
    return s;
  };

  /** Soft "clay" box from a bevelled extrusion; low segment counts keep it light. */
  const roundedBox = (w: number, h: number, d: number, r: number) => {
    const b = Math.min(r * 0.7, d * 0.35, w * 0.2, h * 0.2);
    const g = new ExtrudeGeometry(roundedShape(w - 2 * b, h - 2 * b, Math.max(r - b, 0.01)), {
      depth: d - 2 * b,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 3,
      curveSegments: 6,
    });
    g.translate(0, 0, -(d - 2 * b) / 2);
    return g;
  };

  const mesh = (
    geo: BufferGeometry,
    mat: Material,
    x = 0,
    y = 0,
    z = 0,
    parent: Object3D = rig,
    cast = true,
  ) => {
    const m = new Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    parent.add(m);
    return m;
  };

  const textures: Texture[] = [];
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  /** Canvas texture drawn in `w` x `h` units at `scale` times the resolution */
  const canvasTex = (
    w: number,
    h: number,
    draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
    scale = 1,
  ) => {
    const c = document.createElement('canvas');
    c.width = w * scale;
    c.height = h * scale;
    const g = c.getContext('2d')!;
    const paint = () => {
      g.setTransform(scale, 0, 0, scale, 0, 0);
      g.clearRect(0, 0, w, h);
      draw(g, w, h);
    };
    paint();
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = maxAniso;
    textures.push(t);
    return {
      tex: t,
      redraw: () => {
        paint();
        t.needsUpdate = true;
      },
    };
  };

  /* ---------- the scene ---------- */
  // Pedestal with a grid-paper top (the only big shadow receiver)
  const pedestal = mesh(roundedBox(8.4, 1, 3.8, 0.3), clay(0xf6f0ff, 0.8), 0, -0.5, 0.2, rig, false);
  pedestal.receiveShadow = true;
  const grid = canvasTex(64, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(123,83,244,.22)';
    g.lineWidth = 3;
    g.strokeRect(0, 0, w, h);
  });
  grid.tex.wrapS = grid.tex.wrapT = RepeatWrapping;
  grid.tex.repeat.set(16, 7);
  const gridPlane = mesh(
    new PlaneGeometry(8, 3.5),
    new MeshBasicMaterial({ map: grid.tex, transparent: true, depthWrite: false }),
    0, 0.006, 0.2, rig, false,
  );
  gridPlane.rotation.x = -Math.PI / 2;

  // Wings behind the monitor
  const wingGeo = roundedBox(1.5, 1.0, 0.4, 0.38);
  const wing = clay(0xc844dc, 0.5);
  mesh(wingGeo, wing, -1.95, 1.75, -0.95).rotation.z = 0.3;
  mesh(wingGeo, wing, 1.95, 1.75, -0.95).rotation.z = -0.3;

  // Monitor
  const periwinkle = clay(0x8da5f6);
  mesh(new CylinderGeometry(0.5, 0.62, 0.35, 20), clay(0x7089ea), 0, 0.98, 0.1);
  mesh(roundedBox(3.1, 2.4, 1.1, 0.45), periwinkle, 0, 2.3, 0);
  mesh(roundedBox(2.4, 1.8, 1.0, 0.5), periwinkle, 0, 2.3, -0.85, rig, false);
  mesh(roundedBox(2.66, 1.96, 0.16, 0.24), clay(0x46567f, 0.7), 0, 2.35, 0.5, rig, false);

  // Screen: a small retro window with a 1-bit portrait and a prompt, drawn at 3x for crisp text
  const portrait = new Image();
  const screen = canvasTex(512, 352, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#52b4ff');
    sky.addColorStop(0.62, '#bfe8ff');
    sky.addColorStop(0.621, '#8fd36a');
    sky.addColorStop(1, '#5fb94a');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.95)';
    for (const [x, y, r] of [[60, 44, 40], [98, 38, 30], [430, 40, 36], [462, 48, 24]]) {
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    }
    // window
    const wx = 52;
    const wy = 62;
    const ww = 408;
    const wh = 236;
    g.fillStyle = '#fff';
    g.fillRect(wx, wy, ww, wh);
    g.fillStyle = '#d9d9de';
    g.fillRect(wx, wy, ww, 30);
    g.fillStyle = '#ff7e9d';
    g.fillRect(wx + 12, wy + 9, 12, 12);
    g.fillStyle = '#c4f053';
    g.fillRect(wx + 30, wy + 9, 12, 12);
    g.strokeStyle = '#222';
    g.lineWidth = 5;
    g.strokeRect(wx, wy, ww, wh);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(wx, wy + 30);
    g.lineTo(wx + ww, wy + 30);
    g.stroke();
    // portrait pane: 1-bit dither, scaled nearest-neighbour so the pixels stay square
    const px = wx + 16;
    const py = wy + 46;
    const ps = 172;
    g.fillStyle = '#efeaff';
    g.fillRect(px, py, ps, ps);
    if (portrait.complete && portrait.naturalWidth) {
      g.imageSmoothingEnabled = false;
      g.drawImage(portrait, px, py, ps, ps);
      g.imageSmoothingEnabled = true;
    }
    g.strokeRect(px, py, ps, ps);
    // prompt: two lines only, sized to stay readable when the monitor is small on screen
    const tx = px + ps + 18;
    const room = wx + ww - 14 - tx;
    g.fillStyle = '#4a4a4a';
    g.font = '700 24px "Space Mono", monospace';
    g.fillText('$ whoami', tx, wy + 112);
    g.fillStyle = '#0a0a0a';
    let size = 44;
    do {
      g.font = `800 ${size}px Archivo, "Arial Black", sans-serif`;
    } while (g.measureText('shahriar_').width > room && --size > 20);
    g.fillText('shahriar_', tx, wy + 168);
  }, 3);
  portrait.onload = () => {
    if (disposed) return;
    screen.redraw();
    kick();
  };
  portrait.src = portraitUrl;
  mesh(new PlaneGeometry(2.28, 1.57), new MeshBasicMaterial({ map: screen.tex }), 0, 2.35, 0.6, rig, false);
  // Glass: a faint glossy layer that picks up the studio reflections
  mesh(
    new PlaneGeometry(2.28, 1.57),
    new MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.14, roughness: 0.06, depthWrite: false }),
    0, 2.35, 0.62, rig, false,
  );
  mesh(new SphereGeometry(0.13, 16, 12), clay(0xff7aa8), 1.58, 2.85, 0.15, rig, false);
  const gold = mesh(new SphereGeometry(0.16, 16, 12), clay(0xffc83d), 1.58, 2.4, 0.15, rig, false);
  gold.scale.x = 0.7;

  // Printer base, slot, label, paper
  const base = mesh(roundedBox(3.3, 0.95, 1.9, 0.34), clay(0x8cabf8), 0, 0.475, 0.2);
  base.receiveShadow = true;
  mesh(roundedBox(2.4, 0.14, 0.1, 0.05), clay(0x2c50e0, 0.8), 0, 0.34, 1.17, rig, false);
  const tagTex = canvasTex(400, 128, (g, w, h) => {
    g.fillStyle = '#ff7e9d';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#0a0a0a';
    g.lineWidth = 12;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#0a0a0a';
    g.font = '700 40px "Space Mono", monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('VIEW RESUME', w / 2, h / 2 + 2);
  });
  const tag = mesh(new PlaneGeometry(1.25, 0.4), new MeshBasicMaterial({ map: tagTex.tex }), 0, 0.7, 1.19, rig, false);

  const paperTex = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#0a0a0a';
    g.lineWidth = 8;
    g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#0a0a0a';
    g.fillRect(16, 100, 70, 8);
    g.fillRect(16, 84, 96, 5);
    g.fillStyle = 'rgba(10,10,10,.35)';
    g.fillRect(16, 70, 90, 5);
    g.fillRect(16, 56, 80, 5);
  });
  const paper = mesh(
    new BoxGeometry(2.0, 0.03, 1.5),
    new MeshStandardMaterial({ map: paperTex.tex, emissive: 0xffffff, emissiveIntensity: 0.2, roughness: 0.9 }),
    0, 0.34, 0,
  );

  // Desk robot (the ATmega32 companion bot) with eyes that follow the pointer
  const bot = new Group();
  bot.position.set(-2.45, 0.56, 1.3);
  bot.rotation.y = 0.25;
  rig.add(bot);
  const botPink = clay(0xff8fb0, 0.38);
  mesh(roundedBox(1.05, 0.92, 0.82, 0.26), botPink, 0, 0, 0, bot);
  mesh(roundedBox(0.8, 0.5, 0.06, 0.12), clay(0x1c1530, 0.6), 0, 0.04, 0.42, bot, false);
  const wheelGeo = new CylinderGeometry(0.2, 0.2, 0.12, 18);
  const wheelMat = clay(0x3a2f55, 0.7);
  for (const x of [-0.56, 0.56]) mesh(wheelGeo, wheelMat, x, -0.3, 0.05, bot).rotation.z = Math.PI / 2;
  mesh(new CylinderGeometry(0.035, 0.035, 0.26, 8), botPink, 0, 0.58, 0, bot, false);
  mesh(new SphereGeometry(0.09, 14, 10), clay(0xc4f053, 0.4), 0, 0.74, 0, bot);

  const eyes: Group[] = [];
  const eyeGeo = new SphereGeometry(0.12, 18, 12);
  const pupilGeo = new SphereGeometry(0.06, 12, 8);
  const eyeMat = clay(0xffffff, 0.3);
  const pupilMat = clay(0x1a1018, 0.5);
  for (const x of [-0.18, 0.18]) {
    const pivot = new Group();
    pivot.position.set(x, 0.06, 0.4);
    bot.add(pivot);
    const white = mesh(eyeGeo, eyeMat, 0, 0, 0, pivot, false);
    white.scale.z = 0.55;
    mesh(pupilGeo, pupilMat, 0, 0, 0.06, pivot, false);
    eyes.push(pivot);
  }
  mesh(new TorusGeometry(0.07, 0.022, 6, 12, Math.PI), clay(0xc4f053, 0.4), 0, -0.1, 0.43, bot, false).rotation.z = Math.PI;

  // ATmega32 in its DIP package: the chip behind the robot and most of the lab work
  const dip = new Group();
  dip.position.set(2.45, 0, 0.35);
  dip.rotation.y = -0.95;
  rig.add(dip);
  // Mini breadboard the chip is pushed into
  mesh(roundedBox(1.9, 0.16, 1.05, 0.06), clay(0xf4f1ea, 0.75), 0, 0.08, 0, dip).receiveShadow = true;
  const boardTex = canvasTex(380, 210, (g, w, h) => {
    g.fillStyle = '#f4f1ea';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ff7e9d';
    g.fillRect(14, 10, w - 28, 3);
    g.fillStyle = '#7b53f4';
    g.fillRect(14, h - 13, w - 28, 3);
    g.fillStyle = '#b9b3c4';
    for (let x = 20; x < w - 14; x += 14) {
      for (const y of [24, 36]) g.fillRect(x, y, 5, 5);
      for (const y of [h - 41, h - 29]) g.fillRect(x, y, 5, 5);
      for (let y = 56; y < h - 52; y += 14) g.fillRect(x, y, 5, 5);
    }
    g.fillStyle = '#d6d0de';
    g.fillRect(14, h / 2 - 3, w - 28, 6);
  }, 2);
  const boardTop = mesh(new PlaneGeometry(1.8, 0.98), new MeshBasicMaterial({ map: boardTex.tex }), 0, 0.162, 0, dip, false);
  boardTop.rotation.x = -Math.PI / 2;
  mesh(roundedBox(1.5, 0.2, 0.62, 0.05), clay(0x1f1d26, 0.5), 0, 0.36, 0, dip);
  const dipTex = canvasTex(384, 160, (g, w, h) => {
    g.fillStyle = '#1f1d26';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#121117';
    g.beginPath();
    g.arc(0, h / 2, 22, -Math.PI / 2, Math.PI / 2);
    g.fill();
    g.beginPath();
    g.arc(30, h - 28, 9, 0, 7);
    g.fill();
    g.fillStyle = '#e9e6f2';
    g.font = '700 44px "Space Mono", monospace';
    g.textBaseline = 'middle';
    g.fillText('ATMEGA32', 64, h / 2 - 14);
    g.fillStyle = '#8f8a9e';
    g.font = '400 24px "Space Mono", monospace';
    g.fillText('16PU · AVR', 64, h / 2 + 30);
  });
  const dipTop = mesh(new PlaneGeometry(1.42, 0.56), new MeshBasicMaterial({ map: dipTex.tex }), 0, 0.462, 0, dip, false);
  dipTop.rotation.x = -Math.PI / 2;
  // 20 legs in one draw call
  const legs = new InstancedMesh(
    new BoxGeometry(0.05, 0.22, 0.035),
    new MeshStandardMaterial({ color: 0xd9dce6, metalness: 0.85, roughness: 0.3 }),
    20,
  );
  const m4 = new Matrix4();
  for (let i = 0; i < 20; i++) {
    const x = -0.63 + (i % 10) * 0.14;
    const z = i < 10 ? 0.33 : -0.33;
    legs.setMatrixAt(i, m4.makeTranslation(x, 0.27, z));
  }
  legs.castShadow = true;
  dip.add(legs);

  // Jumper wires from the breadboard to the robot, routed behind the printer
  const wire = (color: number, pts: [number, number, number][]) => {
    const curve = new CatmullRomCurve3(pts.map(([x, y, z]) => new Vector3(x, y, z)));
    mesh(new TubeGeometry(curve, 64, 0.035, 6, false), clay(color, 0.35));
  };
  wire(0xc4f053, [[2.42, 0.2, -0.22], [2.3, 0.55, -0.85], [1.0, 0.07, -1.3], [-1.2, 0.07, -1.25], [-2.3, 0.5, -0.4], [-2.52, 0.6, 0.9]]);
  wire(0xff7e9d, [[2.62, 0.2, -0.12], [2.55, 0.42, -0.95], [0.8, 0.07, -1.5], [-1.4, 0.07, -1.45], [-2.6, 0.42, -0.5], [-2.7, 0.5, 0.95]]);

  // Freeze static transforms; only the rig, paper, robot and eye pivots move
  const dynamic = new Set<Object3D>([rig, paper, bot, ...eyes]);
  rig.traverse((o) => {
    if (dynamic.has(o)) return;
    o.updateMatrix();
    o.matrixAutoUpdate = false;
  });

  // Fonts may land after the chunk; repaint text textures once they do
  document.fonts?.ready.then(() => {
    if (disposed) return;
    screen.redraw();
    tagTex.redraw();
    dipTex.redraw();
    kick();
  });

  /* ---------- lights: sky/ground fill + one shadow-casting key + purple rim ---------- */
  // A soft studio reflected by every material: what makes the clay read as glazed, not flat.
  // Generated once (a few ms), then the generator is thrown away.
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envTex = pmrem.fromScene(room, 0.04).texture;
  textures.push(envTex);
  room.dispose();
  pmrem.dispose();
  scene.environment = envTex;
  scene.environmentIntensity = 0.42;

  scene.add(new HemisphereLight(0xe2d8ff, 0xffb8d4, 1.4));
  const key = new DirectionalLight(0xffffff, 2.1);
  key.position.set(4, 9, 7);
  key.castShadow = true;
  const smallScreen = stage.clientWidth < 600;
  key.shadow.mapSize.set(smallScreen ? 512 : 1024, smallScreen ? 512 : 1024);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -3, near: 4, far: 20 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.radius = 3;
  key.shadow.bias = -0.0008;
  scene.add(key);
  const rim = new DirectionalLight(new Color(0x9a7bff), 1.6);
  rim.position.set(-7, 4, -5);
  scene.add(rim);

  /* ---------- sizing ---------- */
  const view = { w: 1, h: 1 };
  const halfFov = Math.tan(MathUtils.degToRad(camera.fov / 2));
  const resize = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    view.w = w;
    view.h = h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Narrow panels crop the pedestal ends so the objects read bigger
    const fitW = w < 560 ? 3.75 : 4.5;
    const dist = Math.max(fitW / (halfFov * camera.aspect), 4.05 / halfFov);
    camera.position.set(0, 4.4, dist);
    camera.lookAt(0, 2.45 + (w < 560 ? 0.45 : 0), 0);
    camera.updateProjectionMatrix();
    kick();
  };

  /* ---------- state + render on demand ----------
     Motion follows Apple's fluid-interface rules: the drag tracks the pointer 1:1,
     resists past its limit (rubber band), hands its release velocity to a spring,
     and springs always continue from the current value, so the rig can be grabbed mid-flight. */
  const yaw: Spring = { x: 0, v: 0 };
  const pitch: Spring = { x: 0, v: 0 };
  const paperS: Spring = { x: 0, v: 0 };
  const tilt = { yaw: 0, pitch: 0 }; // where the pointer asks the rig to lean
  let paperGoal = 0;
  let dragging = false;
  let dragRaw = 0; // unresisted drag offset (radians)
  let dragBase = 0; // rig yaw when the drag began
  let releaseBounce = false; // a throw just happened: allow a little overshoot
  const history: { t: number; x: number }[] = [];
  let raf = 0;
  let lastT = 0;
  let onScreen = true;
  let disposed = false;
  let pointer: { nx: number; ny: number } | null = null;
  let firstFrame = true;
  const v = new Vector3();

  // Robot: hops (bounces off the desk) and spins when clicked, blinks now and then
  const hop: Spring = { x: 0, v: 0 };
  const spin: Spring = { x: 0, v: 0 };
  let spinGoal = 0;
  let blinkStart = 0;
  let blinkTimer = 0;
  const scheduleBlink = () => {
    blinkTimer = window.setTimeout(() => {
      if (onScreen && !document.hidden && !reducedMotion) {
        blinkStart = performance.now();
        kick();
      }
      scheduleBlink();
    }, 2500 + Math.random() * 3500);
  };
  scheduleBlink();
  const raycaster = new Raycaster();
  const ndc = new Vector2();
  const overBot = (clientX: number, clientY: number) => {
    const r = stage.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.intersectObject(bot, true).length > 0;
  };

  function render(now: number) {
    raf = 0;
    if (disposed || !onScreen || document.hidden) {
      lastT = 0;
      return;
    }
    const dt = lastT ? Math.min((now - lastT) / 1000, 1 / 30) : 1 / 60;
    lastT = now;

    if (dragging) {
      yaw.x = dragBase + rubberband(dragRaw, 1.0);
      yaw.v = 0;
    } else {
      // A throw settles with a little bounce (damping 0.8); hover-follow never overshoots
      stepSpring(yaw, tilt.yaw, dt, 0.4, releaseBounce && !reducedMotion ? 0.8 : 1);
    }
    stepSpring(pitch, tilt.pitch, dt, 0.4, 1);
    stepSpring(paperS, paperGoal, dt, 0.35, 1);
    // User-initiated, so it may bounce; reduced motion gets a calm settle
    stepSpring(hop, 0, dt, 0.5, reducedMotion ? 1 : 0.35);
    stepSpring(spin, spinGoal, dt, 0.7, 0.75);
    bot.position.y = 0.56 + Math.abs(hop.x);
    bot.rotation.y = 0.25 + spin.x;
    let blink = 1;
    if (blinkStart) {
      const k = (now - blinkStart) / 170;
      if (k >= 1) blinkStart = 0;
      else blink = 1 - Math.sin(k * Math.PI) * 0.9;
    }

    rig.rotation.set(pitch.x, yaw.x, 0);
    const t = paperS.x;
    paper.position.z = 1.7 * t;
    paper.position.y = 0.34 - (0.3 * Math.max(0, t - 0.55)) / 0.45;
    paper.rotation.x = -0.22 * t;

    if (pointer) {
      v.set(pointer.nx, pointer.ny, 0.5).unproject(camera).sub(camera.position).normalize().multiplyScalar(14).add(camera.position);
      rig.updateMatrixWorld();
      for (const p of eyes) p.lookAt(v);
    }
    for (const p of eyes) p.scale.y = blink;

    renderer.render(scene, camera);

    if (link) {
      tag.getWorldPosition(v);
      const d = camera.position.distanceTo(v);
      v.project(camera);
      const pxPerUnit = view.h / (2 * d * halfFov);
      link.style.left = `${(v.x * 0.5 + 0.5) * view.w}px`;
      link.style.top = `${(-v.y * 0.5 + 0.5) * view.h}px`;
      link.style.width = `${1.25 * pxPerUnit}px`;
      link.style.height = `${0.4 * pxPerUnit}px`;
    }

    if (firstFrame) {
      firstFrame = false;
      stage.dataset.threed = 'true'; // swap the CSS scene for the canvas only once there's a frame
    }

    const settled =
      !dragging &&
      !blinkStart &&
      atRest(yaw, tilt.yaw) &&
      atRest(pitch, tilt.pitch) &&
      atRest(paperS, paperGoal) &&
      atRest(hop, 0) &&
      atRest(spin, spinGoal);
    if (settled) {
      yaw.x = tilt.yaw;
      pitch.x = tilt.pitch;
      paperS.x = paperGoal;
      hop.x = 0;
      spin.x = spinGoal;
      yaw.v = pitch.v = paperS.v = hop.v = spin.v = 0;
      releaseBounce = false;
      lastT = 0;
    } else {
      kick();
    }
  }

  function kick() {
    if (!raf && !disposed) raf = requestAnimationFrame(render);
  }

  /* ---------- input ---------- */
  const onPointerMove = (e: PointerEvent) => {
    if (!onScreen) return;
    const r = stage.getBoundingClientRect();
    pointer = { nx: ((e.clientX - r.left) / r.width) * 2 - 1, ny: -(((e.clientY - r.top) / r.height) * 2 - 1) };
    if (!reducedMotion) {
      tilt.yaw = MathUtils.clamp(pointer.nx, -1, 1) * 0.32;
      tilt.pitch = -MathUtils.clamp(pointer.ny, -1, 1) * 0.07;
    }
    if (!dragging && stage.contains(e.target as Node)) stage.style.cursor = overBot(e.clientX, e.clientY) ? 'pointer' : '';
    if (dragging) {
      dragRaw += e.movementX * 0.012;
      history.push({ t: e.timeStamp, x: dragBase + rubberband(dragRaw, 1.0) });
      while (history.length > 2 && e.timeStamp - history[0].t > 100) history.shift();
    }
    kick();
  };
  const onPointerDown = (e: PointerEvent) => {
    if ((e.target as Element).closest('a,label,input,button')) return;
    if (overBot(e.clientX, e.clientY)) {
      // Feedback on press, not release: the robot jumps the moment it is touched
      hop.v = 4.2;
      if (!reducedMotion) spinGoal += Math.PI * 2;
      kick();
      return;
    }
    dragging = true;
    // Grab from where the rig is right now, not where it was heading
    dragBase = yaw.x;
    dragRaw = 0;
    history.length = 0;
    history.push({ t: e.timeStamp, x: yaw.x });
    stage.setPointerCapture(e.pointerId);
    stage.style.cursor = 'grabbing';
    kick();
  };
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    // Velocity handoff: the spring starts at the speed the pointer let go with
    const first = history[0];
    const last = history[history.length - 1];
    const span = first && last ? (last.t - first.t) / 1000 : 0;
    yaw.v = span > 0.008 ? MathUtils.clamp((last.x - first.x) / span, -12, 12) : 0;
    releaseBounce = Math.abs(yaw.v) > 0.5;
    stage.style.cursor = '';
    kick();
  };
  const onLeave = () => {
    tilt.yaw = 0;
    tilt.pitch = 0;
    kick();
  };
  const paperOut = () => {
    paperGoal = 1;
    kick();
  };
  const paperIn = () => {
    paperGoal = 0;
    kick();
  };
  const onVisibility = () => {
    if (!document.hidden) kick();
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', onVisibility);
  link?.addEventListener('pointerenter', paperOut);
  link?.addEventListener('pointerleave', paperIn);
  link?.addEventListener('focus', paperOut);
  link?.addEventListener('blur', paperIn);

  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) kick();
  });
  io.observe(stage);

  resize();
  kick();

  return {
    dispose() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      clearTimeout(blinkTimer);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointerup', endDrag);
      stage.removeEventListener('pointercancel', endDrag);
      stage.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      link?.removeEventListener('pointerenter', paperOut);
      link?.removeEventListener('pointerleave', paperIn);
      link?.removeEventListener('focus', paperOut);
      link?.removeEventListener('blur', paperIn);

      const geos = new Set<BufferGeometry>();
      const mats = new Set<Material>();
      scene.traverse((o) => {
        if (o instanceof Mesh) {
          geos.add(o.geometry);
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => mats.add(m));
        }
      });
      portrait.onload = null;
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      key.shadow.map?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      delete stage.dataset.threed;
      stage.style.cursor = '';
    },
  };
}
