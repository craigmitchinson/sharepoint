/* Frontier Studio: where ideas, votes and decisions are kept.
   This version keeps changes in this browser only, so the studio runs from a folder with no server.
   To share it, write another object with the same seven functions (each returns a Promise) and set window.STUDIO_STORE to it.
   docs/data-contract.md maps each function to a SharePoint list, Dataverse table or API. */
window.STUDIO_STORE = (function () {
  var KEY = "frontier-studio-v1", mem = null;
  function blank() { return { ideas: {}, votes: {}, picks: {}, joined: {}, me: { name: "", area: "" }, draft: {} }; }
  function read() {
    if (mem) return mem;
    try { mem = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { mem = blank(); }
    return mem;
  }
  function write() { try { localStorage.setItem(KEY, JSON.stringify(mem)); return true; } catch (e) { return false; } }
  var done = function (v) { return Promise.resolve(v); };
  return {
    shared: false,
    /* everything the studio needs to draw: saved ideas laid over the samples, and this person's own votes */
    load: function () {
      var s = read(), byId = {};
      window.STUDIO_DATA.ideas.forEach(function (i) { byId[i.id] = JSON.parse(JSON.stringify(i)); });
      Object.keys(s.ideas).forEach(function (id) { if (s.ideas[id] === null) delete byId[id]; else byId[id] = JSON.parse(JSON.stringify(s.ideas[id])); });
      return done({ ideas: Object.keys(byId).map(function (k) { return byId[k]; }), votes: Object.assign({}, s.votes), picks: Object.assign({}, s.picks), joined: Object.assign({}, s.joined), me: Object.assign({}, s.me), draft: Object.assign({}, s.draft) });
    },
    saveIdea: function (idea) { read().ideas[idea.id] = JSON.parse(JSON.stringify(idea)); return done(write()); },
    removeIdea: function (id) { read().ideas[id] = null; delete mem.votes[id]; return done(write()); },
    setVotes: function (id, n) { if (n) read().votes[id] = n; else delete read().votes[id]; return done(write()); },
    setPick: function (pair, winner) { read().picks[pair] = winner; return done(write()); },
    setMine: function (key, value) { read()[key] = value; return done(write()); },   /* me, draft, joined */
    reset: function () { mem = blank(); return done(write()); }
  };
})();
