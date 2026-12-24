(function (root) {
  'use strict';
  const i18n = typeof module !== 'undefined' ? require('./i18n.js') : root.DominoI18n;
  // Use complete messages for moves. In particular, verbs must not assume a
  // third-person subject when the player label is “you”.
  const messages = {
    pl: ['Dołożono {0} ({1}).', 'Dobrano 1 kość.', 'Dobrano {0} kości.', 'Brak meldunku — utracone {0} pkt.', '{0} pkt.', '+{0} pkt za resztę.'],
    en: ['played {0} ({1}).', 'drew 1 tile.', 'drew {0} tiles.', 'Not declared — {0} points lost.', '{0} pts.', '+{0} remainder points.'],
    de: ['{0} gelegt ({1}).', '1 Stein gezogen.', '{0} Steine gezogen.', 'Keine Ansage — {0} Punkte verloren.', '{0} Pkt.', '+{0} Restpunkte.'],
    es: ['Ficha colocada: {0} ({1}).', '1 ficha robada.', '{0} fichas robadas.', 'Sin anuncio — {0} puntos perdidos.', '{0} pts.', '+{0} puntos por el resto.'],
    fr: ['Domino posé : {0} ({1}).', '1 domino pioché.', '{0} dominos piochés.', 'Sans annonce — {0} points perdus.', '{0} pts.', '+{0} points de reste.'],
    it: ['Tessera giocata: {0} ({1}).', '1 tessera pescata.', '{0} tessere pescate.', 'Nessuna dichiarazione — {0} punti persi.', '{0} pt.', '+{0} punti per il resto.'],
    uk: ['Викладено {0} ({1}).', 'Взято 1 кісточку.', 'Взято {0} кісточки.', 'Без оголошення — втрачено {0} очок.', '{0} очк.', '+{0} очок за залишок.'],
    ar: ['وُضعت القطعة {0} ({1}).', 'سُحبت قطعة واحدة.', 'سُحبت قطعتان.', 'دون إعلان. النقاط المفقودة: {0}.', 'النقاط: {0}.', 'نقاط القطع المتبقية: +{0}.'],
    hi: ['{0} रखी गई ({1})।', '1 गोटी उठाई गई।', '{0} गोटियाँ उठाई गईं।', 'घोषणा नहीं हुई। {0} अंक गए।', '{0} अंक।', 'बची गोटियों के लिए +{0} अंक।'],
    'zh-Hans': ['打出 {0}（{1}）。', '摸了 1 张牌。', '摸了 {0} 张牌。', '未报分，损失 {0} 分。', '{0} 分。', '余牌得分 +{0}。'],
  };
  function format(language, index, value, arm) {
    return messages[language][index].replace('{0}', value).replace('{1}', arm);
  }
  function playerLabel(player, language) {
    const name = i18n.text(player === 0 ? 'You' : 'Computer', language);
    return name + (language === 'zh-Hans' ? '：' : language === 'fr' ? ' : ' : ': ');
  }
  function eventText(event, language = 'pl') {
    const t = key => i18n.text(key, language);
    const player = playerLabel(event.player, language);
    const parts = [];
    if (typeof event.id === 'string') {
      const arm = ['left arm', 'right arm', 'top arm', 'bottom arm'][event.arm];
      const tile = event.id.replace('-', '–');
      const move = format(language, 0, tile, arm ? t(arm) : '');
      parts.push(arm ? move : move.replace(' ()', '').replace('（）', ''));
      if (event.declared === true) parts.push(t('Declared.'));
      if (event.missedPoints > 0) parts.push(format(language, 3, event.missedPoints));
      else parts.push(event.points > 0 ? format(language, 4, '+' + event.points) : t('No points.'));
      if (event.falseDeclaration) parts.push(t('False declaration.'));
      if (event.deducted) parts.push(format(language, 4, '−' + event.deducted));
      if (event.forfeited) parts.push(t('Game forfeited after three errors.'));
    } else if (Number.isInteger(event.drawn)) {
      if (event.drawn > 0) parts.push(format(language, event.drawn === 1 ? 1 : 2, event.drawn));
      if (event.pass) parts.push(t('Pass.'));
      if (!parts.length) parts.push(t('drawing.'));
    } else return '';
    return player + parts.join(language === 'zh-Hans' ? '' : ' ');
  }
  function resultText(result, language = 'pl') {
    if (!result) return '';
    if (result.winner === null) return i18n.text('Tied block — no remainder points.', language);
    const reason = i18n.text(result.reason === 'blocked' ? 'Blocked round.' : 'All tiles played.', language);
    return reason + ' ' + playerLabel(result.winner, language) + format(language, 5, result.points);
  }
  function scoreEntries(rounds) {
    return rounds.flatMap((round, index) => {
      const previous = rounds[index + 1]?.scores ?? (round.round === 1 ? [0, 0] : []);
      const running = [...previous];
      const entries = [];
      const roundId = `score-round-${round.round}`;
      function addEntry(id, label, player, change) {
        if (Number.isFinite(running[player])) {
          const next = Math.min(150, Math.max(0, running[player] + change));
          change = next - running[player];
          running[player] = next;
        }
        entries.push({ id: `${roundId}-${id}`, label, player, change });
      }

      for (const [moveIndex, event] of (round.events ?? []).entries()) {
        if (typeof event.id !== 'string' || (event.player !== 0 && event.player !== 1)) continue;
        const declaration = event.declared || event.falseDeclaration || event.deducted > 0;
        if (!declaration && !(event.points > 0)) continue;
        addEntry(`move-${moveIndex}`, declaration ? 'Score declaration' : 'Scoring move',
          event.player, (event.points || 0) - (event.deducted || 0));
      }

      const { winner, points } = round.result ?? {};
      if ((winner === 0 || winner === 1) && points > 0) {
        addEntry('remainder', 'Remainder points', winner, points);
      }
      return entries.reverse();
    });
  }

  const api = { eventText, resultText, scoreEntries };
  if (typeof module !== 'undefined') module.exports = api;
  root.DominoHistory = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
