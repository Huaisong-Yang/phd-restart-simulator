(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PhDSim = root.PhDSim || {};
    root.PhDSim.eventsDisciplines = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // 四大通用学科专属事件（CS / 生化环材 / 传统工科 / 人文社科）
  const EVENTS_DISCIPLINES = [
    // ===== 计算机 / AI (cs) =====
    { id: 'cs_gpu_war', disciplines: ['cs'], minMonth: 1, maxMonth: 96, cooldown: 8, weight: 5, text: '同门把 8 张 A100 全部占满跑“消融实验”，你在微信群里卑微敲字：“哥，借两张卡验证一下 idea 呗？”', delta: { SAN: -1, research: 8 } },
    { id: 'cs_oom', disciplines: ['cs'], minMonth: 2, maxMonth: 96, cooldown: 7, weight: 5, text: '炼了 36 个小时的丹，眼看 Loss 曲线完美下降，结果第 99 个 epoch 准时弹出 `CUDA out of memory`。', delta: { SAN: -2, hair: -3, VIT: -1 } },
    { id: 'cs_sota', disciplines: ['cs'], minMonth: 8, maxMonth: 96, cooldown: 14, weight: 4, text: '奇迹降临！改了一行学习率调度策略后，你的模型在 4 个公开数据集上全面刷新 SOTA，笑得合不拢嘴。', delta: { research: 32, thesis: 5, SAN: 2, INT: 1 } },
    { id: 'cs_scoop', disciplines: ['cs'], minMonth: 10, maxMonth: 90, cooldown: 16, weight: 3, text: '刷 arXiv 时心头一凉：某大厂团队昨天挂出来的论文，和你写了一半的方法撞车 90%！你含泪连夜换角度。', delta: { SAN: -2, research: -6, hair: -4 } },
    { id: 'cs_github_star', disciplines: ['cs'], minMonth: 12, maxMonth: 96, cooldown: 18, weight: 3, text: '把实验代码整理开源放到 GitHub 上，一周内竟然突破了 1,000 Stars，还有海外学者发来合作邀请！', delta: { SAN: 2, LUK: 1, research: 16, activity: 1 } },
    { id: 'cs_ddl_neurips', disciplines: ['cs'], minMonth: 6, maxMonth: 96, condition: (s) => s.calendarMonth === 5 || s.calendarMonth === 9, cooldown: 10, weight: 5, text: '顶会 DDL 前 48 小时，整个实验室灯火通明，桌上摆满红牛和冰美式，人人眼神如同丧尸却手速飞快。', delta: { research: 24, VIT: -1, hair: -4 } },
    { id: 'cs_intern_tempt', disciplines: ['cs'], minMonth: 18, maxMonth: 50, cooldown: 16, weight: 3, text: '某大厂 AI Lab 发来实习邀请，日薪高到让你瞬间怀疑读博的意义。你偷偷查了请假条，又默默关掉了。', delta: { SAN: -1, money: 500 } },
    { id: 'cs_bug_typo', disciplines: ['cs'], minMonth: 4, maxMonth: 96, cooldown: 10, weight: 4, text: '排查了一周为什么效果不如 baseline，最后发现是训练脚本里把 `val_loader` 和 `test_loader` 写反了。', delta: { SAN: -2, INT: 1, hair: -3 } },
    { id: 'cs_docker_hell', disciplines: ['cs'], minMonth: 1, maxMonth: 90, cooldown: 12, weight: 3, text: '为了复现顶会代码折腾了一整天 PyTorch / CUDA / GCC 版本依赖，最后在 README 里发现作者只写了“Works on my machine”。', delta: { SAN: -1, research: 8 } },
    { id: 'cs_agent_help', disciplines: ['cs'], minMonth: 6, maxMonth: 96, cooldown: 11, weight: 4, text: '用 AI 编程助手重构了祖传评估脚本，顺手抓出 2 个隐藏极深的指标计算 bug，效率翻倍！', delta: { research: 20, thesis: 3, INT: 1 } },
    { id: 'cs_leak_panic', disciplines: ['cs'], minMonth: 12, maxMonth: 96, cooldown: 18, weight: 2, text: '实验结果好得离谱，你激动了三分钟后突然冷静下来排查数据泄露——果然，归一化提前看了验证集。', delta: { SAN: -2, INT: 1 } },
    { id: 'cs_gpu_burn', disciplines: ['cs'], minMonth: 12, maxMonth: 80, cooldown: 20, weight: 2, text: '服务器机房空调罢工，显卡温度飙到 95℃，触发自动断电保护，全组一起在走廊等运维来修。', delta: { SAN: -1, research: -4 } },

    // ===== 生化环材 (biochem) =====
    { id: 'bc_cell_contam', disciplines: ['biochem'], minMonth: 1, maxMonth: 96, cooldown: 10, weight: 5, text: '早上打开培养箱一看，辛辛苦苦养了两周的细胞全部染菌变浑。你端着培养皿站在超净台前陷入长久的沉默。', delta: { SAN: -2, research: -6, hair: -3 } },
    { id: 'bc_column_night', disciplines: ['biochem'], minMonth: 3, maxMonth: 96, cooldown: 9, weight: 5, text: '连夜过柱子接了 120 支试管，满实验室都是乙酸乙酯味。点板一照紫外灯，居然真的分出了主产物！', delta: { research: 24, VIT: -1, SAN: 1 } },
    { id: 'bc_tem_queue', disciplines: ['biochem'], minMonth: 6, maxMonth: 96, cooldown: 11, weight: 4, text: '为了约到凌晨三点的透射电镜（TEM）测试机时，你定好闹钟裹着羽绒服穿越大半个校园去扫样。', delta: { research: 18, VIT: -2, hair: -2 } },
    { id: 'bc_crystal', disciplines: ['biochem'], minMonth: 10, maxMonth: 96, cooldown: 18, weight: 3, text: '随手忘在通风橱角落两周的瓶子里，竟然长出了颗晶莹剔透的大单晶！导师看完当场拍板冲顶刊。', delta: { research: 34, advisor: 12, SAN: 2 } },
    { id: 'bc_reagent_late', disciplines: ['biochem'], minMonth: 4, maxMonth: 96, cooldown: 12, weight: 4, text: '进口关键试剂卡在海关报关两周不到货，你的实验进度条彻底冻结在 37%。', delta: { SAN: -1, research: 2 } },
    { id: 'bc_mice_bite', disciplines: ['biochem'], minMonth: 6, maxMonth: 90, cooldown: 15, weight: 3, text: '给实验小鼠尾静脉注射时被它精准反咬一口，你忍痛稳住手完成了操作，内心尊称它为“鼠哥”。', delta: { VIT: -1, SAN: -1 } },
    { id: 'bc_lab_safety', disciplines: ['biochem'], minMonth: 1, maxMonth: 96, cooldown: 14, weight: 3, text: '教育部实验室安全大检查突袭！全组停工三天疯抢标签、整理危化品柜，像准备迎接世纪大考。', delta: { VIT: -1, advisor: 4 } },
    { id: 'bc_xrd_peak', disciplines: ['biochem'], minMonth: 8, maxMonth: 96, cooldown: 12, weight: 4, text: 'XRD 衍射峰完美对齐标准卡片，Raman 光谱峰位漂移恰到好处，你甚至想把谱图打印下来贴床头。', delta: { research: 22, thesis: 4, SAN: 2 } },
    { id: 'bc_pcr_empty', disciplines: ['biochem'], minMonth: 6, maxMonth: 96, cooldown: 12, weight: 4, text: '跑了一下午电泳，上紫外成像仪一看——除了 Marker 亮得刺眼，你的样品泳道干净得像白纸。', delta: { SAN: -2, hair: -2 } },
    { id: 'bc_glove_sweat', disciplines: ['biochem'], minMonth: 1, maxMonth: 96, cooldown: 10, weight: 3, text: '夏天穿白大褂戴双层丁腈手套做完六小时合成，摘手套时能倒出半两汗。', delta: { VIT: -1, research: 12 } },
    { id: 'bc_repeat_fail', disciplines: ['biochem'], minMonth: 12, maxMonth: 96, cooldown: 14, weight: 3, text: '想复现顶刊里的“一锅法”实验，结果严格按照 SI 步骤做出来一锅黑乎乎的不明糊状物。', delta: { SAN: -1, research: 4 } },
    { id: 'bc_paper_fig', disciplines: ['biochem'], minMonth: 16, maxMonth: 96, cooldown: 12, weight: 3, text: '花了整整五天用渲染软件画出一张极度炫酷的机理示意图，连同门都夸“这是封面图水准”。', delta: { research: 14, thesis: 4, SAN: 1 } },

    // ===== 传统工科 (eng) =====
    { id: 'eng_mesh_error', disciplines: ['eng'], minMonth: 1, maxMonth: 96, cooldown: 9, weight: 5, text: '有限元装配体划网格报了 147 个负体积单元错误，你在屏幕前手动修了两天拓扑才勉强跑起来。', delta: { SAN: -1, research: 12, hair: -2 } },
    { id: 'eng_factory_trip', disciplines: ['eng'], minMonth: 6, maxMonth: 96, cooldown: 10, weight: 5, text: '跟导师去合作工厂调试样机两周，戴安全帽在车间吃盒饭，虽然灰头土脸但拿到了珍贵的实测曲线。', delta: { research: 24, advisor: 8, VIT: -1, money: 800 } },
    { id: 'eng_horizontal', disciplines: ['eng'], minMonth: 8, maxMonth: 84, cooldown: 12, weight: 4, text: '又被抓去帮企业横向项目赶交付报告，PPT 改了 18 版，大论文一行没动，心里急得冒烟。', delta: { advisor: 10, thesis: -2, SAN: -1, money: 600 } },
    { id: 'eng_rig_break', disciplines: ['eng'], minMonth: 10, maxMonth: 90, cooldown: 16, weight: 3, text: '加载试验台上核心夹具突然“咔嚓”断裂，维修排期要等一个月。你对着断裂面拍了二十张照片当失效分析素材。', delta: { SAN: -2, research: 4 } },
    { id: 'eng_nsfc_draft', disciplines: ['eng'], minMonth: 5, maxMonth: 96, condition: (s) => s.calendarMonth === 1 || s.calendarMonth === 2, cooldown: 10, weight: 5, text: '寒假被迫留校帮导师打磨国自然基金本子，你感觉自己的立项依据写得连自己都快被感动了。', delta: { advisor: 12, INT: 1, VIT: -1, SAN: -1 } },
    { id: 'eng_curve_fit', disciplines: ['eng'], minMonth: 10, maxMonth: 96, cooldown: 12, weight: 4, text: '仿真曲线与台架试验结果误差竟然压进了 3% 以内！这一刻的成就感胜过中彩票。', delta: { research: 28, thesis: 5, SAN: 2 } },
    { id: 'eng_license_fail', disciplines: ['eng'], minMonth: 4, maxMonth: 96, cooldown: 14, weight: 3, text: '商业仿真软件的浮动 License 被隔壁课题组全部占光，你只能每五分钟点一次启动碰运气。', delta: { SAN: -1, research: -2 } },
    { id: 'eng_sensor_noise', disciplines: ['eng'], minMonth: 8, maxMonth: 96, cooldown: 12, weight: 4, text: '采集回来的振动信号全是 50Hz 工频干扰，你祭出带通滤波和小波降噪，总算抢救出有效峰值。', delta: { research: 18, INT: 1 } },
    { id: 'eng_patent_ok', disciplines: ['eng'], minMonth: 16, maxMonth: 96, cooldown: 16, weight: 3, text: '两年前递交的发明专利竟然收到了授权通知书，导师满意地点点头：“结题又多一条支撑材料。”', delta: { advisor: 8, SAN: 2, LUK: 1 } },
    { id: 'eng_safety_helmet', disciplines: ['eng'], minMonth: 10, maxMonth: 88, cooldown: 15, weight: 3, text: '现场测完数据坐绿皮夜车回校，车窗外掠过一排排路灯，你竟然在晃荡的车厢里把思路理顺了。', delta: { thesis: 6, SAN: 1 } },
    { id: 'eng_advisor_keep', disciplines: ['eng'], minMonth: 34, maxMonth: 60, cooldown: 18, weight: 3, text: '导师含糊其辞地说：“你那个二期横向项目还没收尾，再踏实干半年吧。”你心里咯噔一下。', delta: { advisor: 6, SAN: -2 } },
    { id: 'eng_draw_cad', disciplines: ['eng'], minMonth: 4, maxMonth: 96, cooldown: 12, weight: 3, text: '画了三天加工图纸，发给机加工师傅后被秒回一句：“这孔钻头根本伸不进去。”虚心受教连夜重画。', delta: { INT: 1, SAN: -1, research: 8 } },

    // ===== 人文社科 (humanities) =====
    { id: 'hm_brick_books', disciplines: ['humanities'], minMonth: 1, maxMonth: 96, cooldown: 9, weight: 5, text: '从图书馆背回八本砖头厚的经典专著，书脊比你一年的笔记还厚。精读完两本后感觉思想深邃了许多。', delta: { INT: 1, research: 16, VIT: -1 } },
    { id: 'hm_fieldwork', disciplines: ['humanities'], minMonth: 6, maxMonth: 90, cooldown: 12, weight: 5, text: '背着录音笔下乡做两周田野调查，喝了十几杯浓茶、访谈了三十位受访者，拿到了鲜活无比的一手材料。', delta: { research: 28, SAN: 2, thesis: 5, money: -600 } },
    { id: 'hm_c_journal_wait', disciplines: ['humanities'], minMonth: 12, maxMonth: 96, cooldown: 9, weight: 5, text: '投出去的 C 刊已经进入“外审”第 168 天，投稿系统像一潭死水。你甚至开始玄学拜起了文曲星。', delta: { SAN: -1, hair: -2 } },
    { id: 'hm_c_desk_rej', disciplines: ['humanities'], minMonth: 10, maxMonth: 96, cooldown: 12, weight: 4, text: '凌晨收到编辑部邮件：“不符合本刊近期用稿风格，退稿。”好消息是不耽误时间，坏消息是已经第七家了。', delta: { SAN: -2, hair: -2 } },
    { id: 'hm_transcribe', disciplines: ['humanities'], minMonth: 8, maxMonth: 90, cooldown: 12, weight: 4, text: '整理 18 小时的方言访谈录音逐字稿，耳朵里全是回音，但核心论点的脉络终于清晰浮现。', delta: { thesis: 9, research: 14, VIT: -1 } },
    { id: 'hm_100k_words', disciplines: ['humanities'], minMonth: 28, maxMonth: 96, cooldown: 8, weight: 5, text: '看着 Word 左下角字数统计终于跨过 80,000 字大关，你忍不住拍了张照片留念，距离十万字目标不远了！', delta: { thesis: 11, SAN: 2 } },
    { id: 'hm_archive_dust', disciplines: ['humanities'], minMonth: 6, maxMonth: 88, cooldown: 14, weight: 3, text: '在档案馆冷库里翻阅发黄的民国旧报，竟然挖到一段从未被学界引用过的关键史料！', delta: { research: 32, INT: 1, SAN: 2 } },
    { id: 'hm_workshop_coffee', disciplines: ['humanities'], minMonth: 10, maxMonth: 96, cooldown: 13, weight: 3, text: '参加青年学者工作坊，你的评议发言精准戳中核心理论张力，当场加了三位核心期刊编辑的微信。', delta: { LUK: 1, SAN: 2, advisor: 8, activity: 1 } },
    { id: 'hm_theory_crisis', disciplines: ['humanities'], minMonth: 14, maxMonth: 80, cooldown: 14, weight: 3, text: '读完一位法国后现代大师的译作，觉得每个汉字都认识，连在一起却完全看不懂自己在读什么。', delta: { SAN: -1, INT: 1, hair: -2 } },
    { id: 'hm_footnote_hell', disciplines: ['humanities'], minMonth: 32, maxMonth: 96, cooldown: 10, weight: 4, text: '编辑部要求把全篇尾注改成脚注并统一引文格式，你机械地核对了 240 条页码，眼睛快瞪成了斗鸡眼。', delta: { thesis: 7, VIT: -1, hair: -2 } },
    { id: 'hm_book_review', disciplines: ['humanities'], minMonth: 12, maxMonth: 88, cooldown: 16, weight: 3, text: '顺手写了一篇书评竟然被学术公众号转载并获赞三千，在圈子里小小露了回脸。', delta: { SAN: 2, research: 10 } },
    { id: 'hm_advisor_edit', disciplines: ['humanities'], minMonth: 20, maxMonth: 96, cooldown: 12, weight: 4, text: '导师逐字逐句改了你的绪论，红笔删掉了三分之一的虚词，留下的一句话直击要害。', delta: { advisor: 8, INT: 1, thesis: 6 } }
  ];

  return EVENTS_DISCIPLINES;
});
