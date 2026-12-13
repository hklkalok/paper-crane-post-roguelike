// Lost-letter events: a small story, then a choice with consequences.

export const EVENTS = [
  {
    id: 'turtle-post',
    text: 'An old sea turtle surfaces with a parcel strapped to her shell. “For the lighthouse keeper,” she wheezes, “but my flippers are done for today. Carry it the last stretch?”',
    choices: [
      { icon: '📦', title: 'Carry it yourself', text: 'Lose 6 HP to the extra weight. Gain 70 stamps and her thanks.', fx: { hurt: 6, stamps: 70 } },
      { icon: '🍵', title: 'Share your tea', text: 'Heal 14 HP together on her shell. No stamps, just company.', fx: { heal: 14 } },
      { icon: '🦢', title: 'Trade routes', text: 'She teaches you a shortcut fold: upgrade a random card.', fx: { upgradeRandom: true } },
    ],
  },
  {
    id: 'ink-spring',
    text: 'A spring bubbles with perfect black ink, and a sign reads: “Dip a letter, strengthen its words. Dip a wing, regret it.” The ink smells of rain and possibility.',
    choices: [
      { icon: '🖋', title: 'Dip a letter', text: 'Gain a random uncommon card, already upgraded.', fx: { cardUpgraded: 'uncommon' } },
      { icon: '🫙', title: 'Bottle some ink', text: 'Gain a relic from the spring keeper’s shelf.', fx: { relic: true } },
      { icon: '🚶', title: 'Walk away dry', text: 'Gain 35 stamps someone left as an offering.', fx: { stamps: 35 } },
    ],
  },
  {
    id: 'gull-market',
    text: 'Gulls run a noisy market on a wrecked mail boat. Everything is priced in shiny things, and everything might be stolen. The head gull eyes your satchel.',
    choices: [
      { icon: '🎲', title: 'Gamble 40 stamps', text: '50/50: win 110 stamps, or lose your 40 to the gulls.', fx: { gamble: 40 } },
      { icon: '✂', title: 'Pay to shred', text: 'Pay 30 stamps. The gulls shred one random card from your deck.', fx: { payRemoveRandom: 30 } },
      { icon: '🍞', title: 'Feed the flock', text: 'Heal 10 HP while they squabble over crumbs.', fx: { heal: 10 } },
    ],
  },
  {
    id: 'shrine',
    text: 'A tiny shrine to the First Courier stands on a sandbar, hung with a thousand folded cranes. A fresh sheet of golden paper waits on the altar.',
    choices: [
      { icon: '✨', title: 'Fold a wish', text: '+6 Max HP and heal 6. The cranes approve.', fx: { maxHp: 6 } },
      { icon: '📜', title: 'Take the golden paper', text: 'Gain a random rare card.', fx: { card: 'rare' } },
      { icon: '🙏', title: 'Leave an offering', text: 'Pay 25 stamps. Heal 20 HP in the quiet.', fx: { payHeal: 25, heal: 20 } },
    ],
  },
];

export function rollEvent(rng) {
  return EVENTS[Math.floor(rng() * EVENTS.length)];
}
