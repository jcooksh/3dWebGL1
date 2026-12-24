// Runs before the first paint, so the page never flashes in the wrong colours.
(() => {
  const theme = localStorage.getItem('journal.theme');
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.month = String(new Date(Date.now() - 4 * 3600000).getMonth() + 1);
})();
