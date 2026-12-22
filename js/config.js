/* Spectator relay settings. The key below is Supabase's public "anon" key: it can only send and listen to
   live messages on this project, which has no data in it. */
window.XMAS_RELAY = {
  url: 'https://erztryyitpakkbxwzthi.supabase.co',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVyenRyeXlpdHBha2tieHd6dGhpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMzI5NjksImV4cCI6MjExMTkwODk2OX0.jyUXJDJAMUJ5BvBVI8ysQu8V3uAqNJURz5Lb80Dxteo',
  code: '888',
  watchUrl: 'https://marcusneo4.github.io/Christmas-2025/watch.html',
  watchUrlNew: 'https://marcusneo4.github.io/Christmas-2026/watch.html'   // used by itself once the repository is renamed
};
/* For testing only: ?relay=http://localhost:8766 points both pages at a local stand-in relay. */
(() => {
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  const q = new URLSearchParams(location.search).get('relay');
  if (local && q) window.XMAS_RELAY.url = q;
})();
