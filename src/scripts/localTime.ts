const caracasFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Caracas',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
});

let timerStarted = false;

function updateAllLocalTimes(): void {
  const formatted = caracasFormatter.format(new Date());
  document.querySelectorAll<HTMLElement>('[data-local-time-slot]').forEach((wrap) => {
    const output = wrap.querySelector<HTMLElement>('[data-local-time-value]');
    if (!output) return;
    output.textContent = formatted;
    wrap.hidden = false;
  });
}

/**
 * Syncs all elements marked with [data-local-time-slot] to live Venezuela (GMT-4) time
 * using a single shared interval across the page.
 */
export function initLocalTime(): void {
  updateAllLocalTimes();
  if (!timerStarted) {
    timerStarted = true;
    window.setInterval(updateAllLocalTimes, 30_000);
  }
}
