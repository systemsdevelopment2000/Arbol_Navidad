const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const button = document.querySelector('button');
const tau = Math.PI * 2;
const random = Math.random;
let width, height, size, angle = 0, time = 0, last = 0;
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;

// Reutilizar los halos evita crear miles de degradados en cada cuadro.
function halo(color) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 64;
  const pen = sprite.getContext('2d');
  const glow = pen.createRadialGradient(32,32,0,32,32,32);
  glow.addColorStop(0, '#fffde0');
  glow.addColorStop(.14, color);
  glow.addColorStop(.36, color + '55');
  glow.addColorStop(1, color + '00');
  pen.fillStyle = glow;
  pen.fillRect(0,0,64,64);
  return sprite;
}
const gold = halo('#ffb543');
const snow = halo('#daeaff');
const colors = ['#20dc99','#68ffcb','#059683','#ff354b','#ffd673'].map(halo);
const flakes = Array.from({length:220}, () => [random(), random(), 1+random()*4]);
const lights = Array.from({length:3600}, (_,i) => {
  const ribbon = i < 950;
  const y = ribbon ? i/950 : Math.sqrt(random());
  const phase = ribbon ? y*tau*5 + random()*.14 : random()*tau;
  const radius = .43*y*(ribbon ? 1.03 : .68+random()*.34);
  const ornament = random() < .045;
  const color = ribbon ? gold : colors[ornament ? 3+i%2 : i%3];
  return {y, phase, radius, color, scale:ribbon ? .022 : ornament ? .045 : .008+random()*.013};
});

function dot(sprite,x,y,r,opacity) {
  ctx.globalAlpha = opacity;
  ctx.drawImage(sprite,x-r,y-r,2*r,2*r);
}

function draw() {
  ctx.clearRect(0,0,width,height);
  ctx.globalCompositeOperation = 'lighter';
  for (const [x,y,r] of flakes) {
    dot(snow,x*width+8*Math.sin(time+x*90),(y*height+time*r*6)%height,r,.6);
  }
  ctx.save();
  ctx.translate(width/2, height*.43-size*.5);
  dot(gold,0,size*1.07,size*.36,.18);
  for (const [i, light] of lights.entries()) {
    const a = light.phase + angle;
    const depth = Math.sin(a);
    const x = size*light.radius*Math.cos(a);
    const y = size*(light.y+.18*light.radius*depth);
    const shimmer = .84+.16*Math.sin(i+time*3);
    dot(light.color,x,y,size*light.scale,(.62+.37*depth)*shimmer);
  }
  ctx.globalAlpha = 1;
  dot(gold,0,0,size*.19,.7+.2*Math.sin(time*2));
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffe09a';
  ctx.beginPath();
  for (let i=0;i<10;i++) {
    const a = i*Math.PI/5;
    const r = size*(i%2 ? .024 : .06);
    ctx.lineTo(Math.sin(a)*r,-Math.cos(a)*r);
  }
  ctx.fill();
  ctx.restore();
}

function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  size = Math.min(height*.56,width*1.02);
  const ratio = Math.min(devicePixelRatio,2);
  canvas.width = width*ratio;
  canvas.height = height*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  draw();
}

let pointerX = null;
canvas.onpointerdown = e => {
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

let frame;
function animate(now) {
  const delta = Math.min(.06,(now-last)/1000);
  last = now;
  time += delta;
  if (pointerX === null) angle += delta*.34;
  draw();
  frame = requestAnimationFrame(animate);
}
function updatePlayback() {
  button.setAttribute('aria-label',playing ? 'Pausar' : 'Reproducir');
  button.querySelector('path').setAttribute('d',playing ? 'M4 3h3v12H4z M11 3h3v12h-3z' : 'M4 2L16 9 4 16Z');
  cancelAnimationFrame(frame);
  if (playing) frame = requestAnimationFrame(animate);
}
button.onclick = () => {
  playing = !playing;
  updatePlayback();
};
window.addEventListener('resize',resize);
resize();
updatePlayback();
