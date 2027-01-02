/* theme-boot.js - Zero-FOUC synchronous palette loader (CSP script-src 'self') */
(function () {
  var allowed = { darkroom: 1, paper: 1, matcha: 1, chocolate: 1, butter: 1, stone: 1, y2k: 1, verdigris: 1 };
  try {
    var saved = localStorage.getItem('satyam-palette');
    if (saved && allowed[saved]) {
      document.documentElement.dataset.palette = saved;
    }
  } catch (_) {}
})();
