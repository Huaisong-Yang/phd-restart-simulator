(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('../data/config.js'));
  } else {
    root.PhDSim = root.PhDSim || {};
    root.PhDSim.paperSystem = factory(root.PhDSim.config);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (config) {
  'use strict';

  const PAPER_TOPICS = {
    cs: ['多模态大模型对齐机制研究', '低比特量化推理加速方法', '复杂时序异常检测框架', '具身智能策略泛化优化', '轻量级视觉表征蒸馏网络'],
    biochem: ['单原子催化剂界面电子调控', '全固态电解质枝晶抑制机制', '微环境响应纳米递送体系', '生物基复合膜分离性能增强', '光热协同催化降解动力学'],
    eng: ['多场耦合疲劳寿命预测模型', '工业机器人柔性抑振控制', '复杂构件残余应力演化解耦', '装备数字孪生故障预警算法', '轻质结构抗冲击拓扑优化'],
    humanities: ['算法治理与零工时间政治研究', '数字公共服务下沉机制考察', '近世海域贸易文献谱系考释', '生成式AI语境下版权法理重构', '基层组织协同治理的田野反思'],
    heu_name: [
      '垂直轴浮式风机气动-浮体耦合响应研究',
      '超深水半潜平台系泊截断等效设计方法',
      '恶劣海况下悬链线系泊动力响应与疲劳评估',
      '平台-系泊系统多目标联合优化算法研究',
      '基于代理模型的系泊张力实时监测与断缆预警',
      '张力腿/浮式风机混合系泊静动态特性分析'
    ]
  };

  function pick(arr, rng) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function nextTierDown(tier) {
    if (tier === 'A') return 'B';
    if (tier === 'B') return 'C';
    if (tier === 'C') return 'D';
    return 'D';
  }

  function chooseTargetTier(state, rng) {
    const disc = config.getDiscipline(state.disciplineId);
    const intScore = state.stats.INT;
    const ambition = state.flags.ambition;

    let pA = 0.05 + Math.max(0, intScore - 6) * 0.02 + (ambition === 'academia' ? 0.06 : 0);
    let pB = 0.34 + Math.max(0, intScore - 5) * 0.025;
    let pC = 0.42;

    if (state.flags.low_tier_rush) {
      pA *= 0.35;
      pB = 0.38;
      pC = 0.50;
    }

    if (disc.id === 'heu_name') {
      // 船海主战 B 刊（OE/MS/Energy/AE），A 刊（JFM/RSER/JCP）难度极高
      const r = rng();
      if (r < pA * 0.7) return 'A';
      if (r < pA * 0.7 + pB) return 'B';
      return 'C';
    }

    const r = rng();
    if (r < pA) return 'A';
    if (r < pA + pB) return 'B';
    if (r < pA + pB + pC) return 'C';
    return 'D';
  }

  function createPaper(state, rng, forcedTier) {
    const disc = config.getDiscipline(state.disciplineId);
    const tier = forcedTier || chooseTargetTier(state, rng);
    const tierMeta = disc.tiers[tier] || disc.tiers.C;
    const venue = pick(tierMeta.venues, rng);
    const topics = PAPER_TOPICS[disc.id] || PAPER_TOPICS.eng;
    const baseTitle = pick(topics, rng);
    const serial = state.papers.length + 1;

    return {
      id: `p_${state.month}_${serial}`,
      title: `${baseTitle} (#${serial})`,
      tier,
      originalTier: tier,
      venue,
      pubValue: tierMeta.pub,
      status: 'under_review', // under_review | major_rev | minor_rev | accepted | rejected
      monthsInReview: 0,
      reviewDuration: tier === 'A' ? (4 + Math.floor(rng() * 3)) : (tier === 'B' ? (3 + Math.floor(rng() * 3)) : (2 + Math.floor(rng() * 2))),
      quality: 0.42 + (state.stats.INT * 0.032) + (state.stats.LUK * 0.015) + (state.mods.acceptBonus || 0) - (tier === 'A' ? 0.2 : tier === 'B' ? 0.07 : 0),
      esiUpgraded: false,
      esiDouble: false,
      revisionBoost: 0,
      submittedMonth: state.month,
      acceptedMonth: null
    };
  }

  function getAcceptedStats(papers) {
    let pubScore = 0;
    let countA = 0;
    let countB = 0;
    let countC = 0;
    let countD = 0;
    let acceptedCount = 0;

    for (const p of papers) {
      if (p.status !== 'accepted') continue;
      acceptedCount++;
      pubScore += p.pubValue || 0;
      if (p.tier === 'A') {
        countA += 1;
        // 哈工程细则注：A类期刊成为高被引/热点，可按一篇A刊+一篇B刊使用！
        if (p.esiDouble) countB += 1;
      } else if (p.tier === 'B') {
        countB += 1;
      } else if (p.tier === 'C') {
        countC += 1;
      } else {
        countD += 1;
      }
    }

    return { acceptedCount, pubScore, countA, countB, countC, countD };
  }

  // 严格复刻《哈工程船舶工程学院博士研究生申请学位创新性成果要求（2025版）》
  function checkHEUOutcomes(papers, opts) {
    const s = getAcceptedStats(papers);
    const hasAtLeastOneBOrA = (s.countA + s.countB) >= 1;

    // 正常学制（达到4年）：至少1篇B及以上，且满足 1A OR 2B OR 1B+2C
    const meetsNormal = hasAtLeastOneBOrA && (
      s.countA >= 1 ||
      s.countB >= 2 ||
      (s.countB >= 1 && s.countC >= 2)
    );

    // 提前毕业（未达4年）：至少1篇B及以上，且满足 1A+1B OR 3B
    // （注：若只有2A无B，按“A可降级替代B”视为满足1A+1B）
    const meetsEarly = hasAtLeastOneBOrA && (
      (s.countA >= 1 && (s.countB >= 1 || s.countA >= 2)) ||
      s.countB >= 3
    );

    // 第八条破格推荐：至少1篇C及以上 + 高论文水平/导师推荐标记
    const meetsArticle8 = Boolean(
      opts && opts.article8Ready && (s.countA + s.countB + s.countC >= 1)
    );

    return {
      ...s,
      hasAtLeastOneBOrA,
      meetsNormal,
      meetsEarly,
      meetsArticle8,
      qualifyingTotal: s.countA * 2 + s.countB + Math.floor(s.countC / 2)
    };
  }

  function meetsAcademicRequirement(state) {
    const disc = config.getDiscipline(state.disciplineId);
    if (disc.id === 'heu_name') {
      const check = checkHEUOutcomes(state.papers, { article8Ready: state.flags.heu_article8_ready });
      return check.meetsNormal || check.meetsArticle8;
    }

    const s = getAcceptedStats(state.papers);
    if (disc.id === 'biochem') {
      return s.pubScore >= disc.gradPubReq && (s.countA + s.countB >= 1);
    }
    return s.pubScore >= disc.gradPubReq;
  }

  function advancePapers(state, rng) {
    const logs = [];
    const disc = config.getDiscipline(state.disciplineId);
    let triggerReviewer2 = false;

    for (const p of state.papers) {
      if (p.status === 'accepted' || p.status === 'rejected') continue;
      p.monthsInReview += 1;

      if (p.status === 'under_review' && p.monthsInReview >= p.reviewDuration) {
        const effQuality = Math.max(0.08, Math.min(0.92, p.quality + p.revisionBoost));
        const r = rng();
        if (r < effQuality * 0.35) {
          p.status = 'accepted';
          p.acceptedMonth = state.month;
          // 小概率 ESI 高被引晋升
          if (disc.id === 'heu_name' && (state.mods.esiChance || 0) > 0 && rng() < state.mods.esiChance * 0.45) {
            if (p.tier === 'C') {
              p.esiUpgraded = true;
              p.tier = 'B';
              p.pubValue = 5;
            } else if (p.tier === 'B') {
              p.esiUpgraded = true;
              p.tier = 'A';
              p.pubValue = 8;
            } else if (p.tier === 'A') {
              p.esiUpgraded = true;
              p.esiDouble = true;
            }
            logs.push({
              type: 'paper_accept',
              text: `🎉 论文《${p.venue}》[${p.tier}类] 录用，且同步冲上 **ESI 高被引**（跨级认定）！`,
              tags: [`录用·${p.tier}类`, 'ESI高被引']
            });
          } else {
            logs.push({
              type: 'paper_accept',
              text: `🎉 好消息！投稿至《${p.venue}》[${p.tier}类] 的论文正式 Accept 录用！`,
              tags: [`录用·${p.venue}`]
            });
          }
        } else if (r < effQuality * 0.35 + 0.19) {
          p.status = 'minor_rev';
          p.monthsInReview = 0;
          p.reviewDuration = 1;
          p.revisionBoost += 0.32;
          logs.push({
            type: 'paper_rev',
            text: `《${p.venue}》返回 Minor Revision（小修），审稿人对整体工作非常认可！`,
            tags: ['小修']
          });
        } else if (r < effQuality * 0.35 + 0.52) {
          p.status = 'major_rev';
          p.monthsInReview = 0;
          p.reviewDuration = 2;
          p.revisionBoost += 0.14;
          if (!state.flags.seen_reviewer2) {
            state.flags.seen_reviewer2 = true;
            triggerReviewer2 = true;
            state.activeReviewPaperId = p.id;
          }
          logs.push({
            type: 'paper_rev',
            text: `⚠️ 《${p.venue}》返回 Major Revision（大修），Reviewer #2 留下一长串密密麻麻的修改意见。`,
            tags: ['大修', 'SAN-1']
          });
          state.stats.SAN = Math.max(0, state.stats.SAN - (state.mods.sanResist && rng() < state.mods.sanResist ? 0 : 1));
        } else {
          p.status = 'rejected';
          logs.push({
            type: 'paper_reject',
            text: `💔 扎心了！投稿至《${p.venue}》[${p.tier}类] 的稿件遗憾 Reject（拒稿）。擦干眼泪准备转投！`,
            tags: ['拒稿', 'SAN-1']
          });
          state.stats.SAN = Math.max(0, state.stats.SAN - (state.mods.sanResist && rng() < state.mods.sanResist ? 0 : 1));
          // 55% 概率自动降档重投，保持流水线不断
          if (rng() < 0.72) {
            const newTier = nextTierDown(p.tier);
            if (newTier !== 'D' || disc.id !== 'heu_name') {
              const resub = createPaper(state, rng, newTier === 'D' && disc.id === 'heu_name' ? 'C' : newTier);
              resub.quality = Math.min(0.92, p.quality + 0.1);
              state.papers.push(resub);
              logs.push({
                type: 'paper_submit',
                text: `你连夜调整格式，将稿件转投至《${resub.venue}》[${resub.tier}类]。`,
                tags: [`转投·${resub.tier}类`]
              });
            }
          }
        }
      } else if (p.status === 'minor_rev' && p.monthsInReview >= p.reviewDuration) {
        p.status = 'accepted';
        p.acceptedMonth = state.month;
        logs.push({
          type: 'paper_accept',
          text: `🎉 小修顺利返回，《${p.venue}》[${p.tier}类] 正式录用！`,
          tags: [`录用·${p.tier}类`]
        });
      } else if (p.status === 'major_rev' && p.monthsInReview >= p.reviewDuration) {
        const passP = Math.min(0.95, Math.max(0.25, 0.56 + p.revisionBoost + (state.mods.revisionBonus || 0) + state.stats.INT * 0.02));
        if (rng() < passP) {
          p.status = 'accepted';
          p.acceptedMonth = state.month;
          logs.push({
            type: 'paper_accept',
            text: `🎉 历经大修脱胎换骨，《${p.venue}》[${p.tier}类] 正式录用！`,
            tags: [`录用·${p.tier}类`]
          });
        } else {
          p.status = 'rejected';
          logs.push({
            type: 'paper_reject',
            text: `💔 大修返稿后仍被 Reviewer #2 死磕拒稿，《${p.venue}》退稿处理。`,
            tags: ['大修被拒']
          });
          const newTier = nextTierDown(p.tier);
          const resub = createPaper(state, rng, newTier === 'D' && disc.id === 'heu_name' ? 'C' : newTier);
          resub.quality = Math.min(0.92, p.quality + 0.14);
          state.papers.push(resub);
        }
      }
    }

    // 同步汇总数值
    const stats = getAcceptedStats(state.papers);
    state.pubScore = stats.pubScore;
    state.acceptedCount = stats.acceptedCount;
    if (disc.id === 'heu_name') {
      const heu = checkHEUOutcomes(state.papers, { article8Ready: state.flags.heu_article8_ready });
      state.heuStats = heu;
      state.heuQualifyingCount = heu.countA * 2 + heu.countB + (heu.countC >= 2 ? 1 : 0);
    }

    return { logs, triggerReviewer2 };
  }

  return {
    createPaper,
    getAcceptedStats,
    checkHEUOutcomes,
    meetsAcademicRequirement,
    advancePapers
  };
});
