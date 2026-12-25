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
      cooldown: 7, weight: 4,
      text: '凌晨四点的校园安静得只剩风机声。你改完最后一张矢量图，抬头发现窗户外的天已经开始泛蓝。',
      delta: { research: 18, thesis: 4, VIT: -1, hair: -4 }
    },
    {
      id: 'c_mentor_pie',
      minMonth: 4, maxMonth: 96,
      cooldown: 10, weight: 4,
      text: '导师在走廊里拍拍你的肩膀：“这个方向做好了绝对是大突破，将来前途无量！”你点头如捣蒜，然后回去继续改排版。',
      delta: { advisor: 6, SAN: -1, research: 4 }
    },
    {
      id: 'c_reimburse_hell',
      minMonth: 4, maxMonth: 96,
      cooldown: 9, weight: 3,
      text: '财务报销退单第三回：这次原因是车票抬头多了一个空格、明细清单缺了经手人蓝章。你在行政楼走廊里跑断了腿。',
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
      cooldown: 6, weight: 5,
      text: '本月科研状态极佳，图表和数据齐备，一口气把小论文的实验对比章节写完并润色完毕。',
      delta: { research: 24, thesis: 4 }
    },
    {
      id: 'c_thesis_grind',
      minMonth: 24, maxMonth: 96,
      cooldown: 5, weight: 6,
      text: '关掉手机全神贯注推进学位论文，梳理创新点与章节逻辑，大论文进度稳步上涨。',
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
    }
  ];

  return EVENTS_COMMON;
});
