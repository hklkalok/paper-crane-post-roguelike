// Input: mouse clicks (delegated by data-action) and keyboard shortcuts.
import { G } from './state.js';
import { clickHandCard, clickEnemy, endTurn } from './combat.js';
import { render } from './render.js';
import {
  startRun, enterNode, takeRewardCard, restHeal, upgradeCard,
  buyShopCard, buyShopRelic, removeCard, chooseEvent, takeTreasure, toggleMute,
} from './main.js';

function handleAction(action, el) {
  switch (action) {
    case 'start': startRun(); break;
    case 'node': {
      const node = G.map.byId[el.dataset.id];
      if (node && !el.disabled) enterNode(node);
      break;
    }
    case 'card': clickHandCard(Number(el.dataset.uid)); break;
    case 'enemy': clickEnemy(Number(el.dataset.uid)); break;
    case 'end-turn': endTurn(); break;
    case 'deck': G.overlay = 'deck'; render(); break;
    case 'map-overlay': G.overlay = 'map'; render(); break;
    case 'close-overlay': G.overlay = null; render(); break;
    case 'mute': toggleMute(); break;
    case 'reward-card': takeRewardCard(el.dataset.id); break;
    case 'reward-skip': takeRewardCard(null); break;
    case 'rest-heal': restHeal(); break;
    case 'rest-upgrade': G.overlay = 'upgrade'; render(); break;
    case 'shop-card': buyShopCard(Number(el.dataset.index)); break;
    case 'shop-relic': buyShopRelic(); break;
    case 'shop-remove': G.overlay = 'remove'; render(); break;
    case 'pick-card':
      if (G.overlay === 'upgrade') upgradeCard(Number(el.dataset.uid));
      else if (G.overlay === 'remove') removeCard(Number(el.dataset.uid));
      break;
    case 'leave': G.screen = 'map'; render(); break;
    case 'event-choice': chooseEvent(Number(el.dataset.index)); break;
    case 'treasure-take': takeTreasure(); break;
    default: break;
  }
}

export function bindInput() {
  document.getElementById('stage').addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el || el.disabled) return;
    handleAction(el.dataset.action, el);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (G.overlay) { G.overlay = null; render(); }
      else if (G.combat && G.combat.selectedUid != null) {
        G.combat.selectedUid = null; G.message = ''; render();
      }
      return;
    }
    if (G.overlay) return;
    const key = event.key.toLowerCase();
    if (key === 'd' && G.screen !== 'title') { G.overlay = 'deck'; render(); return; }
    if (key === 'm' && G.screen === 'combat') { G.overlay = 'map'; render(); return; }
    if (G.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault(); startRun(); return;
    }
    if (G.screen !== 'combat' || !G.combat) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      endTurn();
      return;
    }
    const num = Number(event.key);
    if (num >= 1 && num <= 9) {
      const instance = G.combat.hand[num - 1];
      if (instance) clickHandCard(instance.uid);
    }
  });
}
