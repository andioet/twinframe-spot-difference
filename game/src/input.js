// Mouse and keyboard. Clicks land either on a drawn button (the renderer
// registers them each frame) or inside a picture, where they mark a point.
import { PANEL, panelAt } from './config.js';
import { game, mark, scene, setMode, startLevel, useHint } from './state.js';
import { SCENES } from './scenes.js';
import { buttons, clearEffects, spawnFind, spawnWrong, view } from './render.js';
import { isMuted, setMuted, sfx } from './audio.js';

export function attachInput(canvas, nowFn, announce) {
  const toLogical = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('pointermove', (event) => {
    const point = toLogical(event);
    view.mouse.x = point.x;
    view.mouse.y = point.y;
    const hit = panelAt(point.x, point.y);
    if (hit && game.screen === 'play') {
      game.reticle.x = hit.x;
      game.reticle.y = hit.y;
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    sfx.unlock();
    const point = toLogical(event);
    view.mouse.x = point.x;
    view.mouse.y = point.y;
    const now = nowFn();
    // topmost button wins: later registrations draw on top
    for (let i = buttons.length - 1; i >= 0; i--) {
      const btn = buttons[i];
      if (point.x >= btn.x && point.x < btn.x + btn.w && point.y >= btn.y && point.y < btn.y + btn.h) {
        pressButton(btn.id, now, announce);
        return;
      }
    }
    const hit = panelAt(point.x, point.y);
    if (hit && game.screen === 'play' && !game.overlay) {
      game.reticle.visible = false;
      applyMark(hit.x, hit.y, hit.side, now, announce);
    }
  });

  window.addEventListener('keydown', (event) => {
    const now = nowFn();
    const key = event.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) event.preventDefault();
    sfx.unlock();
    if (key === 'm' || key === 'M') {
      setMuted(!isMuted());
      game.muted = isMuted();
      announce(game.muted ? 'Sound off' : 'Sound on');
      return;
    }
    if (key === '?') {
      game.overlay = game.overlay === 'help' ? null : 'help';
      return;
    }
    if (key === 'Escape') {
      if (game.overlay) game.overlay = null;
      else if (game.screen === 'play') game.overlay = 'pause';
      return;
    }
    if (game.overlay) return;
    if (game.screen === 'menu') {
      const digit = Number.parseInt(key, 10);
      if (digit >= 1 && digit <= SCENES.length && digit <= game.unlocked) {
        begin(digit - 1, now, announce);
      }
      return;
    }
    if (game.screen === 'complete' || game.screen === 'failed') {
      if (key === 'Enter' || key === ' ') {
        if (game.screen === 'complete' && game.levelIndex < SCENES.length - 1) begin(game.levelIndex + 1, now, announce);
        else begin(game.levelIndex, now, announce);
      }
      return;
    }
    // playing
    const step = event.shiftKey ? 26 : 13;
    if (key.startsWith('Arrow')) {
      game.reticle.visible = true;
      if (key === 'ArrowLeft') game.reticle.x = Math.max(8, game.reticle.x - step);
      if (key === 'ArrowRight') game.reticle.x = Math.min(PANEL.w - 8, game.reticle.x + step);
      if (key === 'ArrowUp') game.reticle.y = Math.max(8, game.reticle.y - step);
      if (key === 'ArrowDown') game.reticle.y = Math.min(PANEL.h - 8, game.reticle.y + step);
    } else if (key === 'Enter' || key === ' ') {
      game.reticle.visible = true;
      applyMark(game.reticle.x, game.reticle.y, 'left', now, announce);
    } else if (key === 'h' || key === 'H') {
      pressButton('hint', now, announce);
    } else if (key === 'z' || key === 'Z' || key === 'Shift') {
      game.loupe = true;
    } else if (key === 'b' || key === 'B') {
      game.blink = true;
    } else if (key === 'p' || key === 'P') {
      game.overlay = 'pause';
    } else if (key === 'r' || key === 'R') {
      begin(game.levelIndex, now, announce);
    }
  });

  window.addEventListener('keyup', (event) => {
    if (event.key === 'z' || event.key === 'Z' || event.key === 'Shift') {
      if (!loupeToggled) game.loupe = false;
    }
    if (event.key === 'b' || event.key === 'B') game.blink = false;
  });
}

let loupeToggled = false;

function begin(index, now, announce) {
  clearEffects();
  game.loupe = false;
  loupeToggled = false;
  game.blink = false;
  startLevel(index, now);
  sfx.click();
  announce(`${scene().title}. Find ${scene().diffs.length} differences.`);
}

function applyMark(x, y, side, now, announce) {
  const result = mark(x, y, now);
  if (result.kind === 'find') {
    spawnFind(result.diff, result.points, now);
    sfx.find(game.streak);
    announce(game.message);
    if (game.screen === 'complete') sfx.complete();
  } else if (result.kind === 'wrong') {
    spawnWrong(x, y, side, now);
    sfx.wrong();
    announce(game.message);
  } else if (result.kind === 'already') {
    sfx.click();
    announce(game.message);
  }
}

export function pressButton(id, now, announce) {
  sfx.unlock();
  if (id.startsWith('mode:')) {
    setMode(id.slice(5));
    sfx.click();
    announce(`${game.mode.name} mode. ${game.mode.blurb}`);
    return;
  }
  if (id.startsWith('level:')) {
    begin(Number.parseInt(id.slice(6), 10), now, announce);
    return;
  }
  switch (id) {
    case 'hint': {
      const diff = useHint(now);
      if (diff) sfx.hint();
      else sfx.wrong();
      announce(game.message);
      break;
    }
    case 'loupe':
      loupeToggled = !loupeToggled;
      game.loupe = loupeToggled;
      sfx.click();
      announce(game.loupe ? 'Loupe on. Move over a picture to magnify.' : 'Loupe off.');
      break;
    case 'blink':
      game.blink = !game.blink;
      sfx.click();
      announce(game.blink ? 'Blink-compare: showing the original on both sides.' : 'Blink off.');
      break;
    case 'pause':
      if (game.screen === 'play') game.overlay = 'pause';
      sfx.click();
      break;
    case 'resume':
      game.overlay = null;
      sfx.click();
      break;
    case 'help':
      game.overlay = 'help';
      sfx.click();
      break;
    case 'close-help':
      game.overlay = null;
      sfx.click();
      break;
    case 'replay':
      begin(game.levelIndex, now, announce);
      break;
    case 'next':
      begin(Math.min(SCENES.length - 1, game.levelIndex + 1), now, announce);
      break;
    case 'menu':
      game.screen = 'menu';
      game.overlay = null;
      game.blink = false;
      clearEffects();
      sfx.click();
      announce('Back in the atelier. Choose a picture.');
      break;
    default:
      break;
  }
}
