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
function group(x,y,a,paint,scale=1) {
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(a);
  ctx.scale(scale,scale);
  paint();
  ctx.restore();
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

function winter(t) {
  flakes();
  const edge = stage();
  glow(0,300,390,'#102639');
  for (let i=0;i<18;i++) {
    const x = Math.sin(i*71)*Math.min(edge*.9,440);
    const y = 275+240*Math.cos(i*17);
    const r = 4+3*Math.sin(i+t*3);
    if (Math.abs(x)<185) continue;
    line(gold,2,x-r,y,x+r,y);
    line(gold,2,x,y-r,x,y+r);
  }
  oval(0,551,255,18,'#26435b');
  oval(-15,546,216,11,ice);
}
const cocoa = '#381822', cream = '#fff1c9', mint = '#12bd90';
function eyes(x,y,r) {
  for (const s of [-1,1]) {
    oval(s*x,y,r,r*1.26,cocoa);
    oval(s*x-3,y-4,r*.32,r*.32,'white');
  }
}
function smile(y,r) {
  ctx.beginPath();
  ctx.arc(0,y,r,.2,Math.PI-.2);
  ctx.strokeStyle = cocoa;
  ctx.lineWidth = 6;
  ctx.stroke();
}
function ginger(t) {
  winter(t);
  const beat = Math.sin(t*5);
  const dough = '#d7833b';
  group(0,317-24*beat**2,.13*beat,()=>{
    for (const s of [-1,1]) {
      group(s*43,67,s*(-.36+.26*s*beat),()=>{
        line('#89421f',100,0,0,0,119);
        line(dough,91,0,0,0,114);
        line(cream,10,-40,87,-20,74,0,87,20,74,40,87);
      });
      group(54*s,-41,s*(-1.7+.58*s*beat),()=>{
        line('#89421f',91,0,0,0,119);
        line(dough,82,0,0,0,114);
        line(cream,10,-36,85,-18,73,0,85,18,73,36,85);
      });
    }
    oval(0,11,92,119,dough);
    oval(0,-133,120,115,'#984b20');
    oval(0,-138,116,111,dough);
    oval(0,-138,106,101,'#e69a4e');
    for (let i=0;i<52;i++) {
      const a = i*tau/52;
      oval(106*Math.cos(a),-138+101*Math.sin(a),7,7,cream);
    }
    eyes(43,-150,13);
    for (const s of [-1,1]) {
      oval(s*68,-117,16,10,'#fc6c59');
      group(s*28,-30,s*.25,()=>oval(0,0,29,23,red));
    }
    smile(-128,38);
    oval(0,-30,15,15,'#ff536b');
    [mint,red,mint].forEach((color,i)=>{
      oval(0,14+i*36,15,15,color);
      oval(-4,9+i*36,4,4,cream);
    });
  });
}
function santa(t) {
  winter(t);
  group(0,317,0,()=>{
    for (const s of [-1,1]) {
      line('#931d35',76,s*55,112,s*62,195);
      oval(s*74,206,54,27,'#262438');
      group(91*s,-9,s===1 ? -2.14+.45*Math.sin(4*t) : .66,()=>{
        line(red,79,0,0,0,126);
        oval(0,152,39,44,mint);
        oval(33,139,17,23,mint);
        line(ice,30,-31,107,31,107);
      });
    }
    oval(0,52,144,130,ice);
    oval(0,38,142,120,red);
    line('#302337',37,-124,96,124,96);
    line(gold,10,-26,74,26,74,26,117,-26,117,-26,74);
    group(0,-108+5*Math.sin(t*4),.06*Math.sin(t*3),()=>{
      line(red,79,0,-87,-56,-134,-145,-74);
      oval(0,-50,116,110,red);
      oval(0,31,127,113,ice);
      for (let i=-4;i<=4;i++) oval(i*25,110-i*i*4,31,35,ice);
      oval(0,-2,104,75,'#ffbe90');
      eyes(46,-10,10);
      oval(0,57,25,27,cocoa);
      oval(0,69,16,9,red);
      for (const s of [-1,1]) {
        oval(s*73,12,20,13,'#ff8078');
        group(s*39,37,-s*.28,()=>oval(0,0,45,21,'white'));
        line('white',11,s*32,-37,s*56,-32);
      }
      oval(0,16,25,19,'#ff8264');
      line(ice,46,-109,-65,109,-65);
      oval(-146,-61,39,39,'white');
    });
  });
}
function deer(t) {
  winter(t);
  for (const s of [-1,1]) {
    const phase = t*4+s;
    const jump = Math.max(0,Math.sin(phase));
    group(s*143,344-jump*64,-s*.07,()=>{
      for (const sign of [-1,1]) {
        group(sign*37,91,-sign*(.1+jump*.55),()=>{
          line('#ae572d',36,0,0,0,89);
          line(cocoa,38,0,81,0,95);
        });
        line('#ae572d',30,sign*50,45,sign*83,98-jump*65);
        oval(sign*83,98-jump*65,18,19,cocoa);
      }
      oval(0,59,68,87,'#bc6432');
      oval(0,76,46,59,'#ffce8b');
      line(s===1 ? mint : red,33,-57,20,57,20);
      oval(0,39,17,18,gold);
      group(0,-73,.13*Math.sin(phase),()=>{
        for (const d of [-1,1]) {
          line('#f5c183',16,d*44,-45,d*86,-113,d*76,-159);
          line('#f5c183',14,d*68,-84,d*112,-96,d*121,-121);
          line('#f5c183',14,d*80,-128,d*53,-146);
          group(d*89,-38,d*.62,()=>{
            oval(0,0,25,48,'#c76e38');
            oval(0,0,14,34,'#ffad85');
          });
        }
        oval(0,0,93,89,'#cd743d');
        eyes(39,-12,11);
        oval(0,39,57,41,'#ffda9c');
        smile(40,21);
        if (s===1) glow(0,26,54+9*Math.sin(t*6),'#ff1838');
        oval(0,25,28,23,s===1 ? red : cocoa);
        oval(-8,17,7,5,'white');
      });
    },.94);
  }
}
