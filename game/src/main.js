// Twinframe entry: wires state, input and rendering into one rAF loop.
// The clock only runs while a picture is being hunted and unpaused.
import { game, loadProgress, tick } from './state.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const announce = (message) => { status.textContent = message; };
const nowSeconds = () => performance.now() / 1000;

loadProgress();
attachInput(canvas, nowSeconds, announce);

const params = new URLSearchParams(location.search);
const staged = stageShot(params.get('shot'), nowSeconds());
if (!staged) announce('Twinframe. Choose a picture pair to begin.');

let last = nowSeconds();
function frame() {
  const now = nowSeconds();
  const dt = Math.min(0.1, now - last);
  last = now;
  const event = tick(dt, now);
  if (event === 'tick') sfx.tick();
  if (event === 'timeout') {
    sfx.fail();
    announce('Time gone. The picture keeps its remaining secrets.');
  }
  draw(ctx, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
