/* Progress, kept in this browser. Best results only ever improve. */
(function (root) {
  'use strict';
  const PBA = root.PBA;
  const KEY = 'pba-save';

  class Save {
    constructor() {
      this.data = { levels: {}, at: 0, all: false };
      try { Object.assign(this.data, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage may be blocked */ }
    }
    write() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* storage may be blocked */ } }
    get(id) { return this.data.levels[id] || null; }
    unlocked(i) { return i === 0 || this.data.all || !!this.get(PBA.LEVEL_ORDER[i - 1]) || !!this.get(PBA.LEVEL_ORDER[i]); }
    /** Returns true when this is the first time the level is beaten. */
    record(id, r) {
      const old = this.get(id);
      this.data.levels[id] = {
        honey: Math.max(r.honey, old ? old.honey : 0), total: r.total,
        pot: r.pot || !!(old && old.pot), time: old ? Math.min(old.time, r.time) : r.time,
      };
      this.write();
      return !old;
    }
    setAt(i) { this.data.at = i; this.write(); }
    unlockAll() { this.data.all = true; this.write(); }
  }
  PBA.Save = Save;
})(window);
