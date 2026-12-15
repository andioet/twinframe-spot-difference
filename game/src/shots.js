// Screenshot staging: ?shot=cover|market|menu|complete puts the real game
// into a real mid-hunt state (marks go through the same mark() rules a click
// uses), so the handed-in screenshots show the game as it actually plays.
import { game, mark, scene, setMode, startLevel } from './state.js';
import { spawnFind, view } from './render.js';

export function stageShot(name, now) {
  if (!name) return false;
  setMode('classic');
  if (name === 'menu') {
    game.screen = 'menu';
    game.unlocked = 6;
    game.stars = { harbor: 3, alpine: 2, market: 3, garden: 1 };
    game.bestScore = { harbor: 1480, alpine: 1210, market: 1760, garden: 940 };
    game.totalScore = 5390;
    view.mouse.x = 640;
    view.mouse.y = 300;
    return true;
  }
  const plan = {
    cover: { level: 0, finds: ['lamp', 'sail', 'cat'], timeLeft: 107, mouse: [948, 330] },
    market: { level: 2, finds: ['umbrella', 'melons', 'buns', 'hat'], timeLeft: 96, mouse: [330, 300] },
    observatory: { level: 5, finds: ['dome', 'owl', 'comet', 'lantern', 'cat'], timeLeft: 141, mouse: [900, 300] },
    complete: { level: 1, finds: 'all', timeLeft: 64, mouse: [640, 640] },
  }[name];
  if (!plan) return false;
  game.unlocked = 6;
  startLevel(plan.level, now - 43);
  game.elapsed = 43;
  game.timeLeft = plan.timeLeft;
  const diffs = plan.finds === 'all'
    ? [...gameSceneDiffs()]
    : plan.finds.map((id) => gameSceneDiffs().find((diff) => diff.id === id)).filter(Boolean);
  diffs.forEach((diff, i) => {
    const result = mark(diff.x, diff.y, now - 6 + i * 1.1);
    if (result.kind === 'find' && i >= diffs.length - 2) {
      spawnFind(result.diff, result.points, now - 0.35);
    }
  });
  if (plan.finds !== 'all') {
    game.timeLeft = plan.timeLeft;
    game.message = `${diffs.length} ringed — ${gameSceneDiffs().length - diffs.length} still hiding. Trust the edges.`;
    game.messageUntil = now + 30;
  }
  view.mouse.x = plan.mouse[0];
  view.mouse.y = plan.mouse[1];
  return true;
}

function gameSceneDiffs() {
  return scene().diffs;
}
