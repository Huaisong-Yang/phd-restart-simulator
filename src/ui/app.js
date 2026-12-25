(function () {
  'use strict';

  const { config, talents, endings, simulator, storage, audio, renderer } = window.PhDSim;

  const ui = {
    view: 'title', // title | discipline | talent | alloc | sim | summary
    selectedDiscId: 'heu_name',
    pendingDiscId: null,
    talentPool: [],
    selectedTalentIds: [],
    stats: { INT: 5, VIT: 5, SAN: 5, LUK: 5 },
    sim: null,
    autoPlay: false,
    speed: 1,
    timer: null,
    codexTab: 'endings',
    recordedRun: false
  };

  const $root = document.getElementById('view-root');
  const $codexModal = document.getElementById('codex-modal');
  const $codexBody = document.getElementById('codex-body');
  const $codexProgress = document.getElementById('codex-progress');
  const $btnTheme = document.getElementById('btn-theme');
  const $btnSound = document.getElementById('btn-sound');
  const $toast = document.getElementById('toast');

  function showToast(msg) {
    $toast.textContent = msg;
    $toast.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => $toast.classList.add('hidden'), 2400);
  }

  function stopAutoPlay() {
    ui.autoPlay = false;
    if (ui.timer) {
      clearInterval(ui.timer);
      ui.timer = null;
    }
  }

  function startAutoPlay() {
    if (!ui.sim || ui.sim.state.ended || ui.sim.state.activeChoice) return;
    stopAutoPlay();
    ui.autoPlay = true;
    const ms = Math.round(900 / ui.speed);
    ui.timer = setInterval(() => {
      if (!ui.sim || ui.sim.state.ended || ui.sim.state.activeChoice) {
        stopAutoPlay();
        render();
        return;
      }
      stepOnce();
    }, ms);
    render();
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    $btnTheme.textContent = theme === 'dark' ? '☀️' : '🌙';
    storage.setTheme(theme);
  }

  function updateCodexBadge() {
    const data = storage.load();
    $codexProgress.textContent = `${data.unlockedEndings.length}/${endings.ENDINGS.length}`;
  }

  function getInheritedTalentObj() {
    const data = storage.load();
    if (!data.inheritedTalentId) return null;
    const t = talents.getTalent(data.inheritedTalentId);
    if (!t) return null;
    if (t.disciplines && !t.disciplines.includes(ui.selectedDiscId)) return null;
    return t;
  }

  function getEffectiveTalentIds() {
    const inh = getInheritedTalentObj();
    return inh ? [inh.id, ...ui.selectedTalentIds] : [...ui.selectedTalentIds];
  }

  function enterTalentStep(discId) {
    ui.selectedDiscId = discId;
    const inh = getInheritedTalentObj();
    ui.talentPool = simulator.drawTalents(discId, inh ? inh.id : null);
    ui.selectedTalentIds = [];
    storage.recordSeenTalents(ui.talentPool);
    ui.view = 'talent';
    render();
  }

  function enterAllocStep() {
    const total = simulator.calcTotalPoints(getEffectiveTalentIds());
    ui.stats = simulator.randomAllocateStats(total);
    ui.view = 'alloc';
    render();
  }

  function startSimulation() {
    stopAutoPlay();
    ui.recordedRun = false;
    ui.sim = new simulator.PhDSimulator();
    ui.sim.startRun({
      disciplineId: ui.selectedDiscId,
      talentIds: getEffectiveTalentIds(),
      stats: ui.stats,
      recentEventIds: storage.load().lastRunEventIds
    });
    ui.view = 'sim';
    audio.accept();
    render();
  }

  function handleRunFinished(snap) {
    stopAutoPlay();
    if (!ui.recordedRun && snap.summary) {
      ui.recordedRun = true;
      storage.recordRunSummary(snap.summary);
      storage.recordLastRunEvents(Object.keys((ui.sim && ui.sim.state && ui.sim.state.eventCounts) || {}));
      updateCodexBadge();
      audio.accept();
    }
  }

  function stepOnce() {
    if (!ui.sim || ui.sim.state.ended || ui.sim.state.activeChoice) return;
    const prevLogs = ui.sim.state.logs.length;
    const snap = ui.sim.stepMonth();
    const addedLogs = snap.logs.slice(prevLogs);
    if (addedLogs.some((l) => l.type === 'paper_accept' || l.type === 'blind_pass')) audio.accept();
    else if (addedLogs.some((l) => l.type === 'paper_reject' || l.type === 'blind_fail')) audio.warn();
    else audio.click();

    if (snap.activeChoice) {
      stopAutoPlay();
      audio.choice();
    }
    if (snap.ended) handleRunFinished(snap);
    render();
  }

  function skipToNextStop() {
    if (!ui.sim || ui.sim.state.ended || ui.sim.state.activeChoice) return;
    stopAutoPlay();
    let safety = 0;
    while (safety < 120) {
      safety++;
      const snap = ui.sim.stepMonth();
      if (snap.activeChoice) {
        audio.choice();
        break;
      }
      if (snap.ended) {
        handleRunFinished(snap);
        break;
      }
    }
    render();
  }

  function openCodex(tab) {
    if (tab) ui.codexTab = tab;
    const data = storage.load();
    $codexBody.innerHTML = renderer.renderCodexBody(ui.codexTab, data);
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === ui.codexTab);
    });
    $codexModal.classList.remove('hidden');
  }

  function closeCodex() {
    $codexModal.classList.add('hidden');
  }

  function copyBattleReport() {
    if (!ui.sim || !ui.sim.state.ended) return;
    const s = ui.sim.getSummary();
    const lines = [
      `【博士重开模拟器 · 生涯战报】`,
      `学科：${s.disciplineName}`,
      `方向：${s.topic}`,
      `结局：${s.ending.icon} ${s.ending.title}（${config.RARITY_META[s.ending.rarity].label}）`,
      `评级：${s.grade}（${s.gradeLabel} · ${s.score}分）`,
      `历时：${s.durationLabel}（${s.dateLabel}）`,
      `论文：录用 ${s.acceptedPapers.length} 篇` + (s.acceptedPapers.length ? `（${s.acceptedPapers.map((p) => `${p.tier}类:${p.venue}`).join(' / ')}）` : ''),
      `状态：发量 ${s.hair}% | 大论文 ${s.thesis}% | 存款彩蛋 ¥${s.money}`,
      `天赋：${s.talents.map((t) => t.name).join('、')}`
    ];
    const text = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('战报已复制到剪贴板！')).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast('战报已复制到剪贴板！'); } catch (_) { showToast('请手动复制战报'); }
    document.body.removeChild(ta);
  }

  function render() {
    const storeData = storage.load();
    updateCodexBadge();

    if (ui.view === 'title') {
      $root.innerHTML = renderer.renderTitle(storeData);
    } else if (ui.view === 'discipline') {
      $root.innerHTML = renderer.renderDisciplineSelect(ui.pendingDiscId);
    } else if (ui.view === 'talent') {
      $root.innerHTML = renderer.renderTalentDraw({
        discipline: config.getDiscipline(ui.selectedDiscId),
        pool: ui.talentPool,
        selectedIds: ui.selectedTalentIds,
        inheritedTalent: getInheritedTalentObj()
      });
    } else if (ui.view === 'alloc') {
      const totalPoints = simulator.calcTotalPoints(getEffectiveTalentIds());
      const used = ui.stats.INT + ui.stats.VIT + ui.stats.SAN + ui.stats.LUK;
      const selectedTalents = getEffectiveTalentIds().map((id) => talents.getTalent(id)).filter(Boolean);
      $root.innerHTML = renderer.renderStatAlloc({
        discipline: config.getDiscipline(ui.selectedDiscId),
        stats: ui.stats,
        totalPoints,
        remainPoints: totalPoints - used,
        selectedTalents
      });
    } else if (ui.view === 'sim') {
      $root.innerHTML = renderer.renderSimulation(ui.sim.getSnapshot(), {
        autoPlay: ui.autoPlay,
        speed: ui.speed
      });
    } else if (ui.view === 'summary') {
      $root.innerHTML = renderer.renderSummary(ui.sim.getSummary(), storeData.inheritedTalentId);
    }
  }

  // 事件委托
  $root.addEventListener('click', (e) => {
    if (e.target.id === 'disc-confirm-backdrop') {
      ui.pendingDiscId = null;
      render();
      return;
    }
    const btn = e.target.closest('button');
    if (!btn) return;

    if (btn.id === 'btn-start-flow') { audio.click(); ui.pendingDiscId = null; ui.view = 'discipline'; render(); return; }
    if (btn.id === 'btn-open-codex-hero' || btn.id === 'btn-open-codex-end') { openCodex('endings'); return; }
    if (btn.id === 'btn-back-title') { ui.pendingDiscId = null; ui.view = 'title'; render(); return; }
    if (btn.id === 'btn-back-disc') { ui.pendingDiscId = null; ui.view = 'discipline'; render(); return; }
    if (btn.id === 'btn-back-talent') { ui.view = 'talent'; render(); return; }

    if (btn.dataset.disc) { audio.click(); ui.pendingDiscId = btn.dataset.disc; render(); return; }
    if (btn.id === 'btn-cancel-disc') { audio.click(); ui.pendingDiscId = null; render(); return; }
    if (btn.id === 'btn-confirm-disc') {
      audio.click();
      const chosen = ui.pendingDiscId;
      ui.pendingDiscId = null;
      if (chosen) enterTalentStep(chosen);
      return;
    }

    if (btn.id === 'btn-reroll-talents') {
      audio.click();
      enterTalentStep(ui.selectedDiscId);
      return;
    }
    if (btn.id === 'btn-clear-inherit') {
      storage.setInheritedTalent(null);
      showToast('已取消继承天赋');
      render();
      return;
    }
    if (btn.dataset.talent) {
      audio.click();
      const id = btn.dataset.talent;
      const idx = ui.selectedTalentIds.indexOf(id);
      if (idx >= 0) ui.selectedTalentIds.splice(idx, 1);
      else if (ui.selectedTalentIds.length < 3) ui.selectedTalentIds.push(id);
      else showToast('最多选择 3 个天赋哦！');
      render();
      return;
    }
    if (btn.id === 'btn-to-alloc') { audio.click(); enterAllocStep(); return; }

    if (btn.dataset.statInc) {
      const k = btn.dataset.statInc;
      const total = simulator.calcTotalPoints(getEffectiveTalentIds());
      const used = ui.stats.INT + ui.stats.VIT + ui.stats.SAN + ui.stats.LUK;
      if (used < total && ui.stats[k] < 10) {
        ui.stats[k] += 1;
        audio.click();
        render();
      }
      return;
    }
    if (btn.dataset.statDec) {
      const k = btn.dataset.statDec;
      if (ui.stats[k] > 0) {
        ui.stats[k] -= 1;
        audio.click();
        render();
      }
      return;
    }
    if (btn.id === 'btn-random-stats') {
      const total = simulator.calcTotalPoints(getEffectiveTalentIds());
      ui.stats = simulator.randomAllocateStats(total);
      audio.click();
      render();
      return;
    }
    if (btn.id === 'btn-reset-stats') {
      ui.stats = { INT: 0, VIT: 0, SAN: 0, LUK: 0 };
      audio.click();
      render();
      return;
    }
    if (btn.id === 'btn-begin-run') { startSimulation(); return; }

    if (btn.id === 'btn-next-month') { stepOnce(); return; }
    if (btn.id === 'btn-autoplay') {
      if (ui.autoPlay) { stopAutoPlay(); render(); }
      else startAutoPlay();
      return;
    }
    if (btn.id === 'btn-skip-stop') { skipToNextStop(); return; }
    if (btn.dataset.speed) {
      ui.speed = Number(btn.dataset.speed) || 1;
      if (ui.autoPlay) startAutoPlay();
      else render();
      return;
    }
    if (btn.id === 'btn-restart-mid') {
      stopAutoPlay();
      ui.view = 'discipline';
      render();
      return;
    }
    if (btn.dataset.choice !== undefined) {
      audio.choice();
      const snap = ui.sim.resolveChoice(Number(btn.dataset.choice));
      if (snap.ended) handleRunFinished(snap);
      render();
      return;
    }
    if (btn.id === 'btn-view-summary') {
      ui.view = 'summary';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (btn.dataset.inherit) {
      storage.setInheritedTalent(btn.dataset.inherit);
      showToast('已标记下局继承天赋！');
      render();
      return;
    }
    if (btn.id === 'btn-copy-report') { copyBattleReport(); return; }
    if (btn.id === 'btn-play-again') {
      stopAutoPlay();
      ui.view = 'discipline';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
  });

  // 顶栏与弹窗
  document.getElementById('btn-home').addEventListener('click', () => { stopAutoPlay(); ui.view = 'title'; render(); });
  document.getElementById('btn-codex').addEventListener('click', () => openCodex('endings'));
  document.getElementById('codex-close').addEventListener('click', closeCodex);
  document.getElementById('codex-backdrop').addEventListener('click', closeCodex);
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => openCodex(btn.dataset.tab));
  });

  $btnTheme.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });
  $btnSound.addEventListener('click', () => {
    const next = !audio.isEnabled();
    audio.setEnabled(next);
    storage.setSound(next);
    $btnSound.textContent = next ? '🔊' : '🔇';
    showToast(next ? '提示音已开启' : '提示音已静音');
  });

  // 键盘快捷键：Space 下一月，1/2/3 选抉择项
  document.addEventListener('keydown', (e) => {
    if (!$codexModal.classList.contains('hidden')) {
      if (e.key === 'Escape') closeCodex();
      return;
    }
    if (ui.pendingDiscId && e.key === 'Escape') {
      ui.pendingDiscId = null;
      render();
      return;
    }
    if (ui.view !== 'sim' || !ui.sim) return;
    const snap = ui.sim.getSnapshot();
    if (snap.activeChoice) {
      if (['1', '2', '3'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < snap.activeChoice.choices.length) {
          audio.choice();
          const next = ui.sim.resolveChoice(idx);
          if (next.ended) handleRunFinished(next);
          render();
        }
      }
      return;
    }
    if (e.code === 'Space' && !snap.ended) {
      e.preventDefault();
      stepOnce();
    }
  });

  // 初始化
  const initData = storage.load();
  applyTheme(initData.theme || 'dark');
  audio.setEnabled(Boolean(initData.soundEnabled));
  $btnSound.textContent = initData.soundEnabled ? '🔊' : '🔇';
  render();
})();
