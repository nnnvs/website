// Colors run from the zenith through the horizon to the distant and near shore.
export const palettes = {
   skyrim: ['#030e26', '#124065', '#7edcd9', '#315578', '#132f4b', '#051427'],
   hogwarts: ['#100e2d', '#49529e', '#f6b7c3', '#514880', '#262848', '#0c1021'],
   witcher3: ['#172c42', '#b97555', '#ffe8a3', '#996852', '#583c40', '#181e29'],
   red: ['#500e28', '#ec3b21', '#ffbb48', '#b93923', '#6e151e', '#210e1b'],
   halo: ['#03072c', '#0a58a4', '#afffff', '#377e9a', '#0d4164', '#031b30'],
   clair: ['#2d1836', '#ab5f73', '#ffddae', '#a05f69', '#502b49', '#20142c'],
   val: ['#482f75', '#ff6968', '#ffe6af', '#bc5b61', '#593c68', '#182344'],
   cs: ['#2a7897', '#b7d9c2', '#fff3bb', '#d6a565', '#a55a33', '#482931'],
   mw2: ['#273746', '#94b4bf', '#f3ffff', '#5f8196', '#34546e', '#0c2131'],
   portal: ['#091221', '#214461', '#b5edff', '#2c5060', '#152331', '#050d17'],
   portal2: ['#173537', '#498689', '#ffefb8', '#416770', '#153537', '#070f18'],
   rocket: ['#110b35', '#4e20b6', '#ff669d', '#5a3593', '#27185a', '#0c092c'],
   vvvvvv: ['#050633', '#291261', '#5d21a1', '#31186b', '#0d0c3d', '#030414'],
   nfs2se: ['#261c55', '#f65a4e', '#ffcf77', '#b35550', '#542846', '#1c142f'],
};

export const shore = 552;
const { sin, cos, PI, abs, floor } = Math;
export function randomSource(seed) {
   return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
export function gradient(c, y, end, ...colors) {
   const g = c.createLinearGradient(0, y, 0, end);
   colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
   return g;
}
function poly(c, color, ...points) {
   c.fillStyle = color;
   c.beginPath();
   for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
   c.closePath();
   c.fill();
}
function disk(c, x, y, r, color) {
   c.fillStyle = color;
   c.beginPath();
   c.arc(x, y, r, 0, PI * 2);
   c.fill();
}
function glow(c, x, y, r, color) {
   const g = c.createRadialGradient(x, y, 0, x, y, r);
   g.addColorStop(0, color);
   g.addColorStop(1, color.slice(0, 7) + '00');
   disk(c, x, y, r, g);
}

export function sky(c, w, scene, p, rand) {
   c.fillStyle = gradient(c, 0, shore, ...p.slice(0, 3));
   c.fillRect(0, 0, w, shore);
   if (scene.startsWith('portal')) return;
   const pixel = scene === 'vvvvvv';
   const night = ['skyrim','halo','hogwarts','rocket','vvvvvv','clair'].includes(scene);
   if (night) {
      for (let i = 0; i < w * 1.4; i++) {
         const x = rand() * w, y = rand() * 440;
         const r = pixel ? 3 : 0.5 + 1.8 * rand() ** 5;
         c.globalAlpha = rand() * .8;
         c.fillStyle = '#edfbff';
         c.fillRect(x, y, r, r);
         if (r > 2 && !pixel) glow(c, x, y, 7, '#d2f5ff88');
      }
      c.globalAlpha = 1;
   }
   if (pixel) return;
   const x = w * ({ skyrim: .71, hogwarts: .37, witcher3: .32, halo: .69, red: .47, clair: .5, nfs2se: .33 }[scene] || .64);
   const y = night ? (scene === 'clair' ? 255 : 186) : 294;
   const r = { red: 112, clair: 94, hogwarts: 58, halo: 106, skyrim: 29, nfs2se: 92 }[scene] || 48;
   const light = night && scene !== 'clair' ? '#dafaff' : '#ffefb5';
   glow(c, x, y, r * 4.8, light + '6a');
   glow(c, x, y, r * 1.7, light + 'bb');
   disk(c, x, y, r, light);
   if (scene === 'clair') {
      disk(c, x, y, r - 5, gradient(c, y-r, y+r, p[0], '#72394e'));
      glow(c, x, y+r, 60, '#ffffdd');
      for (let i = 0; i < 260; i++) {
         const a = rand() * PI * 2, d = r + rand() ** 2 * 69;
         disk(c, x + cos(a)*d, y + sin(a)*d, rand() * 2, '#fff2ae');
      }
   } else if (scene === 'halo') {
      disk(c, x+3, y-4, r-2, gradient(c, y-r, y+r, '#0c3061', '#85c4d8'));
      c.save();
      c.translate(w*.43, shore);
      c.rotate(.48);
      for (let i = 0; i < 47; i++) {
         c.strokeStyle = i % 9 === 0 ? '#ddffffaa' : '#a6faff44';
         c.lineWidth = 2 + rand()*3;
         c.beginPath();
         c.ellipse(0, 0, 166 + i, 810 + i*2, 0, PI, 2 * PI);
         c.stroke();
      }
      c.restore();
   } else if (night) {
      for (let i = 0; i < 300; i++) {
         const a = rand()*PI*2, d = rand()*r*.9;
         disk(c, x+cos(a)*d, y+sin(a)*d, rand()*r*.11, '#3376aa0b');
      }
   }
   // Bands of windblown, backlit cloud.
   c.save();
   c.scale(1, .09);
   for (let i = 0; i < w/6; i++) {
      glow(c, rand()*w, (rand()*310+114)/.09, rand()*230, night ? '#debfff0b' : '#fff8db22');
   }
   c.restore();
}

function pine(c, x, y, h, color, rand) {
   c.fillStyle = color;
   c.fillRect(x-h*.009, y-h, .018*h, h);
   for (let i = 1; i <= 14; i++) {
      const b = y-h+h*i*.065;
      for (const side of [-1,1]) {
         const d = side * h * (.022+i*.011) * (.54+rand()*.65);
         poly(c, color, x, b-.09*h, x+d*.62, b-.023*h, x+d*.54, b-.049*h,
            x+d, b+.024*h, x+d*.71, b+.008*h, x+d*.77, b+.032*h, x, b+.015*h);
      }
   }
}

function mountains(c, w, scene, p, rand) {
   const snowy = ['skyrim','mw2','halo','witcher3'].includes(scene);
   const shift = Object.keys(palettes).indexOf(scene)*168;
   for (let k = 0; k < 3; k++) {
      const color = p[3+k];
      const base = 403 + k*62;
      let last = base;
      const step = k === 2 ? 4 : 2;
      const haze = gradient(c, base-145, shore, color, k === 0 ? p[2] : color);
      for (let x = 0; x < w+step; x += step) {
         const u = x + shift;
         let ridge = sin(u*.009+2*k) * 53 + 32*cos(u*.022+k) + 14*sin(u*.061)+6*sin(u*.146+k)+rand()*5;
         if (scene === 'red') ridge = Math.round(ridge/48)*52 + rand()*4;
         const y = base - ridge*(1-k*.36) - (k === 0 && snowy ? 38 : 0);
         poly(c, haze, x, last, x+step+.5, y, x+step+.5, shore, x, shore);
         if (snowy && k === 0 && y < 340) {
            const d = (340-y)*(.41 + .19*sin(x*.095) + .16*cos(x*.22) + rand()*.33);
            poly(c, last > y ? '#d6f3fc99' : '#d6f3fc39', x, last, x+step+1, y, x+step-d*.5, y+d);
         }
         if (k && snowy && rand() < .68) {
            const h = 4 + rand()*k*9;
            poly(c, color, x-h*.26, y+4, x, y-h, x+h*.26, y+4);
         }
         last = y;
      }
   }
}

function tower(c, x, base, h, width, color, roof, rand) {
   const y = base - h;
   c.fillStyle = color;
   c.fillRect(x-width/2, y, width, h);
   c.fillStyle = '#05071c44';
   c.fillRect(x, y, width/2, h);
   if (roof) {
      poly(c, color, x-width*.66, y, x, y-roof, x+width*.66, y);
      c.fillStyle = color;
      c.fillRect(x-1, y-roof-14, 2, 22);
   } else {
      for (let i=0; i<width; i+=9) c.fillRect(x-width/2+i, y-5, 5, 6);
   }
   for (let a = x-width/2+4; a < x+width/2-3; a+=7) {
      for (let b=y+7; b<base-7; b+=14) {
         c.fillStyle = rand() < .38 ? '#ffdf8b' : '#060c2344';
         c.fillRect(a, b, 2.3, 6);
      }
   }
}

function citadel(c, w, scene, p, rand) {
   const gothic = scene === 'hogwarts';
   const floating = scene === 'clair';
   const center = w*(floating ? .5 : .59);
   for (let i=0; i < (floating ? 5 : 1); i++) {
      const x = center + (i%2 ? 1 : -1)*Math.ceil(i/2)*w*.215;
      const y = floating ? [420,310,235,395,323][i] : 433;
      const scale = i ? .23 + rand()*.32 : 1;
      const color = p[i ? 4 : 5];
      c.save();
      c.translate(x,y);
      c.scale(scale,scale);
      if (floating) {
         for (let j=-110;j<=110;j+=6) {
            const d = (115-abs(j))*(.3+rand()*.7);
            poly(c, color, j-8, -1, j+10, -1, j-2, d);
         }
      } else {
         poly(c, color, -260, 123, -130, 48, -90, -40, 102, -29, 160, 43, 235, 123);
      }
      for (let j=-5;j<=5;j++) {
         const h = (6-abs(j))*18 + rand()*45;
         tower(c, j*20, 0, h, 15+rand()*23, color, gothic ? h*.65 : floating ? 32 : 0, rand);
      }
      c.restore();
   }
}

function skyline(c, w, p, rand) {
   for (let i=0; i<3; i++) {
      c.save();
      c.translate(w*[.27,.73,.5][i], [304,255,441][i]);
      const scale = i === 2 ? 1 : .48;
      c.scale(scale,scale);
      poly(c,p[4],-154,-8,151,-8,82,53,-72,29);
      poly(c,p[5],-152,-9,0,4,54,82,-84,36);
      for (let j=-4; j<=4; j++) {
         const x = j*29, h = 40+rand()*79;
         tower(c,x,0,h,34,p[4],0,rand);
         poly(c,'#ffb394',x-17,-h,x+17,-h-20,x+17,-h);
         poly(c,'#ff526a',x-19,-h,x+19,-h-24,x+19,-h-17,x-19,-h+7);
      }
      poly(c,'#f34262',-40,-190,0,-142,40,-190,0,-64);
      poly(c,'#ffb1a2',0,-142,40,-190,0,-64);
      c.restore();
   }
}

function palm(c,x,y,h,color,rand) {
   poly(c,color,x-8,y,x-3,y-h,x+3,y-h,x+9,y);
   for (let j=-5;j<=5;j++) {
      c.save();
      c.translate(x,y-h);
      c.rotate(j*.45);
      const d = h*(.33+rand()*.21);
      for(let a=0;a<d;a+=4) {
         const b = a*a/d*.65-a*.36;
         poly(c,color,a,b,a+5,b-1,a+11,b+9+rand()*11);
      }
      c.restore();
   }
}

function cables(c, w, color) {
   c.fillStyle = c.strokeStyle = color;
   c.lineWidth = 2;
   for (let x = -170; x < w+380; x+=380) {
      c.fillRect(x-4, 316, 8, 236);
      for (let i=0; i<3; i++) {
         c.fillRect(x-25, 332+i*19, 50, 5);
         c.beginPath();
         c.moveTo(x-20, 332+i*19);
         c.quadraticCurveTo(x+150, 435+i*12, x+360, 332+i*19);
         c.stroke();
      }
   }
}

export function terrain(c, w, scene, p, rand) {
   if (scene === 'nfs2se') {
      mountains(c, w, scene, p, rand);
      for (let i=0; i<24; i++) {
         palm(c, w*(.69 + rand()*.36), shore, 40+rand()*236, p[5], rand);
      }
      return;
   }
   if (scene.startsWith('portal') || scene === 'vvvvvv' || scene === 'rocket') {
      interior(c, w, scene, p, rand);
      return;
   }
   mountains(c, w, scene, p, rand);
   if (['clair','hogwarts','witcher3'].includes(scene)) citadel(c, w, scene, p, rand);
   if (scene === 'val') skyline(c,w,p,rand);
   if (scene === 'mw2' || scene === 'red') cables(c, w, p[5]);
   if (scene === 'cs') {
      for (let i=0; i < w; i+=48) {
         const h = 100+rand()*87;
         tower(c, i, shore, h, 62, p[4], 0, rand);
         if (rand()<.36) disk(c, i, shore-h, 25, p[4]);
      }
      c.fillStyle = p[5];
      for (let x=0;x<w;x+=100) {
         c.beginPath();
         c.moveTo(x,shore);
         c.lineTo(x,383);
         c.lineTo(x+100,383);
         c.lineTo(x+100,shore);
         c.lineTo(x+85,shore);
         c.arc(x+50,467,35,0,-PI,true);
         c.lineTo(x+15,shore);
         c.fill();
      }
   }
}

// Project the highway and its markings with the same inverse distance so that
// the lights, lane dividers and guardrail posts pass at a consistent speed.
export function highway(c, w, h, time) {
   const depth = h - shore;
   const halfWidth = Math.min(w*.82, depth*2);
   const bend = Math.sin(time*.31)*.13;
   function x(lane, z) {
      return w*(.5 + bend*(1-z)**2) + halfWidth*lane*z;
   }
   function y(z) { return shore + depth*z; }
   function strip(color, lane, width, a=0, b=1, elevation=0) {
      const points = [];
      const count = Math.max(1, Math.ceil((b-a)*24));
      for (let i=0; i<=count; i++) {
         const z = a + (b-a)*i/count;
         points.push(x(lane,z), y(z)-elevation*z);
      }
      for (let i=count; i>=0; i--) {
         const z = a + (b-a)*i/count;
         points.push(x(lane+width,z), y(z)-elevation*z);
      }
      poly(c, color, ...points);
   }
   strip(gradient(c,shore,h,'#aa6564','#49334d','#211c38'), -1.25,2.5);
   strip('#ffbb4e',-.019,.012);
   strip('#ffbb4e',.007,.012);
   for (const side of [-1,1]) {
      strip('#ffefe1',side*.98,.014);
      strip('#271c34',side*1.12,.074);
      for (let i=36; i>=1; i--) {
         const distance = i + 1 - (time*3.6 % 4);
         if (distance < .8) continue;
         const z = 1/distance;
         const px = x(side*1.16,z);
         const py = y(z);
         strip('#fff6e5',side*.49,.018,1/(distance+.4),z);
         c.fillStyle = '#251633';
         c.fillRect(px-8*z,py-98*z,16*z,98*z);
         c.fillStyle = '#ff9965';
         c.fillRect(px-7*z,py-96*z,14*z,13*z);
         if (i%4) continue;
         const top = py - 870*z;
         const lamp = px - side*191*z;
         poly(c,'#1e132c',px-9*z,py,px-5*z,top,px+5*z,top,px+9*z,py);
         poly(c,'#1e132c',px,top, lamp,top-33*z,lamp,top-17*z,px,top+18*z);
         glow(c,lamp,top-15*z,130*z,'#ffba68bb');
         disk(c,lamp,top-15*z,12*z,'#fffbcd');
      }
      strip('#41263a',side*1.16,.003,0,1,74);
      strip('#ef9c79',side*1.16,.003,0,1,79);
   }
}

export function foreground(c,w,h,scene,p,rand) {
   if (scene.startsWith('portal') || ['vvvvvv','rocket'].includes(scene)) return;
   for (const side of [1,-1]) {
      c.save();
      if (side<0) { c.translate(w,0); c.scale(-1,1); }
      const edge = w*(.23+rand()*.17);
      const y = side === 1 ? 628 : 689;
      poly(c,p[5],0,455,edge*.3,y-88,edge*.7,y-30,edge,y,0,y+6);
      for(let i=0;i<32;i++) {
         const x = rand()*edge;
         const b = y - (1-x/edge)*123;
         if (scene === 'cs' || scene === 'val') {
            if (i<3) palm(c,x,b+32,140+rand()*179,p[5],rand);
         } else if (scene === 'red') {
            if (i > 4) continue;
            const d = 45+rand()*165;
            c.lineWidth = d*.073;
            c.lineCap = 'round';
            c.strokeStyle = p[5];
            c.beginPath();
            c.moveTo(x,b+42);
            c.lineTo(x,b-d);
            for (const s of [-1,1]) {
               c.moveTo(x,b-d*.35);
               c.quadraticCurveTo(x+s*d*.22,b-d*.35,x+s*d*.21,b-d*(.55+rand()*.3));
            }
            c.stroke();
         } else {
            pine(c,x,b+12,(1-x/edge)**1.7*(100+rand()*385)+19,p[5],rand);
         }
      }
      c.restore();
   }
}

function interior(c, w, scene, p, rand) {
   if (scene === 'vvvvvv') {
      for (let i=0; i<62; i++) {
         const x = floor(rand()*w/12)*12, y = floor(rand()*shore/12)*12;
         if (abs(x-w/2)<118 && y>110 && y<440) continue;
         const length = 24 + floor(rand()*7)*12;
         c.fillStyle = p[4];
         c.fillRect(x,y,length,24);
         c.fillStyle = ['#fb61cb','#5eeaff','#ac86ff'][i%3];
         c.fillRect(x,y,length,4);
         for(let a=0; a<length; a+=12) c.fillRect(x+a,y+12,6,6);
      }
      return;
   }
   if (scene === 'rocket') {
      for (let i=0; i<w; i+=34) tower(c,i,shore,60+rand()*140,40,p[4],0,rand);
      for (const side of [1,-1]) {
         c.save();
         if (side<0) { c.translate(w,0); c.scale(-1,1); }
         const neon = side > 0 ? '#69eaff' : '#ff6272';
         poly(c,p[5],0,195,w*.42,497,w*.42,shore,0,shore);
         for(let j=0;j<6;j++) {
            const y = 200+j*66;
            poly(c,neon,0,y,w*.42,499+j*9,w*.42,500+j*9,0,y+6);
         }
         for(let j=0;j<900;j++) {
            const a = rand()*.4;
            c.fillStyle = rand()>.5 ? neon : '#ffffffab';
            c.fillRect(w*a, 244+a*650+rand()*(285-a*641), 2, 2);
         }
         c.restore();
      }
      glow(c,w*.5,316,140,'#ffbd84');
      disk(c,w*.5,316,45,'#ffdbbc');
      disk(c,w*.5,316,41,gradient(c,275,357,'#d09089','#231a42'));
      return;
   }
   const lush = scene === 'portal2';
   const size = 94;
   c.fillStyle = p[5];
   c.fillRect(0,0,w,shore);
   for (let x=w/2-Math.ceil(w/2/size)*size; x<w; x+=size) {
      for (let y=-12;y<shore;y+=size) {
         c.fillStyle = rand()<.16 ? p[4] : p[3];
         c.fillRect(x+2,y+2,size-4,size-4);
         if (rand()<.18) {
            c.fillStyle = '#dcffff';
            c.fillRect(x+6,y+9,3,size-18);
         }
      }
   }
   for(const side of [-1,1]) {
      const x=w/2+side*Math.min(w*.19,184);
      const color=side>0?'#ff963d':'#28dbff';
      glow(c,x,318,254,color+'9a');
      disk(c,x,318,96,'#0c1a24');
      disk(c,x,318,87,color);
      disk(c,x,318,80,gradient(c,238,398,p[5],p[4],color));
      glow(c,x,394,72,color+'bf');
   }
   if(lush) {
      for(let i=0;i<w/4;i++) {
         const x=rand()*w, len=rand()*rand()*360;
         c.fillStyle = '#11291d';
         c.fillRect(x,0,1,len);
         for(let y=0;y<len;y+=12) {
            const d=12*rand()-6;
            poly(c,rand()<.5?'#204730':'#588340',x,y,x+d,y+9,x+d*2,y+10);
         }
      }
      for(let i=0;i<18;i++) {
         const x=rand()*w;
         poly(c,'#fffec213',x,0,x+rand()*65,0,x-180,shore,x-275,shore);
      }
      glow(c,w*.56,0,420,'#ffffbbac');
   }
}
