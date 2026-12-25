(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PhDSim = root.PhDSim || {};
    root.PhDSim.eventsCommon = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // 75+ 通用读博月度事件（含当代 AI / VPN / VPS 封号梗、神秘U盘彩蛋链、延毕期专属事件）
  // 铁律：money 仅作吐槽彩蛋，绝不扣 VIT/SAN 或触发破产！
  const EVENTS_COMMON = [
    // ===== 博一 ~ 博二 前期 (1-24) =====
    {
      id: 'c_fresh_badge',
      minMonth: 1, maxMonth: 6,
      weight: 3, unique: true,
      text: '拍了博士入学证件照，朋友圈文案写着“道阻且长，行则将至”。此刻的你眼神里还有清澈的光，发量也正值巅峰。',
      delta: { SAN: 1, money: -200 }
    },
    {
      id: 'c_course_pain',
      minMonth: 1, maxMonth: 12,
      weight: 3,
      text: '博士公共课《现代工程数学》结课，你在考场里把毕生推导功力全押在了最后一道证明题上。',
      delta: { INT: 1, VIT: -1, hair: -2 }
    },
    {
      id: 'c_lit_maze',
      minMonth: 1, maxMonth: 18,
      weight: 4,
      text: '你一口气下载了 87 篇 PDF 文献，建了 6 层嵌套文件夹，然后一个星期只读完了第一篇的摘要。',
      delta: { SAN: -1, research: 8 }
    },
    {
      id: 'c_gpt_ban',
      minMonth: 2, maxMonth: 96,
      cooldown: 10, weight: 4,
      text: (s) => s.flags.cyber_ladder
        ? '群里都在哀嚎 GPT Plus 账号又被批量封杀，而你优雅地切换了自己部署的干净 VPS 节点，稳如老狗。'
        : (s.flags.ai_addict
          ? '惨剧！DDL 前三天你的 ChatGPT Plus 账号突然喜提“Your account has been deactivated”，你盯着空白文档魂飞魄散。'
          : '你的 ChatGPT 订阅被风控封号，申诉邮件石沉大海，只能默默翻开十年前买的工具书。'),
      effect: (s) => s.flags.cyber_ladder
        ? { research: 10, SAN: 1 }
        : (s.flags.ai_addict ? { SAN: -2, money: -145, research: -4 } : { SAN: -1, money: -145 })
    },
    {
      id: 'c_claude_ban',
      minMonth: 3, maxMonth: 96,
      cooldown: 12, weight: 4,
      text: (s) => s.flags.cyber_ladder
        ? 'Claude 突然开启新一轮严格风控，同门全军覆没，只有你靠自建双跳节点保住了润色主力。'
        : '你刚把 8,000 字章节丢进 Claude 准备润色，页面一刷新弹出红字封号提示。这一刻，你真切感受到了科技卡脖子。',
      effect: (s) => s.flags.cyber_ladder ? { research: 12, thesis: 3 } : { SAN: -1, thesis: -2, money: -150 }
    },
    {
      id: 'c_google_ban',
      minMonth: 3, maxMonth: 96,
      cooldown: 14, weight: 3,
      text: 'Google 账号突然要求陌生号码二次验证，你绑定了三年的 Google Drive 文献盘和 Gemini 会员险些当场升天。',
      delta: { SAN: -1, money: -140 }
    },
    {
      id: 'c_vpn_drop',
      minMonth: 1, maxMonth: 96,
      cooldown: 8, weight: 4,
      text: (s) => s.flags.cyber_ladder
        ? '机房线路抽风，半个课题组断网抓狂，你五分钟切了备用 VPS 节点，顺便收获同门崇拜的目光。'
        : '晚上十一点赶稿正酣，VPN 突然全面断流，延迟飙到 999ms。你对着测速界面重启了七次路由器，心态微炸。',
      effect: (s) => s.flags.cyber_ladder ? { advisor: 4, SAN: 1 } : { SAN: -1, VIT: -1, hair: -2 }
    },
    {
      id: 'c_vps_ip_dead',
      minMonth: 6, maxMonth: 96,
      cooldown: 14, weight: 3,
      text: '你精心维护的 VPS 节点 IP 不幸阵亡，被迫深夜研究换 IP 工单与 SSH 端口，顺便多花了一笔续费冤枉钱。',
      delta: { SAN: -1, money: -88, INT: 1 }
    },
    {
      id: 'c_ai_hallucination',
      minMonth: 4, maxMonth: 96,
      cooldown: 12, weight: 3,
      text: '你让 AI 帮忙补了 5 条参考文献，投稿前顺手一查——4 篇的作者和期刊都是它用极其逼真的语气现编的！差点社会性死亡。',
      delta: { SAN: -1, INT: 1, hair: -2 }
    },
    {
      id: 'c_ai_sub_pain',
      minMonth: 2, maxMonth: 96,
      cooldown: 11, weight: 3,
      text: '月底查账单：博士补助还没捂热，GPT、Claude、Google 和 VPS 月租已经替你花掉一大截。“科研可以停，会员不能断。”',
      delta: { money: -460 }
    },
    {
      id: 'c_spring_festival',
      minMonth: 5, maxMonth: 96,
      condition: (s) => s.calendarMonth === 1 || s.calendarMonth === 2,
      cooldown: 10, weight: 6,
      text: (s) => s.month > 48
        ? '过年回家，七大姑八大姨问“还没毕业呀？隔壁二柱子娃都上幼儿园了”。你挤出职业微笑，内心默念“再忍半年”。'
        : '过年饭桌上亲戚问：“读博士出来是不是就当大学校长啦？一个月赚多少钱？”你默默扒了口米饭。',
      effect: (s) => s.month > 48 ? { SAN: -2, money: 500 } : { SAN: -1, money: 600 }
    },
    {
      id: 'c_senior_grad',
      minMonth: 1, maxMonth: 48,
      condition: (s) => s.calendarMonth === 6,
      cooldown: 12, weight: 4,
      text: '毕业季送走了两位同门师兄，他们脱下学位服合影时笑得像刚出狱，把一堆旧显示器、键盘和未解的 bug 留给了你。',
      delta: { SAN: 1, research: 8 }
    },
    {
      id: 'c_gym_recovery',
      minMonth: 1, maxMonth: 96,
      cooldown: 8, weight: 4,
      text: '良心发现去操场跑了五公里，回来洗个热水澡。原来只要不盯着屏幕，这个世界还是挺美好的。',
      delta: { VIT: 2, SAN: 1 }
    },
    {
      id: 'c_hotpot_party',
      minMonth: 1, maxMonth: 96,
      cooldown: 9, weight: 3,
      text: '和同门拼桌吃了一顿重辣火锅，大家把所有学术焦虑和导师吐槽全涮进了红油锅底里。',
      delta: { SAN: 2, VIT: -1, money: -120 }
    },
    {
      id: 'c_chair_squeak',
      minMonth: 1, maxMonth: 96,
      cooldown: 16, weight: 2,
      text: '工位人体工学椅的气压棒发出诡异异响，你上网搜了下新闻，决定今天还是站着写论文。',
      delta: { VIT: 1, SAN: -1 }
    },
    {
      id: 'c_all_nighter',
      minMonth: 6, maxMonth: 96,
      cooldown: 16, weight: 4,
      text: [
        '凌晨四点的校园安静得只剩风机声。你改完最后一张矢量图，抬头发现窗户外的天已经开始泛蓝。',
        '通宵赶完对比算例导出最后一张 CSV，合上电脑时听见楼下环卫车准时响起了音乐。',
        '本想只调半小时参数，回过神来手机闹钟已经提示“距离早八还有 1 小时 12 分钟”。'
      ],
      delta: { research: 18, thesis: 4, VIT: -1, hair: -4 }
    },
    {
      id: 'c_mentor_pie',
      minMonth: 4, maxMonth: 96,
      cooldown: 18, weight: 4,
      text: [
        '导师在走廊里拍拍你的肩膀：“这个方向做好了绝对是大突破，将来前途无量！”你点头如捣蒜，然后回去继续改排版。',
        '微信里导师画下宏伟蓝图：“咱们明年再冲个国家大项目，你就是核心骨干。”你回了个“收到！”，顺手点开招聘网站看了眼。',
        '导师语重心长地说：“年轻人别急着看眼前，多沉淀三年以后受益无穷。”你差点把刚喝进嘴里的水喷出来。'
      ],
      delta: { advisor: 6, SAN: -1, research: 4 }
    },
    {
      id: 'c_reimburse_hell',
      minMonth: 4, maxMonth: 96,
      cooldown: 18, weight: 3,
      text: [
        '财务报销退单第三回：这次原因是车票抬头多了一个空格、明细清单缺了经手人蓝章。你在行政楼走廊里跑断了腿。',
        '把 48 张小票贴成了一幅现代艺术拼贴画，结果财务老师一眼挑出第 19 张忘了附支付截图，当场打回。',
        '终于赶在财务关门前五分钟盖完最后一枚章，你捧着报销单走出行政楼，感觉像刚拿完国家奖学金。'
      ],
      delta: { SAN: -1, VIT: -1, money: -60 }
    },
    {
      id: 'c_data_loss',
      minMonth: 8, maxMonth: 80,
      cooldown: 24, weight: 2,
      text: (s) => s.flags.backup_freak
        ? '工位电脑硬盘突然发出咔哒异响当场暴毙，但你淡定掏出冷备移动硬盘——3-2-1 备份强迫症救了你一命！'
        : '蓝屏重启后，你写了整整两天的文档只剩下“未命名_最终版_改2.docx”里的三行字。空气瞬间凝固。',
      effect: (s) => s.flags.backup_freak ? { SAN: 2, research: 4 } : { SAN: -2, thesis: -5, hair: -5 }
    },
    {
      id: 'c_zotero_boom',
      minMonth: 6, maxMonth: 96,
      cooldown: 14, weight: 3,
      text: 'Word 里的文献插件突然全线报错，参考文献编号从 [1] 直接跳到了 [247]。你修了一整晚才勉强恢复正常。',
      delta: { SAN: -1, hair: -2 }
    },
    {
      id: 'c_rainy_sleep',
      minMonth: 1, maxMonth: 96,
      cooldown: 10, weight: 3,
      text: '外面连绵下雨，难得没啥急活，你在工位戴上降噪耳机补了一觉，醒来神清气爽。',
      delta: { VIT: 1, SAN: 1 }
    },
    {
      id: 'c_desk_plant',
      minMonth: 2, maxMonth: 60,
      unique: true, weight: 2,
      text: '在工位角上养了盆仙人掌，结果三个月后它竟然顽强地活了下来，还比你看起来有精神。',
      delta: { SAN: 1, money: -25 }
    },
    {
      id: 'c_overleaf_timeout',
      minMonth: 6, maxMonth: 96,
      cooldown: 10, weight: 3,
      text: '投稿前 1 小时 Overleaf 免费编译疯狂 Timeout，你咬牙忍痛折腾本地 TeXLive 环境，总算赶在 DDL 前点了 Submit。',
      delta: { research: 12, SAN: -1, hair: -3 }
    },
    {
      id: 'c_conference_snack',
      minMonth: 12, maxMonth: 60,
      cooldown: 14, weight: 3,
      text: '参加国内学术会议做口头报告，台下大佬们认真点了点头，茶歇的蛋糕也格外好吃，国际/学术交流进度+1。',
      delta: { SAN: 2, research: 10, advisor: 6, activity: 1 }
    },
    {
      id: 'c_bili_viral',
      minMonth: 6, maxMonth: 96,
      condition: (s) => Boolean(s.flags.bili_up),
      cooldown: 14, weight: 5,
      text: '你随手发的吐槽视频《凌晨两点在实验室与代码互殴》竟然涨了几万播放，弹幕全是“博士你好惨哈哈哈”。',
      effect: (s) => {
        s.flags.viral_count = (s.flags.viral_count || 0) + 1;
        return { SAN: 2, money: 2200 };
      }
    },
    {
      id: 'c_neck_cervical',
      minMonth: 14, maxMonth: 96,
      cooldown: 10, weight: 4,
      text: '连续伏案一周后颈椎发出清脆的“咔吧”声，你含泪去校医院挂了个理疗科，大夫说：“年轻人少低头。”',
      delta: { VIT: -1, money: -180 }
    },
    {
      id: 'c_dental_pain',
      minMonth: 10, maxMonth: 96,
      cooldown: 18, weight: 2,
      text: '赶论文上火智齿发炎，半边脸肿成仓鼠，疼得你对着屏幕流下了感动的泪水。',
      delta: { VIT: -1, SAN: -1, money: -400 }
    },
    {
      id: 'c_cat_campus',
      minMonth: 1, maxMonth: 96,
      cooldown: 9, weight: 3,
      text: '傍晚在教学楼门口遇到学校著名的胖橘，它主动蹭了蹭你的裤脚并准许你摸了十秒肚皮，治愈值爆表。',
      delta: { SAN: 2 }
    },
    {
      id: 'c_reviewer_delay',
      minMonth: 14, maxMonth: 96,
      condition: (s) => s.papers.some((p) => p.status === 'under_review'),
      cooldown: 8, weight: 4,
      text: '你每天刷新投稿系统 18 遍，状态依然是冷冰冰的“Under Review”。日期变了一次，大概是又一位审稿人拒绝了邀约。',
      delta: { SAN: -1, hair: -1 }
    },
    {
      id: 'c_breakthrough_shower',
      minMonth: 8, maxMonth: 88,
      cooldown: 12, weight: 4,
      text: '卡了半个月的理论瓶颈，竟然在洗澡冲头发的时候灵光一闪想通了！你湿着头发冲回书桌狂记三页公式。',
      delta: { research: 28, thesis: 5, INT: 1, SAN: 2 }
    },
    {
      id: 'c_draft_paper_push',
      minMonth: 6, maxMonth: 84,
      cooldown: 16, weight: 5,
      text: [
        '本月科研状态极佳，图表和数据齐备，一口气把小论文的实验对比章节写完并润色完毕。',
        '关掉微信弹窗进入心流三小时，方法推导顺得像开了外挂，小论文初稿一下子多出四页硬干货。',
        '把乱成一团的旧草稿彻底重构，引言的 Story 终于立住了，连自己读完都忍不住点头。'
      ],
      delta: { research: 24, thesis: 4 }
    },
    {
      id: 'c_thesis_grind',
      minMonth: 24, maxMonth: 96,
      cooldown: 16, weight: 6,
      text: [
        '关掉手机全神贯注推进学位论文，梳理创新点与章节逻辑，大论文进度稳步上涨。',
        '埋头把第三章和第四章的过渡段重新打磨了一遍，目录结构终于看起来像一本像样的博士论文。',
        '连续一周每日稳定输出 1,200 字，看着 Word 字数条一点点爬升，心里踏实了不少。'
      ],
      delta: { thesis: 9, VIT: -1, hair: -2 }
    },
    {
      id: 'c_peer_accepted',
      minMonth: 10, maxMonth: 70,
      cooldown: 12, weight: 3,
      text: '坐你隔壁工位的同门突然欢呼一声——他的顶刊录用了！你真诚地说“牛啊恭喜”，转身默默攥紧了拳头。',
      delta: { SAN: -1, research: 12 }
    },
    {
      id: 'c_bad_takeout',
      minMonth: 1, maxMonth: 96,
      cooldown: 12, weight: 3,
      text: '深夜点了一份评价可疑的拼好饭外卖，第二天在卫生间与论文进行了深入的灵魂对话。',
      delta: { VIT: -1, money: -18 }
    },
    {
      id: 'c_github_find',
      minMonth: 6, maxMonth: 80,
      cooldown: 14, weight: 3,
      text: '在 GitHub 上偶然挖到一个神仙开源工具库，恰好解决了你困扰已久的预处理步骤，效率起飞！',
      delta: { research: 20, SAN: 1 }
    },
    {
      id: 'c_winter_flu',
      minMonth: 1, maxMonth: 96,
      condition: (s) => s.calendarMonth === 11 || s.calendarMonth === 12 || s.calendarMonth === 1,
      cooldown: 12, weight: 4,
      text: '换季降温甲流席卷宿舍楼，你烧到 38.5℃ 仍惦记着没跑完的算例，被室友强行押去医院打点滴。',
      delta: { VIT: -2, SAN: -1, money: -260 }
    },
    {
      id: 'c_scholar_cite',
      minMonth: 18, maxMonth: 96,
      condition: (s) => s.papers.some((p) => p.status === 'accepted'),
      cooldown: 12, weight: 4,
      text: '打开 Scopus 顺手查了下自己的作者主页，惊喜发现论文新增了 5 条他引！虽然不多，但那种“有人在看我写的东西”的感觉真好。',
      delta: { SAN: 2, INT: 1 }
    },
    {
      id: 'c_hair_comb',
      minMonth: 16, maxMonth: 96,
      cooldown: 12, weight: 3,
      text: '清晨洗头低头一看地漏，陷入了短暂的沉默。你下单了一瓶据说很灵的防脱洗发水，但心里知道心理安慰居多。',
      delta: { hair: -5, SAN: -1, money: -129 }
    },
    {
      id: 'c_advisor_mood',
      minMonth: 6, maxMonth: 96,
      cooldown: 11, weight: 3,
      text: '导师今天难得心情大好，在群里发了个 50 元红包让你自己买水果，并说这周的进度“还算像样”。',
      delta: { advisor: 8, SAN: 2, money: 50 }
    },
    {
      id: 'c_advisor_angry',
      minMonth: 8, maxMonth: 96,
      cooldown: 12, weight: 3,
      text: '导师把你的初稿打了回来，批注满屏飘红：“逻辑混乱，重点不清，重写！”你深吸一口气，关掉微信开始返工。',
      delta: { advisor: -6, SAN: -2, research: 8, hair: -3 }
    },
    {
      id: 'c_family_call',
      minMonth: 1, maxMonth: 96,
      cooldown: 10, weight: 3,
      text: '晚上和家里通了二十分钟电话，爸妈只问你天冷有没有穿秋裤、吃饭有没有省钱，没催一句毕业。挂电话时眼眶有点热。',
      delta: { SAN: 2, VIT: 1 }
    },
    {
      id: 'c_blind_panic',
      minMonth: 36, maxMonth: 96,
      cooldown: 10, weight: 4,
      text: '刷到网上有人晒盲审“二B一C”延毕半年的帖子，你瞬间后背一凉，连夜又给自己的大论文补了三张对比表。',
      delta: { thesis: 7, SAN: -1, hair: -2 }
    },
    {
      id: 'c_campus_cherry',
      minMonth: 1, maxMonth: 96,
      condition: (s) => s.calendarMonth === 4 || s.calendarMonth === 5,
      cooldown: 12, weight: 3,
      text: '四月底的校园鲜花盛开，你在实验楼之间散步十分钟，短暂忘掉了所有 ddl 和审稿意见。',
      delta: { SAN: 2, VIT: 1 }
    },
    {
      id: 'c_typo_submit',
      minMonth: 12, maxMonth: 96,
      cooldown: 18, weight: 2,
      text: '论文刚点完 Submit 就发现摘要第一句有个低级拼写错误！你焦灼得在屋里绕了十圈，安慰自己“审稿人应该没看见”。',
      delta: { SAN: -1 }
    },
    {
      id: 'c_good_coffee',
      minMonth: 1, maxMonth: 96,
      cooldown: 10, weight: 3,
      text: '自己在工位冲了杯网购的挂耳黑咖啡，苦得灵魂出窍，但思路意外顺畅，一下午干掉了平时两天的活。',
      delta: { research: 14, SAN: 1, money: -12 }
    },
    {
      id: 'c_group_dinner',
      minMonth: 6, maxMonth: 72,
      cooldown: 14, weight: 3,
      text: '难得一次课题组聚餐，平时一脸严肃的师姐喝了半杯果酒后开始疯狂爆料毕业前的惊险故事。',
      delta: { SAN: 2, advisor: 4 }
    },
    {
      id: 'c_thesis_spell',
      minMonth: 32, maxMonth: 96,
      cooldown: 8, weight: 4,
      text: '把大论文通读了一遍，顺手改掉了 63 个中英文混用标点和 19 处图表编号错位，格式工整度飞升。',
      delta: { thesis: 10, hair: -2 }
    },
    {
      id: 'c_server_crash',
      minMonth: 6, maxMonth: 96,
      cooldown: 14, weight: 3,
      text: '半夜实验室突然短暂跳闸，没有 UPS 的工作站集体熄火，你对着漆黑屏幕发了三十秒呆，然后认命重跑。',
      delta: { SAN: -1, research: -4, hair: -2 }
    },
    {
      id: 'c_english_polish',
      minMonth: 14, maxMonth: 88,
      cooldown: 15, weight: 3,
      text: '咬牙给小论文买了一次专业润色，拿到改回来的稿子才发现原来地道的学术表达这么丝滑。',
      delta: { research: 16, INT: 1, money: -1800 }
    },

    // ===== 延毕期专属事件 (49-96) =====
    {
      id: 'c_delay_stipend_stop',
      minMonth: 49, maxMonth: 96,
      unique: true, weight: 10,
      text: '正式进入延毕期！学校停发了国家助学金，看着工资卡余额归零的短信，你苦笑一声：“终于活成了纯粹的学术志愿者。”',
      delta: { SAN: -2, advisor: 2 }
    },
    {
      id: 'c_delay_newbies',
      minMonth: 49, maxMonth: 96,
      cooldown: 10, weight: 6,
      text: '实验室新入学的博一新生毕恭毕敬地叫你“老前辈”，你恍惚想起自己刚来那年也是这么水灵灵的。',
      delta: { SAN: -1, advisor: 5 }
    },
    {
      id: 'c_delay_night_walk',
      minMonth: 49, maxMonth: 96,
      cooldown: 9, weight: 5,
      text: '延毕后的校园总显得格外空旷。你夜跑完买了个烤冷面，默默发誓下一轮学位会一定要上岸。',
      delta: { VIT: 1, SAN: 1, thesis: 5 }
    },
    {
      id: 'c_delay_rent_pain',
      minMonth: 52, maxMonth: 96,
      cooldown: 10, weight: 5,
      text: '研究延毕租房问题，房东听说你在写博士论文居然免了你一半中介费，说“早点毕业我就给你发喜糖”。',
      delta: { money: -1600, SAN: 1 }
    },
    {
      id: 'c_delay_peer_wedding',
      minMonth: 50, maxMonth: 96,
      cooldown: 14, weight: 4,
      text: '本科同学发来婚礼请柬，备注“博士大人一定赏光”。你随了份子钱，祝他百年好合，然后继续改大论文。',
      delta: { money: -800, SAN: -1 }
    },
    {
      id: 'c_delay_focus',
      minMonth: 50, maxMonth: 96,
      cooldown: 7, weight: 6,
      text: '延毕反而磨平了浮躁。你彻底屏蔽社交，像苦行僧一样每天死磕模型与文字，成果推进意外扎实！',
      delta: { research: 24, thesis: 11, VIT: -1, hair: -3 }
    },
    {
      id: 'c_delay_offer_wait',
      minMonth: 50, maxMonth: 90,
      cooldown: 14, weight: 4,
      text: '心仪单位的 HR 发微信问：“学位证确定能拿到吗？”你手指悬在键盘上停了五秒，坚定回复：“稳了，正在收尾。”',
      delta: { SAN: -1, thesis: 6 }
    },
    {
      id: 'c_delay_fossil',
      minMonth: 62, maxMonth: 96,
      cooldown: 12, weight: 5,
      text: '连保卫处大爷都记住你的工位号了，晚上巡楼路过时还递给你一颗大白兔奶糖：“小伙子早点回去睡啊。”',
      delta: { SAN: 1, thesis: 6 }
    },
    {
      id: 'c_delay_last_sprint',
      minMonth: 74, maxMonth: 95,
      cooldown: 6, weight: 7,
      text: '距离最长学习年限红线越来越近，肾上腺素全面接管身体，你爆发出了此生最高的写作速度！',
      delta: { research: 26, thesis: 14, VIT: -2, hair: -5 }
    },

    // ===== 神秘U盘隐藏彩蛋链（对应《人生重开模拟器》神秘的小盒子）=====
    {
      id: 'c_usb_1',
      minMonth: 14, maxMonth: 45,
      condition: (s) => Boolean(s.flags.has_mysterious_usb) && !s.flags.usb_stage1,
      unique: true, weight: 18,
      text: '【神秘U盘】深夜你不小心把那个旧U盘插进了工作站。屏幕闪过一行青色小字：“检测到宿主科研怨气达标，是否加载《赛博学术飞升协议 v0.1》？”你以为是病毒，手抖点了取消。',
      effect: (s) => {
        s.flags.usb_stage1 = true;
        return { INT: 1, research: 12 };
      }
    },
    {
      id: 'c_usb_2',
      minMonth: 30, maxMonth: 75,
      condition: (s) => Boolean(s.flags.usb_stage1) && !s.flags.usb_stage2,
      unique: true, weight: 20,
      text: '【神秘U盘】停电的实验室里，U盘指示灯自行发出幽蓝色呼吸光！你笔记本里卡死半年的数学推导，竟在没有联网的情况下自己补完了整整五页无懈可击的证明……',
      effect: (s) => {
        s.flags.usb_stage2 = true;
        return { INT: 2, research: 35, thesis: 10, SAN: 1 };
      }
    },
    {
      id: 'c_usb_3',
      minMonth: 42, maxMonth: 90,
      condition: (s) => Boolean(s.flags.usb_stage2) && !s.flags.usb_ascended,
      unique: true, weight: 22,
      text: '【神秘U盘】U盘终于彻底解密！里面不是资料，而是来自 2099 年的你留下的学术奇点代码。键盘浮空、公式化作流光环绕周身——你好像可以跳出论文和盲审的轮回了！',
      effect: (s) => {
        s.flags.usb_ascended = true;
        return { INT: 3, SAN: 3 };
      }
    },

    // ===== 大扩容：四季校园 / 数字与AI日常 / 健康社交 / 4条3步微型连环故事线 =====
    { id: 'c_course_grab', minMonth: 1, maxMonth: 8, unique: true, weight: 4, text: '开学抢课像抢春运车票，你同时开了手机、平板和电脑三端狂点，终于在 0.8 秒内锁住了最不挂科的选修课。', delta: { SAN: 1, LUK: 1 } },
    { id: 'c_national_day_lab', minMonth: 1, maxMonth: 96, condition: (s) => s.calendarMonth === 10, cooldown: 20, weight: 4, text: '国庆朋友圈全在晒雪山和大海，你默默留在空荡荡的实验楼里独享千兆宽带，顺手把积压的图全画完了。', delta: { research: 16, thesis: 4, SAN: -1 } },
    { id: 'c_double11_buy', minMonth: 2, maxMonth: 96, condition: (s) => s.calendarMonth === 11, cooldown: 20, weight: 4, text: '双十一凑满减咬牙下单了人体工学腰靠和护颈枕，虽然钱包缩水一截，但坐八小时终于没那么酸了。', delta: { VIT: 1, SAN: 1, money: -399 } },
    { id: 'c_winter_solstice', minMonth: 3, maxMonth: 96, condition: (s) => s.calendarMonth === 12, cooldown: 20, weight: 3, text: '冬至晚上食堂排起百米长队，你抢到了最后一碗热乎饺子，蘸上老陈醋，觉得这一年挺不容易但也挺暖。', delta: { SAN: 2, money: -15 } },
    { id: 'c_summer_ac', minMonth: 10, maxMonth: 96, condition: (s) => s.calendarMonth === 7 || s.calendarMonth === 8, cooldown: 20, weight: 4, text: '暑假教学楼人去楼空，你一个人霸占了整间屋子的冷气，把空调定在 25℃ 效率意外爆棚！', delta: { research: 16, VIT: 1 } },
    { id: 'c_flea_market', minMonth: 9, maxMonth: 70, condition: (s) => s.calendarMonth === 6, cooldown: 20, weight: 4, text: '毕业季二手群简直是淘宝天堂，你花 80 块收了师兄一台成色九新的 27 寸旧显示器，双屏写论文爽翻！', delta: { research: 12, thesis: 3, SAN: 2, money: -80 } },
    { id: 'c_proctor_exam', minMonth: 4, maxMonth: 72, cooldown: 22, weight: 3, text: '被抓去给本科生期末考当监考老师，站了两小时赚到一笔微薄监考费，看着下面抓耳挠腮的同学露出了长辈微笑。', delta: { money: 200, SAN: 1 } },
    { id: 'c_rain_typhoon', minMonth: 8, maxMonth: 96, condition: (s) => s.calendarMonth === 7 || s.calendarMonth === 8, cooldown: 24, weight: 2, text: '狂风暴雨预警拉响，学校通知停课一天。你把伞撑成降落伞逆风买回三袋面包，在宿舍踏踏实实改了一天摘要。', delta: { thesis: 5, SAN: 1 } },
    { id: 'c_first_snow', minMonth: 3, maxMonth: 96, condition: (s) => s.calendarMonth === 11 || s.calendarMonth === 12, cooldown: 22, weight: 2, text: '今年第一场雪落下来，教学楼前的台阶白得发亮。你掏出手机拍了张照片，发给家里报了句平安。', delta: { SAN: 2 } },
    { id: 'c_mid_autumn', minMonth: 1, maxMonth: 96, condition: (s) => s.calendarMonth === 9, cooldown: 22, weight: 2, text: '中秋夜学校发了印着校徽的月饼，你在走廊和同样留校的同门分着吃了五仁和莲蓉，仰头看月亮格外圆。', delta: { SAN: 2 } },
    { id: 'c_git_bigfile', minMonth: 4, maxMonth: 96, cooldown: 22, weight: 4, text: '手滑 `git add .` 把 6GB 原始结果文件推上了仓库，GitHub 当场弹窗警告！你在终端和 `filter-branch` 搏斗了一整晚。', delta: { SAN: -1, INT: 1, hair: -2 } },
    { id: 'c_ugly_color', minMonth: 6, maxMonth: 96, cooldown: 20, weight: 3, text: '导师盯着你的柱状图皱起眉头：“这大红配荧光绿是上世纪审美吗？”你连夜学会了 Nature 配色与色盲友好色板。', delta: { INT: 1, research: 8, SAN: -1 } },
    { id: 'c_ppt_nosave', minMonth: 8, maxMonth: 96, cooldown: 24, weight: 3, text: '凌晨三点刚把汇报 PPT 最后一页动画调完美，PowerPoint 突然闪退且自动恢复为空白。你盯着墙发呆了一分钟。', delta: { SAN: -2, hair: -3 } },
    { id: 'c_scopus_night', minMonth: 14, maxMonth: 96, condition: (s) => s.papers.some((p) => p.status === 'accepted'), cooldown: 18, weight: 4, text: '睡不着打开 Scopus 刷新 h-index，虽然数字还是倔强地停在原地，但你把那篇刚被别人引用的文章看了三遍。', delta: { SAN: 1, research: 4 } },
    { id: 'c_ai_shared_kick', minMonth: 2, maxMonth: 96, cooldown: 20, weight: 4, text: '图便宜买的 AI 拼车号正在给你推导矩阵求导，突然弹出“已在另一设备登录”把你踢下线，只能哭着继续凑钱买独享。', delta: { SAN: -1, money: -60 } },
    { id: 'c_ai_loop_code', minMonth: 4, maxMonth: 96, cooldown: 20, weight: 4, text: '让 AI 帮你修一个 3 行小 bug，它极其自信地改了 120 行并引入了 4 个全新报错，最后道歉：“You are absolutely right!”', delta: { SAN: -1, INT: 1 } },
    { id: 'c_xhs_quit_post', minMonth: 10, maxMonth: 96, cooldown: 18, weight: 4, text: '深夜刷小红书一连推了七篇《博士退学后我活成了自己喜欢的样子》，越看越清醒也越睡不着，赶紧扣下手机逼自己闭眼。', delta: { SAN: -2 } },
    { id: 'c_ladder_expire', minMonth: 4, maxMonth: 96, cooldown: 22, weight: 3, text: '半夜一点准备查外文文献，梯子流量刚好用完自动断线。你摸黑找支付宝续费完，灵感已经跑得没影了。', delta: { SAN: -1, money: -35 } },
    { id: 'c_endnote_crash', minMonth: 12, maxMonth: 96, cooldown: 22, weight: 3, text: '大论文合并章节后，文献管理工具突然把 120 条引文全部变成了乱码域代码！你忍住砸键盘的冲动逐章恢复。', delta: { SAN: -1, thesis: -1, hair: -2 } },
    { id: 'c_pdf_font_bug', minMonth: 16, maxMonth: 96, cooldown: 22, weight: 3, text: '导出投稿 PDF 预览时发现所有希腊字母 α、β 全变成了小方框！万幸在点 Submit 前查了出来，惊出一身冷汗。', delta: { INT: 1, research: 6, SAN: -1 } },
    { id: 'c_pdf_filename', minMonth: 10, maxMonth: 96, cooldown: 22, weight: 3, text: '桌面上一字排开 `paper_final.docx`、`paper_final_v2.docx`、`paper_真最终版_改.docx`，找了五分钟没找着哪版才是昨天发的。', delta: { SAN: -1 } },
    { id: 'c_health_checkup', minMonth: 16, maxMonth: 96, cooldown: 24, weight: 4, text: '年度体检报告出来，喜提“甲状腺微小结节 + 尿酸偏高 + 维生素 D 缺乏”标准博士三件套。你默默把奶茶换成了温白开。', delta: { VIT: -1, SAN: -1 } },
    { id: 'c_advisor_in_ma', minMonth: 4, maxMonth: 96, cooldown: 16, weight: 5, text: '晚上九点半手机震动，导师只发了两个字：“在吗？”你瞬间心率飙到 155，脑内演完十种被骂剧本——结果只是问个报销单号。', delta: { SAN: -1, advisor: 4 } },
    { id: 'c_help_junior', minMonth: 14, maxMonth: 96, cooldown: 18, weight: 4, text: '新来的师弟卡在一个基础环境配置上急得满头汗，你三分钟帮他搞定，看着他崇拜的眼神仿佛看见了当年慌乱的自己。', delta: { SAN: 2, advisor: 5 } },
    { id: 'c_highschool_reunion', minMonth: 12, maxMonth: 96, cooldown: 24, weight: 3, text: '高中老同学聚会，大家聊买房、跳槽和带娃，只有你一开口就是“审稿人意见”和“收敛性”，仿佛活在两个平行宇宙。', delta: { SAN: -1, money: -200 } },
    { id: 'c_dream_formula', minMonth: 10, maxMonth: 96, cooldown: 20, weight: 3, text: '凌晨五点从梦里惊醒——梦见自己在推导一个漏掉负号的微分方程，起床开电脑一查，居然真的写反了一个正负号！', delta: { research: 18, INT: 1, VIT: -1 } },
    { id: 'c_insomnia_sample', minMonth: 12, maxMonth: 96, cooldown: 22, weight: 3, text: '严重失眠尝试数绵羊，结果数着数着变成了“工况1、工况2、边界条件3……”越数脑子越精神。', delta: { VIT: -1, SAN: -1 } },
    { id: 'c_noodle_drama', minMonth: 2, maxMonth: 96, cooldown: 18, weight: 4, text: '加班回来泡了一碗红烧牛肉面卧两颗卤蛋，打开收藏的搞笑下饭剧边看边吸溜，幸福感瞬间拉满。', delta: { SAN: 2, money: -12 } },
    { id: 'c_parcel_mountain', minMonth: 2, maxMonth: 96, cooldown: 20, weight: 3, text: '忙得一周没空取快递，驿站一连发了三条催件短信，抱着六只纸箱爬上楼梯顺便完成了今日有氧训练。', delta: { VIT: 1, SAN: 1 } },
    { id: 'c_mentor_read_paper', minMonth: 8, maxMonth: 96, cooldown: 22, weight: 3, text: '难得收到导师主动转发的一篇顶刊 PDF，附言“可以看看他们第三节的处理思路”，瞬间觉得没被放养的感觉真好。', delta: { advisor: 8, research: 14, SAN: 1 } },
    { id: 'c_bib_clean', minMonth: 16, maxMonth: 96, cooldown: 22, weight: 3, text: '强迫症发作花了整个下午整理 `.bib` 参考文献库，统一缩写大小写、补齐卷期页码，强迫症得到极大治愈。', delta: { thesis: 6, SAN: 1 } },
    { id: 'c_screen_eye', minMonth: 14, maxMonth: 96, cooldown: 20, weight: 3, text: '连续盯屏幕 11 小时导致眼皮疯狂跳动，下单了一盒蒸汽眼罩并强制执行每小时远眺五分钟。', delta: { VIT: 1, money: -45 } },
    { id: 'c_good_hair_day', minMonth: 6, maxMonth: 96, cooldown: 24, weight: 3, text: '洗完头吹干发现发旋看着居然比上个月浓密了一丢丢，你激动地对着镜子拍了张对比照。', delta: { hair: 3, SAN: 2 } },
    { id: 'c_thesis_template', minMonth: 26, maxMonth: 96, cooldown: 22, weight: 3, text: '从刚毕业的师兄那搞到了学校最新版大论文排版模板，目录、页眉、奇偶页边距一键对齐，省掉整整一周生命！', delta: { thesis: 10, SAN: 2 } },
    { id: 'c_reviewer_praise', minMonth: 16, maxMonth: 96, condition: (s) => s.papers.some((p) => p.status === 'accepted'), cooldown: 22, weight: 3, text: '翻看自己第一篇录用论文的审稿意见，其中一句“The work is carefully executed”至今依然是你心态低谷时的救命强心针。', delta: { SAN: 2 } },
    { id: 'c_chair_nap', minMonth: 2, maxMonth: 96, cooldown: 18, weight: 3, text: '午休在折叠躺椅上眯了 25 分钟，醒来神清气爽，感觉下午能一口气写出两千字分析。', delta: { VIT: 1, SAN: 1, research: 8 } },
    { id: 'c_keyboard_switch', minMonth: 4, maxMonth: 96, cooldown: 24, weight: 2, text: '偷偷换了一套超轻压力静音轴键盘，打字如飞还不吵同门，心情莫名愉悦了不少。', delta: { SAN: 1, thesis: 3, money: -199 } },
    { id: 'c_rainy_window', minMonth: 1, maxMonth: 96, cooldown: 22, weight: 2, text: '窗外下雨噼里啪啦打在玻璃上，戴上耳机听着雨声白噪音，你莫名找回了本科时纯粹热爱科学的感觉。', delta: { SAN: 2, research: 10 } },
    { id: 'c_bad_vpn_news', minMonth: 6, maxMonth: 96, cooldown: 24, weight: 3, text: '群里疯传“某大厂最新封号潮来袭”，全组连夜抢着备份聊天记录里的代码与 LaTeX 润色片段，人人自危。', delta: { SAN: -1, INT: 1 } },
    { id: 'c_latex_fig_float', minMonth: 18, maxMonth: 96, cooldown: 20, weight: 3, text: '在 LaTeX 里跟一张不听话的插图搏斗两小时，最后怒加 `[H]` + `\clearpage` 才终于把它摁死在正确页面。', delta: { thesis: 4, SAN: -1 } },
    { id: 'c_printer_jam', minMonth: 12, maxMonth: 96, cooldown: 22, weight: 3, text: '赶着给导师送纸质修改稿，走廊打印机突然卡纸吞掉第 17 页。你掏出半张揉成麻花的 A4 纸苦笑不已。', delta: { SAN: -1 } },
    { id: 'c_wechat_group_mute', minMonth: 4, maxMonth: 96, cooldown: 24, weight: 2, text: '把除了导师和课题组以外的 14 个学术水群全部设为免打扰后，你的每日有效专注时间神奇地增加了 90 分钟。', delta: { research: 14, SAN: 2 } },
    { id: 'c_peer_phd_done', minMonth: 28, maxMonth: 96, cooldown: 22, weight: 3, text: '师姐答辩通过那天请全组喝了奶茶，她拍着你的肩膀说：“相信我，再难的那段改稿日子也会过去。”', delta: { SAN: 2, research: 6 } },
    { id: 'c_bad_haircut', minMonth: 4, maxMonth: 96, cooldown: 24, weight: 2, text: '去校门口理发店说“稍微修短一点”，结果推子一响直接给你剪成了清凉寸头——好消息是看着不显秃了。', delta: { SAN: -1, hair: 2, money: -30 } },
    { id: 'c_coffee_drip', minMonth: 3, maxMonth: 96, cooldown: 20, weight: 3, text: '下午两点困意排山倒海，你起身接了杯热美式挂耳，苦得皱起整张脸，但效率瞬间拉回 120%。', delta: { research: 10, VIT: -1 } },
    { id: 'c_backup_usb', minMonth: 8, maxMonth: 96, cooldown: 24, weight: 2, text: '难得勤快了一次，把近半年的实验数据与脚本同步备份到移动硬盘和网盘，安全感直接拉满。', delta: { SAN: 1 } },
    { id: 'c_paper_figure_dpi', minMonth: 18, maxMonth: 96, cooldown: 22, weight: 3, text: '投稿系统无情提示图片分辨率不足 300 DPI，你把所有曲线重导出成 TIFF 矢量格式，顺便发现了坐标轴一个单位小错。', delta: { INT: 1, research: 10 } },
    { id: 'c_advisor_holiday', minMonth: 10, maxMonth: 96, cooldown: 24, weight: 2, text: '导师罕见地休假出国开会两周，整个组像过年一样安静自由，你顺顺当当地啃下了大论文最难的一节。', delta: { thesis: 9, SAN: 2 } },

    // ===== 4 条跨月 3 步微型连环故事线 =====
    // 故事线1：校园胖橘收编记
    { id: 'c_cat_chain_1', minMonth: 3, maxMonth: 60, unique: true, weight: 4, text: '【校园胖橘 · 1/3】傍晚回宿舍路过教学楼台阶，你分了半根火腿肠给那只眼神清澈的大胖橘，它吃完居然一路跟着你走了五十米。', effect: (s) => { s.flags.cat_chain = 1; return { SAN: 2, money: -5 }; } },
    { id: 'c_cat_chain_2', minMonth: 8, maxMonth: 75, condition: (s) => s.flags.cat_chain === 1, unique: true, weight: 6, text: '【校园胖橘 · 2/3】暴雨倾盆的夜里，你发现胖橘蜷在楼道躲雨，默默拿旧快递箱给它铺了块干毛巾并倒了碗温水。', effect: (s) => { s.flags.cat_chain = 2; return { SAN: 2, LUK: 1 }; } },
    { id: 'c_cat_chain_3', minMonth: 16, maxMonth: 90, condition: (s) => s.flags.cat_chain === 2, unique: true, weight: 7, text: '【校园胖橘 · 3/3】胖橘彻底把实验楼门口当成领地了！每次你被拒稿情绪低落出门，它都会准时蹲在台阶上蹭你裤脚，堪称全组首席心理辅导师！', effect: (s) => { s.flags.cat_chain = 3; return { SAN: 3, VIT: 1 }; } },

    // 故事线2：腰椎保卫战
    { id: 'c_spine_chain_1', minMonth: 10, maxMonth: 66, unique: true, weight: 4, text: '【腰椎保卫战 · 1/3】连续久坐两周后，你站起来接水时后腰传来一阵酸胀警告。你心里一紧：不能年纪轻轻就废在工位上！', effect: (s) => { s.flags.spine_chain = 1; return { VIT: -1 }; } },
    { id: 'c_spine_chain_2', minMonth: 16, maxMonth: 80, condition: (s) => s.flags.spine_chain === 1, unique: true, weight: 6, text: '【腰椎保卫战 · 2/3】你咬牙买了个简易升降站立办公架，每天下午站着写一小时大论文，同门看了纷纷问你要链接。', effect: (s) => { s.flags.spine_chain = 2; return { VIT: 1, thesis: 5, money: -160 }; } },
    { id: 'c_spine_chain_3', minMonth: 24, maxMonth: 94, condition: (s) => s.flags.spine_chain === 2, unique: true, weight: 7, text: '【腰椎保卫战 · 3/3】坚持三个月平板支撑和核心训练后，不仅腰不酸了，整个人精气神也好了两大截，熬夜抗压能力明显回春！', effect: (s) => { s.flags.spine_chain = 3; return { VIT: 2, SAN: 2 }; } },

    // 故事线3：神秘审稿人疑云
    { id: 'c_rev_chain_1', minMonth: 14, maxMonth: 70, condition: (s) => s.papers.length >= 1, unique: true, weight: 4, text: '【神秘审稿人 · 1/3】翻看一篇外审意见时，你发现那位要求补充 5 篇文献的 Reviewer 推荐的竟然全是同一个欧洲团队的论文，直觉告诉你真相就在眼前！', effect: (s) => { s.flags.rev_chain = 1; return { INT: 1 }; } },
    { id: 'c_rev_chain_2', minMonth: 22, maxMonth: 84, condition: (s) => s.flags.rev_chain === 1, unique: true, weight: 6, text: '【神秘审稿人 · 2/3】学术会议茶歇时，一位戴金丝眼镜的老师看着你的海报笑着说：“你回复意见里的那个图，画得比我上次要求还仔细。”空气瞬间静止三秒。', effect: (s) => { s.flags.rev_chain = 2; return { SAN: 2, LUK: 1 }; } },
    { id: 'c_rev_chain_3', minMonth: 30, maxMonth: 94, condition: (s) => s.flags.rev_chain === 2, unique: true, weight: 7, text: '【神秘审稿人 · 3/3】不打不相识！你们居然互加了微信还聊起了联合课题合作，当年把你逼疯的 Reviewer #2 摇身一变成了你的贵人。', effect: (s) => { s.flags.rev_chain = 3; return { advisor: 8, research: 20, SAN: 2 }; } },

    // 故事线4：开源画图脚本小插曲
    { id: 'c_oss_chain_1', minMonth: 8, maxMonth: 65, unique: true, weight: 4, text: '【开源小插曲 · 1/3】你把平日攒下的 Python 论文自动排版与配色脚本整理传到了 GitHub，心想大概只有自己会看。', effect: (s) => { s.flags.oss_chain = 1; return { research: 8, INT: 1 }; } },
    { id: 'c_oss_chain_2', minMonth: 16, maxMonth: 80, condition: (s) => s.flags.oss_chain === 1, unique: true, weight: 6, text: '【开源小插曲 · 2/3】半个月后邮箱弹出一条 Pull Request：一位巴西博士生帮你修了字体兼容性 bug，还留言说你的脚本救了他的毕业答辩！', effect: (s) => { s.flags.oss_chain = 2; return { SAN: 2, INT: 1 }; } },
    { id: 'c_oss_chain_3', minMonth: 24, maxMonth: 94, condition: (s) => s.flags.oss_chain === 2, unique: true, weight: 7, text: '【开源小插曲 · 3/3】小工具悄悄破了几百 Star，国内外好几个课题组都在 README 里致谢引用了你。读博的价值在此刻闪闪发光！', effect: (s) => { s.flags.oss_chain = 3; return { SAN: 3, LUK: 1, research: 16 }; } }
  ];

  return EVENTS_COMMON;
});
