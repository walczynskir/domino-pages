const cachePrefix = 'domino-offline-';
const cacheName = cachePrefix + '1.45.0';
const scope = self.registration.scope;
const assetNames = [
  'coins.js',
  "maskable.svg",
  'progress.css', 'progress-backup.js', 'preferences-strings.js',
  'welcome-content.js',
  'app.js', 'apple-touch-icon.png', 'board-view.js', 'credits.html',
  'credits.js', 'engine.js', 'favicon.ico', 'favicon.svg',
  'undo.js', 'results.js', 'game.js',
  'help.js', 'history.js', 'i18n.js', 'icon-192.png',
  'icon-512.png', 'icon-maskable.png', 'index.html', 'locales.js',
  'logo.png', 'favicon-16.png', 'favicon-32.png', 'logo.svg', 'manifest.webmanifest', 'settings-gear.svg', 'shared-game.css',
  'style.css', 'themes.css',
  'settings.css', 'settings-strings.js', 'toolbar.css', 'version.json',
  // Games Chest UI assets
  "vendor/games-chest-ui/andromeda-portrait.webp",
  "vendor/games-chest-ui/beach.webp",
  "vendor/games-chest-ui/copper-portrait.webp",
  "vendor/games-chest-ui/copper-table.webp",
  "vendor/games-chest-ui/pwa-manifest.js",
  "vendor/games-chest-ui/pwa-identity.js",
  "vendor/games-chest-ui/game-install.js",
  "vendor/games-chest-ui/game-update.js",
  "vendor/games-chest-ui/game-update.css",
  "vendor/games-chest-ui/games-chest-menu.css",
  "vendor/games-chest-ui/save-transfer.html",
  "vendor/games-chest-ui/games-chest-menu.js",
  "vendor/games-chest-ui/games-chest/domino-icon.png",
  "vendor/games-chest-ui/games-chest/eightaces-icon.png",
  "vendor/games-chest-ui/games-chest/dice-poker-icon.svg",
  "vendor/games-chest-ui/games-chest/358-icon.png",
  "vendor/games-chest-ui/games-chest/farkle-icon-192.png",
  "vendor/games-chest-ui/games-chest/peg-solitaire-icon.png",
  "vendor/games-chest-ui/games-chest/bisley-icon.png",
  "vendor/games-chest-ui/games-chest/demon-icon.png",
  "vendor/games-chest-ui/games-chest/grand-solitaire-icon.png",
  "vendor/games-chest-ui/games-chest/fifteen-puzzle-koral.png",
  "vendor/games-chest-ui/games-chest/monte-carlo-icon.png",
  "vendor/games-chest-ui/games-chest/flower-garden-icon.png",
  "vendor/games-chest-ui/games-chest/klondike-icon.png",
  "vendor/games-chest-ui/games-chest/sir-tommy-icon.png",
  "vendor/games-chest-ui/games-chest/sudoku-v3.png",
  "vendor/games-chest-ui/games-chest/domino-v3.png",
  "vendor/games-chest-ui/games-chest/eight-aces-v3.png",
  "vendor/games-chest-ui/games-chest/garibaldka-v3.png",
  "vendor/games-chest-ui/games-chest/piec-w-rzedzie-v3.png",
  "vendor/games-chest-ui/games-chest/kierki-v3.png",
  "vendor/games-chest-ui/games-chest/pan-v3.png",
  "vendor/games-chest-ui/games-chest/tysiac-v3.png",
  "vendor/games-chest-ui/games-chest/dice-poker-v3.png",
  "vendor/games-chest-ui/games-chest/358-v3.png",
  "vendor/games-chest-ui/games-chest/farkle-v3.png",
  "vendor/games-chest-ui/games-chest/peg-solitaire-v3.png",
  "vendor/games-chest-ui/games-chest/bisley-v3.png",
  "vendor/games-chest-ui/games-chest/demon-v3.png",
  "vendor/games-chest-ui/games-chest/grand-solitaire-v3.png",
  "vendor/games-chest-ui/games-chest/fifteen-puzzle-v3.png",
  "vendor/games-chest-ui/games-chest/monte-carlo-v3.png",
  "vendor/games-chest-ui/games-chest/flower-garden-v3.png",
  "vendor/games-chest-ui/games-chest/klondike-v3.png",
  "vendor/games-chest-ui/games-chest/sir-tommy-v3.png",
  "vendor/games-chest-ui/games-chest/ninety-one-v3.png",
  "vendor/games-chest-ui/games-chest/trojaczki-v3.png",
  "vendor/games-chest-ui/games-chest/trojlistki-v3.png",
  "vendor/games-chest-ui/games-chest/king-albert-v3.png",
  "vendor/games-chest-ui/games-chest/wieczny-tulacz-v3.png",
  "vendor/games-chest-ui/games-chest/metternich-v3.png",
  "vendor/games-chest-ui/games-chest/joker-solitaire-v3.png",
  "vendor/games-chest-ui/games-chest/fundament-v3.png",
  "vendor/games-chest-ui/games-chest/games.json",
  "vendor/games-chest-ui/games-chest/garibaldka-icon.png",
  "vendor/games-chest-ui/games-chest/gomoku-icon.png",
  "vendor/games-chest-ui/games-chest/kierki-icon.png",
  "vendor/games-chest-ui/games-chest/pan-icon.png",
  "vendor/games-chest-ui/games-chest/sudoku-logo.svg",
  "vendor/games-chest-ui/games-chest/tysiac-icon.svg",
  "vendor/games-chest-ui/garden.webp",
  "vendor/games-chest-ui/orange-grove.webp",
  "vendor/games-chest-ui/dialog-window.css",
  "vendor/games-chest-ui/dialog-window.js",
  "vendor/games-chest-ui/help-dialog.css",
  "vendor/games-chest-ui/help-dialog.js",
  "vendor/games-chest-ui/chest-coin-obverse.png",
  "vendor/games-chest-ui/chest-coin-reverse.png",
  "vendor/games-chest-ui/chest-coin.svg",
  "vendor/games-chest-ui/chest-coins-view.js",
  "vendor/games-chest-ui/chest-coins.css",
  "vendor/games-chest-ui/chest-coins-game.js",
  "vendor/games-chest-ui/chest-coins.js",
  "vendor/games-chest-ui/progress-overview.css",
  "vendor/games-chest-ui/progress-overview.js",
  "vendor/games-chest-ui/shared-footer.css",
  "vendor/games-chest-ui/shared-footer.js",
  "vendor/games-chest-ui/classic-control-borders.css",
  "vendor/games-chest-ui/shared-palettes.css",
  "vendor/games-chest-ui/game-panel.css",
  "vendor/games-chest-ui/game-header.css",
  "vendor/games-chest-ui/game-header.js",
  "vendor/games-chest-ui/language-menu.js",
  "vendor/games-chest-ui/language-flags.png",
  "vendor/games-chest-ui/shared-preferences.js",
  "vendor/games-chest-ui/shared-progress-backup.js",
  "vendor/games-chest-ui/shared-settings.css",
  "vendor/games-chest-ui/shared-settings.js",
  "vendor/games-chest-ui/shared-theme-components.css",
  "vendor/games-chest-ui/shared-theme-gallery.css",
  "vendor/games-chest-ui/shared-theme-gallery.js",
  "vendor/games-chest-ui/history-panel.css",
  "vendor/games-chest-ui/history-panel.js",
  "vendor/games-chest-ui/shared-victory.css",
  "vendor/games-chest-ui/shared-victory.js",
  "vendor/games-chest-ui/shared-welcome.css",
  "vendor/games-chest-ui/shared-welcome.js",
  "vendor/games-chest-ui/starry-sky.webp",
  "vendor/games-chest-ui/statistics-reset.js",
  "vendor/games-chest-ui/tropics.webp",
  "vendor/games-chest-ui/new-game-button.css",
  "vendor/games-chest-ui/new-game-button.js",
  "vendor/games-chest-ui/game-toolbar.css",
  "vendor/games-chest-ui/game-toolbar.js",
  "vendor/games-chest-ui/contrast-control.css",
  "vendor/games-chest-ui/level-slider.css",
  "vendor/games-chest-ui/level-slider.js",
  "vendor/games-chest-ui/new-game-dialog.css",
  "vendor/games-chest-ui/new-game-dialog.js",
  "vendor/games-chest-ui/dialog-buttons.css",
  "vendor/games-chest-ui/scorecard.css",
  "vendor/games-chest-ui/scorecard.js",
  "vendor/games-chest-ui/game-page.js",
  "vendor/games-chest-ui/game-page.css",
  "vendor/games-chest-ui/credits-page.css",
  "vendor/games-chest-ui/credits-page.js",
  "vendor/games-chest-ui/credits-notices.js",
  "vendor/games-chest-ui/manifest.json",
  // End Games Chest UI assets
];
const assets = new Set(assetNames.map(name => new URL(name, scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...assets].map(url => new Request(url, { cache: 'reload' })));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'game-update-activate') event.waitUntil(self.skipWaiting());
  if (event.data === 'game-update-version') event.ports[0]?.postMessage(cacheName.slice(cachePrefix.length));
});

importScripts('./vendor/games-chest-ui/pwa-manifest.js');
const handleManifest = self.createGameManifestHandler(cacheName, assetNames);

self.addEventListener('fetch', event => {
  if (handleManifest(event)) return;
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.href === new URL('version.json?check-update=1', scope).href) return;
  url.search = '';
  url.hash = '';
  const key = url.href === scope ? new URL('index.html', scope).href : url.href;
  // Serve a consistent release, including versioned asset URLs and gallery queries.
  if (!assets.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(key) ?? fetch(event.request);
  })());
});
