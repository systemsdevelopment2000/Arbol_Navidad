const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const button = document.querySelector('#play');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let playing = !reduced;
const completeAt = points.reduce((end,p) => Math.max(end,p.start+p.duration),0);
const scenes = [
  ['Árbol de Navidad. Arrastra para girarlo.', completeAt+7, tree],
  ['Galleta de jengibre bailando', 14, ginger],
  ['San Nicolás saludando', 14, santa],
  ['Renos saltando en la nieve', 14, deer],
  ['Feliz Navidad', 11, greeting],
  ['Cuenta regresiva y fuegos artificiales de 2027', 16, city],
];
const starts = [0];
for (const [,duration] of scenes) starts.push(starts.at(-1)+duration);
const cycle = starts.at(-1);
let current = 0;
function locate() {
  current = 0;
  while (current < scenes.length-1 && time >= starts[current+1]) current++;
  const local = time-starts[current];
  const [name,duration,render] = scenes[current];
  const f = Math.max(0,Math.min(1,(local-(current ? 0 : 1))/1.2,(duration-local)/1.2));
  return {name,render,local,opacity:f*f*(3-2*f)};
}
let time = reduced ? completeAt : 0;
let angle = 0;
let width, height, unit;

// Preparar una textura por carácter y luminosidad para reutilizarla en cada cuadro.
const glyphs = '.:;*+x%#@';
const atlas = document.createElement('canvas');
atlas.width = 12*glyphs.length;
atlas.height = 18*palette.length;
const pen = atlas.getContext('2d');
pen.font = 'bold 18px monospace';
palette.forEach((color,row) => {
  pen.fillStyle = color;
  for (let i=0; i<glyphs.length; i++) {
    pen.globalAlpha = .02+.025*i;
    pen.fillRect(12*i+1,18*row+1,10,16);
    pen.globalAlpha = .56+.055*i;
    pen.fillText(glyphs[i],12*i,18*row+15);
  }
});

const cols = 148, rows = 96;
const depth = new Float32Array(cols*rows);
const colors = new Uint8Array(cols*rows);
const chars = new Uint8Array(cols*rows);
const snow = Array.from({length:280}, () => [random(), random(), .02+.05*random()]);

function draw() {
  ctx.clearRect(0,0,width,height);
  const previous = current;
  const {name,render,local,opacity} = locate();
  if (previous !== current) turn = 0;
  canvas.setAttribute('aria-label',name);
  canvas.style.cursor = render === city ? 'default' : '';
  ctx.save();
  // El fundido se aplica al cuadro compuesto para conservar las oclusiones.
  if (Array.isArray(render)) character(render,local);
  else render(local);
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = 'rgba(0,0,0,'+opacity+')';
  ctx.fillRect(0,0,width,height);
  ctx.restore();
}
function flakes() {
  const cell = unit/32;
  for (const [x,y,speed] of snow) {
    const size = cell*(.8+speed*12);
    ctx.drawImage(atlas,36,54,12,18,x*width+Math.sin(time+x*90)*cell*3,
                  (y+speed*time)%1*height,size,size*1.5);
  }

}
function tree() {
  flakes();
  depth.fill(-Infinity);
  project(points,time,angle,.27,32,82);
  paintCells();
}

let turn = 0;
function character(parts,t) {
  flakes();
  depth.fill(-Infinity);
  const yaw = turn + (parts === greeting ? .2 : .47)*Math.sin(t*.92);
  project(ground,t+2.55,yaw);
  for (const part of parts) {
    if (t < part.start) continue;
    const [rotation,dy] = part.motion(t);
    project(part.cloud,t,yaw,.14,29,86,part.x,part.y,rotation,dy);
  }
  paintCells();
}

// El árbol y los personajes comparten la proyección y el búfer de profundidad.
function project(cloud,t,yaw,tilt=.14,scale=29,base=86,ox=0,oy=0,rotation=0,dy=0) {
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  const up = Math.sqrt(1-tilt*tilt);
  const c = Math.cos(rotation), s = Math.sin(rotation);
  for (const p of cloud) {
    if (p.start>t) continue;
    let {x,y,z} = p;
    if (p.duration && t<p.start+p.duration) {
      const f = (1-(t-p.start)/p.duration)**3;
      x += (p.center[0]-x)*f;
      y += (p.center[1]-y)*f;
      z += (p.center[2]-z)*f;
    }
    if (rotation) {
      const dx = x-ox;
      x = ox+c*dx-s*(y-oy);
      y = oy+s*dx+c*(y-oy);
    }
    y += dy;
    const side = x*cos-z*sin;
    const front = x*sin+z*cos;
    const col = Math.floor(cols/2+side*scale);
    const row = Math.floor(base+(tilt*front-up*y)*scale/1.5);
    if (col<0 || col>=cols || row<0 || row>=rows) continue;
    const index = row*cols+col;
    const distance = up*front+tilt*y;
    if (distance<=depth[index]) continue;
    depth[index] = distance;
    colors[index] = p.color;
    const light = p.light*(p.color<3 ? 1.02-.19*side : 1);
    chars[index] = Math.min(8,Math.floor(9*light));
  }
}
function paintCells() {
  const cell = unit/32;
  const left = (width-cols*cell)/2;
  const top = (height-rows*cell*1.5)/2;
  for (let i=0; i<depth.length; i++) {
    if (depth[i]===-Infinity) continue;
    ctx.drawImage(atlas,12*chars[i],18*colors[i],12,18,
      left+(i%cols)*cell,top+Math.floor(i/cols)*1.5*cell,cell,cell*1.5);
  }
}

function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  unit = Math.min(width/4.45,height/4.95);
  const ratio = Math.min(devicePixelRatio,2);
  canvas.width = width*ratio;
  canvas.height = height*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  draw();
}

let pointerX = null;
canvas.onpointerdown = e => {
  if (scenes[current][2]===city) return;
  canvas.setPointerCapture(e.pointerId);
  pointerX = e.clientX;
};
canvas.onpointermove = e => {
  if (pointerX === null) return;
  const delta = (e.clientX-pointerX)*tau/width;
  if (current===0) angle += delta;
  else turn += delta;
  pointerX = e.clientX;
  draw();
};
canvas.onlostpointercapture = () => pointerX = null;

const loopButton = document.querySelector('#loop');
let repeating = false;
function setRepeat(enabled) {
  repeating = enabled;
  loopButton.setAttribute('aria-pressed',String(enabled));
  loopButton.title = enabled ? 'Volver a todas las escenas (Espacio)' : 'Repetir escena (Espacio)';
}
loopButton.onclick = () => setRepeat(!repeating);
window.addEventListener('keydown',event => {
  if (event.code !== 'Space' || event.ctrlKey || event.metaKey || event.altKey) return;
  // Evitar que Espacio también active el último botón pulsado, por ejemplo Música.
  event.preventDefault();
  if (!event.repeat) setRepeat(!repeating);
});

function advance(seconds) {
  const start = repeating ? starts[current] : 0;
  const duration = repeating ? scenes[current][1] : cycle;
  time = start + (time-start+seconds) % duration;
  if (pointerX === null) angle = (angle + seconds*tau/60) % tau;
}

let frame, last;
function animate(now) {
  if (now-last >= 1000/30) {
    advance((now-last)/1000);
    last = now;
    draw();
  }
  frame = requestAnimationFrame(animate);
}
function updatePlayback() {
  button.title = playing ? 'Pausar' : 'Reproducir';
  button.setAttribute('aria-label',button.title);
  button.querySelector('path').setAttribute('d',playing ? 'M4 3h3v12H4z M11 3h3v12h-3z' : 'M4 2L16 9 4 16Z');
  cancelAnimationFrame(frame);
  last = performance.now();
  if (playing) frame = requestAnimationFrame(animate);
}
button.onclick = () => {
  playing = !playing;
  updatePlayback();
};
document.querySelector('#replay').onclick = () => {
  setRepeat(false);
  angle = time = 0;
  playing = true;
  draw();
  updatePlayback();
};
document.querySelector('#next').onclick = () => {
  setRepeat(false);
  const next = (current+1)%scenes.length;
  time = starts[next];
  if (!playing) {
    const render = scenes[next][2];
    time += render === tree ? completeAt : render === city ? 2 : 8;
  }
  angle = 0;
  last = performance.now();
  draw();
};
const fullscreen = document.querySelector('#fullscreen');
const root = document.documentElement;
const enterFull = root.requestFullscreen || root.webkitRequestFullscreen;
const exitFull = document.exitFullscreen || document.webkitExitFullscreen;
function isFull() {
  return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
}
function updateFullscreen() {
  const active = isFull();
  fullscreen.title = active ? 'Salir de pantalla completa' : 'Pantalla completa';
  fullscreen.setAttribute('aria-label',fullscreen.title);
  fullscreen.querySelector('path').setAttribute('d',active
    ? 'M2 9h7V2m6 0v7h7M2 15h7v7m6 0v-7h7'
    : 'M3 10V3h7m4 0h7v7M3 14v7h7m4 0h7v-7');
}
if (enterFull && exitFull && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
  fullscreen.hidden = false;
  updateFullscreen();
  document.addEventListener('fullscreenchange',updateFullscreen);
  document.addEventListener('webkitfullscreenchange',updateFullscreen);
  fullscreen.onclick = async () => {
    try {
      if (isFull()) await exitFull.call(document);
      else await enterFull.call(root);
    } catch {
      fullscreen.title = 'El navegador bloqueó la pantalla completa. Pulsa para reintentar';
    }
  };
}
window.addEventListener('resize',resize);
resize();
updatePlayback();
