(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PhDSim = root.PhDSim || {};
    root.PhDSim.talents = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // 56 个天赋：通用读博 + AI/VPN/VPS + 哈工程船海专属 + 隐藏彩蛋链
  // 注：heu_name 相关天赋严格不含 CFD/Fluent/STAR-CCM+/OpenFOAM
  const TALENTS = [
    // ===== 传说 (legendary) =====
    {
      id: 'mysterious_usb',
      name: '神秘U盘',
      rarity: 'legendary',
      desc: '开学在二手书夹层里捡到的加密U盘，插上后电脑风扇转出了木鱼声。',
      pointBonus: 0,
      flags: ['has_mysterious_usb'],
      initial: { LUK: 1 }
    },
    {
      id: 'academic_genius',
      name: '天选科研圣体',
      rarity: 'legendary',
      desc: '开局属性点 +3，看文献一目十行，审稿人看了都想给你递烟。',
      pointBonus: 3,
      initial: { INT: 1 },
      mods: { researchRate: 0.25, acceptBonus: 0.1 }
    },
    {
      id: 'esi_koi',
      name: 'ESI 高被引锦鲤',
      rarity: 'legendary',
      desc: '你的论文极易被同行引用冲上高被引，船海模式可触发 C→B / B→A 跳级神技！',
      pointBonus: 0,
      flags: ['esi_koi'],
      initial: { LUK: 2 },
      mods: { esiChance: 0.35 }
    },
    {
      id: 'heung_bloodline',
      name: '哈军工血脉',
      rarity: 'legendary',
      disciplines: ['heu_name'],
      desc: '祖传“大工至善、大学至真”buff，哈工程船海专属：开题/中期/预答辩通过率暴涨，心态铁血。',
      pointBonus: 1,
      flags: ['heung_bloodline'],
      initial: { SAN: 2, VIT: 1 },
      mods: { gateBonus: 0.14, researchRate: 0.12 }
    },
    {
      id: 'early8_saint',
      name: '早八打卡圣体',
      rarity: 'legendary',
      desc: '生物钟精确到毫秒，风雨无阻 7:55 准点现身工位。似乎隐藏着某种不可思议的结局……',
      pointBonus: 0,
      flags: ['early8_saint'],
      initial: { VIT: 2, SAN: 1 },
      mods: { noLatePenalty: true, thesisRate: 0.12 }
    },
    {
      id: 'rich_heir',
      name: '家里有矿',
      rarity: 'legendary',
      desc: '卡里躺着足够读八个博士的零花钱，GPT/Claude/润色全开最高档（经济纯彩蛋）。',
      pointBonus: 1,
      initial: { LUK: 2, SAN: 1 },
      initialMoney: 88000,
      flags: ['rich_family']
    },

    // ===== 史诗 (epic) =====
    {
      id: 'cyber_ladder_master',
      name: '赛博梯子大师',
      rarity: 'epic',
      desc: '自建三台 VPS 中转节点，DDL 前夜永不断流，AI 账号存活率大幅提升。',
      pointBonus: 0,
      flags: ['cyber_ladder'],
      initial: { INT: 1, SAN: 1 },
      mods: { aiBanResist: 0.65, researchRate: 0.08 }
    },
    {
      id: 'oe_slayer',
      name: 'OE 审稿人克星',
      rarity: 'epic',
      disciplines: ['heu_name'],
      desc: '写 Rebuttal 逻辑滴水不漏，专治 Ocean Engineering / Marine Structures 的 Reviewer #2。',
      pointBonus: 0,
      flags: ['oe_slayer'],
      initial: { INT: 1 },
      mods: { acceptBonus: 0.15, revisionBonus: 0.2 }
    },
    {
      id: 'hydro_god',
      name: '水动力收敛之神',
      rarity: 'epic',
      disciplines: ['heu_name'],
      desc: 'AQWA / OrcaFlex / OpenFAST 一次算通，时域步长从不发散，省下半条命。',
      pointBonus: 0,
      flags: ['hydro_god'],
      initial: { INT: 2 },
      mods: { researchRate: 0.18, hairSave: 0.3 }
    },
    {
      id: 'pool_veteran',
      name: '青岛水池老炮',
      rarity: 'epic',
      disciplines: ['heu_name'],
      desc: '闭着眼都能把系泊缆绑出教科书精度，水池实验事故率减半，数据直冲 B 刊。',
      pointBonus: 0,
      flags: ['pool_veteran'],
      initial: { VIT: 1, LUK: 1 },
      mods: { researchRate: 0.1 }
    },
    {
      id: 'raffles_pen',
      name: '来福士驻厂笔杆子',
      rarity: 'epic',
      disciplines: ['heu_name'],
      desc: '写国自然/工信部/科技部国重本子如呼吸般自然，导师关系暴涨，顺便还记得提醒司机上高速。',
      pointBonus: 0,
      flags: ['raffles_pen'],
      initial: { SAN: 1, LUK: 1 },
      initialAdvisor: 15,
      mods: { thesisRate: 0.1 }
    },
    {
      id: 'iron_hairline',
      name: '钢铁发际线',
      rarity: 'epic',
      desc: '无论熬多少夜，发量衰减速度直接减半。发量就是博士的尊严！',
      pointBonus: 0,
      flags: ['iron_hair'],
      initial: { VIT: 1 },
      mods: { hairSave: 0.55 }
    },
    {
      id: 'latex_wizard',
      name: 'LaTeX 魔法师',
      rarity: 'epic',
      desc: '宏包冲突？三秒定位。百页大论文排版丝滑如德芙，大论文进度加快。',
      pointBonus: 0,
      initial: { INT: 1 },
      mods: { thesisRate: 0.25 }
    },
    {
      id: 'advisor_mouthpiece',
      name: '导师的嘴替',
      rarity: 'epic',
      desc: '擅长把导师的一句“我觉得不行”翻译成 300 字可执行方案，初期导师关系大幅提升。',
      pointBonus: 0,
      initial: { SAN: 1 },
      initialAdvisor: 20,
      mods: { gateBonus: 0.08 }
    },
    {
      id: 'english_native',
      name: '母语级学术英语',
      rarity: 'epic',
      desc: '审稿人再也不会在评价第一行写“Please ask a native speaker to polish”。',
      pointBonus: 0,
      initial: { INT: 1, LUK: 1 },
      mods: { acceptBonus: 0.12 }
    },
    {
      id: 'hell_survivor',
      name: '天崩开局逆袭',
      rarity: 'epic',
      desc: '初始属性点 +4，但开局发量 -15%，心态 -1。地狱模式专属豪赌！',
      pointBonus: 4,
      initial: { SAN: -1 },
      initialHair: -15
    },

    // ===== 稀有 (rare) =====
    {
      id: 'ai_addict',
      name: 'AI 依赖症晚期',
      rarity: 'rare',
      desc: '写作与代码效率 +18%，但一旦遇到 GPT/Claude 封号，心态暴跌翻倍。',
      pointBonus: 0,
      flags: ['ai_addict'],
      mods: { researchRate: 0.18, thesisRate: 0.1 }
    },
    {
      id: 'haiyunge_foodie',
      name: '海韵阁干饭王',
      rarity: 'rare',
      disciplines: ['heu_name'],
      desc: '烟台海韵阁常驻VIP！巴西烤肉饭、鸡腿饭、三合一肉臊子面轮着吃，回血效率拉满。',
      pointBonus: 0,
      flags: ['haiyunge_foodie'],
      initial: { SAN: 2 }
    },
    {
      id: 'tianmei_believer',
      name: '天美油泼面信徒',
      rarity: 'rare',
      disciplines: ['heu_name'],
      desc: '本部三大食堂（隐藏食谱）信仰加成！去哈尔滨出差吃碗天美二楼油泼面或至美黑椒牛肉饭瞬间复活。',
      pointBonus: 0,
      flags: ['tianmei_believer'],
      initial: { SAN: 1 }
    },
    {
      id: 'caffeine_veins',
      name: '咖啡因血管',
      rarity: 'rare',
      desc: '冰美式当水喝，DDL 熬夜阶段体质扣减略微减缓。',
      pointBonus: 0,
      initial: { VIT: 1 },
      mods: { vitResist: 0.25 }
    },
    {
      id: 'peer_network',
      name: '学术人脉小王子',
      rarity: 'rare',
      desc: '各大微信交流群群主，投稿、数据、找工作总有热心同门通风报信。',
      pointBonus: 0,
      initial: { LUK: 1, SAN: 1 },
      mods: { acceptBonus: 0.05 }
    },
    {
      id: 'fast_reader',
      name: '文献速读机',
      rarity: 'rare',
      desc: '扫一眼摘要和结论就知道能不能引用，开题综述轻松达标。',
      pointBonus: 0,
      initial: { INT: 1 },
      mods: { researchRate: 0.08 }
    },
    {
      id: 'thick_skin',
      name: '钝感力满级',
      rarity: 'rare',
      desc: '导师骂完左耳进右耳出，审稿人拒稿内心毫无波澜。',
      pointBonus: 0,
      initial: { SAN: 2 },
      mods: { sanResist: 0.3 }
    },
    {
      id: 'senior_legacy',
      name: '师兄遗产继承者',
      rarity: 'rare',
      desc: '接手了一个跑得通的工程模板和祖传代码，省下半年摸索时间。',
      pointBonus: 0,
      initial: { INT: 1 },
      initialThesis: 8,
      mods: { researchRate: 0.07 }
    },
    {
      id: 'night_owl',
      name: '深夜灵感爆发',
      rarity: 'rare',
      desc: '凌晨一点智商达到巅峰，但小心被早八打卡抓个正着。',
      pointBonus: 0,
      flags: ['night_owl'],
      initial: { INT: 1 },
      mods: { researchRate: 0.1 }
    },
    {
      id: 'matlab_artisan',
      name: 'MATLAB 绘图工匠',
      rarity: 'rare',
      desc: '一张配色高级的对比图让审稿人赏心悦目，小修概率提升。',
      pointBonus: 0,
      initial: { INT: 1 },
      mods: { acceptBonus: 0.07 }
    },
    {
      id: 'patent_hunter',
      name: '专利水王',
      rarity: 'rare',
      desc: '写完论文顺手拆两篇发明专利，答辩材料瞬间厚了一倍。',
      pointBonus: 0,
      initial: { LUK: 1 },
      initialAdvisor: 8
    },
    {
      id: 'gym_rat',
      name: '健身房常客',
      rarity: 'rare',
      desc: '每天坚持卧推和跑步，体质强健，心态稳健。',
      pointBonus: 0,
      initial: { VIT: 2 },
      mods: { vitResist: 0.2 }
    },
    {
      id: 'backup_freak',
      name: '3-2-1 备份强迫症',
      rarity: 'rare',
      desc: '本地、硬盘、云端三重备份，绝不发生论文删库惨案。',
      pointBonus: 0,
      flags: ['backup_freak'],
      initial: { SAN: 1 }
    },
    {
      id: 'lucky_reviewer',
      name: '友善审稿人光环',
      rarity: 'rare',
      desc: '外审更容易撞见“This paper is well written”的天使审稿人。',
      pointBonus: 0,
      initial: { LUK: 2 },
      mods: { acceptBonus: 0.08 }
    },
    {
      id: 'bonus_point',
      name: '天赋异禀',
      rarity: 'rare',
      desc: '初始可分配属性点 +2。',
      pointBonus: 2
    },
    {
      id: 'social_butter',
      name: '茶歇社交达人',
      rarity: 'rare',
      desc: '每次学术会议都能精准端着甜点认识领域大牛。',
      pointBonus: 0,
      initial: { LUK: 1 },
      initialAdvisor: 10
    },
    {
      id: 'quiet_coder',
      name: '沉默代码机器',
      rarity: 'rare',
      desc: '不爱说话但 bug 极少，Python / PyTorch 管道稳如老狗。',
      pointBonus: 0,
      initial: { INT: 1 },
      mods: { researchRate: 0.09 }
    },

    // ===== 普通 (common) =====
    { id: 'tea_lover', name: '保温杯枸杞', rarity: 'common', desc: '博一就开始养生，体质 +1。', pointBonus: 0, initial: { VIT: 1 } },
    { id: 'cat_owner', name: '云吸猫专家', rarity: 'common', desc: '刷到校园橘猫就能回血，心态 +1。', pointBonus: 0, initial: { SAN: 1 } },
    { id: 'coupon_master', name: '拼好饭战神', rarity: 'common', desc: '经费再抠门也能活出性价比，开局多攒点私房钱。', pointBonus: 0, initialMoney: 3500 },
    { id: 'good_sleep', name: '沾枕头就着', rarity: 'common', desc: '睡眠质量极佳，体质 +1，发量 +5%。', pointBonus: 0, initial: { VIT: 1 }, initialHair: 5 },
    { id: 'tidy_desk', name: '桌面整洁控', rarity: 'common', desc: '顺便很擅长被罚打扫卫生时拿满分。', pointBonus: 0, initial: { SAN: 1 } },
    { id: 'ppt_beautifier', name: 'PPT 排版小能手', rarity: 'common', desc: '答辩和汇报观感加分，导师关系 +8。', pointBonus: 0, initialAdvisor: 8 },
    { id: 'milk_tea', name: '奶茶续命', rarity: 'common', desc: '全糖加料是唯一真理，心态 +1。', pointBonus: 0, initial: { SAN: 1 } },
    { id: 'fast_typer', name: '盲打八十码', rarity: 'common', desc: '打字快到键盘冒火星，大论文进度 +4%。', pointBonus: 0, initialThesis: 4 },
    { id: 'procrastinator', name: '拖延症晚期', rarity: 'common', desc: 'DDL 前 48 小时爆发出惊人潜能，平时心态 +1 但前期推进略慢。', pointBonus: 0, flags: ['procrastinator'], initial: { SAN: 1 }, mods: { researchRate: -0.04, thesisRate: 0.04 } },
    { id: 'bald_ancestor', name: '家族遗传早秃', rarity: 'common', desc: '发际线天生退后三厘米（初始发量 -12%），但智商 +1。', pointBonus: 0, initial: { INT: 1 }, initialHair: -12 },
    { id: 'excel_pro', name: '财务报销老手', rarity: 'common', desc: '贴发票、找签字、跑财务一气呵成，导师关系 +6。', pointBonus: 0, initialAdvisor: 6 },
    { id: 'music_focus', name: '降噪耳机焊死', rarity: 'common', desc: '戴上白噪音世界清静了，科研效率小幅提升。', pointBonus: 0, mods: { researchRate: 0.04 } },
    { id: 'early_bird', name: '早起爱好者', rarity: 'common', desc: '不迟到率提升，体质 +1。', pointBonus: 0, initial: { VIT: 1 } },
    { id: 'lucky_coin', name: '考研捡的钢镚', rarity: 'common', desc: '据说能带来一点微弱好运，家境/运气 +1。', pointBonus: 0, initial: { LUK: 1 } },
    { id: 'extra_pt_1', name: '一点小聪明', rarity: 'common', desc: '初始属性点 +1。', pointBonus: 1 },
    { id: 'noodle_fan', name: '碳水爱好者', rarity: 'common', desc: '顿顿碳水快乐加倍，心态 +1，体质微升。', pointBonus: 0, initial: { SAN: 1 } },
    { id: 'umbrella_boy', name: '随身带伞', rarity: 'common', desc: '刮风下雨从不淋湿，运气 +1。', pointBonus: 0, initial: { LUK: 1 } },
    { id: 'bad_stomach', name: '脆皮肠胃', rarity: 'common', desc: '熬夜点外卖容易拉肚子，体质 -1，但心态磨练 +1。', pointBonus: 0, initial: { VIT: -1, SAN: 1 } },
    { id: 'notebook_freak', name: '手帐记录狂', rarity: 'common', desc: '实验参数记满五个笔记本，论文写作更顺。', pointBonus: 0, initialThesis: 3, mods: { thesisRate: 0.04 } },
    { id: 'bilibili_phd', name: '兼职B站UP主', rarity: 'common', desc: '喜欢拍“读博的一天”，说不定能火成科研大V。', pointBonus: 0, flags: ['bili_up'], initial: { SAN: 1 }, initialMoney: 1500 },
    { id: 'keyboard_mod', name: '客制化键盘发烧友', rarity: 'common', desc: '码字手感拉满，静音轴确保不被同门暗杀。', pointBonus: 0, initial: { SAN: 1 } },
    { id: 'cold_resistant', name: '抗冻基因', rarity: 'common', desc: '零下二十度出门也不抖，冬天实验体质损耗降低。', pointBonus: 0, initial: { VIT: 1 } },
    { id: 'taxi_remember', name: '导航强迫症', rarity: 'common', desc: '上出租车第一句永远是“师傅走高速”，省钱又省心。', pointBonus: 0, flags: ['taxi_highway'], initial: { LUK: 1 } },
    { id: 'english_dict', name: '背过红宝书', rarity: 'common', desc: '至少能流畅读懂 abstract 和 conclusion。', pointBonus: 0, mods: { acceptBonus: 0.02 } }
  ];

  const TALENT_MAP = {};
  for (const t of TALENTS) TALENT_MAP[t.id] = t;

  function getTalent(id) {
    return TALENT_MAP[id] || null;
  }

  return {
    TALENTS,
    TALENT_MAP,
    getTalent
  };
});
