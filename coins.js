import { coinAwards } from './vendor/games-chest-ui/chest-coins.js?v=1.49.0-504ced2603ab';
import { connectCoins } from './vendor/games-chest-ui/chest-coins-view.js?v=1.49.0-504ced2603ab';

const sky = 'night-sky';
function unlocked(stats) {
  return stats?.completedMatches >= DominoProgressBackup.themeGoals[sky] ||
    stats?.unlockedThemes?.includes(sky);
}

// The result and the pending reward share the same local game save. Only the
// live result transition calls this function. Restores and imports never do.
export function queueMatch(state, stats) {
  const match = stats.results[state.matchId];
  const events = coinAwards('domino', state.matchId, {result:match.reason, won:match.winner === 0});
  if (events.length) (stats.pendingGC ??= []).push(...events);
}

export function mountDominoCoins({key, current, repaint, choose, saveFailed}) {
  let lastAward;
  const controller = connectCoins({
    game:'domino', progress:document.getElementById('progress-dialog'),
    trigger:document.getElementById('my-progress'),
    settingsAnchor:document.getElementById('progress-toggle').closest('.setting-item'),
    storageOK:()=>!saveFailed(), repaint, applySky:()=>choose(sky),
    pending:()=>current().stats.pendingGC ?? [],
    acknowledge(batch, credited) {
      const ids = new Set(batch.map(item=>item.id));
      const {stats,state} = current();
      stats.pendingGC = (stats.pendingGC ?? []).filter(item=>!ids.has(item.id));
      if (!stats.pendingGC.length) delete stats.pendingGC;
      const match = credited.find(item=>item.id===state.matchId);
      if (match) lastAward = match;
    },
    freeSky:()=>unlocked(current().stats) || unlocked(JSON.parse(localStorage.getItem(key))?.stats),
    grantSky() {
      const {stats} = current();
      if (!unlocked(stats)) (stats.unlockedThemes ??= []).push(sky);
    },
    read() {
      const {stats,language,theme,name,gameName,completed,wins} = current();
      const goal = DominoProgressBackup.themeGoals[sky];
      const n = value => new Intl.NumberFormat(language).format(value);
      return {
        language, gameName, rules:[[completed,200],[wins,100]],
        sky:{name, active:theme===sky, owned:unlocked(stats),
          goal:completed+' '+n(Math.min(goal,stats.completedMatches))+'/'+n(goal)}
      };
    }
  });
  return {
    ...controller,
    render() {
      const {state,language} = current();
      const status = document.getElementById('status');
      if (lastAward?.id === state.matchId && state.matchWinner !== null && !status.querySelector('.coin-award')) {
        const amount = document.createElement('bdi');
        amount.className = 'coin-award';
        amount.translate = false;
        amount.textContent = '+'+new Intl.NumberFormat(language).format(lastAward.amount+lastAward.bonus)+' GC';
        status.append(' · ',amount);
      }
      return controller.render();
    }
  };
}
