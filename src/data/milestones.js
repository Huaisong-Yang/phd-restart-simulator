(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PhDSim = root.PhDSim || {};
    root.PhDSim.milestones = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // 通用 + 哈工程船海专属关键节点交互抉择
  // 严格遵守：纯水动力与实测工具链，不包含多余的网格流场商业软件
  // money 纯彩蛋显示，绝不产生破产惩罚或扣血
  const MILESTONES = [
    // ===== 0. 哈工程船海专属：M1 报到校区选择 =====
    {
      id: 'ms_campus_heu',
      disciplines: ['heu_name'],
      title: '报到校区选择 · 哈工程船海',
      badge: '开局抉择 · 校区',
      desc: '录取通知书到手！铭记“大学至真，大工至善”，你可以选择常驻**烟台研究院**，或留在**哈尔滨本部**。不同校区拥有完全不同的食堂食谱、宿舍日常与出差副本！',
      choices: [
        {
          id: 'campus_yantai',
          label: '★ 烟台研究院（行知楼 · 一公寓博士宿舍 · 海韵阁）',
          recommended: true,
          hint: '离烟台中集来福士近、吹八角湾海风；赴哈尔滨本部工程结构实验室做实验时可解锁本部三大食堂隐藏食谱！',
          resolve: (s) => {
            s.flags.heu_campus = 'yantai';
            s.flags.heu_office = '行知楼';
            return {
              text: '你提着行李入住**烟台研究院一公寓博士宿舍**，在**行知楼**领到了自己的工位！日常干饭主战场就在**海韵阁**（巴西烤肉饭、鸡腿饭、三合一肉臊子面管够）。去哈尔滨本部做实验时，还会解锁传说中的大美 / 小美 / 天美三大食堂隐藏食谱！',
              delta: { SAN: 1, advisor: 4 }
            };
          }
        },
        {
          id: 'campus_harbin',
          label: '哈尔滨本部（船海楼 · 大美 / 小美 / 天美）',
          hint: '直接解锁本部三大食堂与工程结构实验室，冬季冰天雪地体验拉满',
          resolve: (s) => {
            s.flags.heu_campus = 'harbin';
            s.flags.heu_office = '船海楼';
            s.flags.visited_harbin_lab = true;
            return {
              text: '你扎根**哈尔滨本部船海楼**，出门就是**工程结构实验室**与**大美 / 小美 / 天美**三大食堂——天美二楼油泼面与大美三楼（至美）黑椒牛肉饭随时为你保驾护航！',
              delta: { SAN: 1, VIT: 1 }
            };
          }
        }
      ]
    },

    // ===== 1. 选导师 (M2) =====
    {
      id: 'ms_advisor_heu',
      disciplines: ['heu_name'],
      title: '双向选导师 · 哈工程船海',
      badge: '关键节点 · 课题组',
      desc: '新生双选会现场，三条截然不同的船海博士副本摆在你面前。选哪个组，直接决定你未来四到八年的作息、头发和钱包彩蛋。',
      choices: [
        {
          id: 'hardcore_home',
          label: '★ 硬核本命组（不开组会 · 早八晚九 · 抠门经费）',
          recommended: true,
          hint: '免受组会折磨，但早八迟到罚扫地/写检讨，补贴极少；胜在科研纯粹、大论文扎堆过',
          resolve: (s) => {
            s.flags.heu_hardcore_group = true;
            s.flags.advisor_type = 'hardcore';
            return {
              text: '你义无反顾加入了【硬核本命组】！好消息：根本不开组会，彻底告别周六 PPT 刑场！坏消息：严格早八晚九打卡（迟到罚扫地/写检讨），经费抠门到买打印纸都要斟酌，实验补贴少得感人。',
              delta: { advisor: 12, research: 12, SAN: 1 }
            };
          }
        },
        {
          id: 'big_shot',
          label: '放养型学术大牛（资源强 · 靠自驱）',
          hint: '平台资源顶配、国际会议随便去，但半年见不到导师一面，易迷失方向',
          resolve: (s) => {
            s.flags.advisor_type = 'big_shot';
            return {
              text: '你拜入船海学院学术泰斗门下。实验室条件一流，可惜导师常年在北京/部委开会，微信平均回复周期 4 天，全靠自觉卷。',
              delta: { advisor: 6, LUK: 1, SAN: 1, research: 4 }
            };
          }
        },
        {
          id: 'horizontal_boss',
          label: '横向大户校企导师（中海油/来福士项目多）',
          hint: '出差补贴稍微大方点、人脉广，但申报材料和工程报告能把你淹没',
          resolve: (s) => {
            s.flags.advisor_type = 'horizontal';
            return {
              text: '你进了校企联培大户组，刚入组就领到了烟台中集来福士和中海油的厚厚项目清单——钱袋子稍微宽裕了一丢丢，但夜里十一点打车回院将成常态。',
              delta: { advisor: 15, money: 1800, SAN: -1, thesis: -2 }
            };
          }
        }
      ]
    },
    {
      id: 'ms_advisor_common',
      excludeDisciplines: ['heu_name'],
      title: '双向选导师 · 决定命运的第一步',
      badge: '关键节点 · 选导师',
      desc: '入学第二个月，你面前有三位风格迥异的导师抛出橄榄枝。',
      choices: [
        {
          id: 'big_prof',
          label: '学术大牛 / 院士团队',
          hint: '资源强、光环大，但极度放养、大论文靠自己',
          resolve: (s) => {
            s.flags.advisor_type = 'big_shot';
            return {
              text: '你成功抱上大牛大腿。虽然导师一学期只见过三次，但实验室硬件和合作渠道确实豪横。',
              delta: { advisor: 6, LUK: 1, SAN: 1 }
            };
          }
        },
        {
          id: 'young_ap',
          label: '海归青年教师（卷王推进型）',
          hint: '手把手改论文、产出快，但压力拉满、发量危险',
          resolve: (s) => {
            s.flags.advisor_type = 'young_ap';
            return {
              text: '你选了刚回国的青椒导师。入组第一晚就收到 6 篇文献和本周五汇报 DDL，科研进度起飞，头发开始报警。',
              delta: { advisor: 12, research: 16, SAN: -1, hair: -4 }
            };
          }
        },
        {
          id: 'chill_prof',
          label: '佛系资深老教授',
          hint: '心态极稳、不PUA、准时放人，但科研加成普通',
          resolve: (s) => {
            s.flags.advisor_type = 'chill';
            return {
              text: '老教授泡了杯碧螺春笑着说：“身体第一，毕业第二，别熬夜。”你当场感动得差点落泪。',
              delta: { advisor: 16, SAN: 2, VIT: 1 }
            };
          }
        }
      ]
    },

    // ===== 2. 确定研究方向 (M9) =====
    {
      id: 'ms_topic_heu',
      disciplines: ['heu_name'],
      title: '确立博士研究方向 · 哈工程船海',
      badge: '关键节点 · 选题',
      desc: '结合国自然、工信部高技术船舶、科技部国重垂直轴风机及来福士/中海油需求，请锁定你的博士主攻方向：',
      choices: [
        {
          id: 'vawt_aero',
          label: '气动（垂直轴浮式风机 VAWT）',
          hint: '紧扣科技部国重项目，易冲 Energy / Applied Energy / RSER',
          resolve: (s) => {
            s.topic = '气动（垂直轴浮式风机 VAWT）';
            s.flags.heu_sub = 'vawt';
            return {
              text: '你锁定了【气动（垂直轴浮式风机 VAWT）】方向！搭起 OpenFAST 与自编气动载荷耦合脚本，目标是把垂直轴气动-浮体耦合做到极致（绝不碰冗余网格流场计算）。',
              delta: { research: 22, INT: 1, advisor: 6 }
            };
          }
        },
        {
          id: 'mooring_dyn',
          label: '系泊动力响应 / 系泊截断等效设计',
          hint: 'AQWA + OrcaFlex + 青岛水池实测联动，OE / MS / AOR 主力军',
          resolve: (s) => {
            s.topic = '系泊动力响应与截断等效设计';
            s.flags.heu_sub = 'mooring';
            return {
              text: '你选择了硬核的【系泊截断等效设计】！水深不够就截断等效，OrcaFlex 算完再扛着模型去青岛水池验证，妥妥的 Ocean Engineering 与 Marine Structures 常客。',
              delta: { research: 20, VIT: -1, advisor: 8 }
            };
          }
        },
        {
          id: 'opt_tension',
          label: '平台-系泊联合优化 / 张力监测预警',
          hint: 'MATLAB / Python / PyTorch + 哈尔滨实验室/中海油监测数据',
          resolve: (s) => {
            s.topic = '平台-系泊优化与张力监测预警';
            s.flags.heu_sub = 'tension';
            return {
              text: '你选定了【优化与系泊张力监测】！代理模型 + 深度学习反演 + 工程结构实验室应变片标定，中海油总工一听就两眼放光。',
              delta: { research: 24, INT: 1, advisor: 10 }
            };
          }
        }
      ]
    },
    {
      id: 'ms_topic_common',
      excludeDisciplines: ['heu_name'],
      title: '确定博士研究方向',
      badge: '关键节点 · 选题',
      desc: '博一即将结束，是时候把模糊的 idea 敲定为未来三四年的博士主线了。',
      choices: [
        {
          id: 'hot_topic',
          label: '追热门前沿方向（好出文章但极卷）',
          hint: '研发推进快，但撞车风险高',
          resolve: (s) => {
            s.topic = '领域最前沿热门方向';
            return {
              text: '你冲进了最火的热门赛道，每天 arXiv / 顶刊更新多到看不完，科研进度猛涨但内心始终紧绷。',
              delta: { research: 22, SAN: -1 }
            };
          }
        },
        {
          id: 'hard_cold',
          label: '啃冷门硬骨头（难出结果但易中顶刊）',
          hint: '前期慢，后期容易爆高档论文',
          resolve: (s) => {
            s.topic = '基础冷门硬核问题';
            s.flags.hard_topic = true;
            return {
              text: '你决定死磕一块没人碰过的硬骨头，虽然前一年可能颗粒无收，但一旦跑通就是一鸣惊人。',
              delta: { INT: 1, research: 8, SAN: 1 }
            };
          }
        },
        {
          id: 'senior_pit',
          label: '接手师兄烂尾半成品课题',
          hint: '起步快、大论文底子好，但隐患未知',
          resolve: (s) => {
            s.topic = '祖传课题二次深挖';
            return {
              text: '你继承了师兄留下的半成品框架，直接多出 12% 的大论文底稿，代价是每周都在破译他的神秘变量命名。',
              delta: { research: 16, thesis: 12, advisor: 6 }
            };
          }
        }
      ]
    },

    // ===== 3. 开题报告 (M22~24) =====
    {
      id: 'ms_proposal_heu',
      disciplines: ['heu_name'],
      title: '博士学位论文开题报告（哈工程细则第二章）',
      badge: '红线考核 · 抽查≥10%',
      desc: '按《哈工程校发〔2022〕145号》要求：入学 2 年内完成，报告 ≥1 万字、文献 ≥50 篇，研究生院抽查 ≥10%，专家打分 ≥75，且学院硬性指标要求 ≥5% 一次性不通过率！',
      choices: [
        {
          id: 'prep_full',
          label: '熬两周打磨万字报告与 60 篇外文综述',
          hint: '高通过率、有机会拿“优秀”冲击提前毕业',
          resolve: (s, rng) => {
            const p = Math.min(0.95, 0.72 + s.stats.INT * 0.025 + (s.mods.gateBonus || 0));
            const spotted = rng() < 0.14;
            const roll = rng();
            if (roll < p) {
              s.proposalPassed = true;
              s.proposalPassedMonth = s.month;
              const isExc = roll < p * 0.42;
              s.proposalExcellent = isExc;
              return {
                text: `${spotted ? '你不幸中奖被研究生院 10% 抽查！好在准备极扎实，' : '学院公开答辩 5 位专家提问 35 分钟，'}你的开题报告顺利通过${isExc ? '并斩获【优秀】评级（满足提前毕业前置条件之一）！' : '（均分 82 分）！'}（提示：须满 18 个月后才可正式答辩）`,
                delta: { thesis: 10, advisor: 8, VIT: -1, hair: -4, SAN: 2 }
              };
            }
            s.proposalFailCount = (s.proposalFailCount || 0) + 1;
            return {
              text: `${spotted ? '被研究生院抽查且' : ''}撞上了学院 5% 一次性不通过率指标！有位校外专家打分 71 分（<75），必须限期修改 3 个月后二次开题！`,
              delta: { SAN: -2, hair: -4 },
              scheduleRetry: { type: 'proposal', delay: 3 }
            };
          }
        },
        {
          id: 'ask_advisor',
          label: '找导师把关框架，稳妥过关',
          hint: '保底稳过，但拿优概率略低',
          resolve: (s, rng) => {
            const p = Math.min(0.93, 0.68 + s.advisor * 0.002 + (s.mods.gateBonus || 0));
            if (rng() < p) {
              s.proposalPassed = true;
              s.proposalPassedMonth = s.month;
              s.proposalExcellent = rng() < 0.22;
              return {
                text: '导师提前替你扫清了技术路线雷区，开题答辩平稳通过！（开题评议通过，满 18 个月后可办理正式答辩）',
                delta: { thesis: 8, advisor: 4, SAN: 1 }
              };
            }
            s.proposalFailCount = (s.proposalFailCount || 0) + 1;
            return {
              text: '答辩组长觉得关键科学问题凝练不够深刻，要求 3 个月后重新开题。',
              delta: { SAN: -2 },
              scheduleRetry: { type: 'proposal', delay: 3 }
            };
          }
        },
        {
          id: 'wing_it',
          label: 'DDL 前三天狂怼 PPT 裸考上阵',
          hint: '省体力但极容易撞上 5% 不通过率',
          resolve: (s, rng) => {
            const p = Math.min(0.75, 0.40 + s.stats.LUK * 0.03 + s.stats.INT * 0.02);
            if (rng() < p) {
              s.proposalPassed = true;
              s.proposalPassedMonth = s.month;
              return {
                text: '居然被你蒙混过关了！秘书宣布“通过开题”时，你后背已经湿透。',
                delta: { thesis: 6, SAN: 2 }
              };
            }
            s.proposalFailCount = (s.proposalFailCount || 0) + 1;
            return {
              text: '评委当场灵魂发问：“你的创新点和现有论文区别在哪？”你哑口无言，喜提二次开题（3 个月后）！',
              delta: { SAN: -2, advisor: -8 },
              scheduleRetry: { type: 'proposal', delay: 3 }
            };
          }
        }
      ]
    },
    {
      id: 'ms_proposal_common',
      excludeDisciplines: ['heu_name'],
      title: '开题报告答辩',
      badge: '关键节点 · 开题',
      desc: '台下坐着五位表情严肃的评审专家，你的开题 PPT 停留在《研究技术路线图》那一页。',
      choices: [
        {
          id: 'defend_hard',
          label: '自信阐述创新点，硬核回应提问',
          hint: '智商检定',
          resolve: (s, rng) => {
            if (rng() < 0.65 + s.stats.INT * 0.03) {
              s.proposalPassed = true;
              s.proposalPassedMonth = s.month;
              s.proposalExcellent = true;
              return { text: '你对答如流，把评委最刁钻的方法论质疑化解得干净利落，高分通过开题！', delta: { thesis: 10, advisor: 8, SAN: 2 } };
            }
            s.proposalFailCount = (s.proposalFailCount || 0) + 1;
            return { text: '专家认为方案跨度太大难以完成，要求修改框架三个月后重审。', delta: { SAN: -2 }, scheduleRetry: { type: 'proposal', delay: 3 } };
          }
        },
        {
          id: 'humble_accept',
          label: '疯狂记笔记，虚心接受大改建议',
          hint: '稳妥保过',
          resolve: (s) => {
            s.proposalPassed = true;
            s.proposalPassedMonth = s.month;
            return { text: '你诚恳的态度赢得评委一致好感，一致同意“修改后通过”，顺利进入研究深水区。', delta: { thesis: 8, advisor: 6, SAN: 1 } };
          }
        }
      ]
    },

    // ===== 4. 首篇论文 Reviewer #2 暴击 (首次大修时触发) =====
    {
      id: 'ms_reviewer2',
      title: 'Reviewer #2 暴击 · 大修抉择',
      badge: '科研至暗时刻',
      desc: '外审意见返回！Reviewer #1 夸你工作扎实，Reviewer #2 甩出 14 条尖锐意见并在最后一句阴阳怪气：“I fail to see the novelty compared with [his own 2019 paper].”',
      choices: [
        {
          id: 'rebuttal_hard',
          label: '写 12 页 Rebuttal 据理力争 + 礼貌引用他的文章',
          hint: '智商检定，大成功直接加速录用',
          resolve: (s, rng) => {
            const p = 0.56 + s.stats.INT * 0.03 + (s.mods.revisionBonus || 0);
            if (rng() < p) {
              return {
                text: '你摆出详实对照表并高情商引用了 Reviewer #2 的经典工作，主编看了大为赞赏，论文胜算暴涨！',
                delta: { SAN: 2, INT: 1, boostReview: 0.25 }
              };
            }
            return {
              text: '你语气稍微硬了一点点，Reviewer #2 似乎更生气了……只能祈祷主编手下留情。',
              delta: { SAN: -2, hair: -3, boostReview: -0.1 }
            };
          }
        },
        {
          id: 'add_exp',
          label: '熬夜补齐全部对比算例与敏感性分析',
          hint: '掉体质掉发量，但通过率最高',
          resolve: (s) => ({
            text: '整整三周早八晚十一爆肝补齐了所有算例与图表，连 Reviewer #2 都挑不出毛病！',
            delta: { VIT: -1, hair: -5, thesis: 5, boostReview: 0.35 }
          })
        },
        {
          id: 'withdraw',
          label: '战略撤稿，降一档改投保命',
          hint: '止损回心态，但周期重新算',
          resolve: (s) => ({
            text: '你果断撤稿换投低一档期刊，虽然心疼前面两个月等待，但心态保住了。',
            delta: { SAN: 1, downgradeReviewPaper: true }
          })
        }
      ]
    },

    // ===== 5. 中期检查 (M34~36) =====
    {
      id: 'ms_midterm_heu',
      disciplines: ['heu_name'],
      title: '博士学位论文中期检查（哈工程细则第十二条）',
      badge: '关键考核 · 可免答辩',
      desc: (s) => s.heuQualifyingCount >= 2
        ? `🎉 检测到你已取得 ${s.heuQualifyingCount} 项满足毕业要求的学术成果！按哈工程细则第十二条（五），你可以直接【以学术报告代替中期答辩】！`
        : '最迟须于第 3 学年内完成中期检查，结果仅分“合格”与“不合格”，两次不合格予以分流或退学！',
      choices: [
        {
          id: 'exempt_report',
          label: '申请高水平学术报告代替答辩（需≥2项达标成果）',
          condition: (s) => (s.heuQualifyingCount || 0) >= 2,
          hint: '哈工程真实彩蛋条款！直接满分通过并评级“优秀”',
          resolve: (s) => {
            s.midtermPassed = true;
            s.midtermExcellent = true;
            return {
              text: '你甩出已录用的硬核论文清单，导师与学院秒批！用一场潇洒的学术报告直接替代中期答辩，斩获【优秀】！',
              delta: { SAN: 3, advisor: 12, thesis: 8 }
            };
          }
        },
        {
          id: 'midterm_sprint',
          label: '熬夜做扎实 PPT，正面迎战中期检查组',
          hint: '靠学术成果和大论文进度过关',
          resolve: (s, rng) => {
            const pubBonus = (s.acceptedCount || 0) * 0.12;
            const p = Math.min(0.95, 0.58 + pubBonus + s.stats.INT * 0.02 + (s.mods.gateBonus || 0));
            if (rng() < p) {
              s.midtermPassed = true;
              s.midtermExcellent = (s.acceptedCount || 0) >= 1 && rng() < 0.45;
              return {
                text: `中期检查小组认真审阅后宣布【合格】${s.midtermExcellent ? '（评定为优秀！）' : ''}，提醒你抓紧推进大论文与毕业指标。`,
                delta: { thesis: 10, VIT: -1, hair: -3, SAN: 1 }
              };
            }
            s.midtermFailCount = (s.midtermFailCount || 0) + 1;
            return {
              text: '检查组认为论文成果偏少、进度严重滞后，判定【不合格】，限 3 个月后再次中期检查！',
              delta: { SAN: -2, hair: -4 },
              scheduleRetry: { type: 'midterm', delay: 3 }
            };
          }
        },
        {
          id: 'midterm_mentor_save',
          label: '提前找导师吹风协调，稳过底线',
          hint: '吃导师关系',
          resolve: (s, rng) => {
            const p = Math.min(0.9, 0.55 + s.advisor * 0.003 + (s.mods.gateBonus || 0));
            if (rng() < p) {
              s.midtermPassed = true;
              return {
                text: '导师替你打了圆场，检查组念在课题工程量庞大给予【合格】，并叮嘱抓紧出论文。',
                delta: { thesis: 6, advisor: -4, SAN: 1 }
              };
            }
            s.midtermFailCount = (s.midtermFailCount || 0) + 1;
            return {
              text: '督查专家态度铁面无私，依然给了【不合格】，3 个月后再战！',
              delta: { SAN: -2 },
              scheduleRetry: { type: 'midterm', delay: 3 }
            };
          }
        }
      ]
    },
    {
      id: 'ms_midterm_common',
      excludeDisciplines: ['heu_name'],
      title: '博三中期考核（分流警告）',
      badge: '关键考核 · 中期',
      desc: '学院贴出了中期考核名单，没论文的同学个个面如土色。',
      choices: [
        {
          id: 'grind_mid',
          label: '爆肝整理阶段性成果与实验图表',
          hint: '稳步过关',
          resolve: (s, rng) => {
            const p = Math.min(0.95, 0.62 + (s.acceptedCount || 0) * 0.1 + s.stats.INT * 0.02);
            if (rng() < p) {
              s.midtermPassed = true;
              s.midtermExcellent = (s.acceptedCount || 0) >= 1 && rng() < 0.4;
              return { text: '顺利通过中期考核，正式迈入博士下半场！', delta: { thesis: 10, VIT: -1, SAN: 1 } };
            }
            s.midtermFailCount = (s.midtermFailCount || 0) + 1;
            return { text: '收获一张黄牌警告，要求三个月内补交阶段性进展报告复审。', delta: { SAN: -2 }, scheduleRetry: { type: 'midterm', delay: 3 } };
          }
        },
        {
          id: 'ask_help_mid',
          label: '请导师背书，把重心放在后期冲刺',
          hint: '吃导师关系',
          resolve: (s) => {
            s.midtermPassed = true;
            return { text: '在导师的力保下惊险过关，你暗下决心下半年必须把论文肝出来。', delta: { thesis: 6, advisor: -5 } };
          }
        }
      ]
    },

    // ===== 6. 提前毕业申请彩蛋 (M36, HEU且满足严苛条件时触发) =====
    {
      id: 'ms_early_defense_heu',
      disciplines: ['heu_name'],
      title: '哈工程提前答辩通道（第五章）',
      badge: '稀有传说 · 提前毕业',
      desc: '神了！你已满足【1A+1B 或 3B】且开题/中期双优、开题满 12 个月！按校规可申请提前 1 学期或 1 年答辩（正式送审须 **3 份全 A**，否则退回正常学制）。要搏一把吗？',
      choices: [
        {
          id: 'go_early',
          label: '冲！向学院提交提前答辩申请（赌 3A 全优）',
          hint: '成功直接解锁超稀有【提前毕业传说】结局！',
          resolve: (s, rng) => {
            const p = Math.min(0.65, 0.25 + s.stats.INT * 0.03 + s.stats.LUK * 0.025 + (s.thesis >= 70 ? 0.1 : 0));
            if (rng() < p) {
              s.flags.heu_early_grad = true;
              s.thesis = 100;
              s.blindPassed = true;
              return {
                text: '奇迹诞生！！研究生院 5 名预评全优，正式送审收获 **3 个 A** 满分好评！你即将提前创造哈工程船海学院神话！',
                delta: { SAN: 5, advisor: 20 },
                forceEnding: 'heu_early_legend'
              };
            }
            return {
              text: '正式送审结果【2A 1B】，未达到“全部为 A”的严苛门槛，按校规平稳退回正常学制继续完善论文。',
              delta: { SAN: -1, thesis: 12 }
            };
          }
        },
        {
          id: 'stay_normal',
          label: '低调发育，稳稳按正常 4 年毕业',
          hint: '不冒风险，稳攒大论文质量',
          resolve: (s) => ({
            text: '你选择藏锋守拙，继续打磨学位论文细节，心态稳如泰山。',
            delta: { SAN: 2, thesis: 15 }
          })
        }
      ]
    },

    // ===== 7. 预答辩 (M43) =====
    {
      id: 'ms_predefense_heu',
      disciplines: ['heu_name'],
      title: '预答辩 · 预审人签字与 2/3 无记名投票',
      badge: '关键红线 · 第四章',
      desc: '所有申请哈工程博士学位者必须经校内【预审人】签字认可，并经历不少于 90 分钟的预答辩委员会（5/7 人）无记名投票，≥2/3 同意方可放行！',
      choices: [
        {
          id: 'pre_polish',
          label: '提前一周送稿，通宵改完预审意见',
          hint: '消耗体质发量换取高通过率',
          resolve: (s, rng) => {
            const p = Math.min(0.95, 0.65 + (s.thesis / 100) * 0.2 + (s.mods.gateBonus || 0));
            if (rng() < p) {
              s.predefensePassed = true;
              return {
                text: '预审人赞赏了你的章节逻辑与成果关联度并签字放行，预答辩 5 票全票通过！',
                delta: { thesis: 6, VIT: -1, hair: -4, SAN: 2 }
              };
            }
            s.predefenseFailCount = (s.predefenseFailCount || 0) + 1;
            return {
              text: '投票未满 2/3！委员会认为创新点凝练不够清晰，须大改后至少 3 个月后再次预答辩。',
              delta: { SAN: -2, hair: -4 },
              scheduleRetry: { type: 'predefense', delay: 3 }
            };
          }
        },
        {
          id: 'pre_direct',
          label: '直接上台硬刚 40 分钟陈述',
          hint: '快但看智商与大论文完成度',
          resolve: (s, rng) => {
            const p = Math.min(0.9, 0.45 + s.stats.INT * 0.03 + (s.thesis >= 95 ? 0.15 : 0));
            if (rng() < p) {
              s.predefensePassed = true;
              return {
                text: '经过 95 分钟的唇枪舌战，你以 4/5 惊险跨过预答辩门槛！',
                delta: { SAN: 2 }
              };
            }
            s.predefenseFailCount = (s.predefenseFailCount || 0) + 1;
            return {
              text: '预审人觉得表述不够严谨拒绝签字，预答辩推迟 3 个月重来！',
              delta: { SAN: -2 },
              scheduleRetry: { type: 'predefense', delay: 3 }
            };
          }
        }
      ]
    },

    // ===== 8. 盲审结果交互抉择（1C 或 1D 时触发！）=====
    {
      id: 'ms_blind_1c_heu',
      disciplines: ['heu_name'],
      title: '双盲审开盲盒 · 出现 1 个 C',
      badge: '哈工程评阅矩阵 · 类型2',
      desc: '三份盲审全部返回：**【A/B · A/B · C】**！按《哈工程细则第二十九条》，你有两种官方处理方案：',
      choices: [
        {
          id: 'revise_1m',
          label: '老实修改 1 个月，交原专家复审',
          hint: '省导师钱、周期短（1个月），稳妥概率高',
          resolve: (s, rng) => {
            const p = Math.min(0.92, 0.68 + s.stats.INT * 0.02 + (s.mods.revisionBonus || 0));
            if (rng() < p) {
              s.blindPassed = true;
              return {
                text: '原评审专家看到你逐条对应的 15 页修改说明十分满意，复审改判【B】！准许进入正式答辩！',
                delta: { SAN: 3, blindWait: 1 }
              };
            }
            return {
              text: '原专家依然不满意给了【C】，按类型 3 强制修改 3 个月再送两位专家复审！',
              delta: { SAN: -2, blindWait: 3 }
            };
          }
        },
        {
          id: 'appeal_2new',
          label: '不认可该 C！申请增送 2 位新专家（导师掏钱）',
          hint: '博一把免改直接过，若任一为 C/D 则升级为 6 个月重送',
          resolve: (s, rng) => {
            const p = Math.min(0.85, 0.50 + s.stats.LUK * 0.03 + s.stats.INT * 0.02);
            if (rng() < p) {
              s.blindPassed = true;
              return {
                text: '导师咬牙自费增送两位新专家，结果开出【A · B】双通过！翻盘成功，准备答辩！',
                delta: { SAN: 4, advisor: -6 }
              };
            }
            return {
              text: '赌输了……两位新专家开出【B · C】！按规定直接升级为类型 6：大改 6 个月，全部清零重新送审 3 位专家！',
              delta: { SAN: -3, advisor: -12, blindWait: 6 }
            };
          }
        }
      ]
    },
    {
      id: 'ms_blind_1d_heu',
      disciplines: ['heu_name'],
      title: '双盲审噩耗 · 出现 1 个 D',
      badge: '哈工程评阅矩阵 · 类型4',
      desc: '三份盲审返回：**【A/B · A/B · D】**！空气骤然降到冰点，导师的电话 30 秒后打了进来……',
      choices: [
        {
          id: 'revise_5m',
          label: '卧薪尝胆大改 5 个月（原 D 专家 + 1 位新专家复审）',
          hint: '漫长痛苦，但翻盘机会较稳',
          resolve: (s, rng) => {
            const p = Math.min(0.9, 0.62 + s.stats.INT * 0.025);
            if (rng() < p) {
              s.blindPassed = true;
              return {
                text: '五个月的脱胎换骨没有白费，复审拿到双【B】！死里逃生，准予答辩！',
                delta: { SAN: 3, VIT: -1, hair: -5, blindWait: 5 }
              };
            }
            return {
              text: '复审仍见【C】，跌入类型 6——再改 6 个月重送 3 位专家！',
              delta: { SAN: -3, blindWait: 6 }
            };
          }
        },
        {
          id: 'dispute_2new',
          label: '提出学术观点之争复议，增送 2 位新专家',
          hint: '豪赌命运！成则免等直接答辩，败则 6 个月清零重来',
          resolve: (s, rng) => {
            const p = Math.min(0.7, 0.36 + s.stats.LUK * 0.03 + s.stats.INT * 0.02);
            if (rng() < p) {
              s.blindPassed = true;
              return {
                text: '奇迹逆转！两位新专家一致认可你的创新点，给出【A · B】！你激动得当场差点哭出声！',
                delta: { SAN: 5, advisor: -8 }
              };
            }
            return {
              text: '复议失利，新专家给出不利评价，按类型 6 强制修改 6 个月重新送审三位专家！',
              delta: { SAN: -3, advisor: -14, blindWait: 6 }
            };
          }
        }
      ]
    },

    // ===== 9. 博三人生岔路口 (M32) =====
    {
      id: 'ms_y3_crossroads',
      title: '博三人生岔路口',
      badge: '关键抉择 · 方向',
      desc: '周围有人开始拿顶刊，有人准备跑路大厂，也有人悄悄报了选调生辅导班。你打算把重心压在哪边？',
      choices: [
        {
          id: 'push_top',
          label: 'All in 冲顶刊/顶会/A类期刊',
          hint: '大幅加速论文突破，心态和体质承压',
          resolve: (s) => {
            s.flags.ambition = 'academia';
            return {
              text: '你关掉娱乐软件全速冲击领域顶刊，决定用一篇硬核代表作敲开教职大门。',
              delta: { research: 28, VIT: -1, hair: -4, SAN: -1 }
            };
          }
        },
        {
          id: 'safe_grad',
          label: '务实派：优先凑齐毕业条件保命',
          hint: '大论文加速推进，降低延毕风险',
          resolve: (s) => {
            s.flags.ambition = 'safe';
            return {
              text: '你看透了一切：“先拿到证再说！”全面转向凑齐毕业门槛和稳推学位论文。',
              delta: { thesis: 16, research: 12, SAN: 2 }
            };
          }
        },
        {
          id: 'career_prep',
          label: '偷偷刷题准备业界 / 选调生 / 船企总院',
          hint: '解锁更好毕业去向，但短期科研放缓',
          resolve: (s) => {
            s.flags.ambition = 'industry';
            return {
              text: '你开始悄悄投简历、改作品集，顺手了解了中海油/中集来福士/大厂/选调生的招聘窗口。',
              delta: { SAN: 2, money: 1000, thesis: -2 }
            };
          }
        }
      ]
    },

    // ===== 10. 延毕第一年十字路口 (M52) =====
    {
      id: 'ms_delay_y5',
      title: '延毕第一年 · 十字路口',
      badge: '延毕抉择 · Y5',
      desc: '同届同学已经在朋友圈晒工牌和入职照，你还在实验室里修改论文。下一步怎么走？',
      choices: [
        {
          id: 'grind_finish',
          label: '破釜沉舟，死磕到底拿下学位',
          hint: '高额科研+大论文推进',
          resolve: (s) => ({
            text: '你把手机里的同学动态全屏蔽了，开启极致闭关模式，效率暴涨！',
            delta: { research: 28, thesis: 16, VIT: -1, SAN: -1, hair: -4 }
          })
        },
        {
          id: 'lower_tier',
          label: '放下面子，赶紧发篇稳妥期刊保毕业',
          hint: '快速稳住毕业底线',
          resolve: (s) => {
            s.flags.low_tier_rush = true;
            return {
              text: '你不再执着于天花板期刊，把手里现成数据整理成干净扎实的小论文火速投出。',
              delta: { research: 20, thesis: 12, SAN: 2 }
            };
          }
        },
        {
          id: 'quit_startup',
          label: '算了，直接退学/转硕出去闯荡！',
          hint: '立刻结束博士生涯，触发隐藏止损结局',
          resolve: (s) => ({
            text: '你合上电脑深深吐出一口气：“世界很大，我不玩了！”',
            forceEnding: 'quit_business'
          })
        }
      ]
    },

    // ===== 11. 延毕活化石抉择 (M65) =====
    {
      id: 'ms_delay_y6',
      title: '实验室活化石时刻 · Y6',
      badge: '延毕抉择 · Y6',
      desc: '你已成实验室最古老的传说，连饮水机哪个月换过滤芯你都门儿清。快满 6 年了，宿舍都要收回去了！',
      choices: [
        {
          id: 'last_push',
          label: '咬碎钢牙做最后冲刺，绝不结业！',
          hint: '燃尽最后一滴发量换论文',
          resolve: (s) => ({
            text: '你把全部积蓄拿去校外短租，每天早上七点第一个出现在工位，向毕业发起总攻！',
            delta: { research: 34, thesis: 20, VIT: -2, hair: -6, money: -2000 }
          })
        },
        {
          id: 'accept_cert',
          label: '体面接受结业证，边工作边慢慢答辩',
          hint: '先去社会赚钱回血，留条后路',
          resolve: (s) => ({
            text: '你向学院递交了结业申请，收拾行李搬出宿舍——哪怕以后再回来补答辩，至少眼前重新拥有了生活。',
            forceEnding: s.disciplineId === 'heu_name' ? 'heu_year6_cert' : 'delay_cert'
          })
        }
      ]
    },

    // ===== 12. 学术伦理诱惑危机 (随机触发) =====
    {
      id: 'ms_ethics_crisis',
      title: '深夜危机 · 学术不端的诱惑',
      badge: '伦理抉择 · 慎选',
      desc: '实验曲线有一段极其难看的噪点，刚好在核心对比区间。你盯着那几行异常 CSV 数据，脑海里闪过一个危险的念头……',
      choices: [
        {
          id: 'keep_honest',
          label: '严守底线，老老实实重做实验 / 解释机理',
          hint: '花时间，但无任何翻车隐患',
          resolve: (s) => ({
            text: '你删掉了危险念头，重新排查传感器/参数并如实分析异常来源。没想到审稿人反而最欣赏你这段坦诚的误差分析！',
            delta: { SAN: 2, INT: 1, research: 12, advisor: 6 }
          })
        },
        {
          id: 'cheat_data',
          label: '偷偷“美化”一下异常点（高风险！）',
          hint: '若被发现直接触发【学术不端撤籍】结局',
          resolve: (s, rng) => {
            if (rng() < 0.45) {
              return {
                text: '纸终究包不住火！复审专家要求提交原始实验日志，数据篡改痕迹一览无遗。校学术道德委员会当场立案……',
                forceEnding: 'academic_misconduct'
              };
            }
            return {
              text: '侥幸混过了这一次，但你从此每天做噩梦惊醒，生怕哪天被挂上 PubPeer。',
              delta: { SAN: -3, research: 22 }
            };
          }
        }
      ]
    },

    // ===== 13. 6 个随机突发趣味小抉择 =====
    {
      id: 'ms_rand_weekend_ppt',
      title: '周末晚十点 · 导师急要修改版 PPT',
      badge: '突发事件 · 抉择',
      desc: '周六晚上十点，你刚敷上面膜准备躺平，手机震动弹出导师消息：“明早八点汇报，PPT 第 6 页和第 11 页再润色一下，发我终版。”',
      choices: [
        {
          id: 'do_now',
          label: '秒回“收到！”，立刻爬起来通宵精修',
          hint: '导师好感暴涨，掉体质和心态',
          resolve: () => ({
            text: '你顶着面膜把图全部重对齐到像素级，凌晨一点发回邮箱。导师破天荒回了个大拇指：“辛苦，很专业！”',
            delta: { advisor: 14, VIT: -1, SAN: -1, hair: -2 }
          })
        },
        {
          id: 'delay_morning',
          label: '先敷完睡一觉，明早六点半爬起来改',
          hint: '护住身体底线，效果中规中矩',
          resolve: () => ({
            text: '你稳稳睡了六小时，清晨清醒高效地完成了修改并踩点发出，心态和身体都保住了。',
            delta: { advisor: 6, VIT: 1, research: 6 }
          })
        },
        {
          id: 'ai_polish',
          label: '丢给 AI 重排文案结构，自己微调图表 30 分钟搞定',
          hint: '省时省力，但看运气防翻车',
          resolve: (s, rng) => rng() < 0.72
            ? { text: 'AI 提炼的汇报金句让导师眼前一亮，你半小时收工继续躺平，堪称当代效率大师！', delta: { advisor: 10, SAN: 2 } }
            : { text: 'AI 把一个关键公式符号顺手改错，导师一眼挑了出来，你尴尬得脚趾抠地连夜补发修正版。', delta: { advisor: -4, SAN: -1 } }
        }
      ]
    },
    {
      id: 'ms_rand_bbq_invite',
      title: '同门盛情邀约 · 今晚放风撸串',
      badge: '突发事件 · 抉择',
      desc: '周五傍晚，隔壁工位同门拍拍你肩膀：“别卷了！走，出去吃顿烤串/吹海风解压，AA 才六十！”',
      choices: [
        {
          id: 'join_bbq',
          label: '欣然赴约，痛快吃喝吐槽一整晚',
          hint: '心态大幅回血，微花私房钱',
          resolve: () => ({
            text: '大家把对期刊、系统和作息的吐槽全拌进了孜然味里，笑到肚子疼，回宿舍睡得格外香甜。',
            delta: { SAN: 3, VIT: 1, money: -65 }
          })
        },
        {
          id: 'stay_grind',
          label: '忍痛婉拒，留工位死磕关键算例',
          hint: '科研和大论文小爆一波',
          resolve: () => ({
            text: '你挥别同门独自留在安静的工位，一口气跑完六组对比工况并写完分析，进度条肉眼可见涨了一截。',
            delta: { research: 22, thesis: 5, SAN: -1, hair: -2 }
          })
        }
      ]
    },
    {
      id: 'ms_rand_coauthor_help',
      title: '同门救急 · 帮调代码换挂二作',
      badge: '突发事件 · 抉择',
      desc: '一位即将毕业的同门火急火燎跑来求助，他的后处理脚本卡死怎么都出不来图，承诺弄好给你挂共同作者。',
      choices: [
        {
          id: 'help_out',
          label: '义不容辞！抽出两天帮他彻查修好',
          hint: '积攒人脉与导师口碑，短期略占时间',
          resolve: () => ({
            text: '你顺手帮他把整个数据处理流程重构得飞快，同门感动得连请两顿饭，顺带也在组里立住了“技术大腿”口碑！',
            delta: { advisor: 8, SAN: 2, LUK: 1, research: 8 }
          })
        },
        {
          id: 'give_hint',
          label: '点拨核心思路和排查方向，让他自己改',
          hint: '平衡双方利益，不耽误自身进度',
          resolve: () => ({
            text: '你三言两语点出矩阵维度错位问题，他半小时就自己修通了，皆大欢喜！',
            delta: { advisor: 4, SAN: 1, research: 12 }
          })
        }
      ]
    },
    {
      id: 'ms_rand_enterprise_rush',
      title: '合作企业加塞 · 临时要一份紧急汇报',
      badge: '突发事件 · 抉择',
      desc: '合作企业突然通知后天要向上级领导汇报进度，点名需要你提供最新曲线图与 8 页技术说明材料。',
      choices: [
        {
          id: 'polish_hard',
          label: '咬牙连轴转，交出甲方面试级高颜值材料',
          hint: '导师和甲方双满意，但大论文暂停两天',
          resolve: () => ({
            text: '汇报大获成功！甲方总工在群里实名夸赞，导师一开心也给你记了一笔大功。',
            delta: { advisor: 14, money: 500, VIT: -1, thesis: -1 }
          })
        },
        {
          id: 'reuse_old',
          label: '复用上月阶段性图表快速排版交差',
          hint: '稳妥省心，专心推进自己论文',
          resolve: () => ({
            text: '你花两小时更新了关键数据与封面页，顺利过关，把宝贵精力留给了自己的毕业主线。',
            delta: { advisor: 4, thesis: 6, research: 8 }
          })
        }
      ]
    },
    {
      id: 'ms_rand_intl_conf',
      title: '国际学术会议 · 线上还是线下？',
      badge: '突发事件 · 抉择',
      desc: '你投的国际会议中了 Oral 报告！现在需要决定是申请线下参会开拓眼界，还是线上放录音稳稳省心。',
      choices: [
        {
          id: 'offline_oral',
          label: '硬核线下全英文报告 + 茶歇社交',
          hint: '拓展人脉、提升科研灵感与导师好感',
          resolve: () => ({
            text: '虽然上台前手心冒汗，但流畅讲完收获满堂掌声，茶歇还顺手认识了两位研究方向高度契合的同行！',
            delta: { SAN: 2, INT: 1, activity: 1, intlExchange: 1, advisor: 8, money: -600 }
          })
        },
        {
          id: 'online_safe',
          label: '线上会议稳稳读稿，省下路费继续写论文',
          hint: '低耗省心，稳拿交流记录',
          resolve: () => ({
            text: '你在工位对着屏幕稳稳念完提前练了十遍的稿子，顺利拿到交流证明，顺带多推进了一节大论文。',
            delta: { activity: 1, intlExchange: 1, thesis: 7, SAN: 1 }
          })
        }
      ]
    },
    {
      id: 'ms_rand_delay_gig',
      title: '延毕期小插曲 · 靠谱技术外包邀约',
      badge: '延毕突发 · 抉择',
      desc: '延毕后正对着瘪瘪的钱包发愁，一位早已毕业的师兄问你要不要接一个周期两周的仿真/数据分析私活，报酬挺香。',
      choices: [
        {
          id: 'take_gig',
          label: '接下！边回血边磨练工程手艺',
          hint: '存款大涨心情舒畅，略拖延一点大论文',
          resolve: () => ({
            text: '两周高效交付拿到一笔丰厚酬劳（经济纯彩蛋，开心就好），顺便重新找回了“我写的东西挺值钱”的自信！',
            delta: { money: 4800, SAN: 2, thesis: -2 }
          })
        },
        {
          id: 'decline_focus',
          label: '果断婉拒！一心一意冲刺答辩毕业',
          hint: '全力加速大论文与科研产出',
          resolve: () => ({
            text: '你谢过师兄好意，继续全身心扑在毕业论文上，本月推进速度堪比开了倍速！',
            delta: { thesis: 14, research: 22, SAN: 1 }
          })
        }
      ]
    }
  ];

  const MILESTONE_MAP = {};
  for (const m of MILESTONES) MILESTONE_MAP[m.id] = m;

  function getMilestone(id) {
    return MILESTONE_MAP[id] || null;
  }

  return {
    MILESTONES,
    MILESTONE_MAP,
    getMilestone
  };
});
