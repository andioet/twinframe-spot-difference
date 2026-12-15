// The six pictures of the atelier, easiest first. Each entry pairs a painter
// with its difference list; `seconds` is the Classic clock for the picture.
import { HARBOR_DIFFS, paintHarbor, ALPINE_DIFFS, paintAlpine } from './scenes-coast.js';
import { MARKET_DIFFS, paintMarket, GARDEN_DIFFS, paintGarden } from './scenes-town.js';
import { OASIS_DIFFS, paintOasis, OBSERVATORY_DIFFS, paintObservatory } from './scenes-wild.js';

export const SCENES = [
  {
    id: 'harbor', title: 'Harbour Lanterns', place: 'the dusk quay', seconds: 150,
    blurb: 'Gulls, lamplight, one smug cat.',
    paint: paintHarbor, diffs: HARBOR_DIFFS,
  },
  {
    id: 'alpine', title: 'Alpine Village', place: 'the snow line', seconds: 160,
    blurb: 'Smoke, a snowman, skis.',
    paint: paintAlpine, diffs: ALPINE_DIFFS,
  },
  {
    id: 'market', title: 'Night Market', place: 'lantern street', seconds: 180,
    blurb: 'Steam, melons, small lights.',
    paint: paintMarket, diffs: MARKET_DIFFS,
  },
  {
    id: 'garden', title: 'The Glasshouse', place: 'under glass', seconds: 190,
    blurb: 'Oranges, roses, a pond frog.',
    paint: paintGarden, diffs: GARDEN_DIFFS,
  },
  {
    id: 'oasis', title: 'Oasis at Sunset', place: 'the last water', seconds: 210,
    blurb: 'Dates, dunes, a camel.',
    paint: paintOasis, diffs: OASIS_DIFFS,
  },
  {
    id: 'observatory', title: 'Observatory Hill', place: 'above the clouds', seconds: 230,
    blurb: 'Twelve quiet differences.',
    paint: paintObservatory, diffs: OBSERVATORY_DIFFS,
  },
];

export function sceneById(id) {
  return SCENES.find((s) => s.id === id) ?? SCENES[0];
}
