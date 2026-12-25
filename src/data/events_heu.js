(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PhDSim = root.PhDSim || {};
    root.PhDSim.eventsHEU = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // 哈尔滨工程大学 · 哈工程船海 专属超硬核写实事件池（80+ 条）
  // 严格遵守：纯 AQWA / OrcaFlex / SESAM / ProteusDS / OpenFAST + MATLAB / Python / PyTorch + 东华数采软件与实测硬件
  // 所有 money 变化均为纯粹彩蛋吐槽，绝不触发破产或扣血！
  const EVENTS_HEU = [
    // ===== 作息/打卡/免组会/抠门经费日常 =====
    {
      id: 'heu_no_group_meeting',
      disciplines: ['heu_name'], minMonth: 2, maxMonth: 96,
      condition: (s) => s.flags.heu_hardcore_group,
      cooldown: 22, weight: 4,
      text: [
        '听说隔壁课题组每周六早上开 4 小时组会被轮番拷打，而你们组根本不开组会！你暗自庆幸，低头继续算自己的系泊张力。',
        '群里别的组正在连夜赶本周组会 PPT，而你无需汇报、安安静静把系泊工况批量跑完了，免组会真的太香了！'
      ],
      delta: { SAN: 2, research: 8 }
    },
    {
      id: 'heu_8to9_late_sweep',
      disciplines: ['heu_name'], minMonth: 2, maxMonth: 96,
      condition: (s) => s.flags.heu_hardcore_group && !s.flags.early8_saint,
      cooldown: 20, weight: 4,
      text: (s) => `早上 8:03 冲进${s.flags.heu_office || '行知楼'}，刚好迎面撞上导师巡场！没有废话，今天喜提“全实验室大扫除 + 倒垃圾”大礼包，外加一份 500 字检讨。`,
      delta: { SAN: -2, VIT: -1, advisor: -3 }
    },
    {
      id: 'heu_8to9_late_essay',
      disciplines: ['heu_name'], minMonth: 3, maxMonth: 96,
      condition: (s) => s.flags.heu_hardcore_group && !s.flags.early8_saint,
      cooldown: 22, weight: 4,
      text: (s) => `昨晚赶 OrcaFlex 到凌晨两点，今早实在没爬起来，8:15 才刷开${s.flags.heu_office || '行知楼'}大门。导师冷冷瞥了一眼：“回去把《时间管理与作息反思》写深刻点交给我。”`,
      delta: { SAN: -1, advisor: -4 }
    },
    {
      id: 'heu_8to9_streak',
      disciplines: ['heu_name'], minMonth: 4, maxMonth: 96,
      condition: (s) => Boolean(s.flags.heu_hardcore_group || s.flags.early8_saint),
      cooldown: 20, weight: 4,
      text: (s) => s.flags.early8_saint
        ? `你连续 30 天 7:50 打卡、21:05 离开${s.flags.heu_office || '行知楼'}，整栋楼的保洁阿姨都把你当成定时闹钟了。`
        : '本月严格执行早八晚九作息，居然一次都没迟到！没扫地也没写检讨，专注力拉满。',
      effect: (s) => {
        s.flags.early8_streak = (s.flags.early8_streak || 0) + 1;
        return { research: 18, thesis: 4, SAN: 1 };
      }
    },
    {
      id: 'heu_8to9_alarm_horror',
      disciplines: ['heu_name'], minMonth: 2, maxMonth: 96,
      condition: (s) => s.flags.heu_hardcore_group && !s.flags.early8_saint,
      cooldown: 24, weight: 3,
      text: '定在 7:15、7:20、7:25、7:30 的四个闹钟响到手机快发烫，你一个鲤鱼打挺抓起羽绒服冲向早八，成功在 7:59 踩点打卡！',
      delta: { VIT: -1, SAN: 1 }
    },
    {
      id: 'heu_8to9_21pm_release',
      disciplines: ['heu_name'], minMonth: 2, maxMonth: 96,
      condition: (s) => s.flags.heu_hardcore_group,
      cooldown: 24, weight: 3,
      text: '晚九点整的指针刚刚跳过去，同门们心照不宣地合上笔记本、背上书包，动作整齐得像军训散场。',
      delta: { SAN: 1, VIT: 1 }
    },
    {
      id: 'heu_stingy_subsidy',
      disciplines: ['heu_name'], minMonth: 4, maxMonth: 96,
      condition: (s) => s.flags.heu_hardcore_group,
      cooldown: 22, weight: 4,
      text: [
        '出差辛苦一个月回来盼着发点实验补贴，财务入账提醒一响——只有可怜的几百块。连去来福士的打车钱和 AI 会员都不够报，组里经费是真的抠门！',
        '月底满怀期待查补贴余额，发现还不如本科时兼职发两天传单多。你叹了口气，默默给自己的钱包上了炷香。'
      ],
      delta: { money: 280, SAN: -1 }
    },
    {
      id: 'heu_print_fee',
      disciplines: ['heu_name'], minMonth: 5, maxMonth: 96,
      condition: (s) => s.flags.heu_hardcore_group,
      cooldown: 24, weight: 3,
      text: '你想报销一包 28 块钱的 A4 打印纸，导师拿着发票端详了整整两分钟，语重心长地说：“尽量双面打，节约经费。”',
      delta: { money: -28, SAN: -1 }
    },
    {
      id: 'heu_stingy_tape',
      disciplines: ['heu_name'], minMonth: 6, maxMonth: 96,
      condition: (s) => s.flags.heu_hardcore_group,
      cooldown: 24, weight: 3,
      text: '实验室透明胶带和记号笔用光了，申请买 35 块耗材走了四道口头审批，你差点想自费网购算了。',
      delta: { money: -35, SAN: -1 }
    },
    {
      id: 'heu_advisor_sweep_inspect',
      disciplines: ['heu_name'], minMonth: 4, maxMonth: 96,
      condition: (s) => s.flags.heu_hardcore_group,
      cooldown: 24, weight: 3,
      text: '今天轮到迟到的同门罚打扫卫生，他一边拖地一边悲愤念叨：“我发了 B 刊怎么还要扫垃圾啊……”你忍住笑默默抬起了脚。',
      delta: { SAN: 2 }
    },

    // ===== 烟台研究院日常：海韵阁 5 大美食独立事件 + 行知楼 + 一公寓 + 八角湾 =====
    {
      id: 'heu_yt_hyg_bbq',
      disciplines: ['heu_name'], minMonth: 1, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'yantai',
      cooldown: 20, weight: 4,
      text: (s) => s.flags.haiyunge_foodie
        ? '卡着饭点第一个冲进烟台**海韵阁**，端出一盘滋滋冒油的**巴西烤肉饭**，阿姨多给了两大勺脆嫩肉片，幸福感原地起飞！'
        : '中午直奔烟台**海韵阁**窗口，点了一份招牌**巴西烤肉饭**配酸甜酱，满口焦香直接扫空一上午的疲劳。',
      effect: (s) => s.flags.haiyunge_foodie ? { SAN: 3, VIT: 1, money: -18 } : { SAN: 2, money: -18 }
    },
    {
      id: 'heu_yt_hyg_chicken',
      disciplines: ['heu_name'], minMonth: 1, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'yantai',
      cooldown: 20, weight: 4,
      text: '不想纠结吃啥时，烟台**海韵阁**的**鸡腿饭**永远是最稳的退路——一大只卤鸡腿加浇汁米饭，再加颗卤蛋直接吃撑！',
      delta: { SAN: 2, VIT: 1, money: -16 }
    },
    {
      id: 'heu_yt_hyg_noodle3',
      disciplines: ['heu_name'], minMonth: 1, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'yantai',
      cooldown: 20, weight: 4,
      text: '下雪吹海风冷得直缩脖子，直奔烟台**海韵阁**暴风吸入一碗**三合一肉臊子面**！肉香辣香蒜香拌匀，额头冒汗那一刻简直爽翻！',
      effect: (s) => s.flags.haiyunge_foodie ? { SAN: 3, VIT: 1, money: -16 } : { SAN: 2, VIT: 1, money: -16 }
    },
    {
      id: 'heu_yt_hyg_malatang',
      disciplines: ['heu_name'], minMonth: 1, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'yantai',
      cooldown: 20, weight: 4,
      text: '晚九点从行知楼冲进**海韵阁**，端起热气腾腾的**麻辣烫**再拼半份**炒饼**，麻酱香气瞬间治愈了被 AQWA 折磨一整天的灵魂。',
      delta: { SAN: 2, money: -17 }
    },
    {
      id: 'heu_yt_hyg_combo',
      disciplines: ['heu_name'], minMonth: 1, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'yantai',
      cooldown: 22, weight: 4,
      text: '今天在**海韵阁**换着花样吃：先看一眼**饺子**窗口，又馋**炒饭、炒面**，最后端了份两荤一素的实惠**套餐**，碳水满足感拉满！',
      delta: { SAN: 2, money: -15 }
    },
    {
      id: 'heu_yt_dorm_water',
      disciplines: ['heu_name'], minMonth: 1, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'yantai',
      cooldown: 20, weight: 4,
      text: [
        '晚上十一点拖着疲惫身躯回到**一公寓博士宿舍**，刚抹完洗发水，洗澡间热水突然“咔”一下变成了透心凉……你在水花里跳了一段激昂的踢踏舞。',
        '一公寓博士宿舍洗澡间的恒温阀再次进入玄学模式：左边滚烫如开水，往右一毫米冰冷如黄海海水，你小心翼翼微调了十分钟。'
      ],
      delta: { SAN: -1, VIT: -1 }
    },
    {
      id: 'heu_yt_dorm_washer',
      disciplines: ['heu_name'], minMonth: 1, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'yantai',
      cooldown: 20, weight: 4,
      text: [
        '抱着攒了一周的衣服冲进**一公寓博士宿舍**洗衣房，结果所有洗衣机不是显示“洗涤中”就是洗完了半天没人拿！你在走廊里干瞪眼等了四十分钟。',
        '难得在一公寓抢到一台空闲洗衣机，扫码付款那一秒才发现刚才倒计时 0 分的机器里还躺着别人的袜子，心态微炸。'
      ],
      delta: { SAN: -1 }
    },
    {
      id: 'heu_yt_xingzhi',
      disciplines: ['heu_name'], minMonth: 2, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'yantai',
      cooldown: 20, weight: 4,
      text: [
        '深夜的**行知楼**办公室安静得只剩键盘敲击声和窗外的海风。你一口气把系泊张力脚本和图表调通，感觉自己简直无敌！',
        '晚自习时刻的**行知楼**里大家各自低头死磕，窗外灯火稀疏，你的论文第三章终于稳稳收尾！'
      ],
      delta: { research: 18, thesis: 3, SAN: 1 }
    },
    {
      id: 'heu_yt_wind_paper',
      disciplines: ['heu_name'], minMonth: 2, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'yantai',
      cooldown: 24, weight: 3,
      text: '抱着一摞刚打印好的申报材料走出**行知楼**，烟台海风一个横扫差点把第 3 页刮进海里！你百米冲刺扑过去才抢救回来。',
      delta: { VIT: 1, SAN: -1 }
    },
    {
      id: 'heu_yt_snow_nest',
      disciplines: ['heu_name'], minMonth: 2, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'yantai' && (s.calendarMonth === 12 || s.calendarMonth === 1),
      cooldown: 22, weight: 4,
      text: '烟台不愧是著名“雪窝”！鹅毛大雪裹着海风横着糊脸，你顶风从一公寓跋涉到行知楼，到门口时眉毛已经挂满了冰碴。',
      delta: { VIT: -1, SAN: 1 }
    },
    {
      id: 'heu_yt_sunset_bay',
      disciplines: ['heu_name'], minMonth: 3, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'yantai' && (s.calendarMonth === 5 || s.calendarMonth === 9 || s.calendarMonth === 10),
      cooldown: 22, weight: 3,
      text: '忙里偷闲去八角湾海边蹲了一场橘子海日落，顺手买了份香喷喷的烟台焖子，所有拒稿焦虑随海浪一并退散。',
      delta: { SAN: 3, money: -15 }
    },
    {
      id: 'heu_yt_temp_swing',
      disciplines: ['heu_name'], minMonth: 1, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'yantai' && (s.calendarMonth === 4 || s.calendarMonth === 10),
      cooldown: 24, weight: 2,
      text: '烟台春秋早晚温差太魔幻，早上出门冻得发抖，中午在行知楼门口晒到怀疑人生，果断给包里常备了一件防风冲锋衣。',
      delta: { VIT: -1, SAN: 1 }
    },
    {
      id: 'heu_yt_seafood_street',
      disciplines: ['heu_name'], minMonth: 4, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'yantai',
      cooldown: 24, weight: 3,
      text: '论文顺利投稿那天，和同门坐公交去开发区夜市整了一顿鲅鱼饺子和烤鱿鱼，烟台海鲜的鲜甜治愈一切！',
      delta: { SAN: 3, money: -95 }
    },
    {
      id: 'heu_motto_inspire',
      disciplines: ['heu_name'], minMonth: 3, maxMonth: 96,
      cooldown: 24, weight: 4,
      text: [
        '走在校园里抬头望见校训石上的**“大学至真，大工至善”**，再想起自己死磕许久的深海装备与系泊课题，心里突然又涌起一股踏实劲儿。',
        '改大论文改到怀疑人生时，想起“**大学至真，大工至善**”这八个字，深吸一口气重新打开了数据表格——真做科研的人，终究不会被辜负。'
      ],
      delta: { SAN: 2, research: 10, thesis: 2 }
    },

    // ===== 哈尔滨本部三大食堂（本部常驻 / 烟台赴本部做实验后解锁【隐藏食谱】！）=====
    {
      id: 'heu_tianmei_noodle',
      disciplines: ['heu_name'], minMonth: 1, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'harbin' || Boolean(s.flags.visited_harbin_lab),
      cooldown: 20, weight: 4,
      text: (s) => s.flags.heu_campus === 'yantai'
        ? '【本部出差隐藏食谱】只有哈尔滨本部才有的三大食堂（大美/小美/天美）！你趁来本部做实验，直奔**天美二楼**整了碗现泼辣子的油泼面，魂穿人间天堂！'
        : (s.flags.tianmei_believer
          ? '受不了了，下楼直奔天美二楼来一碗热腾腾的油泼面！辣椒油泼下去滋啦一声，你的灵魂当场满血复活。'
          : '忙完一上午直奔天美二楼，整了碗现泼辣子的油泼面，配瓣蒜，瞬间觉得读博也不是那么苦了。'),
      effect: (s) => (s.flags.tianmei_believer || s.flags.heu_campus === 'yantai')
        ? { SAN: 3, VIT: 1, money: -16 }
        : { SAN: 2, money: -16 }
    },
    {
      id: 'heu_damei_zhimei_beef',
      disciplines: ['heu_name'], minMonth: 1, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'harbin' || Boolean(s.flags.visited_harbin_lab),
      cooldown: 20, weight: 4,
      text: (s) => s.flags.heu_campus === 'yantai'
        ? '【本部出差隐藏食谱】来哈尔滨本部做完加载实验，火速打卡本部专属**大美三楼（至美）黑椒牛肉饭**！酱汁浓郁、肉量扎实，出差的苦瞬间清零！'
        : '晚上九点打卡结束，冲去大美三楼（至美）炫了一份黑椒牛肉饭！酱汁浓郁、肉量扎实，把今天的坏情绪全吃进肚子里。',
      effect: (s) => s.flags.heu_campus === 'yantai'
        ? { SAN: 3, VIT: 1, money: -22 }
        : { SAN: 2, VIT: 1, money: -22 }
    },
    {
      id: 'heu_xiaomei_quick',
      disciplines: ['heu_name'], minMonth: 1, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'harbin' || Boolean(s.flags.visited_harbin_lab),
      cooldown: 22, weight: 3,
      text: (s) => s.flags.heu_campus === 'yantai'
        ? '【本部出差隐藏食谱】赶实验午休只有四十分钟，顺路打卡哈尔滨本部**小美食堂**快速干完饭，打包热豆浆又冲回工程结构实验室。'
        : '午休只有四十分钟，在小美快速解决了午饭顺便打包一杯热豆浆，又元气满满回到工位。',
      delta: { SAN: 1, money: -14 }
    },
    {
      id: 'heu_hrb_guobaorou',
      disciplines: ['heu_name'], minMonth: 4, maxMonth: 96,
      condition: (s) => s.flags.heu_campus === 'harbin' || Boolean(s.flags.visited_harbin_lab),
      cooldown: 24, weight: 3,
      text: '在哈尔滨本部做完阶段测试，晚上冲出去整了盘酥脆酸甜的锅包肉外加两根蒜香红肠，冰城碳水快乐直接拉爆！',
      delta: { SAN: 3, VIT: 1, money: -78 }
    },
    {
      id: 'heu_hrb_phone_freeze',
      disciplines: ['heu_name'], minMonth: 3, maxMonth: 96,
      condition: (s) => (s.calendarMonth === 12 || s.calendarMonth === 1) && (s.flags.heu_campus === 'harbin' || Boolean(s.flags.visited_harbin_lab)),
      cooldown: 24, weight: 3,
      text: '哈尔滨零下二十五度寒风刺骨，你刚在实验楼门口掏出手机看了一眼时间，电量从 64% 一秒跳水自动关机，贴肚皮捂了十分钟才复活。',
      delta: { VIT: -1, SAN: -1 }
    },

    // ===== 三地副本：哈尔滨工程结构实验室 / 青岛水池 / 烟台中集来福士 / 中海油 =====
    {
      id: 'heu_hrb_struct_lab_cold',
      disciplines: ['heu_name'], minMonth: 3, maxMonth: 96,
      condition: (s) => s.calendarMonth === 11 || s.calendarMonth === 12 || s.calendarMonth === 1 || s.calendarMonth === 2,
      cooldown: 20, weight: 5,
      text: (s) => {
        const fromYT = s.flags.heu_campus === 'yantai' && !s.flags.visited_harbin_lab;
        return `${fromYT ? '从烟台飞回**哈尔滨本部**做实验，顺带解锁本部三大食堂【隐藏食谱】！' : ''}去哈尔滨本部工程结构实验室做低温加载标定。零下二十多度的冷风灌进门缝，手冻得快拿不住镊子，贴应变片全靠一口仙气吊着！`;
      },
      effect: (s) => {
        s.flags.visited_harbin_lab = true;
        return { research: 22, VIT: -2, hair: -2 };
      }
    },
    {
      id: 'heu_hrb_strain_drift',
      disciplines: ['heu_name'], minMonth: 5, maxMonth: 90,
      cooldown: 22, weight: 4,
      text: (s) => {
        const fromYT = s.flags.heu_campus === 'yantai' && !s.flags.visited_harbin_lab;
        return `${fromYT ? '出差来哈尔滨本部顺便解锁本部食堂隐藏食谱！' : ''}工程结构实验室测了整整一晚的张力计与光纤光栅数据，回屋导出来发现零点漂移严重——只能再冻一宿重新标定。`;
      },
      effect: (s) => {
        s.flags.visited_harbin_lab = true;
        return { SAN: -1, VIT: -1, research: 8, hair: -2 };
      }
    },
    {
      id: 'heu_donghua_daq',
      disciplines: ['heu_name'], minMonth: 6, maxMonth: 92,
      cooldown: 22, weight: 4,
      text: '东华数采软件在连续采集第 4 个小时突然卡顿闪退，万幸你提前开了分段自动保存，保住了关键波峰与张力时程数据！',
      delta: { SAN: -1, research: 6 }
    },
    {
      id: 'heu_donghua_bridge',
      disciplines: ['heu_name'], minMonth: 8, maxMonth: 92,
      cooldown: 24, weight: 3,
      text: '打开东华数采软件排查 16 通道应变片，发现 7 号通道怎么调零都不对——顺着线摸了十分钟才查出是焊点虚接，重新电烙铁补焊一招搞定。',
      delta: { research: 16, INT: 1 }
    },
    {
      id: 'heu_donghua_sample_rate',
      disciplines: ['heu_name'], minMonth: 10, maxMonth: 94,
      cooldown: 24, weight: 3,
      text: '用东华数采软件录了一整天数据，导出来一看采样率设成了 1000Hz，单个文件飙到 4.2GB！你含泪写 Python 降采样脚本清洗了一下午。',
      delta: { research: 12, SAN: -1 }
    },
    {
      id: 'heu_qingdao_pool_prep',
      disciplines: ['heu_name'], minMonth: 6, maxMonth: 92,
      cooldown: 22, weight: 4,
      text: (s) => s.flags.pool_veteran
        ? '赴青岛水池做缩尺模型试验！你闭着眼把系泊缆和水下张力计绑出教科书精度，造波机一开数据丝滑无比。'
        : '赴青岛水池连轴转一周：白天调试造波机与浪高仪，晚上趴在池边绑系泊缆，鞋子和裤腿每天都是湿的。',
      effect: (s) => s.flags.pool_veteran
        ? { research: 30, thesis: 5, SAN: 1, money: -200 }
        : { research: 22, thesis: 4, VIT: -1, money: -260 }
    },
    {
      id: 'heu_qingdao_sensor_water',
      disciplines: ['heu_name'], minMonth: 8, maxMonth: 90,
      cooldown: 24, weight: 4,
      text: '青岛水池大浪工况刚打出来，水下密封防水胶圈突然漏水！传感器读数瞬间狂跳 9999，全组拎着扳手紧急捞模型抢修。',
      delta: { SAN: -2, VIT: -1, research: 10, hair: -3 }
    },
    {
      id: 'heu_qingdao_truncation',
      disciplines: ['heu_name'], minMonth: 10, maxMonth: 88,
      cooldown: 24, weight: 4,
      text: '青岛水池水深不够，被迫连夜调整系泊截断等效设计方案，重新匹配静刚度与预张力曲线，总算把缩尺模型稳稳拉住。',
      delta: { research: 24, INT: 1, thesis: 4 }
    },
    {
      id: 'heu_qingdao_wave_calib',
      disciplines: ['heu_name'], minMonth: 9, maxMonth: 92,
      cooldown: 24, weight: 3,
      text: '在青岛水池通宵标定不规则波谱 JONSWAP，盯着浪高仪时程曲线把有效波高误差压进 3%，整组鼓掌庆祝！',
      delta: { research: 22, thesis: 3, VIT: -1, SAN: 2 }
    },
    {
      id: 'heu_qingdao_oil_hands',
      disciplines: ['heu_name'], minMonth: 8, maxMonth: 90,
      cooldown: 24, weight: 3,
      text: '青岛水池拆装完浮式平台钢构模型与配重块，两手沾满防锈机油，回酒店搓了三遍肥皂才干净。',
      delta: { VIT: -1, research: 14 }
    },
    {
      id: 'heu_raffles_taxi_traffic',
      disciplines: ['heu_name'], minMonth: 3, maxMonth: 96,
      cooldown: 20, weight: 4,
      text: (s) => s.flags.taxi_highway
        ? '打车去烟台中集来福士对接项目，你上车第一秒就喊了“师傅麻烦上高速”，准时赶到会议室，深藏功与名。'
        : '打车去烟台中集来福士，上车埋头回消息忘了告诉司机走高速！结果一路钻进市区连吃 18 个红绿灯，堵得心慌还多花了一截打车费。',
      effect: (s) => s.flags.taxi_highway
        ? { advisor: 4, SAN: 1, money: -45 }
        : { SAN: -1, money: -88 }
    },
    {
      id: 'heu_raffles_taxi_chat',
      disciplines: ['heu_name'], minMonth: 4, maxMonth: 96,
      cooldown: 24, weight: 3,
      text: '去烟台中集来福士打车遇到一位超级健谈的烟台师傅，一路大聊深水钻井平台和海上风电下水往事，比文献综述还生动。',
      delta: { SAN: 2, money: -52 }
    },
    {
      id: 'heu_raffles_overtime',
      disciplines: ['heu_name'], minMonth: 4, maxMonth: 96,
      cooldown: 20, weight: 4,
      text: (s) => s.flags.raffles_pen
        ? '在烟台中集来福士加班改申报材料到晚上十一点半，但你文思泉涌三下五除二收工，甲方面露赞许！'
        : '在烟台中集来福士会议室改技术申报材料改到晚上十二点才打车回院，路上连红绿灯都快睡着了，大论文进度一字没动。',
      effect: (s) => s.flags.raffles_pen
        ? { advisor: 12, research: 12, VIT: -1, money: 150 }
        : { advisor: 8, VIT: -1, SAN: -1, thesis: -1, hair: -2 }
    },
    {
      id: 'heu_raffles_midnight_snack',
      disciplines: ['heu_name'], minMonth: 6, maxMonth: 96,
      cooldown: 24, weight: 3,
      text: '在烟台中集来福士加班改申报书到夜里十一点，船厂接口人贴心点了一桌热乎炒菜当夜宵，瞬间感觉没那么苦了。',
      delta: { SAN: 2, advisor: 6 }
    },
    {
      id: 'heu_raffles_spec_check',
      disciplines: ['heu_name'], minMonth: 8, maxMonth: 96,
      cooldown: 24, weight: 3,
      text: '和烟台中集来福士总工逐行核对申报材料的技术指标表，一个小数点改了六遍，但拿到了最真实的工程边界条件！',
      delta: { advisor: 10, research: 16, INT: 1 }
    },
    {
      id: 'heu_cnooc_meeting',
      disciplines: ['heu_name'], minMonth: 8, maxMonth: 96,
      cooldown: 22, weight: 4,
      text: '参与中海油（CNOOC）深水平台系泊张力监测方案评审会，对方总工盯着你的实测预警曲线连连点头，直夸工程落地性强。',
      delta: { advisor: 10, research: 18, SAN: 2 }
    },
    {
      id: 'heu_cnooc_tencent_4h',
      disciplines: ['heu_name'], minMonth: 10, maxMonth: 96,
      cooldown: 24, weight: 3,
      text: '和中海油专家开了整整 4 个小时腾讯会议评审，你盯着屏幕记满 6 页纪要，耳机戴到耳朵隐隐发疼。',
      delta: { advisor: 8, VIT: -1, research: 12 }
    },
    {
      id: 'heu_miit_vawt_grant',
      disciplines: ['heu_name'], minMonth: 5, maxMonth: 96,
      cooldown: 22, weight: 4,
      text: '连夜赶工协助导师修改“科技部国重 · 垂直轴浮式风机”与“工信部高技术船舶专项”申报材料，技术指标表改到第 14 版终于封稿！',
      delta: { advisor: 12, INT: 1, VIT: -1, hair: -3 }
    },
    {
      id: 'heu_vawt_quarterly',
      disciplines: ['heu_name'], minMonth: 12, maxMonth: 94,
      cooldown: 24, weight: 3,
      text: '科技部国重垂直轴风机项目季度检查临近，你熬夜把气动载荷、平台六自由度响应与系泊张力汇总成 40 页精美汇报材料。',
      delta: { advisor: 10, thesis: 4, VIT: -1, hair: -2 }
    },
    {
      id: 'heu_nsfc_ship',
      disciplines: ['heu_name'], minMonth: 5, maxMonth: 96,
      condition: (s) => s.calendarMonth === 1 || s.calendarMonth === 2,
      cooldown: 20, weight: 4,
      text: '帮导师打磨船海领域国自然（NSFC）申请书，从气动-水动-系泊耦合机理一直改到研究基础，熬出两道黑眼圈。',
      delta: { advisor: 10, research: 14, VIT: -1, hair: -2 }
    },
    {
      id: 'heu_nsfc_mid_report',
      disciplines: ['heu_name'], minMonth: 16, maxMonth: 94,
      cooldown: 24, weight: 3,
      text: '协助整理国自然项目年度进展报告，把已发表的几篇论文和专利一一贴进成果清单，成就感意外不错。',
      delta: { advisor: 8, SAN: 1, thesis: 3 }
    },

    // ===== 纯水动力 / 系泊 / 优化 / 张力监测软件与学术日常 =====
    {
      id: 'heu_aqwa_boom',
      disciplines: ['heu_name'], minMonth: 2, maxMonth: 96,
      cooldown: 20, weight: 4,
      text: (s) => s.flags.hydro_god
        ? '你用 AQWA 一把算完 64 个浪向频域水动力系数，连 warning 都没弹一条！'
        : 'AQWA 频域水动力计算突然报出质量矩阵非正定错误，你查了整整一天发现是浮体湿表面法向量翻反了。',
      effect: (s) => s.flags.hydro_god ? { research: 24, SAN: 1 } : { SAN: -1, research: 6, hair: -2 }
    },
    {
      id: 'heu_aqwa_panel_check',
      disciplines: ['heu_name'], minMonth: 4, maxMonth: 96,
      cooldown: 24, weight: 3,
      text: '在 AQWA 里细致检查了浮体水线面单元尺寸与二阶漂移力收敛性，曲线平滑得让审稿人无可挑剔。',
      delta: { research: 18, INT: 1 }
    },
    {
      id: 'heu_orcaflex_diverge',
      disciplines: ['heu_name'], minMonth: 4, maxMonth: 96,
      cooldown: 20, weight: 4,
      text: (s) => s.flags.hydro_god
        ? '在 OrcaFlex 里耦合极端海况下悬链线系泊响应，时域步长稳如泰山，一次收敛出图！'
        : 'OrcaFlex 跑到 1800 秒时系泊张力突然发散冲上 10⁹ kN！整根海缆飞出了屏幕，电脑风扇像要起飞。',
      effect: (s) => s.flags.hydro_god ? { research: 24, thesis: 4 } : { SAN: -2, research: -2, hair: -3 }
    },
    {
      id: 'heu_orcaflex_touchdown',
      disciplines: ['heu_name'], minMonth: 8, maxMonth: 96,
      cooldown: 24, weight: 3,
      text: '调整了 OrcaFlex 悬链线触底段（TDP）海床刚度与阻尼参数，终于消除了非物理张力尖峰，结果瞬间漂亮！',
      delta: { research: 22, thesis: 4, SAN: 1 }
    },
    {
      id: 'heu_openfast_vawt',
      disciplines: ['heu_name'], minMonth: 5, maxMonth: 96,
      cooldown: 22, weight: 4,
      text: '在 OpenFAST / 自编气动代码里耦合垂直轴浮式风机（VAWT）气动载荷与平台六自由度运动，对比曲线终于咬合漂亮！',
      delta: { research: 24, INT: 1, thesis: 4 }
    },
    {
      id: 'heu_openfast_damping',
      disciplines: ['heu_name'], minMonth: 9, maxMonth: 96,
      cooldown: 24, weight: 3,
      text: '排查了三天垂直轴风机负气动阻尼诱发的纵摇失稳，改完变桨/阻尼策略后共振峰直接腰斩！',
      delta: { research: 22, INT: 1, SAN: 1 }
    },
    {
      id: 'heu_sesam_proteus',
      disciplines: ['heu_name'], minMonth: 6, maxMonth: 96,
      cooldown: 22, weight: 4,
      text: '熬夜用 SESAM 和 ProteusDS 做了交叉算例校核，平台 RAOs 和系泊张力谱居然误差不到 4%，妥妥的审稿加分项！',
      delta: { research: 22, thesis: 4, SAN: 1 }
    },
    {
      id: 'heu_matlab_opt',
      disciplines: ['heu_name'], minMonth: 8, maxMonth: 96,
      cooldown: 22, weight: 4,
      text: 'MATLAB + Python 多目标遗传算法跑了一整晚，Pareto 前沿极其丝滑——系泊最大张力下降 18%，材料成本反而降了！',
      delta: { research: 26, thesis: 5, SAN: 2 }
    },
    {
      id: 'heu_matlab_surrogate',
      disciplines: ['heu_name'], minMonth: 10, maxMonth: 96,
      cooldown: 24, weight: 3,
      text: '搭起 Kriging / 神经网络代理模型代替慢如蜗牛的时域耦合仿真，优化迭代耗时从 6 天压缩到 40 分钟！',
      delta: { research: 24, thesis: 4, INT: 1 }
    },
    {
      id: 'heu_pytorch_tension',
      disciplines: ['heu_name'], minMonth: 10, maxMonth: 96,
      cooldown: 22, weight: 4,
      text: '用 PyTorch 训练的代理模型完成系泊张力实时反演与断缆预警测试，推理耗时仅 3ms，直接把同门看呆。',
      delta: { research: 24, INT: 1, SAN: 2 }
    },
    {
      id: 'heu_pytorch_false_alarm',
      disciplines: ['heu_name'], minMonth: 12, maxMonth: 96,
      cooldown: 24, weight: 3,
      text: '极端涌浪工况下你的断缆预警模型突然狂报假阳性！紧急补了一批非稳态过渡样本重训，误报率终于压到 1% 以下。',
      delta: { research: 18, SAN: 1, hair: -2 }
    },
    {
      id: 'heu_oe_minor_vibe',
      disciplines: ['heu_name'], minMonth: 12, maxMonth: 96,
      cooldown: 22, weight: 3,
      text: '精读了最新一期《Ocean Engineering (OE)》和《Marine Structures (MS)》合集，一下子冒出三个能发 B 刊的新 idea！',
      delta: { research: 22, INT: 1, SAN: 1 }
    },
    {
      id: 'heu_energy_ae_read',
      disciplines: ['heu_name'], minMonth: 14, maxMonth: 96,
      cooldown: 22, weight: 3,
      text: '对照《Applied Energy (AE)》和《Energy》顶刊的范式重塑了你的风浪耦合效益评价指标，文章格局瞬间打开。',
      delta: { research: 20, thesis: 4 }
    },
    {
      id: 'heu_aor_jmsa_read',
      disciplines: ['heu_name'], minMonth: 10, maxMonth: 96,
      cooldown: 24, weight: 3,
      text: '翻阅本校学报英文版《JMSA》和《AOR》近两年系泊专题，顺手把综述引文补得既权威又接地气。',
      delta: { research: 16, thesis: 3 }
    },
    {
      id: 'heu_coe_shipmech',
      disciplines: ['heu_name'], minMonth: 10, maxMonth: 96,
      cooldown: 24, weight: 3,
      text: '阅读《China Ocean Engineering (COE)》和《船舶力学》中文经典论文，才发现当年老前辈的手算经验公式这么准。',
      delta: { research: 14, INT: 1 }
    },
    {
      id: 'heu_omae_isope',
      disciplines: ['heu_name'], minMonth: 16, maxMonth: 70,
      cooldown: 24, weight: 4,
      text: '顺利参加 OMAE / ISOPE（或 ICNAME）船海国际会议并作口头报告，成功拿满哈工程要求的“国际交流 1 学分”！',
      delta: { activity: 1, intlExchange: 1, SAN: 2, advisor: 8, research: 12 }
    },
    {
      id: 'heu_seminar_credit',
      disciplines: ['heu_name'], minMonth: 6, maxMonth: 45,
      cooldown: 20, weight: 4,
      text: '去学院听了第 N 场学术讲座，老老实实写完 500 字总结报告找导师签字存档，距离修满“学术活动”必修环节又近一步。',
      delta: { activity: 1, research: 4, SAN: 1 }
    },
    {
      id: 'heu_harbin_snow',
      disciplines: ['heu_name'], minMonth: 1, maxMonth: 96,
      condition: (s) => (s.calendarMonth === 12 || s.calendarMonth === 1) && (s.flags.heu_campus === 'harbin' || Boolean(s.flags.visited_harbin_lab)),
      cooldown: 22, weight: 3,
      text: '哈尔滨突降大雪，杏花街和船海楼屋顶披上厚厚银装。你踩着吱呀作响的积雪奔向早八，竟然觉得这景色挺浪漫。',
      delta: { SAN: 2, VIT: -1 }
    },
    {
      id: 'heu_yantai_sea_wind',
      disciplines: ['heu_name'], minMonth: 1, maxMonth: 96,
      condition: (s) => (s.calendarMonth === 5 || s.calendarMonth === 9) && s.flags.heu_campus !== 'harbin',
      cooldown: 22, weight: 3,
      text: '烟台八角湾傍晚海风微咸，你从行知楼溜达去海边吹了二十分钟风，把系泊截断算例和申报材料暂且抛到了太平洋里。',
      delta: { SAN: 2, VIT: 1 }
    },
    {
      id: 'heu_esi_upgrade_event',
      disciplines: ['heu_name'], minMonth: 24, maxMonth: 96,
      condition: (s) => s.papers.some((p) => p.status === 'accepted' && !p.esiUpgraded && (p.tier === 'B' || p.tier === 'C')),
      cooldown: 24, weight: 4,
      text: '🎉 重磅喜报！你的已发表论文在 Scopus 上被引增速冲进领域前 1%，正式入选 **ESI 高被引论文**！按哈工程船海学院 2025 版细则，该成果直接**跨级认定**！',
      effect: (s) => {
        const target = s.papers.find((p) => p.status === 'accepted' && !p.esiUpgraded && (p.tier === 'B' || p.tier === 'C'));
        if (target) {
          target.esiUpgraded = true;
          target.originalTier = target.tier;
          target.tier = target.tier === 'C' ? 'B' : 'A';
          if (target.tier === 'A') target.pubValue = Math.max(target.pubValue, 8);
          if (target.tier === 'B') target.pubValue = Math.max(target.pubValue, 5);
        }
        return { SAN: 4, advisor: 12 };
      }
    },
    {
      id: 'heu_year6_dorm_notice',
      disciplines: ['heu_name'], minMonth: 70, maxMonth: 74,
      unique: true, weight: 12,
      text: '【哈工程学籍提醒】满 6 年最长学习年限红线逼近！按规定结业后学校**不再提供宿舍**，你一边打包旧被褥找校外短租，一边咬碎后槽牙猛冲大论文。',
      delta: { SAN: -2, money: -2400, thesis: 8 }
    },
    {
      id: 'heu_article8_whisper',
      disciplines: ['heu_name'], minMonth: 48, maxMonth: 94,
      condition: (s) => s.papers.some((p) => p.status === 'accepted' && p.tier === 'C') && s.thesis >= 85 && s.advisor >= 70 && !s.flags.heu_article8_hint,
      unique: true, weight: 5,
      text: '【船海细则第八条】导师小声提示你：“如果实在差一点成果，你这工作量够扎实，满足 C 刊底线+3 位专家推荐，每次学位会可以冲一次**破格推荐**（名额仅 1 人）……”',
      effect: (s) => {
        s.flags.heu_article8_hint = true;
        s.flags.heu_article8_ready = true;
        return { SAN: 2 };
      }
    }
  ];

  return EVENTS_HEU;
});
