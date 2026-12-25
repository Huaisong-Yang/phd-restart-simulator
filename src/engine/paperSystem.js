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

  const PAPER_TEMPLATES = {
    accept: [
      (p) => `🎉 好消息！投稿至《${p.venue}》[${p.tier}类] 的论文正式 Accept 录用！`,
      (p) => `🎉 凌晨邮件弹出“Decision: Accept”！《${p.venue}》[${p.tier}类] 稳稳拿下，今晚值得加个鸡腿。`,
      (p) => `🎉 历经漫长等待，《${p.venue}》[${p.tier}类] 终于绿灯放行！你忍不住截图发了个小分组朋友圈。`,
      (p) => `🎉 主编大笔一挥录用！《${p.venue}》[${p.tier}类] 正式落袋，毕业进度条喜提一大截。`,
      (p) => `🎉 奇迹降临！《${p.venue}》[${p.tier}类] 两位审稿人一致放行，连编辑部都夸图表清晰。`,
      (p) => `🎉 查了十遍不是诈骗邮件！《${p.venue}》[${p.tier}类] 确认正式 Accept，赶紧转给导师报喜。`
    ],
    acceptEsi: [
      (p) => `🎉 论文《${p.venue}》[${p.tier}类] 录用，且同步冲上 **ESI 高被引**（跨级认定）！`,
      (p) => `🎉 双喜临门！《${p.venue}》[${p.tier}类] 不仅录用还入选 **ESI 高被引**，成果直接跨级升级！`,
      (p) => `🎉 科研爆种！《${p.venue}》[${p.tier}类] 刚见刊引用曲线就一路飙升，喜提 **ESI 高被引** 跳级！`,
      (p) => `🎉 锦鲤附体！《${p.venue}》[${p.tier}类] 成为领域热点冲上 **ESI 高被引**，学院细则红利吃满！`,
      (p) => `🎉 不可思议！你的《${p.venue}》[${p.tier}类] 被海内外团队疯狂引用，直接触发 **ESI 高被引** 认定！`,
      (p) => `🎉 导师看完 Scopus 引用数据笑得合不拢嘴：《${p.venue}》[${p.tier}类] 正式晋升 **ESI 高被引**！`
    ],
    minorRev: [
      (p) => `《${p.venue}》返回 Minor Revision（小修），审稿人对整体工作非常认可！`,
      (p) => `稳了大半！《${p.venue}》给出小修意见，基本只是改几处表述和图表字号。`,
      (p) => `《${p.venue}》状态变为 Minor Revision，审稿人甚至夸了你的方法“novel and practical”。`,
      (p) => `收到《${p.venue}》小修通知：补充两句讨论、统一参考文献格式即可，胜利近在眼前！`,
      (p) => `《${p.venue}》小修！你长舒一口气，连夜把审稿人挑出的三个标点符号改得像艺术品。`,
      (p) => `审稿意见意外温柔：《${p.venue}》给予小修，离正式 Accept 只差临门一脚！`
    ],
    majorRev: [
      (p) => `⚠️ 《${p.venue}》返回 Major Revision（大修），Reviewer #2 留下一长串密密麻麻的修改意见。`,
      (p) => `⚠️ 《${p.venue}》大修！Reviewer #1 热情点赞，Reviewer #2 却要求你补充三组全新对比算例。`,
      (p) => `⚠️ 邮箱弹出《${p.venue}》Major Revision，附件里足足 12 条意见，第一条就质疑核心假设。`,
      (p) => `⚠️ 《${p.venue}》进入大修关卡：审稿人说“数据有趣，但机理分析请再深入一点”。`,
      (p) => `⚠️ 喜忧参半！《${p.venue}》没拒你而是给了大修，接下来一个月要和 Response Letter 死磕了。`,
      (p) => `⚠️ 《${p.venue}》发来大修通知，最后一行熟悉地写着：“Please ask a native speaker to polish.”`
    ],
    reject: [
      (p) => `💔 扎心了！投稿至《${p.venue}》[${p.tier}类] 的稿件遗憾 Reject（拒稿）。擦干眼泪准备转投！`,
      (p) => `💔 《${p.venue}》[${p.tier}类] 主编发来礼貌模板：“We regret to inform you...” 心态小崩。`,
      (p) => `💔 一觉醒来收到《${p.venue}》[${p.tier}类] 拒稿信，审稿人觉得创新性还差一口气。`,
      (p) => `💔 《${p.venue}》[${p.tier}类] 遗憾退稿！好消息是给了几条挺中肯的建议，正好改完转投。`,
      (p) => `💔 惨遭《${p.venue}》[${p.tier}类] Reject，理由是“outside the scope of this journal”。`,
      (p) => `💔 等了这么久，《${p.venue}》[${p.tier}类] 还是发来了拒信。你深呼吸三秒，打开下一家投稿系统。`
    ],
    resub: [
      (p) => `你连夜调整格式，将稿件转投至《${p.venue}》[${p.tier}类]。`,
      (p) => `不服输！连夜重排双栏模板并补了一张对比图，火速改投《${p.venue}》[${p.tier}类]。`,
      (p) => `顺着审稿意见小修一番，你果断转战《${p.venue}》[${p.tier}类]，重新排队等待命运开奖。`,
      (p) => `调整好心态重新出发，把被拒稿件降档改投《${p.venue}》[${p.tier}类]，求主编高抬贵手！`,
      (p) => `换个封面信、换个期刊模板，你的论文再次踏上《${p.venue}》[${p.tier}类] 的外审征途。`,
      (p) => `深夜两点按下 Submit，《${p.venue}》[${p.tier}类] 投稿成功——希望这次遇上天使审稿人。`
    ],
    minorAccept: [
      (p) => `🎉 小修顺利返回，《${p.venue}》[${p.tier}类] 正式录用！`,
      (p) => `🎉 小修稿件仅过十天即获编辑拍板，《${p.venue}》[${p.tier}类] 圆满 Accept！`,
      (p) => `🎉 修改说明赢得满分好评，《${p.venue}》[${p.tier}类] 正式通知接收！`,
      (p) => `🎉 《${p.venue}》[${p.tier}类] 小修通过！你终于把悬了半年的心放回了肚子里。`,
      (p) => `🎉 清早刷邮箱迎来大惊喜：《${p.venue}》[${p.tier}类] 确认录用，即将进入校样阶段！`,
      (p) => `🎉 毫无悬念！小修返稿直接被《${p.venue}》[${p.tier}类] 接受，成果墙再添一员。`
    ],
    majorAccept: [
      (p) => `🎉 历经大修脱胎换骨，《${p.venue}》[${p.tier}类] 正式录用！`,
      (p) => `🎉 二审终于过关！连挑剔的 Reviewer #2 都被你的万字 Rebuttal 折服，《${p.venue}》[${p.tier}类] 录用！`,
      (p) => `🎉 爆肝补完的算例没有白费，《${p.venue}》[${p.tier}类] 正式发来 Accept 贺信！`,
      (p) => `🎉 《${p.venue}》[${p.tier}类] 大修逆风翻盘成功！这一刻所有的熬夜都闪着金光。`,
      (p) => `🎉 二审意见只有一句“All my concerns have been addressed”，《${p.venue}》[${p.tier}类] 顺利接收！`,
      (p) => `🎉 顶住大修高压硬刚到底，《${p.venue}》[${p.tier}类] 最终拍板录用！`
    ],
    majorReject: [
      (p) => `💔 大修返稿后仍被 Reviewer #2 死磕拒稿，《${p.venue}》退稿处理。`,
      (p) => `💔 终究还是没躲过！二审另一位专家突然提出致命质疑，《${p.venue}》遗憾 Reject。`,
      (p) => `💔 写完 15 页回复信还是没打动审稿人，《${p.venue}》宣告退稿，准备转投下家。`,
      (p) => `💔 惨烈二审：《${p.venue}》主编写道“虽然修改很认真，但仍未达到本刊要求”，无奈退稿。`,
      (p) => `💔 大修返修两轮仍被拒，《${p.venue}》成了你今晚最不想提起的名字。`,
      (p) => `💔 《${p.venue}》大修失利退稿！好在补完的实验已经把稿子打磨得更加结实。`
    ]
  };

  function pickPaperMsg(state, key, paper, rng) {
    const arr = PAPER_TEMPLATES[key];
    state.paperVariantCursor = state.paperVariantCursor || {};
    let idx = state.paperVariantCursor[key];
    if (idx === undefined) idx = Math.floor(rng() * arr.length);
    else idx = (idx + 1) % arr.length;
    state.paperVariantCursor[key] = idx;
    return arr[idx](paper);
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
              text: pickPaperMsg(state, 'acceptEsi', p, rng),
              tags: [`录用·${p.tier}类`, 'ESI高被引']
            });
          } else {
            logs.push({
              type: 'paper_accept',
              text: pickPaperMsg(state, 'accept', p, rng),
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
            text: pickPaperMsg(state, 'minorRev', p, rng),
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
            text: pickPaperMsg(state, 'majorRev', p, rng),
            tags: ['大修', 'SAN-1']
          });
          state.stats.SAN = Math.max(0, state.stats.SAN - (state.mods.sanResist && rng() < state.mods.sanResist ? 0 : 1));
        } else {
          p.status = 'rejected';
          logs.push({
            type: 'paper_reject',
            text: pickPaperMsg(state, 'reject', p, rng),
            tags: ['拒稿', 'SAN-1']
          });
          state.stats.SAN = Math.max(0, state.stats.SAN - (state.mods.sanResist && rng() < state.mods.sanResist ? 0 : 1));
          if (rng() < 0.72) {
            const newTier = nextTierDown(p.tier);
            if (newTier !== 'D' || disc.id !== 'heu_name') {
              const resub = createPaper(state, rng, newTier === 'D' && disc.id === 'heu_name' ? 'C' : newTier);
              resub.quality = Math.min(0.92, p.quality + 0.1);
              state.papers.push(resub);
              logs.push({
                type: 'paper_submit',
                text: pickPaperMsg(state, 'resub', resub, rng),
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
          text: pickPaperMsg(state, 'minorAccept', p, rng),
          tags: [`录用·${p.tier}类`]
        });
      } else if (p.status === 'major_rev' && p.monthsInReview >= p.reviewDuration) {
        const passP = Math.min(0.95, Math.max(0.25, 0.56 + p.revisionBoost + (state.mods.revisionBonus || 0) + state.stats.INT * 0.02));
        if (rng() < passP) {
          p.status = 'accepted';
          p.acceptedMonth = state.month;
          logs.push({
            type: 'paper_accept',
            text: pickPaperMsg(state, 'majorAccept', p, rng),
            tags: [`录用·${p.tier}类`]
          });
        } else {
          p.status = 'rejected';
          logs.push({
            type: 'paper_reject',
            text: pickPaperMsg(state, 'majorReject', p, rng),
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
