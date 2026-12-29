const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
export function timeAgo(t: number) {
  const s = (t - Date.now()) / 1000;
  if (s > -60) return 'just now';
  if (s > -3600) return relative.format(Math.round(s / 60), 'minute');
  if (s > -86400) return relative.format(Math.round(s / 3600), 'hour');
  if (s > -604800) return relative.format(Math.round(s / 86400), 'day');
  return new Date(t).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' });
}
