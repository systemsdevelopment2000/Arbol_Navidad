// Coordenadas del árbol en 3D. El eje Y apunta hacia arriba.
const tau = 2 * Math.PI;
const points = [];
const palette = ['#49f778','#198c52','#96ffad','#d3efff','#ffca42','#f82041',
                 '#3074ff','#ac54ff','#ff76b2','#ff961d','#ffffff'];
let seed = 2412;
function random() {
  seed = (Math.imul(1664525,seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}

function point(x,y,z,color,light,start,duration=0,center=null) {
  points.push({x,y,z,color,light,start,duration,center});
}

function sphere(center,r,color,start,duration=.35) {
  const [x,y,z] = center;
  const count = Math.ceil(34000*r*r);
  for (let i=0; i<count; i++) {
    const ny = 2*i/count-1;
    const radius = Math.sqrt(1-ny*ny);
    const nx = radius*Math.cos(i*2.39996);
    const nz = radius*Math.sin(i*2.39996);
    const shine = Math.max(0,-.46*nx+.57*ny+.68*nz);
    point(x+nx*r,y+ny*r,z+nz*r,shine>.95 ? 10 : color,
          .51+.52*shine+.22*ny,start,duration,center);
  }
}

function treeRadius(t) {
  return .035+1.32*t**.84;
}

// Ramas agrupadas en espirales cortas, con agujas más claras en las puntas.
for (let i=0; i<1900; i++) {
  const t = Math.sqrt(random());
  const a = random()*tau;
  const length = treeRadius(t)*(.85+.18*random());
  const shade = .38+.56*random();
  for (let j=0; j<16; j++) {
    const k = random();
    const r = length*(.64+.36*k);
    const angle = a+.13*(random()-.5);
    const y = 3.59-3.47*t+.16*(1-k)+.08*random();
    point(r*Math.cos(angle),y,r*Math.sin(angle),random()<.05 ? 2 : j%2,
          shade*(.6+.45*k),1.1+t*2+.16*random());
  }
}
const snowStart = points.length;
for (let i=0; i<21000; i++) {
  const a = tau*random();
  const r = 1.99*Math.sqrt(random());
  point(r*Math.cos(a),.025*random(),r*Math.sin(a),3,.5+random()*.44,2.87+.22*r);
}

const ground = points.slice(snowStart);

// Estrella de cinco puntas formada por diez triángulos.
for (let i=0; i<10; i++) {
  const a = i*tau/10, b = a+tau/10;
  const r = i%2 ? .115 : .266, s = i%2 ? .266 : .115;
  for (let j=0; j<150; j++) {
    const u = random(), v = Math.sqrt(random());
    const x = v*((1-u)*r*Math.sin(a)+u*s*Math.sin(b));
    const y = v*((1-u)*r*Math.cos(a)+u*s*Math.cos(b));
    point(x,3.73+y,.08*(1-v),4,i%2 ? .84 : 1,3.58,.44,[0,3.73,0]);
  }
}

function gift(deg,distance,w,h,d,yaw,color,start) {
  const a = deg*Math.PI/180;
  const x = distance*Math.cos(a), z = distance*Math.sin(a);
  const center = [x,.04,z];
  for (let face=0; face<3; face++) {
    for (const sign of [-1,1]) {
      for (let i=0; i<650; i++) {
        const uvw = [random()-.5,random()-.5,random()-.5];
        uvw[face] = sign*.5;
        const [dx,dy,dz] = uvw;
        const ribbon = Math.abs(dx)<.086 || Math.abs(dz)<.086;
        point(x+w*dx*Math.cos(yaw)-d*dz*Math.sin(yaw),.04+h*(dy+.5),
              z+d*dz*Math.cos(yaw)+w*dx*Math.sin(yaw),ribbon ? 4 : color,
              [.58,1,.87][face],start,.46,center);
      }
    }
  }
  for (const shift of [-.065,0,.065]) {
    sphere([x+shift,h+.068,z],.056,4,start+.4,.2);
  }
}
gift(65,1.50,.36,.32,.34,-.4,6,4.13);
gift(18,1.63,.42,.31,.34,.34,5,5.04);
gift(158,1.61,.27,.41,.28,-.28,7,5.94);
gift(117,1.52,.43,.34,.38,.45,1,6.87);
gift(91,1.75,.27,.20,.25,.65,5,7.76);

for (let i=0; i<13000; i++) {
  const t = random();
  const a = t*tau*3.7-1.1;
  const r = treeRadius(t)+.055+random()*.035;
  const offset = random();
  point(r*Math.cos(a),3.49-3.27*t+.065*offset+.042*Math.sin(a*6),
        r*Math.sin(a),offset>.82 ? 4 : 5,.66+.34*offset,4.61+t*2.81);
}

// Distribuir las esferas por niveles para evitar que se superpongan.
for (let row=0; row<10; row++) {
  const count = 6+row*2;
  for (let i=0; i<count; i++) {
    const t = .14+.089*row+.042*random();
    const a = tau*(i+.32*random())/count+row*2.4;
    const r = treeRadius(t)+.067;
    const color = [5,4,6,8,9,3,5][Math.floor(random()*7)];
    sphere([r*Math.cos(a),3.62-t*3.47,r*Math.sin(a)],.075+.05*random(),
           color,6.8+t*3.7+random()*3);
  }
}
