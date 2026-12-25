(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PhDSim = root.PhDSim || {};
    root.PhDSim.storage = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const KEY = 'phd_restart_simulator_v1';

  const DEFAULT_DATA = {
    totalRuns: 0,
    unlockedEndings: [],
    seenTalents: [],
    lastRunEventIds: [],
    history: [], // recent 20 runs
    inheritedTalentId: null,
    theme: 'dark',
    soundEnabled: false
  };

  function getStore() {
    try {
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (_) {
      return null;
    }
    return null;
  }

  function load() {
    const store = getStore();
    if (!store) return { ...DEFAULT_DATA };
    try {
      const raw = store.getItem(KEY);
      if (!raw) return { ...DEFAULT_DATA };
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_DATA,
        ...parsed,
        unlockedEndings: Array.isArray(parsed.unlockedEndings) ? parsed.unlockedEndings : [],
        seenTalents: Array.isArray(parsed.seenTalents) ? parsed.seenTalents : [],
        lastRunEventIds: Array.isArray(parsed.lastRunEventIds) ? parsed.lastRunEventIds : [],
        history: Array.isArray(parsed.history) ? parsed.history : []
      };
    } catch (_) {
      return { ...DEFAULT_DATA };
    }
  }

  function save(data) {
    const store = getStore();
    if (!store) return;
    try {
      store.setItem(KEY, JSON.stringify(data));
    } catch (_) {
      // 忽略配额或无痕模式异常
    }
  }

  function recordSeenTalents(talents) {
    const data = load();
    const set = new Set(data.seenTalents);
    for (const t of talents) set.add(t.id);
    data.seenTalents = Array.from(set);
    save(data);
    return data;
  }

  function recordRunSummary(summary) {
    const data = load();
    data.totalRuns += 1;
    if (summary.ending && !data.unlockedEndings.includes(summary.ending.id)) {
      data.unlockedEndings.push(summary.ending.id);
    }
    data.history.unshift({
      ts: Date.now(),
      disciplineName: summary.disciplineName,
      disciplineId: summary.disciplineId,
      endingId: summary.ending.id,
      endingTitle: summary.ending.title,
      endingRarity: summary.ending.rarity,
      grade: summary.grade,
      score: summary.score,
      durationLabel: summary.durationLabel,
      paperCount: summary.acceptedPapers.length
    });
    data.history = data.history.slice(0, 20);
    save(data);
    return data;
  }

  function setInheritedTalent(talentId) {
    const data = load();
    data.inheritedTalentId = talentId || null;
    save(data);
  }

  function setTheme(theme) {
    const data = load();
    data.theme = theme === 'light' ? 'light' : 'dark';
    save(data);
  }

  function setSound(enabled) {
    const data = load();
    data.soundEnabled = Boolean(enabled);
    save(data);
  }

  function recordLastRunEvents(eventIds) {
    const data = load();
    data.lastRunEventIds = Array.isArray(eventIds) ? eventIds.slice(0, 80) : [];
    save(data);
    return data;
  }

  function clearAll() {
    const store = getStore();
    if (store) {
      try {
        store.removeItem(KEY);
      } catch (_) {}
    }
    return { ...DEFAULT_DATA };
  }

  return {
    load,
    save,
    recordSeenTalents,
    recordRunSummary,
    recordLastRunEvents,
    setInheritedTalent,
    setTheme,
    setSound,
    clearAll
  };
});
