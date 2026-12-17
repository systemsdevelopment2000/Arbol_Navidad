// Escena nocturna. Las coordenadas se expresan en un escenario de 600 unidades.
const gold = '#ffce54', ice = '#e3f7ff', red = '#ec2847';
const lights = [gold,'#58ffbb','#ff5177','#65bfff','#cb8aff',ice];
function stage() {
  const scale = Math.min(width/620,height/700);
  ctx.translate(width/2,height/2);
  ctx.scale(scale,scale);
  ctx.translate(0,-300);
  ctx.lineJoin = ctx.lineCap = 'round';
  return width/scale/2;
}
function oval(x,y,w,h,color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x,y,w,h,0,0,tau);
  ctx.fill();
}
function line(color,w,...xy) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.beginPath();
  for (let i=0;i<xy.length;i+=2) ctx.lineTo(xy[i],xy[i+1]);
  ctx.stroke();
}
function glow(x,y,r,color) {
  const g = ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);
  g.addColorStop(1,color+'00');
  oval(x,y,r,r,g);
}
const digits = ['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717'];
function marquee(value,y,size,color) {
  const str = String(value);
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  for (let k=0;k<str.length;k++) {
    for (let j=0;j<5;j++) for (let i=0;i<3;i++) {
      if (!(digits[str[k]][j] & (4>>i))) continue;
      for (const dx of [-.22,.22]) for (const dy of [-.22,.22]) {
        oval((4*k-2*str.length+1+i+dx)*size,y+(j-2+dy)*size,size*.134,size*.134,color);
      }
    }
  }
  ctx.shadowBlur = 0;
}
function city(t) {
  const edge = stage();
  glow(0,370,580,'#0e2344');
  for (let i=0;i<230;i++) {
    const x = Math.sin(13*i)*edge;
    oval(x,470-((i*137+t*7)%880),.84,.84,ice);
  }
  if (t>=1 && t<6) marquee(6-Math.floor(t),110,30,ice);
  if (t>=6) {
    marquee(2027,88,22,'#ffed86');
    for (let n=0;n<22;n++) {
      const age = t-6-n*.46;
      if (age<-.55 || age>2) continue;
      const x = Math.sin(n*4.1+.8)*Math.min(edge*.75,410);
      const y = 203+60*Math.cos(n*7);
      const color = lights[n%6];
      if (age<0) {
        const h = y+700*age**2;
        line(color,2,x,h,x,h+20);
        continue;
      }
      ctx.globalAlpha = Math.min(1,(2-age)*.8);
      for (let j=0;j<135;j++) {
        const a = j*2.4;
        const r = (1-Math.exp(-2.6*age))*94*Math.sqrt(1-(j/135)**2);
        const px = x+r*Math.cos(a), py = y+r*Math.sin(a)+30*age**2;
        oval(px,py,1.6,1.6,j%7 ? color : ice);
        line(color+'66',1,px,py,px-.09*(px-x),py-.09*(py-y));
      }
      ctx.globalAlpha = 1;
    }
  }
  for (let i=-Math.ceil(edge/44);i<=edge/44;i++) {
    if (i>=-6 && i<=-4) continue;
    const x = i*44, h = 70+Math.floor(113*(.5+.5*Math.sin(21*i)));
    ctx.fillStyle = '#071021';
    ctx.fillRect(x,480-h,42,h);
    line('#647699',1,x,480,x,480-h,x+42,480-h,x+42,480);
    for (let j=0;j<h-14;j+=11) for (let k=6;k<40;k+=8) {
      const lit = Math.sin(i*33+j*78+k*45)>.03;
      ctx.fillStyle = lit ? '#ffe7a0' : '#29395b';
      ctx.fillRect(x+k,470-j,3,5);
      if (lit && k===14) {
        ctx.fillStyle = '#ffe39959';
        ctx.fillRect(x+k+Math.sin(t*3+j)*6,488+j*.7,6,2);
      }
    }
  }
  line('#7185a4',3,-244,480,-200,378,-156,480);
  for (let i=0;i<96;i++) {
    const a = i*tau/96+t*.21;
    const x = -200+66*Math.cos(a), y = 378+66*Math.sin(a);
    if (!(i%8)) line('#495779',1,-200,378,x,y);
    oval(x,y,i%8 ? 1 : 4,i%8 ? 1 : 4,lights[Math.floor(i/8)%6]);
    line(lights[Math.floor(i/8)%6]+'66',1,x,485+(480-y)*.64,x+6,485+(480-y)*.64);
  }
  line('#b4defa',1,-edge,481,edge,481);
}
