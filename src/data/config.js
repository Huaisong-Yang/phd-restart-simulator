(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PhDSim = root.PhDSim || {};
    root.PhDSim.config = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const TOTAL_POINTS = 20;
  const STAT_MIN = 0;
  const STAT_MAX = 10;
  const NORMAL_MONTHS = 48;
  const MAX_MONTHS = 96;
  const HEU_DORM_END_MONTH = 72; // 满6年结业，不再提供宿舍

  const STATS = [
    {
      key: 'INT',
      name: '智商',
      short: 'INT',
      color: '#58a6ff',
      desc: '决定科研产出、论文质量、审稿大修通过率与关键检定加成。'
    },
    {
      key: 'VIT',
      name: '体质',
      short: 'VIT',
      color: '#3fb950',
      desc: '熬夜耐受力与健康底线，联动发量百分比；归零触发过劳住院休学。'
    },
    {
      key: 'SAN',
      name: '心态',
      short: 'SAN',
      color: '#d29922',
      desc: '应对拒稿、延毕与严苛作息的钝感力；归零触发心态崩盘退学。'
    },
    {
      key: 'LUK',
      name: '家境',
      short: 'LUK',
      color: '#bc8cff',
      desc: '影响开局存款彩蛋、遇到神仙导师与友善审稿人的运气修正。'
    }
  ];

  const RARITY_META = {
    common: { label: '普通', color: '#8b949e', weight: 58, bonus: 0 },
    rare: { label: '稀有', color: '#58a6ff', weight: 27, bonus: 15 },
    epic: { label: '史诗', color: '#bc8cff', weight: 11, bonus: 35 },
    legendary: { label: '传说', color: '#f0b72f', weight: 4, bonus: 70 }
  };

  const DISCIPLINES = [
    {
      id: 'cs',
      name: '计算机 / AI',
      badge: '热门内卷',
      shortTag: 'CS / AI',
      isSpecial: false,
      themeAccent: '#58a6ff',
      gradPubReq: 14,
      thesisReq: 100,
      monthlyStipend: 3200,
      desc: '抢 GPU 算力、炼丹不收敛、顶会 DDL 通宵与 Claude/GPT 封号日常。',
      reqText: '学术分 ≥ 14（约 2~3 篇顶会/一区）+ 大论文 100% + 双盲审通过',
      keywords: ['PyTorch', 'GPU', 'NeurIPS', 'GitHub'],
      tiers: {
        A: { label: '顶会/顶刊', pub: 8, venues: ['NeurIPS', 'ICML', 'CVPR', 'Nature Machine Intelligence', 'IEEE TPAMI'] },
        B: { label: '一区/CCF-A', pub: 6, venues: ['ACL', 'ICLR', 'AAAI', 'IEEE TIP', 'IEEE TKDE'] },
        C: { label: '二区/CCF-B', pub: 4, venues: ['EMNLP', 'SIGIR', 'PR', 'Neurocomputing', 'KBS'] },
        D: { label: '水刊/Workshop', pub: 2, venues: ['IEEE Access', 'Sensors', 'Workshop Paper', 'Applied Sciences'] }
      },
      topicList: [
        '大模型多模态幻觉抑制',
        '具身智能强化学习规划',
        '端侧模型极低比特量化',
        '时空序列异常检测'
      ]
    },
    {
      id: 'biochem',
      name: '生化环材',
      badge: '天坑硬核',
      shortTag: '生化环材',
      isSpecial: false,
      themeAccent: '#3fb950',
      gradPubReq: 14,
      thesisReq: 100,
      monthlyStipend: 2600,
      desc: '凌晨养细胞、过柱子、电镜排队、试剂污染重来与意外结晶冲顶刊。',
      reqText: '学术分 ≥ 14（含至少 1 篇一区/顶刊）+ 大论文 100% + 双盲审通过',
      keywords: ['养细胞', '过柱子', '电镜', 'JACS'],
      tiers: {
        A: { label: 'CNS子刊/顶刊', pub: 8, venues: ['Nature Chemistry', 'Nature Materials', 'JACS', 'Angew. Chem.'] },
        B: { label: '一区顶刊', pub: 6, venues: ['Advanced Materials', 'Nano Letters', 'ACS Nano', 'ES&T'] },
        C: { label: '二区SCI', pub: 4, venues: ['Chemical Engineering Journal', 'Small', 'ACS AMI', 'Water Research'] },
        D: { label: '普通SCI', pub: 2, venues: ['RSC Advances', 'Molecules', 'Journal of Alloys', 'Materials'] }
      },
      topicList: [
        '新型全固态电解质界面调控',
        '单原子催化剂高效光解水',
        '肿瘤微环境响应纳米载体',
        '可降解生物基高强膜材料'
      ]
    },
    {
      id: 'eng',
      name: '传统工科',
      badge: '工程实战',
      shortTag: '传统工科',
      isSpecial: false,
      themeAccent: '#f0883e',
      gradPubReq: 12,
      thesisReq: 100,
      monthlyStipend: 2900,
      desc: '建模仿真报错、下工厂调试、横向项目打杂、经费较稳但导师爱留人。',
      reqText: '学术分 ≥ 12（SCI/EI + 项目）+ 大论文 100% + 双盲审通过',
      keywords: ['仿真', '出差', '横向', '国自然'],
      tiers: {
        A: { label: '行业顶刊', pub: 8, venues: ['IJMS', 'CMAME', 'Nature Communications', 'Composite Structures'] },
        B: { label: '一区SCI', pub: 6, venues: ['MSSP', 'IEEE TIE', 'Engineering Structures', 'RESS'] },
        C: { label: '二区/EI', pub: 4, venues: ['Applied Mathematical Modelling', 'Journal of Sound and Vibration', '《机械工程学报》', '《力学学报》'] },
        D: { label: '普通期刊', pub: 2, venues: ['Measurement', 'Journal of Vibroengineering', '《振动与冲击》', 'Sensors'] }
      },
      topicList: [
        '复杂装备多场耦合疲劳寿命预测',
        '高精度工业机器人主动抑振',
        '特种合金增材制造残余应力调控',
        '数字孪生驱动的故障早期预警'
      ]
    },
    {
      id: 'humanities',
      name: '人文社科',
      badge: '修心玄学',
      shortTag: '人文社科',
      isSpecial: false,
      themeAccent: '#d2a8ff',
      gradPubReq: 12,
      thesisReq: 100,
      monthlyStipend: 2200,
      desc: '砖头书精读、田野调查、C刊审稿排期玄学与十万字学位论文炼狱。',
      reqText: '学术分 ≥ 12（C刊/核心）+ 10万字大论文 100% + 双盲审通过',
      keywords: ['C刊', '田野', '专著', '10万字'],
      tiers: {
        A: { label: '权威顶刊', pub: 8, venues: ['《中国社会科学》', '《经济研究》', '《历史研究》', '《哲学研究》'] },
        B: { label: 'CSSCI核心', pub: 6, venues: ['《社会学研究》', '《新闻与传播研究》', '《管理世界》', '《法学研究》'] },
        C: { label: 'CSSCI扩展', pub: 4, venues: ['《当代青年研究》', '《读书》', '《学术月刊》', 'SSCI Q2 期刊'] },
        D: { label: '普刊/辑刊', pub: 2, venues: ['核心辑刊', '高校学报（社科版）', '省级社科期刊'] }
      },
      topicList: [
        '算法治理下的零工劳动与时间政治',
        '县域数字公共服务供给的田野考察',
        '近世东亚海域贸易与地方文献考释',
        '生成式AI冲击下的著作权法理重构'
      ]
    },
    {
      id: 'heu_name',
      name: '哈工程船海',
      badge: '特供彩蛋 · A+ 硬核',
      shortTag: '哈工程船海',
      isSpecial: true,
      themeAccent: '#f0b72f',
      gradPubReq: 2, // 特殊显示用，实际严格按 A/B/C 目录判定
      thesisReq: 100,
      monthlyStipend: 2800,
      desc: '秉承“大学至真，大工至善”校训，严格复刻哈工程 2025 版创新性成果要求（1A / 2B / 1B+2C）、开题抽查与 3 份盲审 A/B/C/D 矩阵。开局可选烟台研究院（行知楼 / 海韵阁 / 一公寓）或哈尔滨本部（船海楼 / 大美小美天美）；纯 AQWA / OrcaFlex / OpenFAST + 优化与张力监测，青岛水池与烟台中集来福士加班夜归！',
      reqText: '≥1篇B类及以上，且满足 1A / 2B / 1B+2C（提前毕业需 1A+1B 或 3B + 双优 + 全A盲审）',
      keywords: ['OE/MS/AE', 'AQWA', 'OrcaFlex', '青岛水池', '来福士'],
      // 真实《船舶与海洋工程期刊目录分类》(2024/2025 船海学院)
      tiers: {
        A: {
          label: 'A类',
          pub: 8,
          venues: [
            'Journal of Fluid Mechanics (JFM)',
            'Journal of the Mechanics and Physics of Solids (JMPS)',
            'Renewable and Sustainable Energy Reviews (RSER)',
            'Journal of Computational Physics (JCP)',
            'Nature 子刊',
            '《中国科学》'
          ]
        },
        B: {
          label: 'B类',
          pub: 5,
          venues: [
            'Ocean Engineering (OE)',
            'Marine Structures (MS)',
            'Energy',
            'Applied Energy (AE)',
            'Renewable Energy',
            'Applied Ocean Research (AOR)',
            'Journal of Marine Science and Application (JMSA)',
            'Journal of Fluids and Structures (JFS)',
            'Physics of Fluids',
            'Coastal Engineering',
            'Engineering Structures',
            'Reliability Engineering & System Safety (RESS)',
            '《力学学报》'
          ]
        },
        C: {
          label: 'C类',
          pub: 2.5,
          venues: [
            'China Ocean Engineering (COE)',
            'Ships and Offshore Structures',
            'Journal of Marine Science and Engineering (JMSE)',
            'JOMAE',
            'Ocean Modelling',
            '《船舶力学》',
            '《中国造船》',
            '《哈尔滨工程大学学报》',
            '《工程力学》',
            '《振动与冲击》'
          ]
        },
        D: {
          label: '未入库',
          pub: 0,
          venues: ['普通会议论文', '未入 ABC 目录普刊']
        }
      },
      topicList: [
        '气动（垂直轴浮式风机 VAWT）',
        '系泊动力响应',
        '系泊截断等效设计',
        '平台-系泊联合优化',
        '系泊张力监测与断缆预警'
      ]
    }
  ];

  const DISCIPLINE_MAP = {};
  for (const d of DISCIPLINES) DISCIPLINE_MAP[d.id] = d;

  // M1 = 博一·9月 (入学季), M10 = 博一·6月, M46 = 博四·6月(毕业季), M49 = 延毕第1年·9月
  function getCalendarInfo(month) {
    const idx = Math.max(0, month - 1);
    const yearIndex = Math.floor(idx / 12); // 0..7
    const monthInAcademicYear = idx % 12; // 0..11 => 9,10,11,12,1,2,3,4,5,6,7,8
    const calendarMonth = ((8 + monthInAcademicYear) % 12) + 1;
    const isDelayed = month > NORMAL_MONTHS;
    const isPostSixYears = month > HEU_DORM_END_MONTH;

    const cnYear = ['博一', '博二', '博三', '博四'][yearIndex];
    let stageLabel = cnYear;
    if (isDelayed) {
      const delayYear = yearIndex - 3; // 1..4
      stageLabel = isPostSixYears
        ? `延毕第${delayYear}年(结业后)`
        : `延毕第${delayYear}年`;
    }

    return {
      month,
      yearIndex,
      academicYear: yearIndex + 1,
      calendarMonth,
      isDelayed,
      isPostSixYears,
      stageLabel,
      display: `${stageLabel} · ${calendarMonth}月`,
      isCommitteeMonth: calendarMonth === 3 || calendarMonth === 6 || calendarMonth === 12
    };
  }

  function formatMonth(month) {
    return getCalendarInfo(month).display;
  }

  function getGrade(score) {
    if (score >= 165) return { grade: 'SSS', label: '学界神话', color: '#f0b72f' };
    if (score >= 130) return { grade: 'SS', label: '天之骄子', color: '#f0883e' };
    if (score >= 100) return { grade: 'S', label: '科研卷王', color: '#bc8cff' };
    if (score >= 78) return { grade: 'A', label: '顺利上岸', color: '#58a6ff' };
    if (score >= 58) return { grade: 'B', label: '稳健毕业', color: '#3fb950' };
    if (score >= 38) return { grade: 'C', label: '劫后余生', color: '#d29922' };
    return { grade: 'D', label: '科研耗材', color: '#f85149' };
  }

  function getDiscipline(id) {
    return DISCIPLINE_MAP[id] || DISCIPLINES[0];
  }

  return {
    TOTAL_POINTS,
    STAT_MIN,
    STAT_MAX,
    NORMAL_MONTHS,
    MAX_MONTHS,
    HEU_DORM_END_MONTH,
    STATS,
    RARITY_META,
    DISCIPLINES,
    DISCIPLINE_MAP,
    getDiscipline,
    getCalendarInfo,
    formatMonth,
    getGrade
  };
});
