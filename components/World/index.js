import { palettes, shore, randomSource, gradient, sky, terrain, foreground, highway } from './landscapes';

const { sin, cos, PI } = Math;

function aurora(c, w, time) {
   c.save();
   c.globalCompositeOperation = 'lighter';
   for (let i=0; i<2; i++) {
      const ribbon = gradient(c,-250,0,'#1447cc00','#606ac721',i ? '#844cf068':'#20d2ae88','#47ffa500');
      c.fillStyle = ribbon;
      for (let x=-100; x<w; x+=4) {
         const a = x*.006 + time*.18 + i*3;
         const y = 176 + 67*sin(a) + 39*cos(a*2.2) + 8*sin(a*5+time);
         c.save();
         c.translate(x,y);
         c.transform(1,0,-.35,1+.2*sin(a*3),0,0);
         c.globalAlpha = .34+.035*sin(x*.65)+.17*sin(a*4+time);
         c.fillRect(0,-250,6,250);
         c.restore();
      }
   }
   c.restore();
}

function ripples(c, image, w, height, scale, t, p) {
   c.save();
   c.translate(0,shore);
   c.scale(1,-1);
   for (let y=0;y<height-shore;) {
      const step = 1+Math.floor(y*.021);
      const d = Math.min(y,shore-10);
      const dx = (sin(y*9+t*1.4)+sin(y*.25-t)+cos(y*.06+t*.71))*(1+y*.023);
      c.drawImage(image,0,(shore-d-step)*scale,image.width,step*scale,dx-26,-y-step,w+52,step+.8);
      y+=step;
   }
   c.restore();
   c.fillStyle = gradient(c,shore,height,p[4]+'42',p[5]+'ed');
   c.fillRect(0,shore,w,height-shore);
}

function particles(c, w, h, scene, points, t) {
   const snow = scene === 'skyrim' || scene === 'mw2';
   const pixel = scene === 'vvvvvv';
   const wind = scene === 'mw2' ? 105 : 9;
   c.fillStyle = snow ? '#edffff' : pixel ? '#79ffff' : '#ffebb3';
   for (const [x,y,r] of points) {
      const u = (x + t*wind*r + 12*sin(y+t*.4)) % w;
      const v = (y + (snow ? 16 : -8)*r*t%h + h) % h;
      c.globalAlpha = .4 + .32*sin(t*r+x);
      if (pixel || snow) c.fillRect(u,v,r*1.4,r*1.4);
      else {
         c.beginPath();
         c.arc(u,v,r,0,PI*2);
         c.fill();
      }
   }
   c.globalAlpha = 1;
   if (pixel) {
      c.save();
      c.translate(w/2,280+15*sin(t));
      c.rotate(t*.18);
      c.strokeStyle = '#73fff7';
      for(let i=0;i<9;i++) {
         const s = 12+i*9;
         c.lineWidth = 3;
         c.rotate(.06*sin(t));
         c.strokeRect(-s,-s,s*2,s*2);
      }
      c.restore();
   }
}

// Paint the detailed scenery once at display resolution. Only light, atmosphere,
// reflections and the relative position of the layers change each frame.
export function renderWorld(canvas, scene, motion) {
   const c = canvas.getContext('2d');
   const p = palettes[scene];
   let w, h, scale, skyLayer, land, near, reflection, points, request;
   let last = 0, time = 0, target = 0, offset = 0;
   function layer(height, paint) {
      const el = document.createElement('canvas');
      el.width = canvas.width;
      el.height = Math.ceil(height*scale);
      const ctx = el.getContext('2d');
      ctx.scale(scale,scale);
      paint(ctx);
      return el;
   }
   function paint() {
      offset += (target-offset)*.045;
      c.drawImage(skyLayer,0,0,w,shore);
      if (scene === 'skyrim') aurora(c,w,time);
      c.drawImage(land,offset-6,0,w+12,shore);
      // A separate source keeps the water strips from repeatedly sampling
      // and flushing the canvas that we're currently drawing into.
      reflection.drawImage(canvas,0,0);
      ripples(c,reflection.canvas,w,h,scale,time,p);
      if (scene === 'nfs2se') {
         highway(c,w,h,time);
         return;
      }
      c.drawImage(near,offset*3-19,0,w+38,h);
      particles(c,w,h,scene,points,time);
   }
   function resize() {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      h = width < height ? 1260 : 900;
      w = h * width / height;
      scale = Math.min(window.devicePixelRatio*height/h, Math.sqrt(1550000/(w*h)), 2);
      canvas.width = Math.ceil(w*scale);
      canvas.height = Math.ceil(h*scale);
      c.scale(scale,scale);
      const rand = randomSource(859);
      skyLayer = layer(shore,ctx => sky(ctx,w,scene,p,rand));
      const buffer = document.createElement('canvas');
      buffer.width = skyLayer.width;
      buffer.height = skyLayer.height;
      reflection = buffer.getContext('2d');
      land = layer(shore,ctx => terrain(ctx,w,scene,p,rand));
      if (scene === 'nfs2se') return paint();
      near = layer(h,ctx => foreground(ctx,w,h,scene,p,rand));
      points = Array.from({length: scene === 'mw2' ? 560 : 176}, () => [rand()*w,rand()*h,.4+rand()*2]);
      paint();
   }
   function tick(now) {
      if (now-last >= 1000/30-1 && skyLayer) {
         time += Math.min(70, now-last)/1000;
         last = now;
         paint();
      }
      request = requestAnimationFrame(tick);
   }
   function pointer(e) { target = 6*(1-2*e.clientX/window.innerWidth); }
   function visibility() {
      cancelAnimationFrame(request);
      if (motion && !document.hidden) request = requestAnimationFrame(tick);
   }
   const observer = new ResizeObserver(resize);
   observer.observe(canvas);
   window.addEventListener('pointermove',pointer);
   document.addEventListener('visibilitychange',visibility);
   visibility();
   return () => {
      cancelAnimationFrame(request);
      observer.disconnect();
      window.removeEventListener('pointermove',pointer);
      document.removeEventListener('visibilitychange',visibility);
   };
}
