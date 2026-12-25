(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PhDSim = root.PhDSim || {};
    root.PhDSim.endings = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // 27 个多结局：写实主干 + 哈工程船海专属 + 3 个离谱彩蛋结局
  const ENDINGS = [
    // ===== 隐藏彩蛋结局 (legendary / epic) =====
    {
      id: 'nobel_turing',
      title: '学界传奇 · 改写教科书',
      category: 'easter',
      rarity: 'legendary',
      icon: '🏆',
      bonus: 95,
      epilogue: '你的博士论文与多篇 A 类顶刊直接开辟了全新的细分学派。答辩当天外校院士专程赶来鼓掌，十年后你的名字被印进了本科专业课教材的第三章。',
      hint: '累计发表 ≥2 篇 A 类顶刊/顶会，且智商 ≥11。'
    },
    {
      id: 'cyber_ascension',
      title: '赛博炼丹 · 学术飞升成仙',
      category: 'easter',
      rarity: 'legendary',
      icon: '✨',
      bonus: 90,
      epilogue: '【神秘U盘】彻底觉醒！你不再受限于盲审与延毕轮回，意识融入了分布式算力云海，每逢午夜还会显灵帮后辈把 OrcaFlex / PyTorch 调到一次收敛。',
      hint: '开局携带传说天赋【神秘U盘】并一路触发全部三段异常事件。'
    },
    {
      id: 'early8_saint_ending',
      title: '时间管理圣体 · 肉身成圣',
      category: 'easter',
      rarity: 'legendary',
      icon: '⏰',
      bonus: 85,
      epilogue: '连续多年风雨无阻早八晚九打卡零迟到，你竟然修成了传说中的“作息圣体”！你不仅顺利拿到博士学位，还顺带成了学院新一代门口吉祥物与纪律标杆。',
      hint: '携带【早八打卡圣体】天赋坚持完成学业并触发多次打卡连胜。'
    },
    {
      id: 'heu_early_legend',
      title: '哈工程提前毕业传说（全A盲审）',
      category: 'heu_grad',
      rarity: 'legendary',
      icon: '⚓',
      bonus: 90,
      epilogue: '满足【1A+1B / 3B】+ 开题中期双优 + 正式送审 **3 份全 A**！你践行着“大学至真，大工至善”，硬是在哈工程船海学院的地狱难度里撕开了提前毕业的传说通道，名字被导师挂在招生宣传 PPT 第一页炫耀了五年。',
      hint: '哈工程船海模式下满足提前毕业全部严苛条件并成功通过 3A 盲审。'
    },
    {
      id: 'bili_star',
      title: '百万粉科研大V',
      category: 'easter',
      rarity: 'epic',
      icon: '📺',
      bonus: 55,
      epilogue: '虽然读博过程一波三折，但你靠真实吐槽“博士生存实录 / AI 封号日常”火遍全网，顺手拿完学位后直接签约知识区头部 UP 主，年入百万！',
      hint: '携带【兼职B站UP主】天赋并多次爆火出圈。'
    },

    // ===== 哈工程船海专属毕业结局 =====
    {
      id: 'heu_top_scholar',
      title: '船海顶梁柱（A+学科名校/研究所）',
      category: 'heu_grad',
      rarity: 'epic',
      icon: '🚢',
      bonus: 65,
      epilogue: '你在 4 年内硬核拿下哈工程船海博士学位！手握 OE / MS / AE 甚至 A 类代表作，顺利入职国内顶尖船舶研究所 / 双一流高校 / 船级社，真正践行了“大学至真，大工至善”。',
      hint: '哈工程船海模式下正常 4 年内高质量毕业。'
    },
    {
      id: 'heu_deepsea_chief',
      title: '深海重器总师（中海油/中集来福士）',
      category: 'heu_grad',
      rarity: 'epic',
      icon: '🌊',
      bonus: 60,
      epilogue: '凭着青岛水池实测功底、来福士驻厂申报经验和张力监测绝活，你毕业即被中海油 / 烟台中集来福士高薪聘为核心技术专家。唯一不变的是：去现场依然记得提醒司机上高速！',
      hint: '哈工程船海模式下完成学业且偏向工程实践/张力监测或横向组。'
    },
    {
      id: 'heu_article8_miracle',
      title: '细则第八条 · 破格推荐上岸',
      category: 'heu_grad',
      rarity: 'epic',
      icon: '📜',
      bonus: 60,
      epilogue: '靠着扎实的学位论文与导师力保，你抢下了每次校学位会仅有的 **1 个第八条破格推荐名额**！在全场屏息的表决中惊险全票通过，堪称哈工程船海史诗级绝杀！',
      hint: '哈工程船海模式下满足第八条破格条件并触发推荐通过。'
    },
    {
      id: 'heu_delay_warrior',
      title: '船海延毕战神（厚积薄发）',
      category: 'heu_grad',
      rarity: 'rare',
      icon: '🛡️',
      bonus: 45,
      epilogue: '虽然延毕熬过了好几轮校学位会，还去哈尔滨零下二十度的实验室冻了又冻，但你最终硬扛着拿下了含金量十足的船海博士学位！走出实验室那一刻，不管是烟台海韵阁的三合一肉臊子面还是本部天美二楼的油泼面，仿佛都在为你庆功。',
      hint: '哈工程船海模式下延毕后成功毕业。'
    },

    // ===== 通用正常按时毕业结局 =====
    {
      id: 'grad_academia_star',
      title: '学术新星（名校教职/博后）',
      category: 'grad',
      rarity: 'epic',
      icon: '🎓',
      bonus: 60,
      epilogue: '手握过硬的代表作与漂亮的大论文，你在 4 年内准点毕业并收获海内外顶尖高校教职/博后 Offer，正式从“科研耗材”晋升为“下一代画饼大师”。',
      hint: '4 年内按时毕业且论文质量优秀。'
    },
    {
      id: 'grad_big_tech',
      title: '大厂特聘专家 · 年包惊人',
      category: 'grad',
      rarity: 'rare',
      icon: '💼',
      bonus: 45,
      epilogue: '博士学位到手第二天你就丝滑入职头部大厂/核心研究院，看到入职第一笔工资短信时，你觉得当年熬的夜和被封的 AI 会员费全都值回票价。',
      hint: '4 年内按时毕业且博三选择偏向业界。'
    },
    {
      id: 'grad_civil_servant',
      title: '选调上岸 · 岁月静好',
      category: 'grad',
      rarity: 'rare',
      icon: '🏛️',
      bonus: 45,
      epilogue: '拿着崭新的双证成功通过省直选调。从此准点下班、周末不收导师微信，你终于体会到了“正常人类的幸福”。',
      hint: '4 年内按时毕业且心态稳健。'
    },
    {
      id: 'grad_smooth',
      title: '平稳着陆 · 博士毕业',
      category: 'grad',
      rarity: 'common',
      icon: '🎉',
      bonus: 35,
      epilogue: '你踩着 4 年学制的线完成了答辩。穿上红黑博士服抛起帽子的那一秒，你发誓这辈子再也不想看见“Under Review”这两个单词。',
      hint: '在 4 年（48 个月）内满足全部毕业要求。'
    },
    {
      id: 'grad_rich_happy',
      title: '带资毕业 · 潇洒人生',
      category: 'grad',
      rarity: 'rare',
      icon: '💎',
      bonus: 50,
      epilogue: '既有真才实学又有厚实家底，你优雅地用钞能力买齐了最顶配的会员与润色服务，4 年神清气爽拿下学位证。',
      hint: '顺利毕业且余额充足（家里有矿彩蛋）。'
    },

    // ===== 延毕毕业结局 =====
    {
      id: 'delay_top_comeback',
      title: '延毕战神 · 多年磨一剑',
      category: 'delay_grad',
      rarity: 'epic',
      icon: '⚔️',
      bonus: 50,
      epilogue: '虽然延毕多啃了好几年冷板凳，但你反而磨出了一篇足以让学界侧目的重磅代表作！晚一点没关系，赢到最后才是真本事。',
      hint: '延毕毕业且持有 ≥1 篇 A 类顶刊/顶会。'
    },
    {
      id: 'delay_bald_win',
      title: '惨胜如败 · 发量换学位',
      category: 'delay_grad',
      rarity: 'rare',
      icon: '🧑‍🦲',
      bonus: 38,
      epilogue: '你成功拿到了红灿灿的博士学位证书，但照镜子时头顶也反出了智慧的光芒。至少这辈子吹牛有资本：“看见没，每一根头发都换了篇 SCI。”',
      hint: '毕业时发量 ≤ 20%。'
    },
    {
      id: 'delay_living_fossil',
      title: '实验室活化石 · 终成正果',
      category: 'delay_grad',
      rarity: 'rare',
      icon: '🦴',
      bonus: 40,
      epilogue: '熬走了三届师弟师妹、送走了两任楼管阿姨后，你终于在第 6~8 年的学位会上听到“一致通过”！全场自发起立鼓掌，仿佛见证了一部史诗电影大结局。',
      hint: '在第 6 年（M66）以后终于成功毕业。'
    },
    {
      id: 'delay_safe_land',
      title: '大器晚成 · 顺利毕业',
      category: 'delay_grad',
      rarity: 'common',
      icon: '🌅',
      bonus: 30,
      epilogue: '虽比预计晚了一点点，但你顶住了停补与压力完成了毕业。那些走过的弯路，最终都变成了抗压肌肉。',
      hint: '在 M49~M96 延毕期间达成毕业要求。'
    },

    // ===== 哈工程专属失败 / 结业结局 =====
    {
      id: 'heu_blind_ddd',
      title: '盲审三D · 当场分流',
      category: 'fail',
      rarity: 'rare',
      icon: '💀',
      bonus: 12,
      epilogue: '史无前例的惨烈一幕——研究生院评阅书全部返回，屏幕赫然显示：**【D · D · D】**。按《哈工程细则第二十九条》类型 7，当场予以分流或退学，连改稿的机会都没有。',
      hint: '哈工程船海模式下正式送审开出 3 个 D（DDD）。'
    },
    {
      id: 'heu_gate_fail_twice',
      title: '两次考核未过 · 遗憾分流',
      category: 'fail',
      rarity: 'common',
      icon: '📉',
      bonus: 10,
      epilogue: '按哈工程博士培养红线，开题 / 中期 / 预答辩连续两次未通过，学校正式启动分流或退学程序。收拾工位时，你最后去吃了一碗热腾腾的肉臊子面（或本部天美油泼面），决定重新出发。',
      hint: '哈工程船海模式下开题/中期/预答辩任意一关连续两次不通过。'
    },
    {
      id: 'heu_year6_cert',
      title: '六年结业 · 搬离宿舍',
      category: 'fail',
      rarity: 'common',
      icon: '🧳',
      bonus: 22,
      epilogue: '满 6 年最长学习年限节点到来，你先办理了结业手续并按规定搬离宿舍。好消息是 8 年内仍有机会回校补答辩，你带着满脑子工程经验走向了烟台海风之外的广阔职场。',
      hint: '哈工程船海模式下第 6 年选择结业先行步入职场。'
    },

    // ===== 通用中途离场 / 失败结局 =====
    {
      id: 'burnout_hospital',
      title: '过劳住院 · 强制休学',
      category: 'fail',
      rarity: 'common',
      icon: '🏥',
      bonus: 8,
      epilogue: '连续熬夜冲刺终于触发了身体的最高警报，你在工位眼前一黑被同门紧急送进医院。医生没收了你的笔记本电脑：“命只有一条，科研停一停吧。”',
      hint: '体质（VIT）归零。'
    },
    {
      id: 'san_collapse',
      title: '心态崩盘 · 果断退学',
      category: 'fail',
      rarity: 'common',
      icon: '🫠',
      bonus: 8,
      epilogue: '无数个被拒稿、被封号、被催进度的深夜终于压垮了最后一根稻草。你递交了退学申请，走出校门深吸一口自由空气，眼泪混着笑声一起涌了出来。',
      hint: '心态（SAN）归零。'
    },
    {
      id: 'timeout_8years',
      title: '超期八年 · 遗憾清退',
      category: 'fail',
      rarity: 'common',
      icon: '⌛',
      bonus: 15,
      epilogue: '指针走过第 96 个月，8 年最长学习年限红线彻底落下帷幕。学院教务处含泪办完清退手续——你把最好的青春留给了实验室，但也终于彻底解放了。',
      hint: '到达第 96 个月仍未满足毕业要求。'
    },
    {
      id: 'academic_misconduct',
      title: '学术不端 · 撤销资格',
      category: 'fail',
      rarity: 'rare',
      icon: '🚫',
      bonus: 0,
      epilogue: '一念之差的美化数据最终被彻底查实。不仅学位泡汤，还喜提校内通报处分。谨记：学术诚信是科研人绝不可触碰的底线！',
      hint: '在伦理危机抉择中选择篡改数据且被查实。'
    },
    {
      id: 'quit_business',
      title: '退学跑路 · 反而暴富',
      category: 'fail',
      rarity: 'rare',
      icon: '🚀',
      bonus: 42,
      epilogue: '你在延毕边缘果断止损跳出学术围城，把几年攒下的算法与工程手艺直接做成行业解决方案创业。两年后公司顺利拿到 A 轮融资，顺手给母校捐了一台咖啡机。',
      hint: '在延毕第 5 年十字路口选择退学创业/转行。'
    },
    {
      id: 'delay_cert',
      title: '先结业闯荡 · 未来可期',
      category: 'fail',
      rarity: 'common',
      icon: '📦',
      bonus: 20,
      epilogue: '暂时告别校园先拿着结业证进入职场积累经验，离开了天天看审稿状态的焦虑后，你反而找回了对技术最初的热爱。',
      hint: '第 6 年选择先行结业离开校园。'
    }
  ];

  const ENDING_MAP = {};
  for (const e of ENDINGS) ENDING_MAP[e.id] = e;

  function getEnding(id) {
    return ENDING_MAP[id] || ENDING_MAP.grad_smooth;
  }

  return {
    ENDINGS,
    ENDING_MAP,
    getEnding
  };
});
