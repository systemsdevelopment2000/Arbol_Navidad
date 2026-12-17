const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const button = document.querySelector('#play');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let playing = !reduced;
const completeAt = points.reduce((end,p) => Math.max(end,p.start+p.duration),0);
const scenes = [
  ['Árbol de Navidad. Arrastra para girarlo.', completeAt+7, tree],
  ['Cuenta regresiva y fuegos artificiales de 2027', 16, city],
  ['Galleta de jengibre bailando', 9, ginger],
  ['San Nicolás saludando', 10, santa],
  ['Renos saltando en la nieve', 10, deer]
];
const cycle = scenes.reduce((sum,scene) => sum+scene[1],0);
let current = 0;
function locate() {
  let local = time;
  current = 0;
  while (current < scenes.length-1 && local >= scenes[current][1]) {
    local -= scenes[current++][1];
  }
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
  const {name,render,local,opacity} = locate();
  canvas.setAttribute('aria-label',name);
  canvas.style.cursor = current ? 'default' : '';
  ctx.save();
  // El fundido se aplica al cuadro compuesto para conservar las oclusiones.
  render(local);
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
  const cell = unit/32;
  // Proyección ortográfica inclinada con una profundidad por celda ASCII.
  const sin = Math.sin(angle), cos = Math.cos(angle);
  depth.fill(-Infinity);
  for (const p of points) {
    if (p.start>time) continue;
    let {x,y,z} = p;
    if (p.duration && time<p.start+p.duration) {
      const f = (1-(time-p.start)/p.duration)**3;
      x += (p.center[0]-x)*f;
      y += (p.center[1]-y)*f;
      z += (p.center[2]-z)*f;
    }
    const side = x*cos-z*sin;
    const front = x*sin+z*cos;
    const col = Math.floor(cols/2+side*32);
    const row = Math.floor(82+(.27*front-.963*y)*32/1.5);
    const index = row*cols+col;
    const distance = .963*front+.27*y;
    if (distance<=depth[index]) continue;
    depth[index] = distance;
    colors[index] = p.color;
    const light = p.light*(p.color<3 ? 1.02-.19*side : 1);
    chars[index] = Math.min(8,Math.floor(9*light));
  }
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
  if (current) return;
  canvas.setPointerCapture(e.pointerId);
  pointerX = e.clientX;
};
canvas.onpointermove = e => {
  if (pointerX === null) return;
  angle += (e.clientX-pointerX)*tau/width;
  pointerX = e.clientX;
  draw();
};
canvas.onlostpointercapture = () => pointerX = null;

function advance(seconds) {
  time = (time + seconds) % cycle;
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
  angle = time = 0;
  playing = true;
  draw();
  updatePlayback();
};
document.querySelector('#next').onclick = () => {
  const next = (current+1)%scenes.length;
  time = scenes.slice(0,next).reduce((sum,s) => sum+s[1],0);
  time += playing ? 0 : next ? 2 : completeAt;
  angle = 0;
  last = performance.now();
  draw();
};
window.addEventListener('resize',resize);
resize();
updatePlayback();
