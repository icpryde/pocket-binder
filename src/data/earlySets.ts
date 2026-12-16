// Brand new sets the community database doesn't have yet. It can take a couple of days
// after a release, so their cards are built into the app (earlyCards.json) until then.
//
// Only cards missing from the downloaded list are added, so the real data takes over by
// itself. Until it does, a card has no game id and its count is stored under "C2-14"
// instead; realKeys() says where those counts belong once the real card shows up.
// Don't use this for a Deluxe Pack: its reprints share counts with older cards.
import type { Card, Catalog, RawBundle, RawCard, RawSets } from './types';
import early from './earlyCards.json';

const EARLY_SETS = early.sets as RawSets;
const EARLY_CARDS = early.cards as RawCard[];
const EARLY_IDS = EARLY_CARDS.map((c) => `${c.set}-${c.number}`);

/** Serebii's folder for each early set. It has the art first, but only for showing, see CardImage. */
const SEREBII: Record<string, string> = { C2: 'legendofthesilverocean' };

export function withEarlySets(raw: RawBundle): RawBundle {
  const have = new Set(raw.cards.map((c) => `${c.set}-${c.number}`));
  const cards = EARLY_CARDS.filter((c) => !have.has(`${c.set}-${c.number}`));
  if (!cards.length) return raw;
  const codes = new Set(Object.values(raw.sets).flat().map((s) => s.code));
  const sets = { ...raw.sets };
  for (const [series, list] of Object.entries(EARLY_SETS)) {
    sets[series] = [...(sets[series] ?? []), ...list.filter((s) => !codes.has(s.code))];
  }
  return { ...raw, sets, cards: [...raw.cards, ...cards] };
}

/** Stand-in id → the game's own id, for early cards the downloaded list now has. */
export function realKeys(catalog: Catalog): Map<string, string> {
  const out = new Map<string, string>();
  for (const id of EARLY_IDS) {
    const key = catalog.byId.get(id)?.key;
    if (key && key !== id) out.set(id, key);
  }
  return out;
}

/** Art for an early card while the usual hosts don't have it. Can't be drawn into share images. */
export function earlyImageUrl(c: Card): string | undefined {
  const folder = SEREBII[c.set];
  return folder && `https://www.serebii.net/tcgpocket/${folder}/${c.number}.jpg`;
}
