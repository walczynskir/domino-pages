import { mountDominoCoins, queueMatch } from './coins.js?v=1.43.0';
import { bindGamePageFullscreen } from './vendor/games-chest-ui/game-page.js?v=1.49.0-504ced2603ab';
import { bindSettingsInfo, mountSettingsDialog } from './vendor/games-chest-ui/shared-settings.js?v=1.49.0-504ced2603ab';
import { mountHistoryPanel } from './vendor/games-chest-ui/history-panel.js?v=1.49.0-504ced2603ab';
import { mountScorecard } from './vendor/games-chest-ui/scorecard.js?v=1.49.0-504ced2603ab';
(() => {
  'use strict';
  const G = DominoGame, E = DominoEngine, $ = id => document.getElementById(id);
  const dictionary = {
    pl: {
      language:'Język', theme:'Wygląd', eyebrow:'CHWILA DLA GŁOWY', title:'Twój ruch. Twoje domino.', intro:'Klasyczne kości, Twoje zasady. Zagraj z komputerem do 150 punktów.', new:'Nowa partia', you:'Ty', computer:'Komputer', round:'Runda', target:'do 150 punktów', hand:'Twoje kości', draw:'Dobierz / pas', progress:'TWOJE POSTĘPY', progressTitle:'Małe kroki, dobre partie', progressText:'Każda partia to nowe doświadczenie.', wins:'Wygrane partie', matches:'Rozegrane partie', matchPoints:'Punkty za partie', local:'Postępy zapisujemy tylko na tym urządzeniu.', save:'Automatyczny zapis na urządzeniu', settings:'Ustawienia', starter:'Kolejne rundy zaczyna', alternate:'Na zmianę', winner:'Zwycięzca rundy', tie:'Jeśli runda kończy się blokadą i remisem, nikt nie dostaje punktów za pozostałe kości.', large:'Większy tekst', progressToggle:'Pokazuj postępy', settingNote:'Rozpoczynanie rund ustawiasz dla nowej partii. Kolejną partię otwiera przegrany.', done:'Gotowe', confirm:'Rozpocząć nową partię?', confirmText:'Bieżąca partia zostanie zastąpiona. Zapisane statystyki pozostaną.', cancel:'Wróć do gry', continue:'Następna runda', nextMatch:'Następna partia', thinking:'Komputer wybiera ruch…', select:'Wybierz kość, w razie potrzeby zamelduj punkty i kliknij podświetlony koniec. Możesz też przeciągnąć kość.', noMove:'Nie masz pasującej kości. Dobierz lub spasuj.', forced:'Musisz wyłożyć zaznaczoną pasującą kość.', opening:'Otwórz rundę wybraną kością.', empty:'Wyłóż pierwszą kość', ends:'Otwarte końce', pool:'Pula', available:'dostępne', opponent:'Kości komputera', place:'Dołóż', arms:['Lewo','Prawo','Góra','Dół'], sum:'suma', score:'pkt', blocked:'Blokada', out:'Koniec rundy', tieResult:'Remis — bez punktów za resztę.', remainder:'punkty za resztę', matchWon:'Wygrywasz partię!', matchLost:'Komputer wygrywa partię.', roundWon:'Wygrywasz rundę.', roundLost:'Komputer wygrywa rundę.', badgeFirst:'Pierwsze zwycięstwo', badgeFive:'Pięć zwycięstw', badgeTen:'Dziesięć partii', storage:'Nie udało się zapisać gry. Przeglądarka może blokować zapis.', invalid:'Nie udało się odczytać zapisu — rozpoczęto nową partię.', themes:['Porcelana','Atrament i papier','Szałwia','Pracownia','Forma','Energia','Mandarynka','Ukraina','Classic','Garden','Wysoki kontrast']
    },
    en: {
      language:'Language', theme:'Appearance', eyebrow:'A MOMENT FOR YOUR MIND', title:'Your turn. Your dominoes.', intro:'Classic tiles, your rules. Play the computer to 150 points.', new:'New game', you:'You', computer:'Computer', round:'Round', target:'first to 150 points', hand:'Your tiles', draw:'Draw / pass', progress:'YOUR PROGRESS', progressTitle:'Small steps, good games', progressText:'Every game brings new experience.', wins:'Games won', matches:'Games played', matchPoints:'Game points', local:'Progress is stored on this device only.', save:'Automatically saved on this device', settings:'Settings', starter:'Next round starts with', alternate:'Alternating players', winner:'Round winner', tie:'If a blocked round ends in a tie, neither player scores for the remaining tiles.', large:'Larger text', progressToggle:'Show progress', settingNote:'Round opening applies to a new game. The loser starts the next game.', done:'Done', confirm:'Start a new game?', confirmText:'This replaces your current game. Your statistics will be kept.', cancel:'Return to game', continue:'Next round', nextMatch:'Next game', thinking:'Computer is choosing a move…', select:'Choose a tile, declare if needed, then click a highlighted end. You can also drag the tile.', noMove:'No matching tile. Draw or pass.', forced:'You must play the indicated matching tile.', opening:'Open the round with a tile.', empty:'Play the first tile', ends:'Open ends', pool:'Pool', available:'available', opponent:'Computer tiles', place:'Place', arms:['Left','Right','Top','Bottom'], sum:'total', score:'pts', blocked:'Blocked round', out:'Round complete', tieResult:'Tie — no remainder points.', remainder:'remainder points', matchWon:'You win the game!', matchLost:'Computer wins the game.', roundWon:'You win the round.', roundLost:'Computer wins the round.', badgeFirst:'First victory', badgeFive:'Five victories', badgeTen:'Ten games', storage:'Could not save the game. Browser storage may be blocked.', invalid:'Could not read the saved game — a new game was started.', themes:['Porcelain','Ink & paper','Sage','Studio','Forma','Energy','Tangerine','Ukraine','Classic','Garden','High contrast']
    }
  };
  for(const lang of DominoI18n.languages)if(!dictionary[lang])dictionary[lang]=dictionary.en;
  DominoI18n.addLanguages(document.getElementById('language'));
  const catalogue = GamesChestThemeGallery.catalogue;
  const themeOrder = catalogue.selectableIds ?? catalogue.standardIds;
  const themes = [...themeOrder, 'contrast'];
  const rewardThemes = Object.entries(DominoProgressBackup.themeGoals).map(([value, matches]) => ({ value, matches }));
  const scenicId = id => id === 'night-sky' ? 'starry-sky' : id;
  const themeAvailable = value => themes.includes(value) ||
    rewardThemes.some(reward => reward.value === value && (stats.completedMatches >= reward.matches || stats.unlockedThemes?.includes(value)));
  const key = 'domino-save-v1';
  let prefs = { language:'pl', theme:'classic', large:false, progress:true, starter:'alternate', previousTheme:'classic', mustDraw:true, requireDeclaration:true, history:false, openingDoublesOnly:true, declarationPenalty:'three', aiDifficulty:'medium', undoEnabled:false };
  let stats = { matches:0, wins:0, points:0, opponentPoints:0 }, state, selected = null, declaredMove = null, timer = null, storageProblem = false;
  let undoHistory = null;
  let series = DominoResults.startSeries(0);
  let boardZoom=1, pendingDrop=null;
  let boardLayout = null, boardTableWidth = 0, boardTableHeight = 0;
  let previousPoolCorner = 0, poolFitFrame = null;
  const placementTargetSize = 44;
  let viewZoom = null, drag = null, boardKey = null, draggedTile = null, tileDrag = null, suppressTileClickUntil = 0;
  const gameNames = {"pl": "Domino", "en": "Domino", "de": "Domino", "es": "Dominó", "fr": "Domino", "it": "Domino", "uk": "Доміно", "ar": "دومينو", "hi": "डोमिनो", "zh-Hans": "多米诺"};
  const tr = name => dictionary[prefs.language][name];
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved.version !== 1 || !saved.state || saved.state.version !== 1) throw new Error('Version');
      if (!Array.isArray(saved.state.hands) || saved.state.hands.length !== 2 || !Array.isArray(saved.state.pool) || !Array.isArray(saved.state.scores)) throw new Error('State');
      state = saved.state; undoHistory = saved.undoHistory; prefs = { ...prefs, ...saved.prefs }; stats = { ...stats, ...saved.stats };
      const { roundStarter, ...active } = saved.state.settings ?? {};
      const previousRules = { ...active, starter: roundStarter };
      for (const option of ['starter','mustDraw','requireDeclaration','openingDoublesOnly','aiDifficulty','declarationPenalty']) {
        prefs[option] = saved.prefs?.[option] ?? previousRules[option] ?? prefs[option];
      }
      series = DominoResults.loadSeries(saved.series);
    }
  } catch { storageProblem = true; }
  stats.completedMatches ??= stats.matches;
  if (prefs.theme === 'garden' || prefs.previousTheme === 'garden') {
    stats.unlockedThemes = [...new Set([...(stats.unlockedThemes ?? []), 'garden'])];
  }
  if (!dictionary[prefs.language]) prefs.language = 'pl';
  if (!themeAvailable(prefs.theme)) prefs.theme = 'classic';
  if (!themeAvailable(prefs.previousTheme) || prefs.previousTheme === 'contrast') prefs.previousTheme = 'classic';
  if (!['alternate', 'winner'].includes(prefs.starter)) prefs.starter = 'alternate';
  if (!state) state = G.create(Math.random, null, matchSettings(prefs));
  const activeSettings = state.settings ?? {};
  state.settings = {
    ...activeSettings,
    roundStarter: activeSettings.roundStarter === 'winner' ? 'winner' : 'alternate',
    mustDraw: activeSettings.mustDraw !== false,
    requireDeclaration: activeSettings.requireDeclaration !== false,
    openingDoublesOnly: activeSettings.openingDoublesOnly !== false,
    aiDifficulty: ['easy','medium','hard','expert','grandmaster'].includes(activeSettings.aiDifficulty)
      ? activeSettings.aiDifficulty : 'medium',
    declarationPenalty: ['none','five','three'].includes(activeSettings.declarationPenalty)
      ? activeSettings.declarationPenalty : 'three'
  };
  state.declarationErrors ||= [0,0];
  state.scores = state.scores.map(score => Math.min(150, score));
  for (const round of state.roundHistory || []) if (round.scores) round.scores = round.scores.map(score => Math.min(150, score));
  G.repairEmptyHandTie(state);
  DominoResults.prepare(state, stats);
  undoHistory = DominoUndo.load(state, undoHistory);
  const backupAdapter = DominoProgressBackup;
  const backupSchema = backupAdapter.schema(DominoI18n.languages);
  backupSchema.readLegacy = value => {
    const candidate = backupAdapter.readLegacy(value,prefs,DominoI18n.languages);
    // Apply the same complete preference validation as the portable envelope.
    GamesChestPreferences.stringify(candidate.preferences,backupSchema);
    return candidate;
  };
  let backupMessage = '', backupSkipped = '', pendingBackup = null, backupRead = 0;
  let coins, playing = false;
  function save() {
    try { localStorage.setItem(key, JSON.stringify({ version:1, state, prefs, stats, undoHistory, series })); storageProblem = false; }
    catch { storageProblem = true; }
    if (!storageProblem && stats.pendingGC?.length) coins?.sync();
    renderSettings();
  }
  const positions = { 0:[], 1:[4], 2:[0,8], 3:[0,4,8], 4:[0,2,6,8], 5:[0,2,4,6,8], 6:[0,2,3,5,6,8] };
  function tileNode(tile, interactive = false, vertical = false) {
    const node = document.createElement(interactive ? 'button' : 'span');
    node.className = 'tile' + (vertical ? ' vertical' : '');
    const name = `${tile.a}–${tile.b}`;
    node.setAttribute('aria-label', name); node.title = name;
    const lastPlayed = state.events.findLast(event => event.id);
    if (!interactive && lastPlayed?.id === tile.id) {
      node.classList.add('last-played');
      const description = `${name} · ${prefs.language === 'pl' ? 'ostatnio wyłożona kość' : 'last tile played'}`;
      node.setAttribute('aria-label', description); node.title = description;
    }
    if (!interactive) node.setAttribute('role','img');
    for (const value of [tile.a, tile.b]) {
      const half = document.createElement('span'); half.className = 'half'; half.setAttribute('aria-hidden','true');
      for (let n = 0; n < 9; n++) { const dot = document.createElement('span'); if (positions[value].includes(n)) dot.className = 'dot'; half.append(dot); }
      node.append(half);
    }
    return node;
  }
  function placedTileNode({ tile, vertical, x, y, width, height }) {
    const node = tileNode(tile, false, vertical);
    Object.assign(node.style, { position:'absolute', left:`${x}px`, top:`${y}px`, width:`${width}px`, height:`${height}px` });
    return node;
  }
  function labels() {
    const root = document.documentElement;
    if (root.lang !== prefs.language) root.lang = prefs.language;
    root.dataset.theme = prefs.theme === 'night-sky' ? 'night-sky' : prefs.theme === 'garden' ? 'garden' : catalogue.palette(prefs.theme);
    root.dataset.gcPalette = scenicId(prefs.theme);
    if (Object.hasOwn(DominoProgressBackup.themeGoals, prefs.theme)) root.dataset.scenicReward = scenicId(prefs.theme);
    else delete root.dataset.scenicReward;
    document.body.classList.toggle('large', prefs.large);
    document.title = gameNames[prefs.language];
    document.querySelector('.brand-name').textContent = document.title;
    const map = { 'language-label':'language','theme-label':'theme','you-label':'you','computer-label':'computer',target:'target','hand-label':'hand','wins-label':'wins','matches-label':'matches','match-points-label':'matchPoints','local-note':'local','settings-title':'settings','starter-label':'starter','alternate-option':'alternate','winner-option':'winner','tie-note':'tie','large-label':'large','progress-toggle-label':'progressToggle','setting-note':'settingNote','confirm-title':'new',cancel:'cancel','confirm-new':'new' };
    for (const [id, name] of Object.entries(map)) $(id).textContent = tr(name);
    document.querySelector('.board-zoom-controls').setAttribute('aria-label',prefs.language==='pl'?'Powiększenie planszy':'Board zoom');
    $('table').setAttribute('aria-label',prefs.language==='pl'?'Plansza domino':'Domino board');
    $('zoom-out').setAttribute('aria-label',prefs.language==='pl'?'Pomniejsz planszę o 10%':'Zoom out by 10%');
    $('zoom-in').setAttribute('aria-label',prefs.language==='pl'?'Powiększ planszę o 10%':'Zoom in by 10%');
    $('drop-note').textContent=prefs.language==='pl'?'Wybierz meldunek przed zatwierdzeniem ruchu. To jeszcze nie jest dołożenie.':'Choose your declaration before confirming the move. The tile has not been placed yet.';
    $('drop-plain').textContent=prefs.language==='pl'?'Dołóż bez meldunku':'Place without declaring';
    $('drop-declare').textContent=prefs.language==='pl'?'Melduję i dokładam':'Declare and place';
    $('drop-cancel').textContent=tr('cancel');
    $('credits-link').textContent = prefs.language === 'pl' ? 'Autorzy i licencje' : 'Credits and licenses';
    $('credits-link').href = `credits.html?lang=${prefs.language}`;
    $('settings-button').setAttribute('aria-label',tr('settings'));

    const active = prefs.theme === 'contrast' ? prefs.previousTheme : prefs.theme;
    updateThemeTrigger(themeName(active), DominoI18n.text('Appearance', prefs.language));
    $('contrast').textContent = DominoI18n.text('Contrast', prefs.language);
    $('contrast').setAttribute('aria-label',prefs.language === 'pl' ? 'Wysoki kontrast' : 'High contrast');
    $('large-label').textContent = 'A+';
    $('large').setAttribute('aria-label',tr('large'));
    $('large').closest('label').title = tr('large');
    $('contrast').setAttribute('aria-pressed', String(prefs.theme === 'contrast'));
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); $('language').value = prefs.language;
    $('declaration-errors').hidden = !state.settings.requireDeclaration || state.settings.declarationPenalty === 'none';
    const errors = state.declarationErrors[0];
    $('declaration-errors').textContent = prefs.language === 'pl' ? `Błędne meldunki: ${errors} ${state.settings.declarationPenalty === 'three' ? '/ 3 · ' + '⚠'.repeat(Math.min(3,errors)) + '○'.repeat(Math.max(0,3-errors)) : '· kara −5 pkt'}${errors === 2 && state.settings.declarationPenalty === 'three' && state.matchWinner === null ? ' · Następny błąd oznacza przegraną!' : ''}` : `False declarations: ${errors}${state.settings.declarationPenalty === 'three' ? ' / 3' : ' · −5 points'}${errors === 2 && state.settings.declarationPenalty === 'three' && state.matchWinner === null ? ' · Next error loses the game!' : ''}`;
    $('declaration-errors').title = $('declaration-errors').textContent;
    $('declaration-errors').setAttribute('aria-label',$('declaration-errors').textContent);
    $('declaration-errors').textContent = '⚠ ' + errors + (state.settings.declarationPenalty === 'three' ? '/3' : '');
    $('declaration-errors').classList.toggle('has-warning', errors > 0);
    $('declaration-errors').classList.toggle('penalty-warning',errors >= 2);
    $('history-toggle').checked = prefs.history === true;
    $('history-toggle-label').textContent = DominoI18n.text('Move history', prefs.language);
    for (const [prefix, copy] of [['score', 'Scorecard'], ['history', 'Move history']]) {
      const title = $(prefix + '-title');
      const label = DominoI18n.text(copy, prefs.language);
      title.setAttribute('aria-label', label);
      title.querySelector('.gc-history-panel__trigger-label').textContent = label;
      const header = $(prefix + '-panel').querySelector('.gc-history-panel__header');
      header.querySelector('[data-gc-history-close]').setAttribute('aria-label', DominoI18n.text('Close', prefs.language));
    }
    $('history-note').textContent = DominoI18n.text('Public moves and draw counts. Latest events first.', prefs.language);
    $('large').checked = prefs.large; $('progress-toggle').checked = prefs.progress;
    $('my-progress').hidden = !prefs.progress;
  }
  function drawBoard() {
    const board = $('board'); board.replaceChildren();
    const table = $('table');
    boardTableWidth = table.clientWidth;
    boardTableHeight = table.clientHeight;
    boardLayout = null;
    if (!state.board) {
      board.style.width = '250px';
      board.style.height = '72px';
      const message = document.createElement('div');
      message.className = 'empty-table';
      message.textContent = DominoI18n.text(state.turn === 0 ? tr('empty') : 'Computer is starting the round…', prefs.language);
      board.append(message);
      return;
    }
    const layout = boardLayout = DominoBoardView.layoutForTable(state.board, boardTableWidth, boardTableHeight);
    board.style.width=`${layout.width}px`;board.style.height=`${layout.height}px`;
    for(const item of layout.tiles){
      const node=placedTileNode(item);
      if(state.board.spinner && item.arm === null){node.classList.add('spinner-tile');node.title += ' · '+DominoI18n.text('Spinner tile',prefs.language);node.setAttribute('aria-label',node.title);}
      node.dataset.tileId = item.tile.id;
      board.append(node);
    }
  }
  function selectedMoves() {
    return state.turn === 0 ? G.legal(state).filter(move=>move.id===selected) : [];
  }
  function playSelected(arm, declare = declaredMove === selected) {
    if(!selectedMoves().some(move=>move.arm===arm)) return;
    releaseBoardPan();
    DominoUndo.action(state, undoHistory, prefs.undoEnabled, () => G.play(state,selected,arm,declare));
    selected=null;declaredMove=null;draggedTile=null;
    render();schedule();
  }
  function renderChoices() {
    const choices=$('choices');choices.replaceChildren();
    const moves=selectedMoves();
    if(!moves.length) return;
    if(state.settings.requireDeclaration) {
      const declaration=document.createElement('button');declaration.className='declaration';
      declaration.textContent=prefs.language==='pl'?(declaredMove===selected?'✓ Melduję':'Melduję'):(declaredMove===selected?'✓ Declared':'Declare');
      declaration.setAttribute('aria-pressed',String(declaredMove===selected));
      declaration.onclick=()=>{declaredMove=declaredMove===selected?null:selected;renderChoices();$('choices').querySelector('.declaration')?.focus({preventScroll:true});};
      choices.append(declaration);
    }
    const directions = ['←', '→', '↑', '↓'];
    for (const move of moves) {
      const button=document.createElement('button');
      if (state.board) {
        const tip = G.tip(state.board, move.arm);
        const label = `${tr('place')}: ${tr('arms')[move.arm]} · ${tip}`;
        const full = document.createElement('span');
        full.className = 'place-label';
        full.textContent = label;
        const compact = document.createElement('span');
        compact.className = 'place-direction';
        compact.dir = 'ltr';
        compact.textContent = `${directions[move.arm]} ${tip}`;
        compact.setAttribute('aria-hidden', 'true');
        button.setAttribute('aria-label', label);
        button.title = label;
        button.append(full, compact);
      } else {
        button.textContent = tr('place');
      }
      button.onclick=()=>playSelected(move.arm);choices.append(button);
    }
    DominoI18n.apply(choices,prefs.language);
  }
  function renderTargets() {
    const layer=$('placement-targets');layer.replaceChildren();
    for(const node of $('board').querySelectorAll('.tile')) {
      node.classList.remove('legal-end');delete node.dataset.placeArm;node.onclick=null;node.tabIndex=-1;node.setAttribute('role','img');
      node.setAttribute('aria-label',node.title);
    }
    const room = { blocked: [], misplaced: [], declarations: [] };
    const moves=selectedMoves();if(!moves.length) return room;
    const board = $('board');
    const boardBounds = board.getBoundingClientRect();
    const layerBounds = layer.getBoundingClientRect();
    const viewport = { width: layer.clientWidth, height: layer.clientHeight };
    const scale = boardBounds.width / Math.max(1, board.offsetWidth);
    const tiles = boardLayout?.tiles ?? [];
    const tileRects = new Map(tiles.map(tile => [tile, {
      x: boardBounds.left - layerBounds.left + tile.x * scale,
      y: boardBounds.top - layerBounds.top + tile.y * scale,
      width: tile.width * scale,
      height: tile.height * scale
    }]));
    const place = DominoI18n.text(tr('place'), prefs.language);
    const armLabel = arm => DominoI18n.text(tr('arms')[arm], prefs.language);
    const clickNodes = new Map();
    const markers = [];
    const obstacles = [...tileRects.values()];
    const targetSize = placementTargetSize;
    const addObstacle = (point, size) => obstacles.push({
      x: point.x - size / 2, y: point.y - size / 2, width: size, height: size
    });
    for (const move of moves) {
      let x = viewport.width / 2, y = viewport.height / 2;
      let screenDirection = null;
      let endCenter = null;
      if (tiles.length) {
        const terminal = tiles.findLast(item => item.arm === move.arm) ?? tiles[0];
        const rect = tileRects.get(terminal);
        if (rect.x >= viewport.width || rect.y >= viewport.height ||
            rect.x + rect.width <= 0 || rect.y + rect.height <= 0) continue;
        screenDirection = terminal.direction ?? [[-1, 0], [1, 0], [0, -1], [0, 1]][move.arm];
        const [dx, dy] = screenDirection;
        endCenter = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
        x = endCenter.x + dx * (rect.width / 2 + targetSize / 2 + 4);
        y = endCenter.y + dy * (rect.height / 2 + targetSize / 2 + 4);
        const arms = clickNodes.get(terminal.tile.id) ?? [];
        arms.push(move.arm);
        clickNodes.set(terminal.tile.id, arms);
      }
      const point = DominoBoardView.markerPosition({ x, y }, targetSize, viewport, obstacles);
      if (!point) {
        if (screenDirection) room.blocked.push(screenDirection);
        continue;
      }
      if (endCenter && ((point.x - endCenter.x) * screenDirection[0] +
          (point.y - endCenter.y) * screenDirection[1]) < 0) {
        room.misplaced.push(screenDirection);
      }
      addObstacle(point, targetSize);
      const target=document.createElement('button');target.className='placement-target';target.dataset.placeArm=move.arm;
      target.textContent=screenDirection?(screenDirection[0]<0?'←':screenDirection[0]>0?'→':screenDirection[1]<0?'↑':'↓'):'+';
      target.setAttribute('aria-label', state.board ? `${place}: ${armLabel(move.arm)}` : place);
      target.title=target.getAttribute('aria-label');
      target.style.left = `${point.x}px`;
      target.style.top = `${point.y}px`;
      target.onclick=()=>playSelected(move.arm);layer.append(target);
      markers.push({ arm: move.arm, ...point, direction: screenDirection });
    }
    if (state.settings.requireDeclaration) {
      const compact = matchMedia('(min-width: 851px) and (hover: hover) and (pointer: fine)').matches;
      const size = compact ? 28 : targetSize;
      const distance = (targetSize + size) / 2 + 4;
      for (const { arm, x, y, direction } of markers) {
        const offsets = direction?.[1] ? [[distance, 0], [-distance, 0], [0, distance], [0, -distance]] :
          [[0, -distance], [0, distance], [distance, 0], [-distance, 0]];
        let point;
        for (const [dx, dy] of offsets) {
          point = DominoBoardView.markerPosition({ x: x + dx, y: y + dy }, size, viewport, obstacles, size / 2);
          if (point) break;
        }
        if (!point) {
          if (direction) room.declarations.push(direction);
          continue;
        }
        addObstacle(point, size);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'placement-target placement-declare';
        button.dataset.placeArm = arm;
        button.textContent = 'M';
        button.setAttribute('translate', 'no');
        const action = DominoI18n.text(prefs.language === 'pl' ? 'Melduję i dokładam' : 'Declare and place', prefs.language);
        const label = state.board ? `${action} · ${armLabel(arm)}` : action;
        button.setAttribute('aria-label', label);
        button.title = label;
        button.style.left = `${point.x}px`;
        button.style.top = `${point.y}px`;
        button.onclick = () => playSelected(arm, true);
        layer.append(button);
      }
    }
    for(const node of board.querySelectorAll('.tile')) {
      const arms=clickNodes.get(node.dataset.tileId);if(!arms)continue;
      node.classList.add('legal-end');
      if(arms.length===1) {
        node.tabIndex=0;node.setAttribute('role','button');node.dataset.placeArm=arms[0];node.onclick=()=>playSelected(arms[0]);
        node.setAttribute('aria-label', `${node.title} · ${place}: ${armLabel(arms[0])}`);
      }
    }
    return room;
  }
  function recordResult() {
    if (DominoResults.record(state, stats) && playing) queueMatch(state, stats);
    DominoResults.recordSeries(series, state, stats);
  }
  function fitBoard() {
    fitBoardAndTargets();
    schedulePoolFit();
  }
  function fitBoardAndTargets() {
    const board = $('board'), table = $('table');
    if (table.clientWidth !== boardTableWidth || table.clientHeight !== boardTableHeight) {
      drawBoard();
      bindBoardTiles();
    }
    const baseScale=DominoBoardView.fitScale(board.offsetWidth,board.offsetHeight,table.clientWidth,table.clientHeight);
    if(boardZoom>1 && !viewZoom)viewZoom={scale:baseScale*boardZoom,x:0,y:0,persistent:true};
    if(viewZoom?.persistent)viewZoom.scale=baseScale*boardZoom;
    table.classList.toggle('zoomed', !!viewZoom);
    $('zoom-out').disabled=boardZoom<=1;$('zoom-in').disabled=boardZoom>=2;
    if (viewZoom) {
      const limitX = viewZoom.persistent?Math.max(0,(board.offsetWidth*viewZoom.scale-table.clientWidth)/2+16):Math.max(0,board.offsetWidth*viewZoom.scale/2-32);
      const limitY = viewZoom.persistent?Math.max(0,(board.offsetHeight*viewZoom.scale-table.clientHeight)/2+16):Math.max(0,board.offsetHeight*viewZoom.scale/2-32);
      viewZoom.x = Math.max(-limitX, Math.min(limitX, viewZoom.x));
      viewZoom.y = Math.max(-limitY, Math.min(limitY, viewZoom.y));
      board.style.transform = `translate(-50%, -50%) translate(${viewZoom.x}px, ${viewZoom.y}px) scale(${viewZoom.scale})`;
      renderTargets();
      return;
    }

    const centered = `translate(-50%, -50%) scale(${baseScale})`;
    board.style.transform = centered;
    const directionsNeedingRoom = ({ blocked, misplaced, declarations }) => [...blocked, ...misplaced, ...declarations];
    const compareRoom = (a, b) => a.blocked.length - b.blocked.length ||
      a.declarations.length - b.declarations.length || a.misplaced.length - b.misplaced.length;
    const initial = renderTargets();
    const missing = directionsNeedingRoom(initial);
    if (!missing.length) return;

    // Reserve room beside any blocked end without changing the table or the hand.
    const width = table.clientWidth, height = table.clientHeight;
    const clearance = placementTargetSize + 8;
    const horizontal = Math.min(clearance, width / 4), vertical = Math.min(clearance, height / 4);
    const fitWithRoom = (left, right, top, bottom) => {
      const scale = DominoBoardView.fitScale(board.offsetWidth, board.offsetHeight,
        width - left - right, height - top - bottom);
      board.style.transform = `translate(-50%, -50%) translate(${(left - right) / 2}px, ${(top - bottom) / 2}px) scale(${scale})`;
      return renderTargets();
    };
    const adjusted = fitWithRoom(
      missing.some(([dx]) => dx < 0) ? horizontal : 0,
      missing.some(([dx]) => dx > 0) ? horizontal : 0,
      missing.some(([, dy]) => dy < 0) ? vertical : 0,
      missing.some(([, dy]) => dy > 0) ? vertical : 0
    );
    const remaining = directionsNeedingRoom(adjusted);
    if (!remaining.length) return;
    const improved = compareRoom(adjusted, initial) < 0;
    const bestRoom = improved ? adjusted : initial;
    const bestTransform = improved ? board.style.transform : centered;

    // On a low table, clearing one end can crowd a legal move on the opposite edge.
    const blocked = [...missing, ...remaining];
    const inline = blocked.some(([dx]) => dx !== 0) ? horizontal : 0;
    const block = blocked.some(([, dy]) => dy !== 0) ? vertical : 0;
    const balanced = fitWithRoom(inline, inline, block, block);
    if (compareRoom(balanced, bestRoom) >= 0) {
      board.style.transform = bestTransform;
      renderTargets();
    }
  }
  function releaseBoardPan() {
    const pointerId=drag?.id;
    drag=null;if(!viewZoom?.persistent)viewZoom=null;$('table').classList.remove('dragging');
    if (pointerId !== undefined && $('table').hasPointerCapture(pointerId)) $('table').releasePointerCapture(pointerId);
    fitBoard();
  }
  function enableBoardInteraction() {
    const last = state.events.findLast(event => event.id);
    const nextKey = `${state.round}:${last?.id || ''}`;
    if (nextKey !== boardKey) { viewZoom = null; drag = null; boardKey = nextKey; }
    bindBoardTiles();
    fitBoard();
  }
  function bindBoardTiles() {
    for (const node of $('board').querySelectorAll('.tile')) {
      node.tabIndex = -1; node.setAttribute('role', 'img');
      node.onkeydown = event => { if(event.key==='Enter'||event.key===' ')event.preventDefault(); };
      node.onkeyup = event => { if(node.dataset.placeArm!==undefined && (event.key==='Enter'||event.key===' ')){event.preventDefault();playSelected(Number(node.dataset.placeArm));} };

    }
  }
  function renderScores(rounds) {
    const points = new Intl.NumberFormat(prefs.language, { signDisplay: 'exceptZero' });
    const categories = DominoHistory.scoreEntries(rounds).map(({ id, label, player, change }) => ({
      id,
      label: DominoI18n.text(label, prefs.language),
      cells: state.scores.map((_, column) => ({ text: column === player ? points.format(change) : '—' }))
    }));
    scorecard.configure({
      categoryLabel: DominoI18n.text('Points for', prefs.language),
      columns: ['you', 'computer'].map(player => ({ label: DominoI18n.text(tr(player), prefs.language) })),
      categories,
      totalLabel: DominoI18n.text('Total score', prefs.language),
      totalPosition: 'top'
    });
    scorecard.update({ categories, totals: state.scores.map(String) });
    const rows = $('match-scores').tBodies[0].rows;
    categories.forEach(({ id }, index) => {
      rows[index + 1].dataset.gcHistoryAnchor = id;
    });
  }

  function renderHistory() {
    const enabled = prefs.history === true;
    const container = $('history-rounds');
    const matchId = String(state.matchId);
    if (container.dataset.matchId !== matchId) {
      historyPanel.reset();
      container.replaceChildren();
      container.dataset.matchId = matchId;
    }
    historyPanel.setAvailable('history-panel', enabled);
    const currentRound = { round: state.round, starter: state.roundStarter, events: state.events,
      result: state.roundResult, scores: state.scores, current: true };
    const rounds = [currentRound, ...(state.roundHistory ?? []).slice().reverse()];
    historyPanel.update('score-panel', () => renderScores(rounds));
    if (!enabled) return;
    const existing = new Map([...container.children].map(section => [section.dataset.round, section]));
    historyPanel.update('history-panel', () => {
      for (const [index, round] of rounds.entries()) {
        const key = String(round.round);
        let section = existing.get(key);
        if (section) existing.delete(key);
        else {
          section = document.createElement('details');
          section.dataset.round = key;
          section.open = Boolean(round.current);
          const title = document.createElement('summary');
          title.dataset.gcHistoryAnchor = `round-${key}`;
          section.append(title, document.createElement('ol'));
        }
        const title = DominoI18n.text(`${tr('round')} ${round.round}`, prefs.language);
        if (section.firstElementChild.textContent !== title) section.firstElementChild.textContent = title;
        const signature = JSON.stringify([prefs.language, round.starter, round.events, round.result,
          round.current ? state.matchWinner : null]);
        if (section.dataset.signature !== signature) {
          const entries = round.events.map((event, eventIndex) =>
            [`event-${eventIndex}`, DominoHistory.eventText(event, prefs.language)]).filter(([, message]) => message);
          const result = DominoHistory.resultText(round.result, prefs.language);
          if (result) entries.push(['result', result]);
          if (round.current && state.matchWinner !== null) {
            entries.push(['match', tr(state.matchWinner === 0 ? 'matchWon' : 'matchLost')]);
          }
          const starter = DominoI18n.text(round.starter === 0 ? 'You' : 'Computer', prefs.language);
          entries.unshift(['start', DominoI18n.text('Starts:', prefs.language) + ' ' + starter]);
          section.lastElementChild.replaceChildren(...entries.reverse().map(([entry, message]) => {
            const item = document.createElement('li');
            item.dataset.gcHistoryAnchor = `round-${key}-${entry}`;
            item.setAttribute('translate', 'no');
            item.textContent = entry === 'match' ? DominoI18n.text(message, prefs.language) : message;
            return item;
          }));
          section.dataset.signature = signature;
        }
        const current = container.children[index];
        if (current !== section) container.insertBefore(section, current ?? null);
      }
      for (const section of existing.values()) section.remove();
    });
  }

  function balanceHand(id) {
    const hand=$(id), tiles=[...hand.querySelectorAll('.back,.tile')];
    if(!tiles.length){hand.replaceChildren();return;}
    const size=parseFloat(getComputedStyle(tiles[0]).width);
    const portrait = document.body.classList.contains('portrait-controls');
    const landscape = document.body.classList.contains('landscape-controls');
    let minCapacity = 1;
    if (portrait) minCapacity = id === 'hand' ? Math.ceil(tiles.length / 2) : tiles.length;
    const capacity = landscape ? (id === 'hand' && hand.clientWidth >= 2 * size + 8 ? 2 : 1)
      : Math.max(minCapacity, Math.floor((hand.clientWidth - 4 + 6) / (size + 6)));
    const rows=Math.ceil(tiles.length/capacity), base=Math.floor(tiles.length/rows), extra=tiles.length%rows;
    const fragment=document.createDocumentFragment();let offset=0;
    for(let i=0;i<rows;i++){const row=document.createElement('div');row.className=id==='opponent-hand'?'opponent-row':'player-row';const count=base+(i<extra?1:0);row.append(...tiles.slice(offset,offset+count));offset+=count;fragment.append(row);}
    hand.replaceChildren(fragment);
  }
  function renderMatchTotals() {
    const label = DominoI18n.text('First to {wins}', prefs.language).replace('{wins}', series.target);
    const [you, computer] = series.wins;
    $('match-total').hidden = $('match-total-compact').hidden = !series.target;
    $('match-total').textContent = series.target ? `${label} · ${tr('you')} ${you} : ${computer} ${tr('computer')}` : '';
    $('score-series-goal').textContent = series.target ? label : '';
    $('score-series-wins').textContent = series.target ? `${you}:${computer}` : '';
  }

  const paintProgressOverview = GamesChestProgressOverview.mount({
    trigger: $('my-progress'), dialog: $('progress-dialog'),
    beforeOpen: () => clearTimeout(timer), onClose: schedule,
  });
  const statisticsReset = createStatisticsReset('domino-statistics-baseline-v1', '#progress-dialog .gc-progress-overview__body',
    () => ({ wins: stats.wins, matches: stats.matches, points: stats.points, opponentPoints: stats.opponentPoints }), renderProgress);

  function renderProgress() {
    const text = value => DominoI18n.text(value, prefs.language);
    const number = new Intl.NumberFormat(prefs.language);
    const wins = number.format(statisticsReset.count('wins', stats.wins));
    $('wins').textContent = wins;
    $('matches').textContent = number.format(statisticsReset.count('matches', stats.matches));
    const points = number.format(statisticsReset.count('points', stats.points));
    const opponentPoints = number.format(statisticsReset.count('opponentPoints', stats.opponentPoints));
    $('match-points').textContent = `${text(tr('you'))} ${points} · ${text(tr('computer'))} ${opponentPoints}`;

    const reward = rewardThemes.find(theme => !themeAvailable(theme.value));
    paintProgressOverview({
      coins: coins?.render(),
      language: prefs.language,
      primary: { kind: 'wins', count: statisticsReset.count('wins', stats.wins) },
      rewards: {
        unlocked: rewardThemes.filter(theme => themeAvailable(theme.value)).length,
        total: rewardThemes.length,
        next: reward && {
          name: themeName(reward.value), count: stats.completedMatches,
          goal: reward.matches, detail: text('Completed games')
        }
      }
    });
    $('badges').replaceChildren(...[[stats.wins>=1||stats.achievements?.includes('badgeFirst'),'badgeFirst'],[stats.wins>=5||stats.achievements?.includes('badgeFive'),'badgeFive'],[stats.completedMatches>=10||stats.achievements?.includes('badgeTen'),'badgeTen']].filter(([ok])=>ok).map(([,label])=>{const badge=document.createElement('span');badge.className='badge';badge.textContent=tr(label);return badge;}));
    $('progress-badges').hidden = !$('badges').childElementCount;
  }


  function placePoolTray() {
    const tray = $('pool-tray');
    const landscape = document.body.classList.contains('landscape-controls');
    tray.hidden = landscape && Boolean(state.roundResult || state.matchWinner !== null);
    if (landscape) {
      tray.classList.remove('pool-above');
      if (!tray.parentElement.matches('#table, #pool-fallback')) $('table').append(tray);
      schedulePoolFit();
      return;
    }
    previousPoolCorner = 0;
    delete tray.dataset.corner;
    tray.style.removeProperty('left');
    tray.style.removeProperty('right');
    tray.style.removeProperty('top');
    const computerSide = state.roundStarter === 0 && !document.body.classList.contains('portrait-controls');
    const boardFrame = document.querySelector('.board-frame');
    const poolAnchor = computerSide ? boardFrame : boardFrame.nextSibling;
    if (poolAnchor !== tray) boardFrame.parentNode.insertBefore(tray, poolAnchor);
    tray.classList.toggle('pool-above', computerSide);
  }

  function schedulePoolFit() {
    if (poolFitFrame !== null || !document.body.classList.contains('landscape-controls')) return;
    poolFitFrame = requestAnimationFrame(() => {
      poolFitFrame = null;
      const tray = $('pool-tray'), table = $('table'), pool = $('pool-tiles');
      if (tray.hidden || !document.body.classList.contains('landscape-controls')) return;
      const bounds = table.getBoundingClientRect();
      const obstacles = [...table.querySelectorAll('#board .tile, .empty-table, .placement-target')].map(node => {
        const rect = node.getBoundingClientRect();
        return {
          x: rect.left - bounds.left - table.clientLeft,
          y: rect.top - bounds.top - table.clientTop,
          width: rect.width,
          height: rect.height
        };
      });
      const corner = DominoBoardView.poolCorner(previousPoolCorner,
        { width: table.clientWidth, height: table.clientHeight },
        { width: pool.offsetWidth, height: pool.offsetHeight }, obstacles);
      const host = corner ? table : $('pool-fallback');
      if (corner) {
        previousPoolCorner = corner.index;
        tray.dataset.corner = String(corner.index);
        tray.style.left = `${corner.x}px`;
        tray.style.right = 'auto';
        tray.style.top = `${corner.y}px`;
      } else {
        delete tray.dataset.corner;
      }
      if (tray.parentElement !== host) {
        const focused = document.activeElement === pool;
        host.append(tray);
        if (focused) pool.focus({ preventScroll: true });
      }
    });
  }

  function renderOpponentCount() {
    const count = $('opponent-count');
    const remainder = state.roundResult?.winner === 0 && state.roundResult.points > 0;
    const bonus = remainder ? (prefs.language === 'pl' ? ' · reszta dla Ciebie' : ' · your remainder bonus') : '';
    count.title = `${tr('opponent')}: ${state.hands[1].length}${bonus}`;
    count.textContent = document.body.classList.contains('landscape-controls')
      ? `${DominoI18n.text(tr('computer'), prefs.language)} · ${state.hands[1].length}` : count.title;
  }

  function render() {
    placePoolTray();
    recordResult(); labels(); renderHistory(); drawBoard(); enableBoardInteraction();
    $('round').textContent = `${tr('round')} ${state.round}`;
    $('you-score').textContent = state.scores[0]; $('computer-score').textContent = state.scores[1];
    // Summarize only the latest computer turn, without revealing drawn tile values.
    let computerDraws = 0;
    const lastComputer = state.events.findLastIndex(event => event.player === 1);
    for (let i = lastComputer; i >= 0 && state.events[i].player === 1; i--) computerDraws += state.events[i].drawn || 0;
    $('computer-draw').hidden = !computerDraws;
    $('computer-draw').textContent = computerDraws ? DominoI18n.text('Computer drew tiles',prefs.language) + ': ' + computerDraws : '';
    const latestComputerEvent = state.events[lastComputer];
    const highlightedDraws = latestComputerEvent && !latestComputerEvent.id && state.turn === 1 ? computerDraws : 0;
    const humanRemainder = state.roundResult?.winner === 0 && state.roundResult.points > 0;
    const revealOpponentHand = state.roundResult?.reason === 'blocked' || humanRemainder;
    $('opponent-hand').setAttribute('aria-hidden', String(!revealOpponentHand));
    $('opponent-hand').classList.toggle('revealed', revealOpponentHand);
    renderOpponentCount();
    $('computer-draw').title = $('computer-draw').textContent;
    $('opponent-hand').replaceChildren(...state.hands[1].map((tile, index) => {
      if (revealOpponentHand) return tileNode(tile, false, false);
      const el = document.createElement('span'); el.className='back' + (index >= state.hands[1].length - highlightedDraws ? ' computer-drawn' : ''); return el;
    }));
    balanceHand('opponent-hand');
    const available = Math.max(0,state.pool.length-2);
    const moves = G.legal(state), active = state.turn === 0 && !state.roundResult && state.matchWinner === null;
    const needsTile = active && !moves.length;
    const pool = $('pool-tiles');
    pool.disabled = !needsTile || !available;
    $('pool-tiles').style.setProperty('--pool-columns', 'repeat(14, minmax(0, 26px)) 52px');
    $('pool-tiles').style.setProperty('--pool-start',String(15-available));
    const drawLabel = prefs.language === 'pl' ? 'Dobierz kość' : DominoI18n.text('Draw tile', prefs.language);
    const poolCount = DominoI18n.text('Available to draw', prefs.language) + ' · ' + available
      + ' · ' + DominoI18n.text('Reserved tiles', prefs.language) + ' · 2';
    pool.setAttribute('aria-label', pool.disabled ? poolCount : `${drawLabel} · ${poolCount}`);
    const poolBacks = state.pool.map((_,index)=>{const back=document.createElement('span');back.className='back pool-back'+(index>=available?' reserved':'');back.setAttribute('aria-hidden','true');return back;});
    const reservedStack = document.createElement('span');
    reservedStack.className = 'reserved-stack';
    reservedStack.setAttribute('aria-hidden','true');
    reservedStack.replaceChildren(...poolBacks.slice(available));
    const poolLabel = document.createElement('span');
    poolLabel.className = 'pool-count';
    poolLabel.setAttribute('aria-hidden', 'true');
    poolLabel.textContent = `${DominoI18n.text('Pool', prefs.language)} · ${available}`;
    pool.replaceChildren(poolLabel, ...poolBacks.slice(0, available), reservedStack);
    $('hand').replaceChildren(...state.hands[0].map(tile => {
      const node = tileNode(tile,true,false), playable = active && moves.some(m => m.id === tile.id);
      node.disabled = !playable; node.classList.toggle('playable',playable); node.classList.toggle('selected',selected === tile.id || (!selected && state.lastDrawn?.[0] === tile.id)); node.setAttribute('aria-pressed',String(selected === tile.id));
      node.onclick = event => {
        if (performance.now() < suppressTileClickUntil) return;
        if (state.lastDrawn) state.lastDrawn[0] = null;
        declaredMove = null;
        selected = selected === tile.id ? null : tile.id;
        const scrollY = window.scrollY;
        render();
        if (document.body.classList.contains('table-only') && window.scrollY !== scrollY) {
          window.scrollTo({ top: scrollY, behavior: 'instant' });
        }
        if (event.detail === 0) {
          if (selected) $('choices').querySelector('button')?.focus();
          else document.querySelector(`[data-hand-tile="${tile.id}"]`)?.focus();
        }
      };
      node.dataset.handTile=tile.id;
      node.draggable=false;
      return node;
    }));
    GameVictory(state.matchWinner === 0, tr('matchWon'), document.getElementById('table'));
    balanceHand('hand');
    renderChoices();
    let message;
    if (state.matchWinner !== null) {
      const points = E.matchPoints(state.scores[1 - state.matchWinner]);
      const winner = DominoResults.seriesWinner(series);
      message = winner === -1
        ? `${tr(state.matchWinner === 0 ? 'matchWon' : 'matchLost')} · ${points} ${tr('score')}`
        : DominoI18n.text(winner === 0 ? 'You win the series!' : 'The computer wins the series.', prefs.language);
    }
    else if (state.roundResult) {
      const result = state.roundResult;
      message = result.winner === null ? tr('tieResult') : `${tr(result.winner === 0 ? 'roundWon' : 'roundLost')} +${result.points} ${tr('score')}`;
    } else if (state.turn === 1) message = tr('thinking');
    else if (!moves.length) {
      if (state.pool.length <= 2) message = prefs.language === 'pl' ? 'Pas' : 'Pass.';
      else message = DominoI18n.text(state.settings.mustDraw ? 'Tap the pool to draw' : 'Tap the pool or pass', prefs.language);
    } else if (state.settings.requireDeclaration) {
      message = prefs.language === 'pl' ? 'Zagraj i zamelduj' : 'Declare and place';
    } else message = prefs.language === 'pl' ? 'Dołóż kość' : 'Place a tile';
    const last = state.events.findLast(event => event.id);
    $('last-move').hidden = !last;
    if (last) {
      const player = tr(last.player === 0 ? 'you' : 'computer');
      const prefix = prefs.language === 'pl' ? 'Ostatnie dołożenie' : 'Last tile played';
      const scoreUnit = DominoI18n.text('pts', prefs.language);
      const points = last.missedPoints ? `−${last.missedPoints}` : last.points ? `+${last.points}` : '0';
      $('last-move').textContent = `${player} · ${last.id.replace('-', '–')} · ${points} ${scoreUnit}`;
      $('last-move').title = `${prefix}: ${$('last-move').textContent}`;
    }
    const lastHumanMove = state.events.findLast(event => event.id && event.player === 0);
    $('declaration-feedback').hidden = !lastHumanMove?.missedPoints;
    $('declaration-feedback').textContent = lastHumanMove?.missedPoints
      ? `${DominoI18n.text('Missed declaration', prefs.language)} · −${lastHumanMove.missedPoints} ${DominoI18n.text('pts', prefs.language)}`
      : '';
    if (state.matchEndReason === 'false-declarations') message += prefs.language === 'pl' ? ' Przegrana za trzy błędne meldunki.' : ' Forfeit after three false declarations.';
    if (lastHumanMove?.falseDeclaration) {
      $('declaration-feedback').hidden = false;
      const penalty = lastHumanMove.deducted ? ` −${lastHumanMove.deducted} ${DominoI18n.text('pts', prefs.language)}` : '';
      $('declaration-feedback').textContent = `${DominoI18n.text('False declaration.', prefs.language)}${penalty}`;
    }
    $('declaration-feedback').title = $('declaration-feedback').textContent;
    $('status').textContent = message;
    $('status').title = message;
    $('pass').hidden = !needsTile || (available > 0 && state.settings.mustDraw !== false);
    $('pass').textContent = available ? DominoI18n.text('Pass without drawing', prefs.language) :
      (prefs.language === 'pl' ? 'Pas' : DominoI18n.text('Pass', prefs.language));

    $('continue').hidden = !state.roundResult && state.matchWinner === null;
    $('continue').textContent = state.matchWinner === null ? tr('continue')
      : DominoResults.seriesWinner(series) === -1 ? tr('nextMatch') : DominoI18n.text('New series', prefs.language);
    renderMatchTotals();
    renderProgress();

    save();
    $('save-note').textContent = storageProblem ? tr('storage') : '';
    DominoI18n.apply(document.body,prefs.language);
    renderToolbar();
    renderSettings();
  }
  function renderSettings() {
    gameSettings.render(prefs.language);
    renderBackup();
    const copy = settingsDialogStrings[prefs.language] || settingsDialogStrings.en;
    $('settings-autosave').textContent = copy.autosave;
    $('settings-group-2').textContent = copy.display;
    const close = DominoI18n.text('Close', prefs.language);
    const error = $('settings-save-error');
    if (storageProblem && error.hidden) $('settings').querySelector('.settings-body').scrollTop = 0;
    error.hidden = !storageProblem;
    $('settings-save-error-text').textContent = copy.error;
    $('settings-save-retry').textContent = copy.retry;
    for (const timing of $('settings').querySelectorAll('[data-setting-applies]')) {
      timing.textContent = copy[timing.dataset.settingApplies];
    }
    for (const button of $('settings').querySelectorAll('.setting-info')) {
      const label = button.closest('.setting-item').querySelector('.setting-name').textContent;
      button.setAttribute('aria-label', copy.about + label);
      button.removeAttribute('aria-labelledby');
    }
  }
  function backupCopy() { return progressTransferStrings[prefs.language] || progressTransferStrings.en; }
  function backupError(code) {
    const copy=preferencesTransferStrings[prefs.language]||preferencesTransferStrings.en;
    return copy[{invalid:8,game:9,version:10,read:11,write:12,export:13}[code]||8];
  }
  function renderBackup() {
    const copy=backupCopy();
    for(const [id,index]of [['backup-heading',0],['export-backup',1],['import-backup',2],['backup-scope',3]]) $(id).textContent=copy[index];
    if (coins) $('backup-scope').append(' '+coins.scope());
    $('backup-status').textContent=backupMessage==='success'?copy[4]+(backupSkipped?' '+(preferencesTransferStrings[prefs.language]||preferencesTransferStrings.en)[backupSkipped==='locked'?6:7]:''):backupMessage?backupError(backupMessage):'';
  }
  function backupPlan(candidate) {
    const preservingGarden = candidate.preferences.theme === 'garden' && !candidate.progress.unlockedThemes.includes('garden');
    const data = preservingGarden ? { ...candidate, progress: {
      ...candidate.progress, unlockedThemes: [...candidate.progress.unlockedThemes, 'garden']
    } } : candidate;
    const merged=backupAdapter.merge(backupAdapter.read(stats),data);
    const imported=GamesChestPreferences.resolveTheme(candidate.preferences,
      prefs.theme==='contrast'?prefs.previousTheme:prefs.theme,
      id=>themes.includes(id)&&id!=='contrast'||rewardThemes.some(r=>r.value===id),
      id=>!rewardThemes.some(r=>r.value===id)||merged.unlockedThemes.includes(id));
    return {merged,imported,data};
  }
  $('export-backup').onclick=()=>{
    try {
      const text=GamesChestBackup.stringify(backupAdapter.exportPreferences(prefs),backupAdapter.read(stats),backupSchema);
      const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
      const link=document.createElement('a');link.href=url;link.download='domino-backup.json';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);backupMessage='';
    } catch {backupMessage='export';}renderBackup();
  };
  $('import-backup').onclick=()=>{$('backup-file').value='';$('backup-file').click();};
  const backupDialog = $('confirm-backup');
  const openBackupConfirmation = GamesChestDialogWindow.mountConfirmation(backupDialog, {
    beforeConfirm: restoreBackup,
  });
  $('backup-file').onchange=async()=>{
    const file=$('backup-file').files[0], read=++backupRead;if(!file)return;
    backupMessage='';renderBackup();
    clearTimeout(timer);
    try {
      if(file.size>GamesChestBackup.maxBytes)throw Object.assign(Error(),{code:'invalid'});
      let text;try{text=await file.text();}catch{throw Object.assign(Error(),{code:'read'});}
      if(read!==backupRead||!$('settings').open)return;
      const candidate=GamesChestBackup.parse(text,backupSchema),plan=backupPlan(candidate),copy=backupCopy();
      pendingBackup=candidate;
      $('backup-description').textContent=copy[6];
      const before=stats,after=plan.merged;
      $('backup-totals').textContent=copy[12]+': '+[
        DominoI18n.text(tr('matches'),prefs.language)+' '+before.matches+' / '+after.matches,copy[9]+' '+before.wins+' / '+after.wins,
        copy[10]+' '+(before.matches-before.wins)+' / '+(after.matches-after.wins),
        DominoI18n.text(tr('matchPoints'),prefs.language)+' '+before.points+':'+before.opponentPoints+' / '+after.points+':'+after.opponentPoints,
        copy[11]+' '+backupAdapter.read(stats).unlockedThemes.length+' / '+after.unlockedThemes.length,
        dominoBackupExtra[prefs.language][0]+' '+before.completedMatches+' / '+after.completedMatches,
        dominoBackupExtra[prefs.language][1]+' '+backupAdapter.read(stats).achievements.length+' / '+after.achievements.length].join(' · ');
      $('backup-note').textContent=[candidate.legacy?copy[13]:'',dominoBackupExtra[prefs.language][2],plan.imported.skipped?(preferencesTransferStrings[prefs.language]||preferencesTransferStrings.en)[plan.imported.skipped==='locked'?6:7]:''].filter(Boolean).join(' ');
      $('backup-cancel').textContent=copy[7];$('backup-restore').textContent=copy[8];
      $('backup-error').hidden = true;
      openBackupConfirmation({ opener: $('import-backup'), heading: copy[5], closeLabel: DominoI18n.text('Close', prefs.language) });
    }catch(e){backupMessage=e.code||'invalid';renderBackup();}
  };
  backupDialog.addEventListener('close', () => {
    pendingBackup = null;
    if (backupDialog.returnValue === 'confirm') render();
  });
  function restoreBackup() {
    if (!pendingBackup) return false;
    try {
      const plan=backupPlan(pendingBackup);
      const next=backupAdapter.persist(localStorage,key,{version:1,state,prefs,stats,undoHistory,series},
        {...plan.data,preferences:plan.imported.preferences});
      stats=next.stats;prefs=next.prefs;storageProblem=false;backupMessage='success';backupSkipped=plan.imported.skipped||'';
      return true;
    } catch {
      const error = $('backup-error');
      error.textContent = backupError('write');
      error.hidden = false;
      error.scrollIntoView({ block: 'nearest' });
      return false;
    }
  }
  const toolbar = document.querySelector('.game-toolbar');
  const updateNewGame = GamesChestNewGame.mount($('new-game-controls'), {
    startId: 'new-game', dialog: $('confirm'), onStart: startLastGame,
    optionsId: 'new-game-options', onOptions: opener => openNewGame(opener, true)
  });
  const refreshToolbar = GamesChestToolbar.mount(toolbar);
  function setToolbarLabel(id, label) {
    const button = $(id);
    button.querySelector('[data-gc-toolbar-label]').textContent = label;
    button.setAttribute('aria-label', label);
    button.title = label;
  }
  function renderToolbar() {
    for (const [id, source, entries] of [
      ['undo', 'Undo', undoHistory.past],
      ['redo', 'Redo', undoHistory.future]
    ]) {
      setToolbarLabel(id, DominoI18n.text(source, prefs.language));
      $(id).hidden = !prefs.undoEnabled;
      $(id).disabled = !entries.length;
    }
    $('undo-enabled').checked = !!prefs.undoEnabled;
    updateNewGame({
      label: DominoI18n.text(tr('new'), prefs.language),
      optionsLabel: DominoI18n.text('New game options', prefs.language),
      confirmStart: needsNewGameConfirmation()
    });
    setToolbarLabel('help-button', prefs.language === 'pl' ? 'Jak grać?' : DominoI18n.text('How to play', prefs.language));
    setToolbarLabel('settings-button', DominoI18n.text('Settings', prefs.language));
    const full = document.body.classList.contains('table-only');
    setToolbarLabel('fullscreen', DominoI18n.text(full ? 'Exit full screen' : 'Full screen', prefs.language));
    fitToolbar();
  }
  function fitToolbar() {
    const landscape = document.body.classList.contains('table-only') &&
      matchMedia('(orientation: landscape)').matches;
    const portrait = document.body.classList.contains('table-only') &&
      matchMedia('(orientation: portrait)').matches;
    const portraitChanged = document.body.classList.contains('portrait-controls') !== portrait;
    const landscapeChanged = document.body.classList.contains('landscape-controls') !== landscape;
    document.body.classList.toggle('landscape-controls', landscape);
    document.body.classList.toggle('portrait-controls', portrait);
    const scoreboard = document.querySelector('.scoreboard');
    const tools = toolbar.querySelector('.game-tools');
    const picker = $('game-picker-button');
    const feedback = document.querySelector('.move-feedback');
    const rail = document.querySelector('.match-rail');
    const game = document.querySelector('.game');
    rail.hidden = !landscape;
    if (landscape) {
      if (rail.parentElement !== game) game.prepend(rail);
      if ($('redo').nextElementSibling !== picker) $('redo').after(picker);
      if (scoreboard.parentElement !== rail) rail.prepend(scoreboard);
      const statusBar = $('status').parentElement;
      if (feedback.parentElement !== statusBar) statusBar.append(feedback);
    } else {
      if (tools.firstElementChild !== picker) tools.prepend(picker);
      if (scoreboard.parentElement !== game) game.prepend(scoreboard);
      if (rail.parentElement === game) game.before(rail);
      if (feedback.parentElement === $('status').parentElement) {
        document.querySelector('.play-dock').before(feedback);
      }
    }
    historyShelf.toggleAttribute('data-gc-history-rail', landscape);
    historyShelf.toggleAttribute('data-gc-history-joined', !landscape);
    historyPanel.placeIn(landscape ? rail : gameColumn);
    if (portraitChanged || landscapeChanged) {
      placePoolTray();
      renderOpponentCount();
      balanceHand('opponent-hand');
      balanceHand('hand');
    }
    refreshToolbar();
  }
  toolbar.addEventListener('gc-toolbar-layout', fitToolbar);
  window.addEventListener('resize', fitToolbar);

  document.addEventListener('gc-welcome-open', () => clearTimeout(timer));
  document.addEventListener('gc-welcome-close', schedule);
  function schedule() {
    clearTimeout(timer);
    if ($('progress-dialog').open || $('settings').open || $('confirm').open || $('confirm-backup').open || $('theme-gallery')?.open || state.turn !== 1 || state.roundResult || state.matchWinner !== null) return;
    timer = setTimeout(() => {
      const move = G.choose(state);
      if (move) G.play(state,move.id,move.arm,move.declared); else G.draw(state);
      render(); schedule();
    },state.events.at(-1)?.player === 1 && state.events.at(-1)?.drawn > 0 ? 1300 : 700);
  }
  $('pool-tiles').onclick = event => {
    if ($('pool-tiles').disabled || event.target.closest('.reserved-stack')) return;
    selected = null;
    declaredMove = null;
    selected = DominoUndo.action(state, undoHistory, prefs.undoEnabled, () => G.draw(state)).mustPlay || null;
    render();
    if (selected && event.detail === 0) $('choices').querySelector('button')?.focus();
    schedule();
  };
  $('pass').onclick=()=>{DominoUndo.action(state, undoHistory, prefs.undoEnabled, () => G.pass(state));selected=null;declaredMove=null;render();schedule();};
  $('undo-enabled').onchange = event => {
    prefs.undoEnabled = event.target.checked;
    undoHistory = DominoUndo.create(state);
    render();
  };
  for (const direction of ['undo', 'redo']) {
    $(direction).onclick = () => {
      if (!prefs.undoEnabled || $(direction).disabled) return;
      clearTimeout(timer);
      state = DominoUndo.restore(state, undoHistory, direction, stats.results[state.matchId]);
      selected = null; declaredMove = null; pendingDrop = null;
      releaseBoardPan();
      render(); schedule();
    };
  }
  function matchSettings(options) {
    return {
      roundStarter: options.starter, mustDraw: options.mustDraw,
      requireDeclaration: options.requireDeclaration, aiDifficulty: options.aiDifficulty,
      declarationPenalty: options.declarationPenalty, openingDoublesOnly: options.openingDoublesOnly
    };
  }
  $('continue').onclick = () => {
    clearTimeout(timer);
    if (state.matchWinner === null) G.nextRound(state);
    else {
      const seriesEnded = DominoResults.seriesWinner(series) !== -1;
      state = G.nextMatch(state);
      if (!series.target || seriesEnded) Object.assign(state.settings, matchSettings(prefs));
      if (seriesEnded) series = DominoResults.startSeries(series.target, series.preferredTarget);
      undoHistory = DominoUndo.create(state);
    }
    selected = null; declaredMove = null; render(); schedule();
  };
  const showNewGameDialog = GamesChestNewGameDialog.mount($('confirm'), { sharedWindow: true });
  function replaceMatch(target, nextPrefs = prefs) {
    const nextSeries = DominoResults.startSeries(target, series.preferredTarget);
    let replacement;
    try {
      replacement = DominoResults.replace(state, stats,
        starter => G.create(Math.random, starter, matchSettings(nextPrefs)),
        (nextState, nextStats) => localStorage.setItem(key, JSON.stringify({
          version: 1, state: nextState, prefs: nextPrefs, stats: nextStats,
          undoHistory: DominoUndo.create(nextState), series: nextSeries
        })));
    } catch {
      storageProblem = true;
      return false;
    }
    state = replacement.state; stats = replacement.stats; series = nextSeries; prefs = nextPrefs;
    undoHistory = DominoUndo.create(state);
    selected = null; declaredMove = null;
    $('confirm').close(); render(); schedule();
    return true;
  }
  function showNewGameError() {
    $('new-game-error').textContent = tr('storage');
    $('new-game-error').hidden = false;
  }
  function needsNewGameConfirmation() {
    return DominoResults.unfinished(state) ||
      (series.lastMatchId !== null && DominoResults.seriesWinner(series) === -1);
  }
  function startLastGame(opener) {
    if (needsNewGameConfirmation()) {
      openNewGame(opener, false);
    } else if (!replaceMatch(series.target)) {
      openNewGame(opener, false);
      showNewGameError();
    }
  }
  const gameModes = $('new-game-modes');
  const gameTabs = [$('new-game-single'), $('new-game-series')];
  const singlePanel = $('new-game-single-panel');
  const seriesPanel = $('new-game-series-panel');
  const gameRules = $('new-game-rules');
  const seriesTarget = GamesChestLevelSlider.mount($('series-goal'), {
    id: 'new-game-series-target', outputId: 'new-game-series-value', min: 2
  });
  const levelHelp = $('computer-level').querySelector('ul');
  const difficulty = GamesChestLevelSlider.mount($('computer-level'), { id: 'difficulty' });
  const computerLevels = [
    ['easy', 'Początkujący', 'Beginner'],
    ['medium', 'Średni', 'Intermediate'],
    ['hard', 'Zaawansowany', 'Advanced'],
    ['expert', 'Ekspert', 'Expert'],
    ['grandmaster', 'Arcymistrz', 'Grandmaster']
  ];
  const penaltyChoices = $('declaration-penalty');
  function updateDeclarationFields() {
    const manual = !$('require-declaration').checked;
    penaltyChoices.disabled = !manual;
    $('penalty-note').hidden = !manual || penaltyChoices.querySelector('input:checked').value !== 'five';
    $('declaration-note').textContent = prefs.language === 'pl' ? (manual ? 'Wyłączone: meldujesz sam przed dołożeniem. Po zapomnianym meldunku zobaczysz informację o utraconych punktach. Błędny meldunek liczy się po wyłożeniu kości; licznik zeruje się w nowej partii.' : 'Włączone: punkty naliczają się automatycznie, bez meldowania i bez kar za błędne meldunki. Dobry wybór na początek.') : (manual ? 'Off: declare before placing a tile. A reminder after the move shows any points lost. False declarations count after placement; the counter resets in a new game.' : 'On: points are awarded automatically, with no declarations or false declaration penalties. A good choice for beginners.');
    DominoI18n.apply($('declaration-note'), prefs.language);
  }
  $('require-declaration').onchange = penaltyChoices.onchange = updateDeclarationFields;
  function fillNewGameRules() {
    const text = source => DominoI18n.text(source, prefs.language);
    $('new-game-rules-title').textContent = text('Game rules');
    for (const option of $('starter').querySelectorAll('input')) {
      option.checked = option.value === prefs.starter;
    }
    const levels = computerLevels.map(([value, pl, en]) => ({
      value, label: prefs.language === 'pl' ? pl : text(en)
    }));
    difficulty.set({
      label: prefs.language === 'pl' ? 'Poziom komputera' : text('Computer skill'),
      value: levels.some(level => level.value === prefs.aiDifficulty) ? prefs.aiDifficulty : 'medium',
      levels, help: levelHelp, helpLabel: text('Information')
    });
    $('require-declaration').checked = !prefs.requireDeclaration;
    $('declaration-label').textContent = prefs.language === 'pl' ? 'Automatyczne meldowanie' : 'Automatic declarations';
    $('penalty-label').textContent = prefs.language === 'pl' ? 'Kara za błędny meldunek' : 'False declaration penalty';
    const penalty = ['none','five','three'].includes(prefs.declarationPenalty) ? prefs.declarationPenalty : 'three';
    for (const [value, pl, en] of [['none','Bez kary','No penalty'], ['five','Odejmij 5 punktów','Deduct 5 points'], ['three','3 błędy = przegrana partia','3 errors = game lost']]) {
      const option = penaltyChoices.querySelector(`[value="${value}"]`);
      option.checked = value === penalty;
      option.nextElementSibling.textContent = prefs.language === 'pl' ? pl : en;
    }
    $('penalty-note').textContent = DominoI18n.text('After the penalty, your score cannot be lower than 0.',prefs.language);
    $('must-draw').checked = prefs.mustDraw;
    $('must-draw-label').textContent = prefs.language === 'pl' ? 'Obowiązkowe dobieranie' : 'Mandatory drawing';
    $('must-draw-note').textContent = prefs.language === 'pl' ? 'Przy braku ruchu musisz dobrać do 2 kości. Wyłączenie pozwala spasować bez dobierania.' : 'Without a move, draw up to 2 tiles. Turn off to allow passing without drawing.';
    $('opening-doubles-only').checked = prefs.openingDoublesOnly;
    $('opening-rule-label').textContent = prefs.language === 'pl' ? 'Otwarcie punktuje tylko dubletem (5–5)' : 'Opening scores only with a double (5–5)';
    updateDeclarationFields();
    const copy = settingsDialogStrings[prefs.language] || settingsDialogStrings.en;
    for (const button of gameRules.querySelectorAll('.setting-info')) {
      const label = button.closest('.setting-item').querySelector('.setting-name').textContent;
      button.setAttribute('aria-label', copy.about + text(label));
      button.removeAttribute('aria-labelledby');
    }
  }
  function showGameMode(seriesSelected) {
    const panel = seriesSelected ? seriesPanel : singlePanel;
    if (gameRules.parentElement !== panel) panel.append(gameRules);
    singlePanel.hidden = seriesSelected;
    seriesPanel.hidden = !seriesSelected;
    seriesTarget.input.disabled = !seriesSelected || gameModes.hidden;
    for (const [index, tab] of gameTabs.entries()) {
      const selected = Boolean(index) === seriesSelected;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
  }
  for (const [index, tab] of gameTabs.entries()) {
    tab.onclick = () => showGameMode(Boolean(index));
    tab.onkeydown = event => {
      const destination = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 }[event.key];
      if (destination === undefined) return;
      event.preventDefault();
      showGameMode(Boolean(destination));
      gameTabs[destination].focus();
    };
  }
  function openNewGame(opener, chooseMode) {
    clearTimeout(timer);
    $('new-game-error').hidden = true;
    gameModes.hidden = !chooseMode;
    $('confirm').toggleAttribute('data-gc-dialog-fixed-height', chooseMode);
    const numbers = new Intl.NumberFormat(prefs.language);
    seriesTarget.set({
      label: DominoI18n.text('Wins needed', prefs.language), value: series.preferredTarget,
      levels: Array.from({ length: 8 }, (_, i) => ({ value: i + 2, label: numbers.format(i + 2) }))
    });
    showGameMode(Boolean(series.target));
    singlePanel.scrollTop = seriesPanel.scrollTop = 0;
    if (chooseMode) fillNewGameRules();

    const text = source => DominoI18n.text(source, prefs.language);
    $('confirm-title').textContent = prefs.language === 'pl' ? 'Nowa gra' : text('New game');
    $('confirm-new').textContent = text(chooseMode ? 'Start game' : series.target ? 'New series' : tr('new'));
    const warning = [];
    if (DominoResults.unfinished(state)) {
      warning.push(text('You will lose this game.'));
      warning.push(text('The computer receives {points} game points.').replace('{points}', E.matchPoints(state.scores[0])));
    }
    if (series.target && DominoResults.seriesWinner(series) === -1) {
      warning.push(text('The current series will end.'));
    }
    $('confirm-text').textContent = warning.join(' ');
    $('confirm-text').hidden = !warning.length;
    DominoI18n.apply(gameModes, prefs.language);
    showNewGameDialog({ opener, initialFocus: chooseMode ? gameTabs[Number(Boolean(series.target))] : $('cancel') });
  }
  $('confirm').addEventListener('close', schedule);
  $('confirm-new').onclick = () => {
    if (!$('confirm').open) return;
    const target = gameModes.hidden ? series.target : seriesPanel.hidden ? 0 : seriesTarget.value;
    if (!replaceMatch(target, gameModes.hidden ? prefs : {
      ...prefs,
      starter: $('starter').querySelector('input:checked').value,
      mustDraw: $('must-draw').checked,
      openingDoublesOnly: $('opening-doubles-only').checked,
      requireDeclaration: !$('require-declaration').checked,
      declarationPenalty: penaltyChoices.querySelector('input:checked').value,
      aiDifficulty: difficulty.value
    })) showNewGameError();
  };
  DominoHelp.mount({
    opener: $('help-button'), getLanguage: () => prefs.language,
    onOpen: () => clearTimeout(timer), onClose: schedule,
  });
  const settings = $('settings');
  bindSettingsInfo(settings);
  const gameSettings = mountSettingsDialog($('settings'), {
    sharedWindow: true,
    opener: $('settings-button'),
    restoreFocus: () => GamesChestToolbar.focus($('settings-button')),
    onOpen: () => clearTimeout(timer),
  });
  bindSettingsInfo(gameRules);
  settings.addEventListener('close', () => {
    if (!settings.open) { backupRead++; schedule(); }
  });
  $('settings-save-retry').onclick = save;
  const fullscreenButton = $('fullscreen');
  const historyShelf = $('game-history');
  const gameColumn = historyShelf.parentElement;
  const historyPanel = mountHistoryPanel(historyShelf, { layout: document.body });
  const scorecard = mountScorecard($('match-scores'));
  let gameScrollY = 0;
  function tableOnly(open) {
    if (document.body.classList.contains('table-only') === open) return;
    if (open) gameScrollY = window.scrollY;
    document.body.classList.toggle('table-only', open);
    fullscreenButton.setAttribute('aria-pressed', String(open));
    const label = open ? 'Exit full screen' : 'Full screen';
    fullscreenButton.setAttribute('aria-label', label);
    fullscreenButton.title = label;
    $('fullscreen-label').textContent = label;
    DominoI18n.apply(fullscreenButton, prefs.language);
    balanceHand("opponent-hand");
    balanceHand("hand");
    window.scrollTo(0, open ? 0 : gameScrollY);
    fitToolbar();
  }
  bindGamePageFullscreen(document.body, { onChange: tableOnly });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || document.fullscreenElement ||
        !document.body.classList.contains('table-only') || document.querySelector('dialog[open]')) return;
    event.preventDefault();
    fullscreenButton.click();
    GamesChestToolbar.focus(fullscreenButton);
  });
  $('language').onchange=e=>{prefs.language=e.target.value;render();};
  function themeName(id) {
    return catalogue.name(scenicId(id));
  }
  function chooseTheme(id) {
    if (!themeAvailable(id)) return;
    prefs.theme = prefs.previousTheme = id;
    render();
  }
  const updateThemeTrigger = GamesChestThemeGallery.mountTrigger($('theme'), { dialog: $('theme-gallery'), open: openGallery });
  const previewLayout = DominoBoardView.layout({
    root: { id:'preview-0', a:4, b:4 }, spinner: true,
    arms: [
      [{ id:'preview-1', a:4, b:2 }, { id:'preview-2', a:2, b:2 }],
      [{ id:'preview-3', a:4, b:6 }, { id:'preview-4', a:6, b:1 }],
      [], []
    ]
  });
  function themePreview({ id }) {
    const scene = document.createElement('span');
    scene.className = 'gc-theme-preview-scene domino-preview';
    scene.dataset.gcPalette = scenicId(id);
    const chain = document.createElement('span');
    chain.className = 'domino-preview-chain';
    chain.style.setProperty('--domino-preview-width', `${previewLayout.width}px`);
    chain.style.blockSize = `${previewLayout.height}px`;
    chain.append(...previewLayout.tiles.map(placedTileNode));
    scene.append(chain);
    return scene;
  }
  function openGallery() {
    const current = prefs.theme === 'contrast' ? prefs.previousTheme : prefs.theme;
    clearTimeout(timer);
    GamesChestThemeGallery.open($('theme-gallery'), {
      entries: [...themeOrder, ...rewardThemes.map(reward => reward.value)].map(id => {
        const reward = rewardThemes.find(theme => theme.value === id);
        return { id, label: themeName(id), available: themeAvailable(id), reward: reward && {
          goal: reward.matches, count: stats.completedMatches ?? 0, description: GamesChestThemeGallery.completed,
          action: id === 'night-sky' ? coins?.offer() : undefined
        } };
      }),
      featured: themeOrder.slice(0, 4), current, trigger: $('theme'), choose: chooseTheme, onClose: schedule,
      preview: themePreview
    });
  }
  $('contrast').onclick=()=>{if(prefs.theme==='contrast')prefs.theme=prefs.previousTheme;else{prefs.previousTheme=prefs.theme;prefs.theme='contrast';}render();};
  $('large').onchange=e=>{prefs.large=e.target.checked;render();};
  $('history-toggle').onchange=e=>{prefs.history=e.target.checked;render();};
  $('progress-toggle').onchange=e=>{prefs.progress=e.target.checked;render();};
  function changeBoardZoom(value) {
    const old=boardZoom;boardZoom=Math.max(1,Math.min(2,Math.round(value*10)/10));
    const previous=viewZoom;
    releaseBoardPan();
    viewZoom=boardZoom>1?{scale:1,x:(previous?.persistent?previous.x:0)*boardZoom/old,y:(previous?.persistent?previous.y:0)*boardZoom/old,persistent:true}:null;
    fitBoard();
  }
  $('zoom-in').onclick=()=>changeBoardZoom(boardZoom+.1);
  $('zoom-out').onclick=()=>changeBoardZoom(boardZoom-.1);
  const dropDialog = $('drop-confirm');
  const dropWindow = GamesChestDialogWindow.mount(dropDialog, {
    accentHeader: true,
    headingId: 'drop-title',
    restoreFocus() {
      const tile = pendingDrop && $('hand').querySelector(`[data-hand-tile="${pendingDrop.id}"]:not(:disabled)`);
      (tile || $('table')).focus({ preventScroll: true });
      pendingDrop = null;
    },
  });
  dropWindow.close.autofocus = false;
  function confirmDroppedTile(arm) {
    if (!state.settings.requireDeclaration || declaredMove === selected) {
      playSelected(arm);
      return;
    }
    pendingDrop = { id: selected, arm };
    $('drop-tile').textContent = `${selected.replace('-', '–')} · ${state.board ? tr('arms')[arm] : tr('opening')}`;
    const heading = prefs.language === 'pl' ? 'Jak dołożyć kość?' : 'How do you want to place the tile?';
    dropWindow.render({
      heading: DominoI18n.text(heading, prefs.language),
      closeLabel: DominoI18n.text('Close', prefs.language),
    });
    DominoI18n.apply(dropDialog, prefs.language);
    dropWindow.open();
  }
  function finishDroppedTile(declare) {
    const move = pendingDrop;
    dropDialog.close();
    if (!move || !G.legal(state).some(m => m.id === move.id && m.arm === move.arm)) return;
    selected = move.id;
    declaredMove = declare ? selected : null;
    playSelected(move.arm);
  }
  $('drop-plain').onclick = () => finishDroppedTile(false);
  $('drop-declare').onclick = () => finishDroppedTile(true);
  $('drop-cancel').onclick = () => dropDialog.close();
  function cancelTileDrag() {
    if(!tileDrag)return;
    const current=tileDrag;tileDrag=null;draggedTile=null;
    current.ghost?.remove();
    current.node.classList.remove('drag-source');
    current.target?.classList.remove('drop-hover');
    if($('hand').hasPointerCapture(current.pointerId))$('hand').releasePointerCapture(current.pointerId);
  }
  function dragTargetAt(x, y) {
    const underPointer = document.elementFromPoint(x, y);
    const exact = underPointer?.closest('[data-place-arm]');
    if (exact || !document.body.classList.contains('landscape-controls')) return exact;
    if (!$('table').contains(underPointer) || underPointer?.closest('.pool-tray')) return null;

    let nearest = null, nearestDistance = Infinity, nextDistance = Infinity;
    for (const marker of $('placement-targets').children) {
      const { x: left, y: top, width, height } = marker.getBoundingClientRect();
      const distance = Math.hypot(x - left - width / 2, y - top - height / 2) - Math.min(width, height) / 2;
      if (distance < nearestDistance) {
        nextDistance = nearestDistance;
        nearestDistance = distance;
        nearest = marker;
      } else {
        nextDistance = Math.min(nextDistance, distance);
      }
    }
    // A close miss can select a placement marker only when one action is clearly nearer.
    return nearestDistance <= 16 && nextDistance - nearestDistance >= 6 ? nearest : null;
  }
  function dropAtPoint(x, y) {
    const hit = dragTargetAt(x, y);
    const arm = Number(hit?.dataset.placeArm);
    if (selectedMoves().some(move => move.arm === arm)) {
      return {
        arm,
        declare: hit.matches('.placement-target') ? hit.matches('.placement-declare') : undefined
      };
    }
    const bounds = $('table').getBoundingClientRect();
    const onTable = x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom;
    return !state.board && onTable && selectedMoves().length ? { arm: 0 } : null;
  }
  $('hand').onpointerdown=event=>{
    const node=event.target.closest('[data-hand-tile]');
    if(!node || node.disabled || !event.isPrimary || event.button!==0)return;
    tileDrag={pointerId:event.pointerId,node,id:node.dataset.handTile,x:event.clientX,y:event.clientY,active:false};
  };
  $('hand').onpointermove=event=>{
    if(!tileDrag || tileDrag.pointerId!==event.pointerId)return;
    if(!tileDrag.active && Math.hypot(event.clientX-tileDrag.x,event.clientY-tileDrag.y)<8)return;
    event.preventDefault();
    if(!tileDrag.active) {
      tileDrag.active=true;if(selected!==tileDrag.id)declaredMove=null;
      selected=tileDrag.id;draggedTile=selected;
      $('hand').setPointerCapture(event.pointerId);
      for(const node of $('hand').children){node.classList.remove('selected');node.setAttribute('aria-pressed','false');}
      tileDrag.node.setAttribute('aria-pressed','true');
      tileDrag.node.classList.add('selected','drag-source');
      tileDrag.ghost = tileDrag.node.cloneNode(true);
      tileDrag.ghost.className = 'tile drag-ghost';
      tileDrag.ghost.classList.toggle('vertical', !document.body.classList.contains('landscape-controls'));
      tileDrag.ghost.removeAttribute('id');tileDrag.ghost.setAttribute('aria-hidden','true');document.body.append(tileDrag.ghost);
      drawBoard();enableBoardInteraction();renderChoices();
    }
    tileDrag.ghost.style.left=`${event.clientX}px`;tileDrag.ghost.style.top=`${event.clientY}px`;
    const target = dragTargetAt(event.clientX, event.clientY);
    if (target !== tileDrag.target) {
      tileDrag.target?.classList.remove('drop-hover');
      tileDrag.target = target;
      target?.classList.add('drop-hover');
      tileDrag.ghost.classList.toggle('drop-ready', Boolean(target));
    }
  };
  $('hand').onpointerup = event => {
    if (!tileDrag || tileDrag.pointerId !== event.pointerId) return;
    const active = tileDrag.active;
    const drop = active ? dropAtPoint(event.clientX, event.clientY) : null;
    cancelTileDrag();
    if (!active) return;
    event.preventDefault();
    suppressTileClickUntil = performance.now() + 350;
    if (!drop) return;
    if (drop.declare === undefined) confirmDroppedTile(drop.arm);
    else playSelected(drop.arm, drop.declare);
  };
  $('hand').onpointercancel=cancelTileDrag;
  $('hand').onlostpointercapture=event=>{
    if(event.target===$('hand') && tileDrag?.pointerId===event.pointerId)cancelTileDrag();
  };
  window.addEventListener('blur',cancelTileDrag);
  document.addEventListener('keydown',event=>{if(event.defaultPrevented||event.key!=='Escape')return;if(tileDrag){event.preventDefault();cancelTileDrag();}else if(selected&&!document.querySelector('dialog[open]')){event.preventDefault();const id=selected;selected=null;declaredMove=null;render();document.querySelector(`[data-hand-tile="${id}"]`)?.focus();}});
  $('table').onpointerdown = event => {
    if (event.target.closest('[data-place-arm],.board-zoom-controls,.pool-tray') || boardZoom<=1 || draggedTile || !state.board || !event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    fitBoard();
    $('table').setPointerCapture(event.pointerId);
    drag = { id:event.pointerId, startX:event.clientX, startY:event.clientY, x:viewZoom.x, y:viewZoom.y, moved:false };
  };
  $('table').onpointermove = event => {
    if (!drag || drag.id !== event.pointerId || !viewZoom) return;
    const dx=event.clientX-drag.startX, dy=event.clientY-drag.startY;
    if (Math.hypot(dx,dy)>4) drag.moved=true;
    if (!drag.moved) return;
    if (!$('table').hasPointerCapture(event.pointerId)) $('table').setPointerCapture(event.pointerId);
    viewZoom.x=drag.x+dx; viewZoom.y=drag.y+dy;
    $('table').classList.add('dragging'); fitBoard();
  };
  function endDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    releaseBoardPan();
  }
  $('table').onpointerup=endDrag;
  $('table').onpointercancel=endDrag;
  $('table').onlostpointercapture=()=>{if(drag)releaseBoardPan();};
  window.addEventListener('blur',releaseBoardPan);
  $('table').onkeydown=event=>{
    if (!viewZoom || event.target.closest('.pool-tray')) return;
    if (event.key==='Escape') { event.preventDefault();releaseBoardPan(); }
    const offsets={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]};
    if (offsets[event.key]) { event.preventDefault();viewZoom.x+=offsets[event.key][0];viewZoom.y+=offsets[event.key][1];fitBoard(); }
  };
  const gamePanel = document.querySelector('.game');
  const gameToolbar = document.querySelector('.game-toolbar');
  const table = $('table');
  const desktopTable = matchMedia('(min-width: 851px) and (hover: hover) and (pointer: fine)');
  function fitDesktopTableHeight() {
    if (!desktopTable.matches || document.body.classList.contains('table-only')) return;
    // Budget from the toolbar so scrolling the page does not resize the board.
    const panelHeight = gamePanel.getBoundingClientRect().bottom - gameToolbar.getBoundingClientRect().top;
    const controlsHeight = panelHeight - table.getBoundingClientRect().height;
    const available = `${Math.max(140, Math.floor(document.documentElement.clientHeight - controlsHeight - 24))}px`;
    if (gamePanel.style.getPropertyValue('--desktop-table-height') !== available) {
      gamePanel.style.setProperty('--desktop-table-height', available);
    }
  }
  let tableFitFrame = null;
  function scheduleTableFit() {
    if (tableFitFrame !== null) return;
    // Desktop sizing can resize the observed panel and table. Apply it after delivery.
    tableFitFrame = requestAnimationFrame(() => {
      tableFitFrame = null;
      fitDesktopTableHeight();
      if (table.clientWidth !== boardTableWidth || table.clientHeight !== boardTableHeight) fitBoard();
    });
  }
  window.addEventListener('resize', scheduleTableFit);
  if (typeof ResizeObserver !== 'undefined') {
    const tableObserver = new ResizeObserver(scheduleTableFit);
    for (const element of [gamePanel, gameToolbar, table]) tableObserver.observe(element);
    const widths = new Map();
    const handsToBalance = new Set();
    let balanceFrame;
    const observer = new ResizeObserver(entries => {
      for (const { target, contentRect } of entries) {
        if (widths.get(target.id) === contentRect.width) continue;
        widths.set(target.id, contentRect.width);
        handsToBalance.add(target.id);
      }
      if (!handsToBalance.size || balanceFrame) return;
      balanceFrame = requestAnimationFrame(() => {
        balanceFrame = undefined;
        for (const id of handsToBalance) balanceHand(id);
        handsToBalance.clear();
      });
    });
    observer.observe($('opponent-hand'));observer.observe($('hand'));
  }
  scheduleTableFit();
  coins = mountDominoCoins({
    key, repaint:renderProgress, choose:chooseTheme, saveFailed:()=>storageProblem,
    current:()=>({
      stats, state, language:prefs.language, theme:prefs.theme, name:themeName('night-sky'),
      gameName:gameNames[prefs.language], completed:DominoI18n.text('Completed games',prefs.language),
      wins:DominoI18n.text(tr('wins'),prefs.language)
    })
  });
  render();
  playing = true;
  coins.sync();
  schedule();
})();
