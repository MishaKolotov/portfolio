/* The coil: ten years as a spiral of glass panes.
   One turn is a year, one pane is a month, January 2016 to now, plus one empty pane for the next role. */
import type { MonthSpan } from './months';

const TAU = Math.PI * 2;
const STEP = TAU / 12;
const PITCH = 0.66;

type Vec3 = [number, number, number];
type Uniforms = Record<string, WebGLUniformLocation | null>;
interface Program { p: WebGLProgram; u: Uniforms }
interface Target { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number }

/** Everything about the camera and the light that is blended between two places on the page. */
const KEYS = ['fov', 'roll', 'sx', 'sy', 'gain', 'scrim', 'warm', 'cool', 'spin', 'base', 'fog'] as const;
type Key = (typeof KEYS)[number];
interface Camera extends Record<Key, number> { cam: Vec3; look: Vec3; rot: number }
interface Pose extends Camera { hi: string | null }
type PoseInput = Omit<Pose, 'base' | 'fog'> & Partial<Pick<Pose, 'base' | 'fog'>>;

export interface Point { x: number; y: number; w: number }
export interface PagePose { a: string; b: string; u: number }
export interface Frame { pane: (month: number, radius: number) => Point; pose: PagePose }

export interface CoilOptions {
  /** Index of the empty pane, the month after the current one. */
  next: number;
  /** Months to light up, by name. Every name also gets a camera pose of its own. */
  spans: Record<string, MonthSpan>;
  reduced: boolean;
  isPaused?: () => boolean;
  /** Which two poses the page is between, and how far (0 to 1). */
  getPose?: () => PagePose;
  getHighlight?: () => string | null;
  getVeil?: (narrow: boolean) => number;
  onFrame?: (f: Frame) => void;
}

export interface Coil {
  start: () => void;
  stop: () => void;
  pointer: (x: number, y: number) => void;
  setReduced: (v: boolean) => void;
}

/* ---------- small maths ---------- */
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: Vec3): Vec3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a: number, b: number, u: number): number => a + (b - a) * u;
const clamp = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number): number => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

function viewProj(p: Pick<Camera, 'cam' | 'look' | 'fov' | 'roll' | 'sx' | 'sy'>, aspect: number): Float32Array {
  const f = norm(sub(p.look, p.cam));
  const r = norm(cross(f, [Math.sin(p.roll), Math.cos(p.roll), 0]));
  const u = cross(r, f);
  const c = p.cam, h = 1 / Math.tan(p.fov / 2), n = 0.05, fa = 60;
  const V = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, c), -dot(u, c), dot(f, c), 1];
  const P = [h / aspect, 0, 0, 0, 0, h, 0, 0, -p.sx, -p.sy, (fa + n) / (n - fa), -1, 0, 0, (2 * fa * n) / (n - fa), 0];
  const M = new Float32Array(16);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    let s = 0;
    for (let k = 0; k < 4; k++) s += P[k * 4 + j] * V[i * 4 + k];
    M[i * 4 + j] = s;
  }
  return M;
}

function project(M: Float32Array, w: Vec3, W: number, H: number): Point {
  const x = M[0] * w[0] + M[4] * w[1] + M[8] * w[2] + M[12];
  const y = M[1] * w[0] + M[5] * w[1] + M[9] * w[2] + M[13];
  const q = M[3] * w[0] + M[7] * w[1] + M[11] * w[2] + M[15];
  return { x: ((x / q) * 0.5 + 0.5) * W, y: (0.5 - (y / q) * 0.5) * H, w: q };
}

/* ---------- shaders ---------- */
const HEAD = '#version 300 es\nprecision highp float;';
const RAMP = `
vec3 ramp(float x){
  vec3 a=vec3(.10,.34,1.),b=vec3(.32,.70,1.),c=vec3(1.,.90,.74),d=vec3(1.,.60,.22),e=vec3(1.,.29,.06);
  x=clamp(x,0.,1.);
  return x<.38?mix(a,b,x/.38):x<.66?mix(b,c,(x-.38)/.28):x<.86?mix(c,d,(x-.66)/.20):mix(d,e,(x-.86)/.14);
}`;
const glf = (n: number): string => (Number.isInteger(n) ? `${n}.` : String(n));

const paneVertex = (next: number): string => `${HEAD}
in vec2 aQ; in vec4 aI;
uniform mat4 uM; uniform vec3 uCam; uniform float uRot,uPitch,uPulse; uniform vec2 uHalf; uniform float uPad;
out vec2 vP; out float vT,vOn,vFr,vD,vL,vS,vPu;
void main(){
  float t=aI.x, th=t*0.52359877+uRot, R=1.+aI.y*.06;
  vec3 rad=vec3(cos(th),sin(th),0.), u=normalize(vec3(-sin(th),cos(th),uPitch/6.2831853)), v=normalize(cross(rad,u));
  vec3 c=rad*R+vec3(0.,0.,(t-${glf(next)})*uPitch/12.);
  vec2 p=aQ*(uHalf+uPad); vec3 w=c+u*p.x+v*p.y;
  vec3 e=normalize(uCam-c); vD=length(uCam-w); vFr=abs(dot(rad,e));
  vP=p; vT=t; vL=aI.y; vOn=aI.z; vS=aI.w;
  float q=(t-uPulse)/2.6; vPu=exp(-q*q);
  gl_Position=uM*vec4(w,1.);
}`;

const paneFragment = (next: number): string => `${HEAD}
in vec2 vP; in float vT,vOn,vFr,vD,vL,vS,vPu; out vec4 o;
uniform vec2 uHalf,uRes; uniform float uDim,uGain,uTime,uScrim,uScrimX,uBase,uFog;
${RAMP}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
  float d=box(vP,uHalf,.036), px=max(fwidth(d),1e-4), a=abs(d);
  float next=step(${glf(next - 0.5)},vT), on=max(vOn*.72,uBase)*(1.-next);
  float soft=.011*smoothstep(1.9,.7,vD), blur=max(px,soft);
  float w=.0058, core=smoothstep(w+blur,max(w-blur,0.),a)*min(1.,(w+px*.4)/(w+blur*.9));
  float inside=smoothstep(px,-px,d), gr=1.-vFr;
  float inner=exp(d*13.)*inside, outer=exp(-max(d,0.)*20.)*(1.-inside);
  float s=vP.x*1.35+vP.y*1.05+vFr*1.7+vS*.22; s=fract(s); float sheen=smoothstep(.0,.14,s)*smoothstep(.40,.15,s);
  vec3 col=ramp(vT/${glf(next - 1)});
  float dash=1., pulse=.70+.30*sin(uTime*2.1);
  if(next>.5){ float per=abs(vP.x)/uHalf.x>abs(vP.y)/uHalf.y?vP.y:vP.x; dash=.25+.75*smoothstep(.40,.46,fract(per*13.+uTime*.25)); col=vec3(1.,.74,.42);}
  float layer=mix(1.,.38,vL);
  float edge=(1.05+.9*gr*gr+vPu*2.4+on*2.3)*layer;
  float fill=(.030+.10*gr*gr+.13*sheen*(1.-vL)+.20*inner*(1.+on*1.2)+vPu*.22+on*(.22+.24*sheen))*inside*mix(1.,.30,vL);
  float halo=outer*(.16+on*.42+vPu*.40)*layer;
  if(next>.5){ edge=2.6*pulse*layer; fill=(.05+.35*inner)*pulse*inside*layer; halo=outer*.55*pulse*layer; }
  float off=mix(1.,uDim,1.-max(vOn*(1.-next),next*.7));
  float fog=exp(-max(vD-2.4,0.)*uFog), near=smoothstep(.32,1.15,vD);
  float sc=mix(1.,smoothstep(uScrimX-.24,uScrimX+.20,gl_FragCoord.x/uRes.x),uScrim);
  float k=off*fog*near*sc*uGain*smoothstep(.012,.11,vFr);
  vec3 c=col*(core*edge*dash*1.9+fill+halo)+mix(col,vec3(1.),.7)*core*edge*dash*(.14+.34*on+.45*vPu);
  o=vec4(c*k,0.);
}`;

const BACK_VERTEX = `${HEAD}
in vec2 aQ; out vec2 v; void main(){v=aQ;gl_Position=vec4(aQ,0.,1.);}`;
const BACK_FRAGMENT = `${HEAD}
in vec2 v; out vec4 o;
uniform vec2 uRes; uniform vec3 uG1,uG2; uniform float uWarm,uCool;
void main(){
  vec2 a=vec2(uRes.x/uRes.y,1.);
  vec3 top=vec3(.050,.098,.235), bot=vec3(.020,.038,.098);
  vec3 c=mix(bot,top,smoothstep(-1.,1.,v.y));
  float d1=length((v-uG1.xy)*a)/uG1.z, d2=length((v-uG2.xy)*a)/uG2.z;
  c+=vec3(1.,.36,.12)*uWarm*exp(-d1*d1*2.2);
  c+=vec3(.08,.26,.95)*uCool*exp(-d2*d2*2.2); c+=vec3(.30,.62,1.)*uCool*.9*exp(-d2*d2*26.);
  c=mix(c,vec3(.0275,.0510,.1216),smoothstep(-.62,-1.,v.y));
  o=vec4(c,1.);
}`;

const DUST_VERTEX = `${HEAD}
in vec4 aD; uniform mat4 uM; uniform float uTime,uPx; out float vA,vZ;
void main(){
  vec3 p=aD.xyz; p.x+=sin(uTime*.11+aD.w*40.)*.12; p.y+=cos(uTime*.09+aD.w*70.)*.12;
  vec4 q=uM*vec4(p,1.); gl_Position=q; float d=max(q.w,.05); gl_PointSize=clamp(uPx*(.004+.010*fract(aD.w*7.))/d,1.,22.);
  vA=(.25+.75*fract(aD.w*13.))*smoothstep(.2,1.4,d)*exp(-d*.16); vZ=p.z;
}`;
const dustFragment = (next: number): string => `${HEAD}
in float vA,vZ; out vec4 o; uniform float uPitch,uGain;
${RAMP}
void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.0,r); o=vec4(ramp((vZ*12./uPitch+${glf(next)})/${glf(next - 1)})*a*a*vA*.55*uGain,0.); }`;

const POST_VERTEX = `${HEAD}
in vec2 aQ; out vec2 v; void main(){v=aQ*.5+.5;gl_Position=vec4(aQ,0.,1.);}`;
const DOWN_FRAGMENT = `${HEAD}
in vec2 v; out vec4 o; uniform sampler2D uS; uniform vec2 uT; uniform float uFirst;
void main(){
  vec3 c=texture(uS,v).rgb*4.; c+=texture(uS,v+uT*vec2(1.,1.)).rgb+texture(uS,v+uT*vec2(-1.,1.)).rgb+texture(uS,v+uT*vec2(1.,-1.)).rgb+texture(uS,v-uT).rgb; c*=.125;
  if(uFirst>.5){ float m=max(c.r,max(c.g,c.b)); c*=smoothstep(.22,.95,m); c=min(c,vec3(6.)); } o=vec4(c,1.);
}`;
const UP_FRAGMENT = `${HEAD}
in vec2 v; out vec4 o; uniform sampler2D uS; uniform vec2 uT; uniform float uK;
void main(){
  vec3 c=texture(uS,v+vec2(-2.,0.)*uT).rgb+texture(uS,v+vec2(2.,0.)*uT).rgb+texture(uS,v+vec2(0.,-2.)*uT).rgb+texture(uS,v+vec2(0.,2.)*uT).rgb;
  c+=2.*(texture(uS,v+vec2(-1.,1.)*uT).rgb+texture(uS,v+vec2(1.,1.)*uT).rgb+texture(uS,v+vec2(1.,-1.)*uT).rgb+texture(uS,v+vec2(-1.,-1.)*uT).rgb); o=vec4(c/12.*uK,1.);
}`;
const FINAL_FRAGMENT = `${HEAD}
in vec2 v; out vec4 o; uniform sampler2D uS,uB; uniform float uBloom;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec3 c=texture(uS,v).rgb+texture(uB,v).rgb*uBloom;
  vec3 hi=1.-exp(-(c-.55)*1.55); c=mix(c,.55+hi*.45,step(.55,c));
  c+=(h(gl_FragCoord.xy)-.5)/150.; o=vec4(c,1.);
}`;

function must<T>(v: T | null, what: string): T {
  if (v === null) throw new Error(`WebGL gave no ${what}`);
  return v;
}

/** Hands the sources to the browser and asks nothing back: any question here would make it wait. */
function build(gl: WebGL2RenderingContext, vs: string, fs: string): WebGLProgram {
  const p = must(gl.createProgram(), 'program');
  for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const sh = must(gl.createShader(type), 'shader');
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    gl.attachShader(p, sh);
  }
  /* Every full-screen pass shares one vertex array, so the quad has to sit in the same slot everywhere. */
  gl.bindAttribLocation(p, 0, 'aQ');
  gl.linkProgram(p);
  return p;
}

function ready(gl: WebGL2RenderingContext, p: WebGLProgram): Program {
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    const logs = gl.getAttachedShaders(p)?.map((sh) => gl.getShaderInfoLog(sh)) ?? [];
    throw new Error([gl.getProgramInfoLog(p), ...logs].filter(Boolean).join('\n') || 'program did not link');
  }
  const u: Uniforms = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(p, i);
    if (info) u[info.name] = gl.getUniformLocation(p, info.name);
  }
  return { p, u };
}

/* ---------- camera poses ---------- */
const zOf = (t: number, next: number): number => ((t - next) * PITCH) / 12;

function spanPose(id: string, [a, b]: MonthSpan, next: number, narrow: boolean, tight: number): PoseInput {
  const mid = (Math.max(a, b - 14) + b) / 2;
  const z = zOf(b, next);
  return {
    cam: [0, 0, z + (b - a < 5 ? 2.25 : 1.95)], look: [0, 0, z - 3], fov: 0.92, roll: 0,
    sx: narrow ? 0 : 0.6 + 0.28 * tight, sy: narrow ? 0 : -0.04,
    rot: Math.PI * (narrow ? 0.5 : 0.83) - mid * STEP, spin: 0.03,
    gain: b - a > 24 ? 0.82 : 1, scrim: narrow ? 0 : 1,
    warm: 0.16 * smooth(60, 130, b), cool: 0.26 + 0.1 * (1 - smooth(20, 110, b)), hi: id,
  };
}

/** @param tight 0 to 1: the squarer the window, the further right the coil stands, clear of the text. */
function buildPoses(o: CoilOptions, narrow: boolean, tab: boolean, tight: number): Record<string, Pose> {
  const turn = o.next * STEP;
  const poses: Record<string, PoseInput> = {
    hero: narrow
      ? { cam: [-0.62, 0.22, tab ? 3.1 : 3.3], look: [0, 0, -1.2], fov: 0.92, roll: -0.04, sx: 0.08, sy: tab ? -1.1 : -1.05, rot: 1.55 - turn, spin: 0.08, gain: 1.05, scrim: 0, warm: 0.2, cool: 0.26, base: 0.34, hi: null }
      : { cam: [-1.0, 0.5, 2.72], look: [0, 0, -1.2], fov: 0.8, roll: -0.09, sx: 0.49 + 0.21 * tight, sy: -0.13, rot: 1.27 - turn, spin: 0.09, gain: 1.05, scrim: 0, warm: 0.22, cool: 0.3, base: 0.34, hi: null },
    short: { cam: [0, 0, 1.75], look: [0, 0, -3], fov: 0.86, roll: 0, sx: 0, sy: 0, rot: 0.9, spin: 0.08, gain: 0.9, scrim: 0, warm: 0.1, cool: 0.26, base: 0.2, hi: null },
    /* The last screen: straight into the opening, the empty pane on top. */
    contact: { cam: [0, 0, narrow ? 4.6 : 2.3], look: [0, 0, -3], fov: 0.92, roll: 0, sx: 0, sy: narrow ? 0.51 : -0.05, rot: Math.PI / 2 - turn, spin: 0.05, gain: 1, scrim: 0, warm: 0.1, cool: 0.1, base: 0.34, fog: narrow ? 0.5 : 1.7, hi: null },
  };
  for (const [id, span] of Object.entries(o.spans)) poses[id] = spanPose(id, span, o.next, narrow, tight);
  return Object.fromEntries(Object.entries(poses).map(([id, p]) => [id, { base: 0, fog: 0.1, ...p }]));
}

function blend(a: Camera, b: Camera, u: number): Camera {
  const v = (x: Vec3, y: Vec3): Vec3 => [mix(x[0], y[0], u), mix(x[1], y[1], u), mix(x[2], y[2], u)];
  let d = b.rot - a.rot;
  d -= Math.round(d / TAU) * TAU;
  const out = { cam: v(a.cam, b.cam), look: v(a.look, b.look), rot: a.rot + d * u } as Camera;
  for (const k of KEYS) out[k] = mix(a[k], b[k], u);
  return out;
}

/* ---------- scene ---------- */
const PANE_HALF = [0.224, PITCH * 0.285] as const;
const LEVELS = 6;
const DUST = 900;
/** Fewer pixels when the device cannot keep up; the look stays, the edges get softer. */
const QUALITY = [1, 0.78, 0.6];
const SLOW_FRAME = 1 / 42;
/** Seconds the light needs to come to rest after the last change. */
const SETTLE = 1.5;

/** Draws the coil into the canvas. Returns null when the browser has no WebGL 2. */
export function mountCoil(canvas: HTMLCanvasElement, opt: CoilOptions): Coil | null {
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!context) return null;
  const gl = context;
  const { next, spans } = opt;
  let reduced = opt.reduced;

  const hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
  /* All six are handed over first and checked after, so they compile side by side. */
  const [back, pane, dust, down, up, final] = [
    [BACK_VERTEX, BACK_FRAGMENT],
    [paneVertex(next), paneFragment(next)],
    [DUST_VERTEX, dustFragment(next)],
    [POST_VERTEX, DOWN_FRAGMENT],
    [POST_VERTEX, UP_FRAGMENT],
    [POST_VERTEX, FINAL_FRAGMENT],
  ].map(([vs, fs]) => build(gl, vs, fs)).map((p) => ready(gl, p));

  let targets: Target[] = [];
  function target(w: number, h: number): Target {
    const t = must(gl.createTexture(), 'texture');
    const f = must(gl.createFramebuffer(), 'framebuffer');
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, hdr ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f, w, h };
  }
  function buildTargets(W: number, H: number): void {
    for (const x of targets) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); }
    targets = [target(W, H)];
    for (let i = 1; i <= LEVELS; i++) targets.push(target(Math.max(2, W >> i), Math.max(2, H >> i)));
  }

  function buffer(data: Float32Array, usage: number): WebGLBuffer {
    const b = must(gl.createBuffer(), 'buffer');
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    return b;
  }
  const quad = buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  let seed = 7;
  const random = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  /* Two sheets of glass per month: [month, layer, lit, sheen offset]. */
  const N = next + 1;
  const panes = new Float32Array(N * 2 * 4);
  const lit = new Float32Array(N);
  for (let i = 0; i < N; i++) for (let l = 0; l < 2; l++) {
    const k = (l * N + i) * 4;
    panes[k] = i; panes[k + 1] = 1 - l; panes[k + 2] = 0; panes[k + 3] = random();
  }
  const paneBuffer = buffer(panes, gl.DYNAMIC_DRAW);

  const specks = new Float32Array(DUST * 4);
  const length = (next * PITCH) / 12;
  for (let i = 0; i < DUST; i++) {
    const an = random() * TAU, ra = 0.25 + 3.2 * Math.sqrt(random());
    specks[i * 4] = Math.cos(an) * ra; specks[i * 4 + 1] = Math.sin(an) * ra; specks[i * 4 + 2] = 2.5 - random() * (length + 4); specks[i * 4 + 3] = random();
  }
  const dustBuffer = buffer(specks, gl.STATIC_DRAW);

  function vertexArray(setup: () => void): WebGLVertexArrayObject {
    const v = must(gl.createVertexArray(), 'vertex array');
    gl.bindVertexArray(v);
    setup();
    gl.bindVertexArray(null);
    return v;
  }
  function attribute(at: number, b: WebGLBuffer, size: number): void {
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
  }
  const screenArray = vertexArray(() => attribute(0, quad, 2));
  const paneArray = vertexArray(() => {
    const at = gl.getAttribLocation(pane.p, 'aI');
    attribute(0, quad, 2);
    attribute(at, paneBuffer, 4);
    gl.vertexAttribDivisor(at, 1);
  });
  const dustArray = vertexArray(() => attribute(gl.getAttribLocation(dust.p, 'aD'), dustBuffer, 4));

  let narrow = false, tab = false, tight = 0;
  let poses = buildPoses(opt, narrow, tab, tight);
  let cur: Camera | null = null;
  let clock = 0, last = 0, raf = 0, running = false, dim = 1;
  let mx = 0, my = 0, tx = 0, ty = 0;
  let quality = 0, slow = 0, counted = 0;
  let awake = SETTLE, scene = '';

  function resize(): void {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const r = Math.min(window.devicePixelRatio || 1, 1.75, Math.sqrt(3.2e6 / Math.max(1, w * h))) * QUALITY[quality];
    const W = Math.max(1, Math.round(w * r)), H = Math.max(1, Math.round(h * r));
    if (canvas.width !== W || canvas.height !== H || !targets.length) { canvas.width = W; canvas.height = H; buildTargets(W, H); }
    const isNarrow = w < 900, isTab = isNarrow && w >= 600;
    const isTight = isNarrow ? 0 : Math.round(clamp((1.66 - w / Math.max(1, h)) / 0.55, 0, 1) * 20) / 20;
    if (isNarrow !== narrow || isTab !== tab || isTight !== tight) {
      narrow = isNarrow; tab = isTab; tight = isTight;
      poses = buildPoses(opt, narrow, tab, tight);
      cur = null;
    }
  }

  function draw(dt: number, jump: boolean): void {
    resize();
    const W = canvas.width, H = canvas.height, aspect = W / H;
    const page = opt.getPose ? opt.getPose() : { a: 'hero', b: 'hero', u: 0 };
    const veil = opt.getVeil ? opt.getVeil(narrow) : 1;
    const A = poses[page.a] ?? poses.hero, B = poses[page.b] ?? A;
    const aim = blend(A, B, reduced ? (page.u > 0.5 ? 1 : 0) : page.u);
    if (!reduced && !opt.isPaused?.()) clock += dt;

    cur = cur ? blend(cur, aim, jump || reduced ? 1 : 1 - Math.exp(-dt * 5.2)) : aim;
    const follow = jump ? 1 : 1 - Math.exp(-dt * 4);
    mx = mix(mx, tx, follow); my = mix(my, ty, follow);

    /* Months light up one by one, each at its own speed. */
    const hi = opt.getHighlight?.() || (page.u > 0.5 ? B.hi : A.hi);
    const span = hi ? spans[hi] : undefined;
    let moved = false;
    for (let i = 0; i < N; i++) {
      const want = span && i >= span[0] && i <= span[1] ? 1 : 0;
      const v = jump ? want : lit[i] + (want - lit[i]) * (1 - Math.exp(-dt * (9 - 3 * Math.abs(Math.sin(i * 1.7)))));
      if (Math.abs(v - lit[i]) > 0.0005) moved = true;
      lit[i] = v; panes[i * 4 + 2] = v; panes[(N + i) * 4 + 2] = v;
    }
    dim = mix(dim, span ? 0.3 : 1, jump ? 1 : 1 - Math.exp(-dt * 7));
    if (moved || jump) { gl.bindBuffer(gl.ARRAY_BUFFER, paneBuffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, panes); }

    const p = { cam: [...cur.cam] as Vec3, look: cur.look, fov: cur.fov, roll: cur.roll, sx: cur.sx, sy: cur.sy };
    if (!reduced) { p.cam[0] += mx * 0.16; p.cam[1] -= my * 0.12; }
    if (aspect < 1.45 && !narrow) p.fov = cur.fov * (1 + (1.45 - aspect) * 0.35);
    const M = viewProj(p, aspect);
    const rot = cur.rot + (reduced ? 0 : Math.sin(clock * 0.32) * cur.spin);
    const near = project(M, [0, 0, 0.1], 2, 2), far = project(M, [0, 0, zOf(20, next)], 2, 2);

    gl.bindFramebuffer(gl.FRAMEBUFFER, targets[0].f); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND); gl.useProgram(back.p); gl.bindVertexArray(screenArray);
    gl.uniform2f(back.u.uRes, W, H);
    const front = smooth(0.4, 1.4, near.w);
    gl.uniform3f(back.u.uG1, mix(1.15, clamp(near.x - 1, -2, 2), front), mix(-1.1, clamp(1 - near.y, -2, 2), front), narrow ? 0.9 : 1.15);
    gl.uniform3f(back.u.uG2, far.w > 0 ? far.x - 1 : 0, far.w > 0 ? 1 - far.y : 0, 1.1);
    gl.uniform1f(back.u.uWarm, cur.warm * veil); gl.uniform1f(back.u.uCool, cur.cool * (0.35 + 0.65 * veil));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(dust.p); gl.bindVertexArray(dustArray);
    gl.uniformMatrix4fv(dust.u.uM, false, M); gl.uniform1f(dust.u.uTime, clock); gl.uniform1f(dust.u.uPx, H);
    gl.uniform1f(dust.u.uPitch, PITCH); gl.uniform1f(dust.u.uGain, cur.gain * veil);
    gl.drawArrays(gl.POINTS, 0, DUST);

    gl.useProgram(pane.p); gl.bindVertexArray(paneArray);
    gl.uniformMatrix4fv(pane.u.uM, false, M); gl.uniform3fv(pane.u.uCam, p.cam);
    gl.uniform1f(pane.u.uRot, rot); gl.uniform1f(pane.u.uPitch, PITCH); gl.uniform1f(pane.u.uTime, clock);
    gl.uniform1f(pane.u.uPulse, reduced ? -50 : -14 + ((clock * 21) % 190));
    gl.uniform2f(pane.u.uHalf, PANE_HALF[0], PANE_HALF[1]); gl.uniform1f(pane.u.uPad, 0.17); gl.uniform2f(pane.u.uRes, W, H);
    gl.uniform1f(pane.u.uDim, dim); gl.uniform1f(pane.u.uGain, cur.gain * veil); gl.uniform1f(pane.u.uScrim, cur.scrim);
    gl.uniform1f(pane.u.uScrimX, 0.56); gl.uniform1f(pane.u.uBase, cur.base); gl.uniform1f(pane.u.uFog, cur.fog);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N * 2);

    /* Bloom: down the chain, back up, then tone map. */
    gl.disable(gl.BLEND); gl.bindVertexArray(screenArray); gl.activeTexture(gl.TEXTURE0); gl.useProgram(down.p); gl.uniform1i(down.u.uS, 0);
    for (let i = 1; i <= LEVELS; i++) {
      const from = targets[i - 1], to = targets[i];
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.bindTexture(gl.TEXTURE_2D, from.t);
      gl.uniform2f(down.u.uT, 1 / from.w, 1 / from.h); gl.uniform1f(down.u.uFirst, i === 1 ? 1 : 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(up.p); gl.uniform1i(up.u.uS, 0);
    for (let i = LEVELS; i > 1; i--) {
      const from = targets[i], to = targets[i - 1];
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.bindTexture(gl.TEXTURE_2D, from.t);
      gl.uniform2f(up.u.uT, 1 / from.w, 1 / from.h); gl.uniform1f(up.u.uK, 0.92); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(final.p);
    gl.uniform1i(final.u.uS, 0); gl.uniform1i(final.u.uB, 1); gl.uniform1f(final.u.uBloom, 0.3);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, targets[1].t);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, targets[0].t);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null);

    if (opt.onFrame) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      opt.onFrame({
        pane: (t, radius) => { const a = t * STEP + rot; return project(M, [Math.cos(a) * radius, Math.sin(a) * radius, zOf(t, next)], w, h); },
        pose: page,
      });
    }
  }

  /** Forty frames in a row slower than 42 a second on average: draw fewer pixels. */
  function watchSpeed(dt: number): void {
    slow += dt;
    if (++counted < 40) return;
    if (slow / counted > SLOW_FRAME && quality < QUALITY.length - 1) quality++;
    slow = 0; counted = 0;
  }

  /** With motion reduced or paused the picture changes only after the reader does something. */
  function resting(gap: number): boolean {
    if (!reduced && !opt.isPaused?.()) { awake = SETTLE; return false; }
    const now = [reduced, window.scrollY, canvas.clientWidth, canvas.clientHeight, opt.getHighlight?.(), reduced ? 0 : tx, reduced ? 0 : ty].join();
    if (now !== scene) { scene = now; awake = SETTLE; }
    awake -= Math.min(gap, 0.05);
    return awake < 0;
  }

  function loop(now: number): void {
    raf = requestAnimationFrame(loop);
    const gap = (now - last) / 1000 || 0.016;
    last = now;
    if (resting(gap)) return;
    if (gap < 0.25) watchSpeed(gap);
    draw(Math.min(0.05, gap), false);
  }

  draw(0.016, true);
  return {
    start() { if (!running) { running = true; last = performance.now(); slow = 0; counted = 0; awake = SETTLE; raf = requestAnimationFrame(loop); } },
    stop() { running = false; cancelAnimationFrame(raf); },
    pointer(x, y) { tx = x; ty = y; },
    setReduced(v) { reduced = v; },
  };
}
