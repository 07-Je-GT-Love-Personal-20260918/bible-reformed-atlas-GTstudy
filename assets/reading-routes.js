(() => {
  const buttons = [...document.querySelectorAll('[data-route-complete]')];
  const progress = document.getElementById('routeProgress');
  const storageKey = 'gtstudy-reading-routes';
  const ids = new Set(buttons.map(button => button.dataset.routeComplete));
  let completed = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved)) completed = new Set(saved.filter(id => ids.has(id)));
  } catch {
    // The routes still work when storage is unavailable.
  }

  function render() {
    progress.value = `已复述 ${completed.size} / ${buttons.length} 条路线`;
    for (const button of buttons) {
      const active = completed.has(button.dataset.routeComplete);
      button.setAttribute('aria-pressed', String(active));
      button.textContent = active ? '✓ 已复述（撤销）' : '标记已复述';
    }
  }
  for (const button of buttons) {
    button.hidden = false;
    button.addEventListener('click', () => {
      const id = button.dataset.routeComplete;
      if (completed.has(id)) completed.delete(id);
      else completed.add(id);
      try {
        localStorage.setItem(storageKey, JSON.stringify([...completed]));
      } catch {
        // Keep progress for this visit.
      }
      render();
    });
  }
  render();
  progress.hidden = false;
})();