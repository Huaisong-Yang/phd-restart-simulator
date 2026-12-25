(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(
      require('../data/config.js'),
      require('../data/talents.js'),
      require('../data/events_common.js'),
      require('../data/events_disciplines.js'),
      require('../data/events_heu.js'),
      require('../data/milestones.js'),
      require('../data/endings.js'),
      require('./paperSystem.js')
    );
  } else {
    root.PhDSim = root.PhDSim || {};
    root.PhDSim.simulator = factory(
      root.PhDSim.config,
      root.PhDSim.talents,
      root.PhDSim.eventsCommon,
      root.PhDSim.eventsDisciplines,
      root.PhDSim.eventsHEU,
      root.PhDSim.milestones,
      root.PhDSim.endings,
      root.PhDSim.paperSystem
    );
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (
  config,
  talentsMod,
  eventsCommon,
  eventsDisciplines,
  eventsHEU,
  milestonesMod,
  endingsMod,
  paperSystem
) {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function allEventPool() {
    return [...eventsCommon, ...eventsDisciplines, ...eventsHEU];
  }

  function calcTotalPoints(selectedTalentIds) {
    let total = config.TOTAL_POINTS;
    for (const id of selectedTalentIds || []) {
      const t = talentsMod.getTalent(id);
      if (t && t.pointBonus) total += t.pointBonus;
    }
    return total;
  }

  function randomAllocateStats(totalPoints, rngFn) {
    const rng = rngFn || Math.random;
    const stats = { INT: 0, VIT: 0, SAN: 0, LUK: 0 };
    const keys = ['INT', 'VIT', 'SAN', 'LUK'];
    let remain = totalPoints;
    while (remain > 0) {
      const k = keys[Math.floor(rng() * keys.length)];
      if (stats[k] < config.STAT_MAX) {
        stats[k] += 1;
        remain -= 1;
      } else if (keys.every((kk) => stats[kk] >= config.STAT_MAX)) {
        break;
      }
    }
    return stats;
  }

  function validateStats(stats, totalPoints) {
    const keys = ['INT', 'VIT', 'SAN', 'LUK'];
    let sum = 0;
    for (const k of keys) {
      const v = Number(stats[k]);
      if (!Number.isInteger(v) || v < config.STAT_MIN || v > config.STAT_MAX) {
        return { ok: false, reason: `${k} 必须为 ${config.STAT_MIN}~${config.STAT_MAX} 的整数` };
      }
      sum += v;
    }
    if (sum !== totalPoints) {
      return { ok: false, reason: `已分配 ${sum} 点，必须恰好分配 ${totalPoints} 点` };
    }
    return { ok: true };
  }

  function drawTalents(disciplineId, inheritedTalentId, rngFn) {
    const rng = rngFn || Math.random;
    const pool = talentsMod.TALENTS.filter((t) => {
      if (t.id === inheritedTalentId) return false;
      if (t.disciplines && !t.disciplines.includes(disciplineId)) return false;
      return true;
    });

    const picked = [];
    const remaining = [...pool];
    while (picked.length < 10 && remaining.length > 0) {
      let totalWeight = 0;
      for (const item of remaining) {
        totalWeight += (config.RARITY_META[item.rarity]?.weight || 10);
      }
      let r = rng() * totalWeight;
      let chosenIdx = 0;
      for (let i = 0; i < remaining.length; i++) {
        r -= (config.RARITY_META[remaining[i].rarity]?.weight || 10);
        if (r <= 0) {
          chosenIdx = i;
          break;
        }
      }
      picked.push(remaining.splice(chosenIdx, 1)[0]);
    }
    return picked;
  }

  class PhDSimulator {
    constructor(options = {}) {
      this.seed = options.seed !== undefined ? options.seed : (Date.now() & 0xffffffff);
      this.rng = mulberry32(this.seed);
      this.state = null;
      this.events = allEventPool();
    }

    startRun({ disciplineId, talentIds = [], stats, recentEventIds = [] }) {
      const disc = config.getDiscipline(disciplineId);
      const baseStats = {
        INT: clamp(Number(stats.INT) || 0, 0, 10),
        VIT: clamp(Number(stats.VIT) || 0, 0, 10),
        SAN: clamp(Number(stats.SAN) || 0, 0, 10),
        LUK: clamp(Number(stats.LUK) || 0, 0, 10)
      };

      const flags = {};
      const mods = {
        researchRate: 0,
        thesisRate: 0,
        acceptBonus: 0,
        revisionBonus: 0,
        gateBonus: 0,
        hairSave: 0,
        vitResist: 0,
        sanResist: 0,
        esiChance: 0,
        noLatePenalty: false
      };

      let money = 3000 + baseStats.LUK * 1200;
      let hair = 100;
      let advisor = 52;
      let thesis = 0;

      const selectedTalents = [];
      for (const id of talentIds) {
        const t = talentsMod.getTalent(id);
        if (!t) continue;
        selectedTalents.push(t);
        if (t.initial) {
          for (const [k, v] of Object.entries(t.initial)) {
            if (baseStats[k] !== undefined) baseStats[k] = Math.max(0, baseStats[k] + v);
          }
        }
        if (t.flags) {
          for (const f of t.flags) flags[f] = true;
        }
        if (t.mods) {
          for (const [mk, mv] of Object.entries(t.mods)) {
            if (typeof mv === 'boolean') mods[mk] = mods[mk] || mv;
            else mods[mk] = (mods[mk] || 0) + mv;
          }
        }
        if (t.initialMoney) money += t.initialMoney;
        if (t.initialHair) hair = clamp(hair + t.initialHair, 15, 100);
        if (t.initialAdvisor) advisor = clamp(advisor + t.initialAdvisor, 0, 100);
        if (t.initialThesis) thesis = clamp(thesis + t.initialThesis, 0, 100);
      }

      // 确保开局至少有1点体质与心态避免第0月直接结束
      if (baseStats.VIT <= 0) baseStats.VIT = 1;
      if (baseStats.SAN <= 0) baseStats.SAN = 1;

      this.state = {
        disciplineId: disc.id,
        disciplineName: disc.name,
        month: 0,
        calendarMonth: 9,
        stats: baseStats,
        hair,
        advisor,
        money, // 纯彩蛋展示，绝不扣血或破产
        thesis,
        researchProgress: 0,
        pubScore: 0,
        acceptedCount: 0,
        activity: 0,
        intlExchange: 0,
        papers: [],
        heuStats: { countA: 0, countB: 0, countC: 0, countD: 0, meetsNormal: false, meetsEarly: false },
        heuQualifyingCount: 0,
        topic: '未定',
        talents: selectedTalents,
        flags,
        mods,
        proposalPassed: false,
        proposalPassedMonth: null,
        proposalExcellent: false,
        proposalFailCount: 0,
        midtermPassed: false,
        midtermExcellent: false,
        midtermFailCount: 0,
        predefensePassed: false,
        predefenseFailCount: 0,
        plagiarismPassed: false,
        blindPassed: false,
        blindWaitMonths: 0,
        blindReReviewPending: false,
        pendingRetry: null, // { type, month }
        activeChoice: null,
        ended: false,
        endingId: null,
        logs: [],
        highlights: [],
        seenEvents: new Set(),
        eventCounts: {},
        seenVariants: {},
        recentEventSet: new Set(recentEventIds || []),
        paperVariantCursor: {},
        submitCursor: 0,
        cooldowns: {},
        firedMilestones: new Set()
      };

      this.pushLog({
        month: 0,
        dateLabel: '入学前夕',
        type: 'intro',
        text: `你踏入了【${disc.name}】博士阶段！携天赋 ${selectedTalents.map((t) => `[${t.name}]`).join(' ')}，开启标准 4 年（最长 8 年）的科研冒险。`,
        tags: [`INT ${baseStats.INT}`, `VIT ${baseStats.VIT}`, `SAN ${baseStats.SAN}`, `LUK ${baseStats.LUK}`]
      });

      return this.getSnapshot();
    }

    pushLog(entry) {
      this.state.logs.push({
        id: `log_${this.state.logs.length + 1}`,
        ...entry
      });
    }

    applyDelta(delta = {}) {
      const s = this.state;
      const tags = [];

      if (delta.INT) {
        s.stats.INT = clamp(s.stats.INT + delta.INT, 0, 25);
        tags.push(`智商${delta.INT > 0 ? '+' : ''}${delta.INT}`);
      }
      // 防止 VIT/SAN 归零过快导致玩家永远见不到延毕：给月度扣减温和缓冲（但低初始仍极危险）
      if (delta.VIT) {
        let v = delta.VIT;
        if (v < 0) {
          if (s.mods.vitResist && this.rng() < s.mods.vitResist) v = Math.min(0, v + 1);
          if (v < 0 && s.stats.VIT <= 3 && this.rng() < 0.15) v = 0;
        }
        if (v !== 0) {
          s.stats.VIT = clamp(s.stats.VIT + v, 0, 25);
          tags.push(`体质${v > 0 ? '+' : ''}${v}`);
        }
      }
      if (delta.SAN) {
        let v = delta.SAN;
        if (v < 0) {
          if (s.mods.sanResist && this.rng() < s.mods.sanResist) v = Math.min(0, v + 1);
          if (v < 0 && s.stats.SAN <= 3 && this.rng() < 0.15) v = 0;
        }
        if (v !== 0) {
          s.stats.SAN = clamp(s.stats.SAN + v, 0, 25);
          tags.push(`心态${v > 0 ? '+' : ''}${v}`);
        }
      }
      if (delta.LUK) {
        s.stats.LUK = clamp(s.stats.LUK + delta.LUK, 0, 25);
        tags.push(`家境${delta.LUK > 0 ? '+' : ''}${delta.LUK}`);
      }
      if (delta.hair) {
        let h = delta.hair;
        if (h < 0 && s.mods.hairSave) h = Math.round(h * (1 - s.mods.hairSave));
        if (h !== 0) {
          s.hair = clamp(s.hair + h, 0, 100);
          tags.push(`发量${h > 0 ? '+' : ''}${h}%`);
        }
      }
      if (delta.advisor) {
        s.advisor = clamp(s.advisor + delta.advisor, 0, 100);
        tags.push(`导师${delta.advisor > 0 ? '+' : ''}${delta.advisor}`);
      }
      // 铁律：money 仅作纯彩蛋展示，绝不影响 VIT/SAN 或结局！
      if (delta.money) {
        s.money = Math.round(s.money + delta.money);
        tags.push(`存款${delta.money > 0 ? '+' : ''}${delta.money}`);
      }
      if (delta.research) {
        const mult = 1 + (s.mods.researchRate || 0);
        const gain = delta.research > 0 ? Math.round(delta.research * 0.68 * mult) : delta.research;
        s.researchProgress = Math.max(0, s.researchProgress + gain);
        if (gain !== 0) tags.push(`科研${gain > 0 ? '+' : ''}${gain}`);
      }
      if (delta.thesis) {
        const mult = 1 + (s.mods.thesisRate || 0);
        const gain = delta.thesis > 0 ? Math.round(delta.thesis * 0.82 * mult) : delta.thesis;
        s.thesis = clamp(s.thesis + gain, 0, 100);
        if (gain !== 0) tags.push(`大论文${gain > 0 ? '+' : ''}${gain}%`);
      }
      if (delta.activity) s.activity += delta.activity;
      if (delta.intlExchange) s.intlExchange += delta.intlExchange;
      if (delta.blindWait) {
        s.blindWaitMonths = delta.blindWait;
        s.blindReReviewPending = true;
      }

      if (delta.boostReview && s.activeReviewPaperId) {
        const p = s.papers.find((pp) => pp.id === s.activeReviewPaperId);
        if (p) p.revisionBoost += delta.boostReview;
      }
      if (delta.downgradeReviewPaper && s.activeReviewPaperId) {
        const p = s.papers.find((pp) => pp.id === s.activeReviewPaperId);
        if (p && p.status === 'major_rev') {
          p.status = 'rejected';
          const newTier = p.tier === 'A' ? 'B' : 'C';
          const resub = paperSystem.createPaper(s, this.rng, newTier);
          resub.quality = Math.min(0.92, p.quality + 0.14);
          s.papers.push(resub);
        }
      }

      return tags;
    }

    resolveEventText(ev) {
      const s = this.state;
      if (typeof ev.text === 'function') return ev.text(s, this.rng);
      if (Array.isArray(ev.text) && ev.text.length > 0) {
        const used = s.seenVariants[ev.id] || [];
        const available = [];
        for (let i = 0; i < ev.text.length; i++) {
          if (!used.includes(i)) available.push(i);
        }
        const pool = available.length > 0 ? available : ev.text.map((_, i) => i);
        const pickedIdx = pool[Math.floor(this.rng() * pool.length)];
        if (available.length > 0) s.seenVariants[ev.id] = [...used, pickedIdx];
        else s.seenVariants[ev.id] = [pickedIdx];
        return ev.text[pickedIdx];
      }
      return String(ev.text || '');
    }

    maybeSubmitPaper() {
      const s = this.state;
      const inFlight = s.papers.filter((p) => p.status === 'under_review' || p.status === 'major_rev' || p.status === 'minor_rev').length;
      const threshold = 162;
      if (s.researchProgress >= threshold && inFlight < 3) {
        s.researchProgress -= threshold;
        const paper = paperSystem.createPaper(s, this.rng);
        s.papers.push(paper);
        const submitTemplates = [
          (p) => `📝 科研成果成熟！你将论文投向《${p.venue}》[${p.tier}类]，正式开启漫长的 Under Review。`,
          (p) => `📝 校对完第 8 版图表后狠心按下 Submit！稿件已发往《${p.venue}》[${p.tier}类]，求主编快点送审。`,
          (p) => `📝 新成果打包投稿《${p.venue}》[${p.tier}类]！接下来每天最重要的运动就是刷新投稿系统状态。`,
          (p) => `📝 赶在午夜前成功投出《${p.venue}》[${p.tier}类]，状态暂为 Submitted to Journal，今晚能睡个好觉了。`,
          (p) => `📝 导师终于在微信回了句“投吧”！论文正式递交《${p.venue}》[${p.tier}类]，开启玄学外审盲盒。`,
          (p) => `📝 图表配色调到满意、Cover Letter 改完三遍，论文顺利送进《${p.venue}》[${p.tier}类] 队列！`
        ];
        const idx = s.submitCursor % submitTemplates.length;
        s.submitCursor += 1;
        this.pushLog({
          month: s.month,
          dateLabel: config.formatMonth(s.month),
          type: 'paper_submit',
          text: submitTemplates[idx](paper),
          tags: [`投稿·${paper.tier}类`]
        });
      }
    }

    pickMonthlyEvent() {
      const s = this.state;
      const candidates = [];
      for (const ev of this.events) {
        if (ev.minMonth && s.month < ev.minMonth) continue;
        if (ev.maxMonth && s.month > ev.maxMonth) continue;
        if (ev.disciplines && !ev.disciplines.includes(s.disciplineId)) continue;
        if (ev.unique && s.seenEvents.has(ev.id)) continue;
        if (s.cooldowns[ev.id] && s.month < s.cooldowns[ev.id]) continue;
        if (ev.condition && !ev.condition(s)) continue;
        candidates.push(ev);
      }
      if (candidates.length === 0) return null;

      let total = 0;
      const weights = candidates.map((c) => {
        const count = s.eventCounts[c.id] || 0;
        let w = c.weight || 1;
        if (count === 1) w *= 0.08;
        else if (count >= 2) w *= 0.01;
        else if (s.recentEventSet && s.recentEventSet.has(c.id)) w *= 0.55;
        total += w;
        return w;
      });

      let r = this.rng() * total;
      for (let i = 0; i < candidates.length; i++) {
        r -= weights[i];
        if (r <= 0) return candidates[i];
      }
      return candidates[candidates.length - 1];
    }

    triggerMilestone(milestoneId) {
      const m = milestonesMod.getMilestone(milestoneId);
      if (!m) return false;
      const s = this.state;
      const availChoices = m.choices.filter((c) => !c.condition || c.condition(s));
      const descText = typeof m.desc === 'function' ? m.desc(s) : m.desc;

      s.activeChoice = {
        milestoneId: m.id,
        title: m.title,
        badge: m.badge,
        desc: descText,
        choices: availChoices.map((c, idx) => ({
          index: idx,
          id: c.id,
          label: c.label,
          hint: c.hint,
          recommended: Boolean(c.recommended)
        }))
      };
      this._pendingMilestone = m;
      this._pendingChoices = availChoices;
      return true;
    }

    resolveChoice(choiceIndex) {
      const s = this.state;
      if (!s || !s.activeChoice || this.state.ended) return this.getSnapshot();
      const idx = clamp(choiceIndex, 0, this._pendingChoices.length - 1);
      const choice = this._pendingChoices[idx];
      const milestoneTitle = s.activeChoice.title;

      s.activeChoice = null;
      this._pendingMilestone = null;
      this._pendingChoices = null;

      const out = choice.resolve(s, this.rng);
      const tags = this.applyDelta(out.delta || {});
      this.pushLog({
        month: s.month,
        dateLabel: config.formatMonth(s.month),
        type: 'choice_result',
        title: milestoneTitle,
        choiceLabel: choice.label,
        text: out.text,
        tags
      });
      s.highlights.push(`${config.formatMonth(s.month)} · ${milestoneTitle}：${choice.label}`);

      if (out.scheduleRetry) {
        s.pendingRetry = {
          type: out.scheduleRetry.type,
          month: s.month + out.scheduleRetry.delay
        };
      }

      if (out.forceEnding) {
        this.finishRun(out.forceEnding);
        return this.getSnapshot();
      }

      // 两次考核不过直接分流退学（哈工程红线）
      if (s.disciplineId === 'heu_name' && (s.proposalFailCount >= 2 || s.midtermFailCount >= 2 || s.predefenseFailCount >= 2)) {
        this.finishRun('heu_gate_fail_twice');
        return this.getSnapshot();
      }

      this.checkVitalEndings();
      this.maybeSubmitPaper();
      return this.getSnapshot();
    }

    runHEUBlindReview() {
      const s = this.state;
      const qual =
        (s.thesis / 100) * 0.42 +
        Math.min(1, s.pubScore / 10) * 0.32 +
        (s.stats.INT * 0.025) +
        (s.stats.LUK * 0.015) +
        (s.mods.acceptBonus || 0) * 0.4;

      // 抽取 3 位盲审专家等级 (A/B/C/D)
      const grades = [];
      for (let i = 0; i < 3; i++) {
        const r = this.rng();
        const aCut = Math.max(0.08, Math.min(0.65, qual * 0.55));
        const bCut = Math.max(0.55, Math.min(0.95, 0.56 + qual * 0.42));
        const cCut = Math.max(0.88, Math.min(0.992, 0.89 + qual * 0.12));
        if (r < aCut) grades.push('A');
        else if (r < bCut) grades.push('B');
        else if (r < cCut) grades.push('C');
        else grades.push('D');
      }
      return this.applyHEUBlindMatrix(grades);
    }

    applyHEUBlindMatrix(grades) {
      const s = this.state;
      const sorted = [...grades].sort();
      const cntC = sorted.filter((g) => g === 'C').length;
      const cntD = sorted.filter((g) => g === 'D').length;
      const label = grades.join(' · ');

      if (cntD === 3) {
        this.pushLog({
          month: s.month,
          dateLabel: config.formatMonth(s.month),
          type: 'blind_fail',
          text: `💀 哈工程盲审结果返回：【${label}】！触发第二十九条类型 7：当场予以分流或退学！`,
          tags: ['盲审DDD']
        });
        this.finishRun('heu_blind_ddd');
        return { done: true };
      }

      if (cntC === 0 && cntD === 0) {
        s.blindPassed = true;
        this.pushLog({
          month: s.month,
          dateLabel: config.formatMonth(s.month),
          type: 'blind_pass',
          text: `🎉 哈工程三份盲审全通过：【${label}】！按评阅意见认真修改并填表，正式迈向答辩！`,
          tags: [`盲审 ${label}`]
        });
        return { passed: true, grades };
      }

      if (cntC === 1 && cntD === 0) {
        this.triggerMilestone('ms_blind_1c_heu');
        return { paused: true, grades, caseType: 2 };
      }

      if (cntD === 1 && cntC === 0) {
        this.triggerMilestone('ms_blind_1d_heu');
        return { paused: true, grades, caseType: 4 };
      }

      if (cntC === 2 && cntD === 0) {
        s.blindWaitMonths = 3;
        s.blindReReviewPending = true;
        this.pushLog({
          month: s.month,
          dateLabel: config.formatMonth(s.month),
          type: 'blind_wait',
          text: `⚠️ 盲审返回【${label}】（类型 3）：强制修改 **3 个月**后送两位专家复审！`,
          tags: ['大改3个月', 'SAN-2']
        });
        this.applyDelta({ SAN: -2 });
        return { passed: false, grades, caseType: 3 };
      }

      // 3个C 或 D+C/D (类型5/6)
      s.blindWaitMonths = 6;
      s.blindReReviewPending = true;
      this.pushLog({
        month: s.month,
        dateLabel: config.formatMonth(s.month),
        type: 'blind_wait',
        text: `🚨 盲审返回【${label}】（类型 ${cntC === 3 ? 5 : 6}）：强制修改 **6 个月**并全部清零重新送审三位专家！`,
        tags: ['重送6个月', 'SAN-3']
      });
      this.applyDelta({ SAN: -3 });
      return { passed: false, grades, caseType: cntC === 3 ? 5 : 6 };
    }

    runHEUPlagiarismCheck() {
      const s = this.state;
      // 模拟去除本人文献文字复制比
      const r = this.rng();
      const rate = r < 0.72
        ? Math.round((4 + this.rng() * 10.5) * 10) / 10
        : (r < 0.94 ? Math.round((15.2 + this.rng() * 14) * 10) / 10 : Math.round((30.5 + this.rng() * 9) * 10) / 10);

      if (rate <= 15) {
        s.plagiarismPassed = true;
        this.pushLog({
          month: s.month,
          dateLabel: config.formatMonth(s.month),
          type: 'system',
          text: `【查重通过】去除本人文献复制比 **${rate}%**（≤15%），填写《检测结果说明》后直接送盲审！`,
          tags: [`查重${rate}%`]
        });
        return { passed: true, rate };
      }
      if (rate <= 30) {
        s.plagiarismPassed = true;
        this.pushLog({
          month: s.month,
          dateLabel: config.formatMonth(s.month),
          type: 'system',
          text: `【查重警示】复制比 **${rate}%**（15%~30%），连夜降重并写书面修改说明，导师签字后惊险送审。`,
          tags: [`查重${rate}%`, 'SAN-1']
        });
        this.applyDelta({ SAN: -1, hair: -2 });
        return { passed: true, rate };
      }
      this.pushLog({
        month: s.month,
        dateLabel: config.formatMonth(s.month),
        type: 'blind_wait',
        text: `🚨 【查重红灯】复制比 **${rate}%**（>30%）！被提交分委会甄别并责令修改至少 **3 个月**后复检！`,
        tags: [`查重${rate}%`, '推迟3个月']
      });
      this.applyDelta({ SAN: -2, hair: -4 });
      s.pendingRetry = { type: 'plagiarism', month: s.month + 3 };
      return { passed: false, rate };
    }

    checkVitalEndings() {
      const s = this.state;
      if (s.ended) return true;
      if (s.stats.VIT <= 0) {
        this.finishRun('burnout_hospital');
        return true;
      }
      if (s.stats.SAN <= 0) {
        this.finishRun('san_collapse');
        return true;
      }
      if (s.flags.usb_ascended) {
        this.finishRun('cyber_ascension');
        return true;
      }
      return false;
    }

    tryGraduation() {
      const s = this.state;
      const isHEU = s.disciplineId === 'heu_name';
      const cal = config.getCalendarInfo(s.month);

      // 校学位会窗口：哈工程严格 3/6/12 月；通用 4 年整及延毕每半年(54/60/66...)
      if (isHEU) {
        if (s.month < 46) return false;
        if (!cal.isCommitteeMonth) return false;
        if (!s.proposalPassed || !s.midtermPassed) return false;
        // 开题通过满 18 个月才可办理答辩手续（哈工程细则第九条(五)）
        if (s.proposalPassedMonth && (s.month - s.proposalPassedMonth) < 18) return false;
      } else {
        if (s.month < config.NORMAL_MONTHS) return false;
        if (s.month > config.NORMAL_MONTHS && (s.month - config.NORMAL_MONTHS) % 6 !== 0) return false;
      }

      if (s.thesis < 100) return false;
      if (!paperSystem.meetsAcademicRequirement(s)) return false;

      if (isHEU) {
        if (!s.predefensePassed) return false;
        if (!s.plagiarismPassed) return false;
        if (!s.blindPassed) return false;
      }

      // 毕业结局判定
      if (s.flags.early8_saint && (s.flags.early8_streak || 0) >= 2) {
        this.finishRun('early8_saint_ending');
        return true;
      }

      const accStats = paperSystem.getAcceptedStats(s.papers);
      if (accStats.countA >= 2 && s.stats.INT >= 12) {
        this.finishRun('nobel_turing');
        return true;
      }

      if (s.flags.bili_up && (s.flags.viral_count || 0) >= 2) {
        this.finishRun('bili_star');
        return true;
      }

      if (isHEU) {
        const heuCheck = paperSystem.checkHEUOutcomes(s.papers, { article8Ready: s.flags.heu_article8_ready });
        if (!heuCheck.meetsNormal && heuCheck.meetsArticle8) {
          this.finishRun('heu_article8_miracle');
          return true;
        }
        if (s.month <= config.NORMAL_MONTHS) {
          if (s.flags.heu_sub === 'tension' || s.flags.advisor_type === 'horizontal' || s.flags.ambition === 'industry') {
            this.finishRun('heu_deepsea_chief');
          } else {
            this.finishRun('heu_top_scholar');
          }
        } else {
          if (s.hair <= 20) this.finishRun('delay_bald_win');
          else this.finishRun('heu_delay_warrior');
        }
        return true;
      }

      // 通用学科毕业结局
      if (s.month <= config.NORMAL_MONTHS) {
        if (s.flags.rich_family && s.money >= 50000) this.finishRun('grad_rich_happy');
        else if (s.flags.ambition === 'industry') this.finishRun('grad_big_tech');
        else if (accStats.countA >= 1 || s.stats.INT >= 10) this.finishRun('grad_academia_star');
        else if (s.stats.SAN >= 8) this.finishRun('grad_civil_servant');
        else this.finishRun('grad_smooth');
      } else {
        if (accStats.countA >= 1) this.finishRun('delay_top_comeback');
        else if (s.hair <= 20) this.finishRun('delay_bald_win');
        else if (s.month >= 66) this.finishRun('delay_living_fossil');
        else this.finishRun('delay_safe_land');
      }
      return true;
    }

    stepMonth() {
      const s = this.state;
      if (!s || s.ended || s.activeChoice) return this.getSnapshot();

      s.month += 1;
      const cal = config.getCalendarInfo(s.month);
      s.calendarMonth = cal.calendarMonth;
      const disc = config.getDiscipline(s.disciplineId);

      // 每月基础收支（纯彩蛋，不扣血！）
      if (!cal.isDelayed) {
        const stipend = s.flags.heu_hardcore_group
          ? Math.max(1500, disc.monthlyStipend - 700)
          : disc.monthlyStipend;
        s.money = Math.round(s.money + stipend - 1650);
      } else {
        // 延毕后停发国家助学金，纯文字彩蛋记录
        s.money = Math.round(s.money - (cal.isPostSixYears ? 1400 : 800));
      }

      // 每月自然推进（硬核难度：4年按时毕业是稀缺成就，延毕是常态）
      const baseRes = 1.8 + s.stats.INT * 0.6;
      const baseThesis = s.month >= 26
        ? (0.65 + s.stats.INT * 0.14 + (s.flags.ambition === 'safe' ? 0.55 : 0))
        : (s.month >= 16 ? 0.3 : 0.1);

      s.researchProgress += Math.round(baseRes * (1 + (s.mods.researchRate || 0)));
      s.thesis = clamp(s.thesis + baseThesis * (1 + (s.mods.thesisRate || 0)), 0, 100);

      // 寒暑假（2月/8月）自然喘息回血
      if (cal.calendarMonth === 2 || cal.calendarMonth === 8) {
        if (s.stats.VIT < 9) s.stats.VIT += 1;
        if (s.stats.SAN < 9) s.stats.SAN += 1;
      }

      // 自然发量微衰减
      if (s.month % 3 === 0) {
        const drop = Math.max(1, Math.round((cal.isDelayed ? 3 : 2) * (1 - (s.mods.hairSave || 0))));
        s.hair = clamp(s.hair - drop, 0, 100);
      }

      // 延毕压力轻微磨心态
      if (cal.isDelayed && s.month % 6 === 0) {
        const sanDrop = s.mods.sanResist && this.rng() < s.mods.sanResist ? 0 : 1;
        if (sanDrop > 0) s.stats.SAN = Math.max(0, s.stats.SAN - sanDrop);
      }

      // 处理盲审复审倒计时
      if (s.blindReReviewPending) {
        s.blindWaitMonths -= 1;
        if (s.blindWaitMonths <= 0) {
          s.blindReReviewPending = false;
          const res = this.runHEUBlindReview();
          if (res.done || res.paused) return this.getSnapshot();
        }
      }

      // 处理失败重试节点 (开题/中期/预答辩/查重)
      if (s.pendingRetry && s.month >= s.pendingRetry.month) {
        const rType = s.pendingRetry.type;
        s.pendingRetry = null;
        if (rType === 'proposal') {
          this.triggerMilestone(disc.id === 'heu_name' ? 'ms_proposal_heu' : 'ms_proposal_common');
          return this.getSnapshot();
        }
        if (rType === 'midterm') {
          this.triggerMilestone(disc.id === 'heu_name' ? 'ms_midterm_heu' : 'ms_midterm_common');
          return this.getSnapshot();
        }
        if (rType === 'predefense') {
          this.triggerMilestone('ms_predefense_heu');
          return this.getSnapshot();
        }
        if (rType === 'plagiarism') {
          this.runHEUPlagiarismCheck();
          return this.getSnapshot();
        }
      }

      // 固定关键节点触发
      const fireOnce = (key, milestoneId) => {
        if (s.firedMilestones.has(key)) return false;
        s.firedMilestones.add(key);
        return this.triggerMilestone(milestoneId);
      };

      if (s.month === 1 && disc.id === 'heu_name') {
        fireOnce('campus', 'ms_campus_heu');
        return this.getSnapshot();
      }
      if (s.month === 2) {
        fireOnce('advisor', disc.id === 'heu_name' ? 'ms_advisor_heu' : 'ms_advisor_common');
        return this.getSnapshot();
      }
      if (s.month === 9) {
        fireOnce('topic', disc.id === 'heu_name' ? 'ms_topic_heu' : 'ms_topic_common');
        return this.getSnapshot();
      }
      if (s.month === 22 && !s.proposalPassed) {
        fireOnce('proposal', disc.id === 'heu_name' ? 'ms_proposal_heu' : 'ms_proposal_common');
        return this.getSnapshot();
      }
      if (s.month === 32) {
        fireOnce('y3', 'ms_y3_crossroads');
        return this.getSnapshot();
      }
      if (s.month === 35 && !s.midtermPassed) {
        fireOnce('midterm', disc.id === 'heu_name' ? 'ms_midterm_heu' : 'ms_midterm_common');
        return this.getSnapshot();
      }
      // 哈工程提前答辩通道
      if (disc.id === 'heu_name' && s.month === 36 && s.proposalExcellent && s.midtermExcellent && s.proposalPassedMonth && (s.month - s.proposalPassedMonth) >= 12) {
        const heu = paperSystem.checkHEUOutcomes(s.papers);
        if (heu.meetsEarly) {
          fireOnce('heu_early', 'ms_early_defense_heu');
          return this.getSnapshot();
        }
      }
      // 哈工程预答辩 -> 查重 -> 盲审全链路（条件具备后启动）
      if (disc.id === 'heu_name' && s.month >= 42 && !s.predefensePassed && !s.firedMilestones.has('predefense') && s.thesis >= 75 && paperSystem.meetsAcademicRequirement(s)) {
        fireOnce('predefense', 'ms_predefense_heu');
        return this.getSnapshot();
      }
      if (disc.id === 'heu_name' && s.predefensePassed && !s.plagiarismPassed && !s.pendingRetry) {
        this.runHEUPlagiarismCheck();
        return this.getSnapshot();
      }
      if (disc.id === 'heu_name' && s.plagiarismPassed && !s.blindPassed && !s.blindReReviewPending) {
        const bRes = this.runHEUBlindReview();
        if (bRes.done || bRes.paused) return this.getSnapshot();
      }
      if (s.month === 52) {
        fireOnce('delay_y5', 'ms_delay_y5');
        return this.getSnapshot();
      }
      if (s.month === 65) {
        fireOnce('delay_y6', 'ms_delay_y6');
        return this.getSnapshot();
      }
      if (s.month === 27 && this.rng() < 0.35) {
        fireOnce('ethics', 'ms_ethics_crisis');
        return this.getSnapshot();
      }
      // 随机穿插 2~3 个突发趣味抉择（避开固定节点月份）
      if (s.month === 15 && !s.firedMilestones.has('rand_early') && this.rng() < 0.72) {
        s.firedMilestones.add('rand_early');
        const pool = ['ms_rand_weekend_ppt', 'ms_rand_bbq_invite'];
        this.triggerMilestone(pool[Math.floor(this.rng() * pool.length)]);
        return this.getSnapshot();
      }
      if (s.month === 30 && !s.firedMilestones.has('rand_mid') && this.rng() < 0.72) {
        s.firedMilestones.add('rand_mid');
        const pool = ['ms_rand_coauthor_help', 'ms_rand_enterprise_rush'];
        this.triggerMilestone(pool[Math.floor(this.rng() * pool.length)]);
        return this.getSnapshot();
      }
      if (s.month === 40 && !s.firedMilestones.has('rand_late') && this.rng() < 0.65) {
        fireOnce('rand_late', 'ms_rand_intl_conf');
        return this.getSnapshot();
      }
      if (s.month === 58 && !s.firedMilestones.has('rand_delay') && this.rng() < 0.75) {
        fireOnce('rand_delay', 'ms_rand_delay_gig');
        return this.getSnapshot();
      }

      // 推进在投论文状态机
      const paperRes = paperSystem.advancePapers(s, this.rng);
      for (const pl of paperRes.logs) {
        this.pushLog({
          month: s.month,
          dateLabel: cal.display,
          type: pl.type,
          text: pl.text,
          tags: pl.tags
        });
      }
      if (paperRes.triggerReviewer2) {
        this.triggerMilestone('ms_reviewer2');
        return this.getSnapshot();
      }

      // 抽取本月文字事件
      const ev = this.pickMonthlyEvent();
      if (ev) {
        if (ev.unique) s.seenEvents.add(ev.id);
        s.eventCounts[ev.id] = (s.eventCounts[ev.id] || 0) + 1;
        s.cooldowns[ev.id] = s.month + Math.max(ev.cooldown || 0, 22);
        const text = this.resolveEventText(ev);
        const delta = ev.effect ? ev.effect(s) : (ev.delta || {});
        const tags = this.applyDelta(delta);
        this.pushLog({
          month: s.month,
          dateLabel: cal.display,
          type: 'event',
          text,
          tags
        });
      }

      // 延毕提示里程碑
      if (s.month === config.NORMAL_MONTHS + 1) {
        this.pushLog({
          month: s.month,
          dateLabel: cal.display,
          type: 'delay_banner',
          text: '⚠️ 4 年标准学制已届满，正式进入【延毕期】！停发国家助学金，每半年（哈工程按 3/6/12 月学位会）开放毕业审查。',
          tags: ['进入延毕']
        });
      }

      // 检查是否满足自动投稿
      this.maybeSubmitPaper();

      // 检查毕业或失败结局
      if (this.checkVitalEndings()) return this.getSnapshot();
      if (this.tryGraduation()) return this.getSnapshot();

      // 到达 96 个月（8年）超期清退
      if (s.month >= config.MAX_MONTHS) {
        this.finishRun('timeout_8years');
      }

      return this.getSnapshot();
    }

    finishRun(endingId) {
      const s = this.state;
      if (s.ended) return;
      s.ended = true;
      s.endingId = endingId;
      s.activeChoice = null;
      const ending = endingsMod.getEnding(endingId);
      this.pushLog({
        month: s.month,
        dateLabel: s.month > 0 ? config.formatMonth(s.month) : '结局',
        type: 'ending',
        text: `${ending.icon} 【结局达成：${ending.title}】${ending.epilogue}`,
        tags: [config.RARITY_META[ending.rarity].label]
      });
    }

    getSummary() {
      const s = this.state;
      if (!s) return null;
      const ending = endingsMod.getEnding(s.endingId || 'grad_smooth');
      const accStats = paperSystem.getAcceptedStats(s.papers);
      const score = Math.max(0, Math.round(
        ending.bonus +
        accStats.pubScore * 4.5 +
        s.stats.INT * 2 +
        s.hair * 0.25 +
        (s.month <= config.NORMAL_MONTHS && !ending.id.startsWith('burnout') && !ending.id.startsWith('san_') ? 22 : 0) -
        Math.max(0, s.month - config.NORMAL_MONTHS) * 0.45
      ));
      const gradeInfo = config.getGrade(score);

      return {
        ending,
        score,
        grade: gradeInfo.grade,
        gradeLabel: gradeInfo.label,
        gradeColor: gradeInfo.color,
        disciplineId: s.disciplineId,
        disciplineName: s.disciplineName,
        topic: s.topic,
        months: s.month,
        durationLabel: `${Math.floor(s.month / 12)}年${s.month % 12}个月`,
        dateLabel: s.month > 0 ? config.formatMonth(s.month) : '入学前夕',
        stats: { ...s.stats },
        hair: s.hair,
        money: s.money,
        advisor: s.advisor,
        thesis: Math.round(s.thesis),
        pubScore: accStats.pubScore,
        acceptedPapers: s.papers.filter((p) => p.status === 'accepted'),
        allPapers: [...s.papers],
        heuStats: s.heuStats,
        talents: [...s.talents],
        highlights: s.highlights.slice(0, 6)
      };
    }

    getSnapshot() {
      const s = this.state;
      if (!s) return null;
      return {
        disciplineId: s.disciplineId,
        disciplineName: s.disciplineName,
        month: s.month,
        dateLabel: s.month === 0 ? '博一 · 9月 (待启程)' : config.formatMonth(s.month),
        isDelayed: s.month > config.NORMAL_MONTHS,
        isPostSixYears: s.month > config.HEU_DORM_END_MONTH,
        stats: { ...s.stats },
        hair: Math.round(s.hair),
        advisor: Math.round(s.advisor),
        money: s.money,
        thesis: Math.round(s.thesis),
        researchProgress: Math.round(s.researchProgress),
        pubScore: s.pubScore,
        acceptedCount: s.acceptedCount,
        papers: s.papers.map((p) => ({ ...p })),
        heuStats: s.heuStats ? { ...s.heuStats } : null,
        topic: s.topic,
        talents: s.talents.map((t) => ({ id: t.id, name: t.name, rarity: t.rarity })),
        flags: { ...s.flags },
        activeChoice: s.activeChoice ? JSON.parse(JSON.stringify(s.activeChoice)) : null,
        ended: s.ended,
        endingId: s.endingId,
        logs: s.logs.slice(-160),
        summary: s.ended ? this.getSummary() : null
      };
    }
  }

  return {
    PhDSimulator,
    calcTotalPoints,
    randomAllocateStats,
    validateStats,
    drawTalents,
    mulberry32
  };
});
