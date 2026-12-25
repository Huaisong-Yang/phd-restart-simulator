import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');

const config = require(path.join(rootDir, 'src/data/config.js'));
const talentsMod = require(path.join(rootDir, 'src/data/talents.js'));
const eventsCommon = require(path.join(rootDir, 'src/data/events_common.js'));
const eventsDisc = require(path.join(rootDir, 'src/data/events_disciplines.js'));
const eventsHEU = require(path.join(rootDir, 'src/data/events_heu.js'));
const milestonesMod = require(path.join(rootDir, 'src/data/milestones.js'));
const endingsMod = require(path.join(rootDir, 'src/data/endings.js'));
const paperSystem = require(path.join(rootDir, 'src/engine/paperSystem.js'));
const simMod = require(path.join(rootDir, 'src/engine/simulator.js'));

test('Data integrity: unique IDs across talents, events, milestones, endings', () => {
  const checkUnique = (arr, name) => {
    const ids = new Set();
    for (const item of arr) {
      assert.ok(item.id, `${name} item missing id`);
      assert.ok(!ids.has(item.id), `Duplicate ${name} id: ${item.id}`);
      ids.add(item.id);
    }
  };
  checkUnique(talentsMod.TALENTS, 'talent');
  checkUnique([...eventsCommon, ...eventsDisc, ...eventsHEU], 'event');
  checkUnique(milestonesMod.MILESTONES, 'milestone');
  checkUnique(endingsMod.ENDINGS, 'ending');
  const allEvents = [...eventsCommon, ...eventsDisc, ...eventsHEU];
  assert.ok(talentsMod.TALENTS.length >= 50, 'Expected >= 50 talents');
  assert.ok(allEvents.length >= 260, `Expected >= 260 unique events, got ${allEvents.length}`);
  assert.ok(endingsMod.ENDINGS.length >= 26, 'Expected >= 26 endings');
});

test('HEU strictly contains NO CFD / Fluent / STAR-CCM+ / OpenFOAM references', () => {
  const forbidden = /\b(cfd|fluent|openfoam)\b|star-ccm\+/i;
  const heuEventsRaw = fs.readFileSync(path.join(rootDir, 'src/data/events_heu.js'), 'utf8');
  assert.ok(!forbidden.test(heuEventsRaw), 'events_heu.js must not contain CFD software names');

  for (const t of talentsMod.TALENTS.filter((x) => x.disciplines?.includes('heu_name'))) {
    assert.ok(!forbidden.test(`${t.name} ${t.desc}`), `HEU talent ${t.id} contains forbidden CFD term`);
  }
  for (const m of milestonesMod.MILESTONES.filter((x) => x.disciplines?.includes('heu_name'))) {
    const str = `${m.title} ${typeof m.desc === 'string' ? m.desc : ''} ${m.choices.map((c) => `${c.label} ${c.hint || ''}`).join(' ')}`;
    assert.ok(!forbidden.test(str), `HEU milestone ${m.id} contains forbidden CFD term`);
  }
  const heuDisc = config.getDiscipline('heu_name');
  assert.ok(heuDisc.isSpecial, 'HEU discipline should be marked special/easter egg');
  assert.equal(heuDisc.name, '哈工程船海');
  assert.ok(!forbidden.test(heuDisc.keywords.join(' ')), 'HEU keywords must not include CFD');
});

test('Zero 0824, 426, LabVIEW, Google Scholar, quick-HEU, and downstairs coffee shop refs; Scopus, 东华数采 & motto present', () => {
  const scanFiles = [path.join(rootDir, 'index.html')];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.js')) scanFiles.push(full);
    }
  };
  walk(path.join(rootDir, 'src'));

  for (const file of scanFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(rootDir, file);
    assert.ok(!content.includes('0824'), `Unexpected "0824" found in ${rel}`);
    assert.ok(!content.includes('426'), `Unexpected "426" found in ${rel}`);
    assert.ok(!/LabVIEW/i.test(content), `Unexpected "LabVIEW" found in ${rel}`);
    assert.ok(!/Google\s+Scholar/i.test(content), `Unexpected "Google Scholar" found in ${rel}`);
    assert.ok(!content.includes('楼下新开的咖啡店'), `Unexpected coffee shop ref found in ${rel}`);
    assert.ok(!content.includes('btn-quick-heu'), `Unexpected "btn-quick-heu" found in ${rel}`);
  }

  const commonRaw = fs.readFileSync(path.join(rootDir, 'src/data/events_common.js'), 'utf8');
  assert.ok(commonRaw.includes('Scopus'), 'events_common.js must mention Scopus');

  const heuRaw = fs.readFileSync(path.join(rootDir, 'src/data/events_heu.js'), 'utf8');
  assert.ok(heuRaw.includes('东华数采'), 'events_heu.js must mention 东华数采');
  assert.ok(heuRaw.includes('大学至真') && heuRaw.includes('大工至善'), 'events_heu.js must include school motto 大学至真，大工至善');

  const rendererRaw = fs.readFileSync(path.join(rootDir, 'src/ui/renderer.js'), 'utf8');
  assert.ok(rendererRaw.includes('你想好了吗？'), 'renderer.js must include discipline confirm modal');
});

test('HEU M1 campus choice & Harbin hidden canteen gating', () => {
  const sim = new simMod.PhDSimulator({ seed: 2026 });
  sim.startRun({ disciplineId: 'heu_name', talentIds: [], stats: { INT: 5, VIT: 5, SAN: 5, LUK: 5 } });
  sim.stepMonth(); // M1
  assert.equal(sim.state.month, 1);
  assert.ok(sim.state.activeChoice, 'Expected M1 campus choice');
  assert.equal(sim.state.activeChoice.milestoneId, 'ms_campus_heu');

  sim.resolveChoice(0); // 烟台研究院
  assert.equal(sim.state.flags.heu_campus, 'yantai');
  assert.equal(sim.state.flags.heu_office, '行知楼');
  assert.ok(!sim.state.flags.visited_harbin_lab, 'visited_harbin_lab should be falsy initially for Yantai');

  const findEv = (id) => eventsHEU.find((e) => e.id === id);
  for (const hid of ['heu_tianmei_noodle', 'heu_damei_zhimei_beef', 'heu_xiaomei_quick']) {
    const ev = findEv(hid);
    assert.ok(ev, `Missing Harbin canteen event ${hid}`);
    assert.equal(ev.condition(sim.state), false, `${hid} must be locked for Yantai before visiting Harbin lab`);
  }
  for (const yid of ['heu_yt_hyg_bbq', 'heu_yt_hyg_chicken', 'heu_yt_hyg_noodle3', 'heu_yt_hyg_malatang', 'heu_yt_hyg_combo', 'heu_yt_dorm_water', 'heu_yt_dorm_washer', 'heu_yt_xingzhi']) {
    const ev = findEv(yid);
    assert.ok(ev, `Missing Yantai event ${yid}`);
    assert.equal(ev.condition(sim.state), true, `${yid} must be eligible for Yantai campus`);
  }

  sim.state.flags.visited_harbin_lab = true;
  for (const hid of ['heu_tianmei_noodle', 'heu_damei_zhimei_beef', 'heu_xiaomei_quick']) {
    assert.equal(findEv(hid).condition(sim.state), true, `${hid} must unlock after visiting Harbin lab`);
  }
});

test('Attribute allocation validation & randomization respects fixed 20 points', () => {
  const baseTotal = simMod.calcTotalPoints([]);
  assert.equal(baseTotal, 20);

  const bonusTotal = simMod.calcTotalPoints(['academic_genius', 'bonus_point']);
  assert.equal(bonusTotal, 25);

  const rng = simMod.mulberry32(42);
  for (let i = 0; i < 20; i++) {
    const stats = simMod.randomAllocateStats(20, rng);
    assert.equal(simMod.validateStats(stats, 20).ok, true);
  }
  assert.equal(simMod.validateStats({ INT: 6, VIT: 6, SAN: 6, LUK: 6 }, 20).ok, false);
  assert.equal(simMod.validateStats({ INT: 11, VIT: 3, SAN: 3, LUK: 3 }, 20).ok, false);
});

test('HEU 2025 graduation outcome rules (1A, 2B, 1B+2C, early 1A+1B/3B, ESI upgrade, Article 8)', () => {
  const mk = (tier, extra = {}) => ({ status: 'accepted', tier, pubValue: tier === 'A' ? 8 : tier === 'B' ? 5 : 2.5, ...extra });

  assert.equal(paperSystem.checkHEUOutcomes([mk('C'), mk('C'), mk('C')]).meetsNormal, false, '3C without B/A must NOT pass');
  assert.equal(paperSystem.checkHEUOutcomes([mk('B')]).meetsNormal, false, '1B alone must NOT pass');
  assert.equal(paperSystem.checkHEUOutcomes([mk('A')]).meetsNormal, true, '1A must pass normal');
  assert.equal(paperSystem.checkHEUOutcomes([mk('B'), mk('B')]).meetsNormal, true, '2B must pass normal');
  assert.equal(paperSystem.checkHEUOutcomes([mk('B'), mk('C'), mk('C')]).meetsNormal, true, '1B+2C must pass normal');
  assert.equal(paperSystem.checkHEUOutcomes([mk('B'), mk('C')]).meetsNormal, false, '1B+1C must NOT pass');

  assert.equal(paperSystem.checkHEUOutcomes([mk('A')]).meetsEarly, false, '1A alone must NOT pass early');
  assert.equal(paperSystem.checkHEUOutcomes([mk('A'), mk('B')]).meetsEarly, true, '1A+1B must pass early');
  assert.equal(paperSystem.checkHEUOutcomes([mk('B'), mk('B'), mk('B')]).meetsEarly, true, '3B must pass early');
  assert.equal(paperSystem.checkHEUOutcomes([mk('A', { esiDouble: true })]).meetsEarly, true, 'ESI A paper counts as 1A+1B');

  assert.equal(paperSystem.checkHEUOutcomes([mk('C')], { article8Ready: true }).meetsArticle8, true, 'Article 8 passes with >=1 C + flag');
  assert.equal(paperSystem.checkHEUOutcomes([mk('C')], { article8Ready: false }).meetsArticle8, false);
});

test('HEU 3-reviewer blind review matrix handles all 7 official cases', () => {
  const newSim = () => {
    const s = new simMod.PhDSimulator({ seed: 123 });
    s.startRun({ disciplineId: 'heu_name', talentIds: [], stats: { INT: 5, VIT: 5, SAN: 5, LUK: 5 } });
    return s;
  };

  let s = newSim();
  assert.equal(s.applyHEUBlindMatrix(['A', 'B', 'A']).passed, true);
  assert.equal(s.state.blindPassed, true);

  s = newSim();
  const r1c = s.applyHEUBlindMatrix(['A', 'B', 'C']);
  assert.equal(r1c.paused, true);
  assert.equal(r1c.caseType, 2);
  assert.equal(s.state.activeChoice.milestoneId, 'ms_blind_1c_heu');

  s = newSim();
  const r2c = s.applyHEUBlindMatrix(['B', 'C', 'C']);
  assert.equal(r2c.caseType, 3);
  assert.equal(s.state.blindWaitMonths, 3);

  s = newSim();
  const r1d = s.applyHEUBlindMatrix(['A', 'B', 'D']);
  assert.equal(r1d.paused, true);
  assert.equal(r1d.caseType, 4);
  assert.equal(s.state.activeChoice.milestoneId, 'ms_blind_1d_heu');

  s = newSim();
  const r3c = s.applyHEUBlindMatrix(['C', 'C', 'C']);
  assert.equal(r3c.caseType, 5);
  assert.equal(s.state.blindWaitMonths, 6);

  s = newSim();
  const rdc = s.applyHEUBlindMatrix(['A', 'C', 'D']);
  assert.equal(rdc.caseType, 6);
  assert.equal(s.state.blindWaitMonths, 6);

  s = newSim();
  const r3d = s.applyHEUBlindMatrix(['D', 'D', 'D']);
  assert.equal(r3d.done, true);
  assert.equal(s.state.ended, true);
  assert.equal(s.state.endingId, 'heu_blind_ddd');
});

test('Economy safety invariant: negative money never harms VIT/SAN or ends the run', () => {
  const s = new simMod.PhDSimulator({ seed: 99 });
  s.startRun({ disciplineId: 'heu_name', talentIds: [], stats: { INT: 5, VIT: 5, SAN: 5, LUK: 5 } });
  const beforeVit = s.state.stats.VIT;
  const beforeSan = s.state.stats.SAN;
  s.applyDelta({ money: -99999 });
  assert.ok(s.state.money < 0);
  assert.equal(s.state.stats.VIT, beforeVit);
  assert.equal(s.state.stats.SAN, beforeSan);
  assert.equal(s.checkVitalEndings(), false);
  assert.equal(s.state.ended, false);
});

test('Anti-repetition check: 50 HEU runs keep duplicate event rate < 2% and paper log dup < 5%', () => {
  let dupEventRateSum = 0;
  let dupPaperRateSum = 0;
  let totalEvents = 0;
  const globalSeen = new Set();

  for (let i = 0; i < 50; i++) {
    const sim = new simMod.PhDSimulator({ seed: 5000 + i });
    sim.startRun({
      disciplineId: 'heu_name',
      talentIds: ['haiyunge_foodie', 'hydro_god', 'cyber_ladder_master'],
      stats: { INT: 6, VIT: 6, SAN: 5, LUK: 3 }
    });
    let g = 0;
    while (!sim.state.ended && g < 150) {
      g++;
      if (sim.state.activeChoice) sim.resolveChoice(0);
      else sim.stepMonth();
    }
    const evLogs = sim.state.logs.filter((l) => l.type === 'event');
    evLogs.forEach((l) => globalSeen.add(l.text));
    totalEvents += evLogs.length;
    if (evLogs.length) {
      const uniq = new Set(evLogs.map((l) => l.text)).size;
      dupEventRateSum += (evLogs.length - uniq) / evLogs.length;
    }
    const pLogs = sim.state.logs.filter((l) => l.type.startsWith('paper_'));
    if (pLogs.length) {
      const pUniq = new Set(pLogs.map((l) => l.text)).size;
      dupPaperRateSum += (pLogs.length - pUniq) / pLogs.length;
    }
  }

  const avgDupEvent = dupEventRateSum / 50;
  const avgDupPaper = dupPaperRateSum / 50;
  console.log(`\n=== Anti-Repetition Report (50 HEU runs) ===`);
  console.log(`Event count in pool: ${eventsCommon.length} common + ${eventsDisc.length} disc + ${eventsHEU.length} HEU = ${eventsCommon.length + eventsDisc.length + eventsHEU.length}`);
  console.log(`Distinct event texts seen across 50 runs: ${globalSeen.size} (total fired: ${totalEvents})`);
  console.log(`Avg per-run exact-dup event rate: ${(avgDupEvent * 100).toFixed(2)}% [Target: < 2.0%]`);
  console.log(`Avg per-run exact-dup paper log rate: ${(avgDupPaper * 100).toFixed(2)}% [Target: < 5.0%]`);

  assert.ok(avgDupEvent < 0.02, `Avg duplicate event rate ${(avgDupEvent * 100).toFixed(2)}% >= 2.0%`);
  assert.ok(avgDupPaper < 0.05, `Avg duplicate paper log rate ${(avgDupPaper * 100).toFixed(2)}% >= 5.0%`);
});

test('1000-run Monte Carlo balance test (地狱硬核写实: 4y grad ~15%-26%)', () => {
  const rng = simMod.mulberry32(20261225);
  const disciplines = config.DISCIPLINES.map((d) => d.id);
  const totalRuns = 1000;
  let onTimeGrad = 0;
  let delayedGrad = 0;
  let otherEnd = 0;
  const perDisc = {};
  const endingCounts = {};

  for (const id of disciplines) {
    perDisc[id] = { total: 0, onTime: 0, delayed: 0, other: 0 };
  }

  for (let i = 0; i < totalRuns; i++) {
    const discId = disciplines[i % disciplines.length];
    const pool = simMod.drawTalents(discId, null, rng);
    const chosenTalents = pool.slice(0, 3).map((t) => t.id);
    const pts = simMod.calcTotalPoints(chosenTalents);
    const stats = simMod.randomAllocateStats(pts, rng);

    const sim = new simMod.PhDSimulator({ seed: 10000 + i });
    sim.startRun({ disciplineId: discId, talentIds: chosenTalents, stats });

    let guard = 0;
    while (!sim.state.ended && guard < 160) {
      guard++;
      if (sim.state.activeChoice) {
        const cCount = sim.state.activeChoice.choices.length;
        // 避免随机大面积选学术不端导致失真，常规随机抉择
        let idx = Math.floor(rng() * cCount);
        if (sim.state.activeChoice.milestoneId === 'ms_ethics_crisis' && rng() < 0.85) idx = 0;
        if (sim.state.activeChoice.milestoneId === 'ms_delay_y5' && sim.state.activeChoice.choices[idx]?.id === 'quit_startup' && rng() < 0.7) idx = 0;
        sim.resolveChoice(idx);
      } else {
        sim.stepMonth();
      }
      assert.ok(!Number.isNaN(sim.state.stats.INT), 'INT became NaN');
      assert.ok(!Number.isNaN(sim.state.stats.VIT), 'VIT became NaN');
      assert.ok(!Number.isNaN(sim.state.stats.SAN), 'SAN became NaN');
      assert.ok(!Number.isNaN(sim.state.thesis), 'thesis became NaN');
    }

    assert.equal(sim.state.ended, true, `Run ${i} (${discId}) did not terminate cleanly`);
    const summary = sim.getSummary();
    const eCat = summary.ending.category;
    endingCounts[summary.ending.id] = (endingCounts[summary.ending.id] || 0) + 1;
    perDisc[discId].total++;

    const isGrad = (eCat === 'grad' || eCat === 'delay_grad' || eCat === 'heu_grad' || summary.ending.id === 'nobel_turing' || summary.ending.id === 'early8_saint_ending' || summary.ending.id === 'bili_star');
    if (isGrad && summary.months <= 48) {
      onTimeGrad++;
      perDisc[discId].onTime++;
    } else if (isGrad && summary.months > 48) {
      delayedGrad++;
      perDisc[discId].delayed++;
    } else {
      otherEnd++;
      perDisc[discId].other++;
    }
  }

  const onTimeRate = onTimeGrad / totalRuns;
  const delayedRate = delayedGrad / totalRuns;
  const otherRate = otherEnd / totalRuns;

  console.log('\n=== Monte Carlo 1000-Run Balance Report ===');
  console.log(`On-time Grad (<=48m): ${onTimeGrad} (${(onTimeRate * 100).toFixed(1)}%) [Target: 15%-26%]`);
  console.log(`Delayed Grad (49-96m): ${delayedGrad} (${(delayedRate * 100).toFixed(1)}%) [Target: 30%-50%]`);
  console.log(`Dropout / Special: ${otherEnd} (${(otherRate * 100).toFixed(1)}%) [Target: 25%-45%]`);
  console.log('Per discipline:');
  for (const [id, v] of Object.entries(perDisc)) {
    console.log(`  ${id.padEnd(11)} onTime=${((v.onTime / v.total) * 100).toFixed(1)}%  delayed=${((v.delayed / v.total) * 100).toFixed(1)}%  other=${((v.other / v.total) * 100).toFixed(1)}%`);
  }

  assert.ok(onTimeRate >= 0.15 && onTimeRate <= 0.26, `On-time rate ${(onTimeRate * 100).toFixed(1)}% outside 15%-26%`);
  assert.ok(delayedRate >= 0.30 && delayedRate <= 0.50, `Delayed rate ${(delayedRate * 100).toFixed(1)}% outside 30%-50%`);
  assert.ok(otherRate >= 0.25 && otherRate <= 0.45, `Other rate ${(otherRate * 100).toFixed(1)}% outside 25%-45%`);
});
