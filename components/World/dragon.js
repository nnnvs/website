const { sin, cos, PI } = Math;

// Project each joint from the shoulder. The tips trail the wrists on each
// stroke, while the two wings stay spread at different angles during a glide.
function wing(c, side, phase, beat, bank) {
   const reach = side * 21;
   const lift = side * bank;
   const wrist = lift - 9 - beat * 20 * cos(phase);
   const tip = lift * 2 - 12 - beat * 48 * cos(phase - .52);
   c.beginPath();
   c.moveTo(15, 0);
   c.lineTo(9 + reach * .36, wrist * .55 - 3);
   c.lineTo(18 + reach * .68, wrist - 2);
   c.lineTo(22 + reach * .68, wrist - 5);
   c.quadraticCurveTo(18 + reach * .68, wrist, 13 + reach, wrist * .72 + tip * .28);
   c.quadraticCurveTo(5 + reach, tip * .82, -31 + reach, tip);
   // Scalloped membranes between the long wing fingers.
   c.quadraticCurveTo(-8 + reach * .85, tip * .77, -27 + reach * .75, tip * .7);
   c.quadraticCurveTo(-10 + reach * .55, tip * .49, -28 + reach * .48, tip * .42);
   c.quadraticCurveTo(-11 + reach * .27, tip * .2, -18, 1);
   c.fill();
}

export function drawDragon(c, elapsed, width, height) {
   // Slow the entire flight, including the wingbeats, independently of the snow.
   const time = elapsed * .6;
   // Alternate crossings with a short interval out of sight beyond the trees.
   const flight = (time + 6) / 21;
   const direction = Math.floor(flight) % 2 ? -1 : 1;
   const u = (flight % 1) / .82;
   if (u >= 1) return;
   const x = .5 + direction * (u - .5) * (width > height ? .76 : 1.32);
   const phase = time * PI * 1.14;
   const beat = .5 + .5 * cos(time * .93);
   const bank = 17 + 6 * sin(time * .62);
   const rise = .075 * sin(PI * u);
   const y = height * (.302 - rise) + 3 * beat * sin(phase);
   const size = Math.min(width * .108, height * .09) / 150;
   const tail = sin(time * 2.1) * 5;
   c.save();
   c.translate(x * width, y);
   c.scale(direction * size, size);
   c.rotate(-.13 * cos(PI * u) + .035 * sin(phase));
   c.globalAlpha = .9 * Math.min(1, 9 * u, 9 * (1 - u));
   c.fillStyle = '#061222';
   wing(c, -1, phase, beat, bank);
   // Tapered tail, spined back, arched neck and swept horns.
   c.beginPath();
   c.moveTo(-99, 9 + tail);
   c.bezierCurveTo(-69, -4 + tail, -49, 14, -23, -2);
   c.lineTo(-26, -5);
   c.lineTo(-16, -4);
   c.lineTo(-21, -9);
   c.lineTo(-10, -6);
   c.quadraticCurveTo(2, -10, 13, -6);
   c.bezierCurveTo(26, -4, 28, -16, 42, -14);
   c.lineTo(35, -21);
   c.lineTo(49, -15);
   c.lineTo(54, -11);
   c.lineTo(62, -10);
   c.lineTo(60, -6);
   c.lineTo(46, -6);
   c.bezierCurveTo(33, -9, 31, 6, 12, 6);
   c.lineTo(3, 13);
   c.lineTo(-5, 12);
   c.lineTo(3, 9);
   c.lineTo(4, 7);
   c.lineTo(-11, 6);
   c.lineTo(-21, 13);
   c.lineTo(-32, 11);
   c.lineTo(-22, 9);
   c.lineTo(-19, 4);
   c.bezierCurveTo(-49, 19, -69, -1 + tail, -99, 9 + tail);
   c.fill();
   wing(c, 1, phase, beat, bank);
   c.restore();
}
