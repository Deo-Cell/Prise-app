// Signal des 10 dernières secondes (012 R1) : sinus 1 046 Hz, ~150 ms, attaque 5 ms, décroissance exponentielle.
// Usage : node scripts/make-final-cue.js  ⇒ assets/sounds/final.wav
const fs = require('fs');
const path = require('path');

const RATE = 44100;
const SEC = 0.15;
const FREQ = 1046.5;
const GAIN = 0.35;
const n = Math.round(RATE * SEC);
const data = Buffer.alloc(n * 2);
for (let i = 0; i < n; i++) {
  const t = i / RATE;
  const attack = Math.min(1, t / 0.005);
  const env = attack * Math.exp(-t * 22);
  const s = Math.sin(2 * Math.PI * FREQ * t) * env * GAIN;
  data.writeInt16LE(Math.round(s * 32767), i * 2);
}
const header = Buffer.alloc(44);
header.write('RIFF', 0);
header.writeUInt32LE(36 + data.length, 4);
header.write('WAVE', 8);
header.write('fmt ', 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20); // PCM
header.writeUInt16LE(1, 22); // mono
header.writeUInt32LE(RATE, 24);
header.writeUInt32LE(RATE * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write('data', 36);
header.writeUInt32LE(data.length, 40);
fs.writeFileSync(path.join(__dirname, '..', 'assets', 'sounds', 'final.wav'), Buffer.concat([header, data]));
