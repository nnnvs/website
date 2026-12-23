import { drawDragon } from './dragon';

// Positions are relative to the artwork, including the part clipped by object-fit.
const lighting = {
   'arkham-chapel': [[.497,.31,.16,'#89cfff'],[.39,.675,.06,'#ffa04b']],
   witcher3: [[.163,.126,.22,'#ffcb76']],
   smb2: [[.506,.196,.23,'#9fcbff'],[.16,.18,.31,'#ffc475']],
   roadrash: [[.437,.403,.064,'#ff2900'],[.487,.387,.064,'#ff2900'],[.828,.07,.23,'#ffad51']],
   hogwarts: [[.33,.60,.13,'#ff901c'],[.68,.60,.15,'#ffac3a'],[.5,.12,.15,'#aedfff']],
   clair: [[.421,.105,.15,'#ffb472']],
   'clair-camp': [[.502,.66,.135,'#ff801e']],
   mw2: [[.19,.22,.09,'#ffdbb5'],[.924,.26,.015,'#ff4800']],
   portal: [[.35,.436,.19,'#03ccff'],[.647,.436,.19,'#ff720c']],
   portal2: [[.27,.04,.35,'#ffdc8a']],
   rocket: [[.18,.14,.21,'#7abaff'],[.82,.14,.21,'#ffd5ad']],
   halo: [[.068,.43,.17,'#ffd280']],
   vvvvvv: [[.5,.16,.2,'#00bbff'],[.5,.71,.22,'#ff1493']],
   val: [[.92,.16,.28,'#ff975e']],
};

// Wind, vertical velocity and density for each kind of airborne material.
const weather = {
   arkham: [14,29,140], 'arkham-theater': [16,24,90], 'arkham-waterfront': [25,29,115],
   'arkham-foundry': [10,-37,50], 'arkham-chapel': [4,8,43],
   ac2: [9,-6,28], 'ac2-piazza': [12,-7,45], 'ac2-hills': [18,-8,36],
   smb2: [3,-5,60],
   mw2: [250,135,540], skyrim: [12,23,126], witcher3: [13,-4,48],
   cs: [38,-6,96], clair: [-24,27,45], val: [23,31,40], vvvvvv: [0,56,80],
   portal2: [4,15,110], hogwarts: [-4,-9,78], rocket: [29,-5,72],
   'skyrim-high': [12,23,120], 'skyrim-blackreach': [6,-5,42],
   'red-colter': [46,42,180], 'hogwarts-hogsmeade': [9,23,119],
   'halo-control': [14,24,95], 'val-icebox': [28,21,100],
   'clair-lumiere': [-19,24,40], 'clair-meadows': [-16,15,46],
   'clair-waters': [5,-15,54], 'mw2-rust': [45,-2,57],
};

export function hasAtmosphere(scene) {
   return Boolean(lighting[scene] || weather[scene]);
}

const { sin, cos, PI } = Math;
const wrap = (x, size) => ((x%size)+size)%size;
export function atmosphere(canvas, scene) {
   const c = canvas.getContext('2d');
   const [wind, fall, count] = weather[scene] || [0,0,0];
   const petal = ['clair','clair-meadows','clair-lumiere','val'].includes(scene);
   const snow = ['skyrim','skyrim-high','red-colter','hogwarts-hogsmeade','halo-control','val-icebox',
      'arkham','arkham-theater','arkham-waterfront'].includes(scene);
   const motes = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(), phase: Math.random()*PI*2,
      depth: .28 + Math.random()**3 * 1.6,
   }));
   let width, height, scale, left, top;
   let frame, previous = 0, t = 0;

   function lights() {
      c.save();
      c.translate(left,top);
      c.scale(scale,scale);
      c.globalCompositeOperation = 'lighter';
      (lighting[scene] || []).forEach(([x,y,r,color],i) => {
         const pulse = scene === 'hogwarts' ? sin(11*t+i)+sin(16*t-i) : sin(1.6*t+3*i);
         c.globalAlpha = .19 + .085*pulse;
         const g = c.createRadialGradient(x*16,y*9,0,x*16,y*9,r*9);
         g.addColorStop(0,color);
         g.addColorStop(1,color+'00');
         c.fillStyle = g;
         c.fillRect(x*16-r*9,y*9-r*9,r*18,r*18);
      });
      if (scene === 'skyrim' || scene === 'halo') {
         // Glancing highlights on the open water only.
         const north = scene === 'skyrim';
         c.fillStyle = north ? '#65ffd5' : '#fff9c6';
         for (let i=0;i<210;i++) {
            const d = (i*.618)%1;
            const x = 8 + (north ? 4 : 5.8)*sin(i*19.14) + .1*sin(t+d);
            const y = (north ? 5.79 : 4.39) + d*1.04;
            c.globalAlpha = .35*Math.max(0,sin(i + t*(2+d)))**5;
            c.fillRect(x,y,.022 + .105*d,.004 + .009*d);
         }
      }
      c.restore();
   }

   function particles() {
      const pixel = scene === 'vvvvvv';
      const flurry = scene === 'mw2';
      for (const {x,y,phase,depth} of motes) {
         const a = phase + t*depth;
         const vy = depth*fall*(pixel && x<.5 ? -1 : 1);
         const px = wrap(x*width + t*wind*depth + (pixel ? 0 : flurry ? 58*depth*sin(t) : 14*sin(a)),width);
         const py = wrap(y*height + t*vy,height);
         c.globalAlpha = .52 * (.66+.33*cos(a));
         if (flurry) {
            const vx = depth*(wind + 58*cos(t));
            c.strokeStyle = '#e3f1ff';
            c.lineWidth = depth*1.3;
            c.beginPath();
            c.moveTo(px,py);
            c.lineTo(px+vx*.026,py+vy*.026);
            c.stroke();
         } else if (pixel) {
            c.fillStyle = x<.5 ? '#ff77ea' : '#57ffff';
            c.fillRect(Math.round(px/3)*3,Math.round(py/3)*3,3,depth>1 ? 9 : 3);
         } else {
            c.fillStyle = petal ? (phase>3 ? '#ffb5b9' : '#ffe0b8') : snow ? '#eaffff' : '#fff3be';
            c.beginPath();
            c.ellipse(px,py,depth*(petal ? 5 : 1.45),depth*(petal ? .35+2*Math.abs(cos(a)) : 1.45),a,0,2*PI);
            c.fill();
         }
      }
      c.globalAlpha = 1;
   }

   function draw() {
      c.clearRect(0,0,width,height);
      lights();
      if (scene === 'skyrim') drawDragon(c, t, width, height);
      particles();
   }
   const observer = new ResizeObserver(() => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(1.5,devicePixelRatio,Math.sqrt(1500000/(width*height)));
      canvas.width = Math.round(width*ratio);
      canvas.height = Math.round(height*ratio);
      c.scale(ratio,ratio);
      scale = Math.max(width/16,height/9);
      left = (width-16*scale) * (scene === 'witcher3' ? .45 : .5);
      top = (height-9*scale)/2;
      draw();
   });
   observer.observe(canvas);
   function tick(now) {
      if (now-previous >= 40 && width && height) {
         t += Math.min(now-previous,80)/1000;
         previous = now;
         draw();
      }
      frame = requestAnimationFrame(tick);
   }
   return {
      animate(run) {
         cancelAnimationFrame(frame);
         if (run) frame = requestAnimationFrame(tick);
      },
      dispose() {
         cancelAnimationFrame(frame);
         observer.disconnect();
      },
   };
}
