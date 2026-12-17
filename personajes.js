// Mismo espacio 3D, nieve, paleta y tiempos de crecimiento que el árbol.
const caramel = palette.push('#ffab57')-1;
const biscuit = palette.push('#d87733')-1;
const dark = palette.push('#311622')-1;
const skin = palette.push('#ffbc8c')-1;
const cream = palette.push('#ffe1a3')-1;
const ginger = [], santa = [], deer = [];

function part(model,x=0,y=0,motion=()=>[0,0]) {
  const cloud = [];
  const joint = {cloud,x,y,motion,start:Infinity};
  model.push(joint);
  // Muestreo de la superficie por espiral de Fibonacci. Cada pieza crece
  // desde su centro y sus caracteres se encienden en una onda ascendente.
  return function shape(cx,cy,cz,w,h,d,color,start,angle=0) {
    joint.start = Math.min(joint.start,start);
    const center = [cx,cy,cz];
    const count = Math.ceil(8400*(w*h+w*d+h*d));
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let i=0;i<count;i++) {
      const v = 2*i/count-1, radius = Math.sqrt(1-v*v);
      const u = radius*Math.cos(i*2.39996), z = radius*Math.sin(i*2.39996);
      const light = .51+.49*Math.max(0,-.45*u+.55*v+.71*z);
      cloud.push({x:cx+c*w*u-s*h*v,y:cy+s*w*u+c*h*v,z:cz+d*z,
        color,light,start:start+.3*(v+1)+.1*(i%13)/13,duration:.55,center});
    }
  };
}

function face(shape,y,z,gap,r,start) {
  for (const s of [-1,1]) {
    shape(s*gap,y,z,r,1.25*r,r*.65,dark,start);
    shape(s*gap-.02,y+.035,z+r*.6,r*.34,r*.34,.02,10,start+.4);
  }
}
function grin(shape,y,z,r) {
  for (let i=-6;i<=6;i++) {
    const a = i/6;
    shape(a*r,y+.12*a*a,z-.07*a*a,.045,.04,.04,dark,4.5+.06*i);
  }
}

function makeCookie() {
  const body = part(ginger);
  body(0,1.57,0,.76,1.03,.34,caramel,1);
  body(0,2.93,0,.94,.93,.39,caramel,2.3);
  for (const s of [-1,1]) {
    const leg = part(ginger,.33*s,1,t=>[.12*Math.sin(t*4),0]);
    leg(.53*s,.66,0,.4,.71,.29,biscuit,.6,s*.38);
    const arm = part(ginger,.48*s,1.97,t=>[.33*Math.sin(t*4),0]);
    arm(1.04*s,1.98,0,.83,.36,.28,caramel,1.6,.06*s);
    for (let i=-5;i<=5;i++) {
      const a = i/5, z = .26*Math.sqrt(1-.75*a*a);
      arm(s*(1.36+.05*Math.cos(i*1.3)),2+.29*a,z,.055,.06,.055,10,4);
      leg(.65*s+.31*a,.48+s*.11*a+.05*Math.cos(i*1.3),z,.06,.06,.055,10,4.2);
    }
    body(s*.23,2.13,.36,.25,.17,.11,5,5,s*.25);
    body(s*.53,2.82,.32,.13,.08,.05,8,4);
  }
  for (let i=0;i<58;i++) {
    const a = tau*i/58;
    body(.82*Math.cos(a),2.93+.81*Math.sin(a),.2,.061,.061,.06,cream,3+i*.035);
  }
  face(body,3.03,.37,.32,.115,3.5);
  grin(body,2.61,.39,.32);
  body(0,2.13,.45,.13,.13,.09,4,5.2);
  [0,5,0].forEach((color,i)=>body(0,1.79-i*.33,.34,.124,.124,.1,color,5.3+i*.4));
}

function makeSanta() {
  const body = part(santa);
  for (const s of [-1,1]) {
    body(.44*s,.47,0,.32,.42,.35,5,.7);
    body(.49*s,.21,.14,.41,.21,.48,dark,.4);
    const arm = part(santa,s*.73,1.86,t=>[s>0 ? .32*Math.sin(4*t) : 0,0]);
    const a = s>0 ? -.8 : -.65;
    arm(1.05*s,s>0 ? 2.17 : 1.52,0,.28,.65,.29,5,1.7,a);
    arm(1.36*s,s>0 ? 2.47 : 1.15,0,.3,.14,.31,10,2.3,a);
    arm(1.52*s,s>0 ? 2.66 : .96,0,.26,.31,.26,0,2.8,a);
    arm(1.36*s,s>0 ? 2.84 : .84,.12,.11,.13,.12,0,3);
  }
  body(0,1.38,0,1.04,.98,.75,5,1.1);
  body(0,.75,0,.91,.21,.68,10,2);
  body(0,1.12,0,1.04,.18,.77,dark,2.4);
  body(0,1.12,.76,.25,.18,.06,4,4);
  body(0,1.12,.82,.14,.088,.04,dark,4.3);
  body(0,2.53,0,.91,.91,.69,3,2.1);
  body(0,2.74,.32,.73,.61,.53,skin,2.6);
  body(0,3.43,0,.82,.62,.69,5,3.1);
  body(-.57,3.68,0,.69,.32,.39,5,3.5,.35);
  body(-1.17,3.38,0,.24,.24,.24,10,4);
  body(0,3.19,.08,.97,.17,.8,10,3.9);
  for (let i=-4;i<=4;i++) {
    body(.169*i,1.89+.029*i*i,.47,.215,.24,.25,10,3.6+.18*Math.abs(i));
  }
  face(body,2.83,.81,.28,.091,4.1);
  body(0,2.21,.77,.165,.16,.06,dark,4.6);
  body(0,2.15,.83,.11,.07,.04,5,4.9);
  for (const s of [-1,1]) {
    body(s*.31,2.98,.81,.16,.046,.055,10,4.7,s*.16);
    body(s*.47,2.59,.735,.12,.08,.07,8,5);
    body(s*.28,2.4,.82,.36,.145,.14,10,5.3,-s*.22);
  }
  body(0,2.57,.95,.185,.14,.13,skin,5.9);
}

function makeDeer() {
  for (const side of [-1,1]) {
    const x = side*1.02;
    const shape = part(deer,x,1.5,t=>{
      const jump = Math.max(0,Math.sin(t*3.8+side))*Math.min(1,Math.max(0,t-5));
      return [-side*.05*jump,.36*jump];
    });
    shape(x,1.13,0,.59,.76,.47,biscuit,.9);
    shape(x,1.08,.33,.41,.57,.2,cream,2.8);
    shape(x,1.63,0,.63,.16,.54,side===1 ? 0 : 5,3.5);
    shape(x,1.48,.54,.145,.145,.11,4,4);
    shape(x,2.26,0,.735,.73,.56,caramel,1.8);
    for (const s of [-1,1]) {
      for (const z of [-.21,.21]) {
        shape(x+s*.31,.47,z,.15,.43,.15,biscuit,.45);
        shape(x+s*.31,.13,z,.17,.13,.175,dark,.7);
      }
      shape(x+s*.53,1.07,.08,.14,.48,.17,biscuit,1.45,s*.28);
      shape(x+s*.64,.67,.09,.15,.16,.17,dark,2);
      shape(x+s*.71,2.56,0,.19,.36,.14,biscuit,2.5,-s*.8);
      shape(x+s*.73,2.57,.1,.105,.23,.07,8,3,-s*.8);
      shape(x+s*.46,3.04,-.12,.098,.43,.1,cream,3,-s*.54);
      shape(x+s*.63,3.52,-.12,.087,.33,.09,cream,3.55,s*.13);
      shape(x+s*.76,3.34,-.12,.08,.29,.09,cream,3.9,-s*.94);
      shape(x+s*.49,3.55,-.12,.077,.21,.08,cream,4.2,s*.86);
    }
    face((dx,...args)=>shape(x+dx,...args),2.37,.52,.283,.092,4.1);
    shape(x,2.02,.5,.42,.31,.21,cream,4.5);
    grin((dx,...args)=>shape(x+dx,...args),1.88,.7,.16);
    shape(x,2.17,.72,.22,.18,.16,side===1 ? 5 : dark,5.4);
    shape(x-.055,2.22,.866,.057,.043,.025,10,5.95);
  }
}
makeCookie();
makeSanta();
makeDeer();

// Letras de cinco columnas. Cada bit encendido genera una esfera en relieve.
const greeting = [];
function makeGreeting() {
  const letters = {
    F:[31,16,16,30,16,16,16], E:[31,16,16,30,16,16,31],
    L:[16,16,16,16,16,16,31], I:[31,4,4,4,4,4,31],
    Z:[31,1,2,4,8,16,31], N:[17,25,25,21,19,19,17],
    A:[14,17,17,31,17,17,17], V:[17,17,17,17,17,10,4],
    D:[30,17,17,17,17,17,30]
  };
  const shape = part(greeting);
  function word(text,y,step,color,start) {
    [...text].forEach((letter,i)=>{
      letters[letter].forEach((bits,row)=>{
        for (let col=0;col<5;col++) {
          if (!(bits & (16>>col))) continue;
          const x = ((i-(text.length-1)/2)*6+col-2)*step;
          shape(x,y+(3-row)*step*1.32,0,step*.55,step*.74,.085,color,start+i*.25+row*.045);
        }
      });
    });
  }
  word('FELIZ',2.86,.135,4,.55);
  word('NAVIDAD',1.56,.108,0,2.25);
  // Estrella y ramitas de acebo.
  for (let i=0;i<5;i++) {
    const a = tau*i/5;
    shape(.13*Math.sin(a),3.91+.13*Math.cos(a),0,.085,.2,.07,4,4.2,-a);
  }
  for (const s of [-1,1]) {
    for (let i=0;i<4;i++) {
      shape(s*(.27+i*.23),.62+.05*i,0,.19,.074,.065,2,4+i*.15,s*.48);
      shape(s*(.27+i*.23),.49+.05*i,0,.18,.069,.065,0,4+i*.15,-s*.3);
    }
    shape(s*.1,.62,.08,.107,.107,.1,5,4.6);
  }
  shape(0,.47,.12,.11,.11,.1,5,4.8);
}
makeGreeting();
