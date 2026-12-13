// Pub/sub sederhana antar modul
Kiyz.bus = (() => {
  const map = {};
  return {
    on: (n, fn) => (map[n] = map[n] || []).push(fn),
    emit: (n, data) => (map[n] || []).forEach(fn => fn(data))
  };
})();
