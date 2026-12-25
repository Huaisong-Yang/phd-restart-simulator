(function (root, factory) {
  root.PhDSim = root.PhDSim || {};
  root.PhDSim.renderer = factory(
    root.PhDSim.config,
    root.PhDSim.talents,
    root.PhDSim.endings
  );
})(typeof globalThis !== 'undefined' ? globalThis : this, function (config, talentsMod, endingsMod) {
  'use strict';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // 支持轻度 **加粗** 高亮
  function rich(str) {
    return esc(str).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  function tagClass(tag) {
    if (/[+]|录用|高被引|通过/.test(tag)) return 'tag-chip pos';
    if (/[-]|拒稿|大修|DDD|推迟|延毕|大改|重送/.test(tag)) return 'tag-chip neg';
    return 'tag-chip';
  }

  function renderTitle(storeData) {
    return `
      <section class="hero">
        <div class="hero-tag">⚓ 真实读博文字模拟 · 含隐藏/特供学科 · 零构建即开即玩</div>
        <h1>博士重开模拟器</h1>
        <p>模仿《人生重开模拟器》的按月博士文字生存体验。标准学制 <b>4 年（48 个月）</b>，延毕最长 <b>8 年（96 个月）</b>；开局 <b>20 点</b>固定属性，10 选 3 天赋，穿越选导、开题、AI 封号、Reviewer #2 与教育部双盲审の地狱试炼！</p>
        <div class="hero-cta">
          <button id="btn-start-flow" class="btn btn-gold btn-lg" type="button">🚀 立即开始读博</button>
          <button id="btn-open-codex-hero" class="btn btn-lg" type="button">📚 查看图鉴</button>
        </div>
        <div class="hero-stats">
          <div class="hero-stat-card"><div class="num">${storeData.totalRuns}</div><div class="lbl">累计重开次数</div></div>
          <div class="hero-stat-card"><div class="num">${storeData.unlockedEndings.length}/${endingsMod.ENDINGS.length}</div><div class="lbl">已解锁结局</div></div>
          <div class="hero-stat-card"><div class="num">${storeData.seenTalents.length}/${talentsMod.TALENTS.length}</div><div class="lbl">已遇见天赋</div></div>
          <div class="hero-stat-card"><div class="num">5</div><div class="lbl">可选学科赛道</div></div>
        </div>
      </section>
    `;
  }

  function renderDisciplineSelect(pendingDiscId) {
    const specials = config.DISCIPLINES.filter((d) => d.isSpecial);
    const regulars = config.DISCIPLINES.filter((d) => !d.isSpecial);
    const pending = pendingDiscId ? config.getDiscipline(pendingDiscId) : null;

    const cardHtml = (d) => `
      <button class="disc-card ${d.isSpecial ? 'disc-card-special' : ''}" data-disc="${esc(d.id)}" type="button">
        <div class="disc-card-head">
          <span class="disc-name">${d.isSpecial ? '⚓ ' : ''}${esc(d.name)}</span>
          <span class="disc-badge ${d.isSpecial ? 'disc-badge-gold' : ''}">${esc(d.badge)}</span>
        </div>
        <p class="disc-desc">${esc(d.desc)}</p>
        <div class="disc-req"><strong>毕业要求：</strong>${esc(d.reqText)}</div>
        <div class="disc-tags">
          ${d.keywords.map((k) => `<span class="disc-tag">${esc(k)}</span>`).join('')}
        </div>
      </button>
    `;

    const confirmHtml = pending ? `
      <div class="modal" role="dialog" aria-modal="true" aria-label="确认学科方向">
        <div class="modal-backdrop" id="disc-confirm-backdrop"></div>
        <div class="modal-panel confirm-panel">
          <div class="modal-header">
            <h2>⚠️ 你想好了吗？</h2>
          </div>
          <div class="modal-body" style="gap:12px;">
            <p style="margin:0; font-size:15px; color:var(--text);">
              ${pending.id === 'heu_name'
                ? '“大学至真，大工至善”——选定<strong>【哈工程船海】</strong>后，你将直面 1A / 2B / 1B+2C、三份盲审 A/B/C/D 矩阵与 8 年红线！真的想好了吗？'
                : `一旦选定<strong>【${esc(pending.name)}】</strong>，未来四到八年的头发、心态与青春就要押在这条赛道上了！真的想好了吗？`}
            </p>
            <div class="disc-req" style="margin:0;"><strong>毕业门槛：</strong>${esc(pending.reqText)}</div>
            <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:6px;">
              <button id="btn-cancel-disc" class="btn" type="button">我再想想</button>
              <button id="btn-confirm-disc" class="btn btn-gold" type="button">我想好了，就读这个！</button>
            </div>
          </div>
        </div>
      </div>
    ` : '';

    return `
      <section>
        <div class="step-header">
          <div>
            <div class="step-eyebrow">Step 1 / 3 · 学科赛道</div>
            <h2>选择你的博士学科方向</h2>
            <p>不同学科拥有独立期刊目录、毕业门槛与专属日常事件池。</p>
          </div>
          <button id="btn-back-title" class="btn btn-ghost" type="button">← 返回首页</button>
        </div>
        <div class="disc-grid">
          ${specials.map(cardHtml).join('')}
          ${regulars.map(cardHtml).join('')}
        </div>
        ${confirmHtml}
      </section>
    `;
  }

  function renderTalentDraw({ discipline, pool, selectedIds, inheritedTalent }) {
    const needCount = 3;
    return `
      <section>
        <div class="step-header">
          <div>
            <div class="step-eyebrow">Step 2 / 3 · 天赋十连抽 · ${esc(discipline.shortTag)}</div>
            <h2>抽取天赋（10 选 ${needCount}）</h2>
            <p>已选 <b>${selectedIds.length}/${needCount}</b> 个天赋；传说金卡极稀有，含隐藏彩蛋触发器。</p>
          </div>
          <div style="display:flex; gap:8px;">
            <button id="btn-reroll-talents" class="btn" type="button">🎲 重抽十连</button>
            <button id="btn-back-disc" class="btn btn-ghost" type="button">← 重选学科</button>
          </div>
        </div>

        ${inheritedTalent ? `
          <div class="inherit-box">
            <span>🎁 <strong>上局继承天赋已自动挂载：</strong><span class="rarity-txt-${inheritedTalent.rarity}">【${esc(inheritedTalent.name)}】</span> — ${esc(inheritedTalent.desc)}</span>
            <button id="btn-clear-inherit" class="btn btn-sm" type="button">取消继承</button>
          </div>
        ` : ''}

        <div class="talent-grid">
          ${pool.map((t) => {
            const meta = config.RARITY_META[t.rarity];
            const isSel = selectedIds.includes(t.id);
            return `
              <button class="talent-card rarity-${t.rarity} ${isSel ? 'selected' : ''}" data-talent="${esc(t.id)}" type="button">
                <div class="talent-top">
                  <span class="talent-name">${isSel ? '✅ ' : ''}${esc(t.name)}</span>
                  <span class="talent-rarity rarity-txt-${t.rarity}">${meta.label}${t.pointBonus ? ` · +${t.pointBonus}点` : ''}</span>
                </div>
                <p class="talent-desc">${esc(t.desc)}</p>
              </button>
            `;
          }).join('')}
        </div>

        <div class="step-footer">
          <div style="color:var(--text-muted); font-size:13px;">
            已选择：${selectedIds.length ? selectedIds.map((id) => `<b>${esc((talentsMod.getTalent(id) || {}).name || '')}</b>`).join('、') : '暂未选择'}
          </div>
          <button id="btn-to-alloc" class="btn btn-gold btn-lg" type="button" ${selectedIds.length !== needCount ? 'disabled' : ''}>下一步：分配初始属性 →</button>
        </div>
      </section>
    `;
  }

  function renderStatAlloc({ discipline, stats, totalPoints, remainPoints, selectedTalents }) {
    return `
      <section>
        <div class="step-header">
          <div>
            <div class="step-eyebrow">Step 3 / 3 · 属性加点 · ${esc(discipline.shortTag)}</div>
            <h2>分配固定初始属性点</h2>
            <p>基础固定 20 点 + 天赋加成；每项范围 0~10，分完即可启程。</p>
          </div>
          <button id="btn-back-talent" class="btn btn-ghost" type="button">← 重选天赋</button>
        </div>

        <div class="alloc-card">
          <div class="points-banner">
            <div>
              <div style="font-size:13px; color:var(--text-muted);">可用总点数 <b>${totalPoints}</b> · 剩余可分配</div>
              <div class="points-num">${remainPoints}</div>
            </div>
            <div style="display:flex; gap:8px;">
              <button id="btn-random-stats" class="btn" type="button">🎲 一键随机</button>
              <button id="btn-reset-stats" class="btn btn-ghost" type="button">清零</button>
            </div>
          </div>

          ${config.STATS.map((st) => `
            <div class="alloc-row">
              <div class="alloc-label" style="color:${st.color};">${st.name}<small>${st.short}</small></div>
              <div class="alloc-info">${esc(st.desc)}</div>
              <div class="alloc-controls">
                <button class="btn btn-step" data-stat-dec="${st.key}" type="button" ${stats[st.key] <= 0 ? 'disabled' : ''}>−</button>
                <span class="alloc-val">${stats[st.key]}</span>
                <button class="btn btn-step" data-stat-inc="${st.key}" type="button" ${stats[st.key] >= 10 || remainPoints <= 0 ? 'disabled' : ''}>+</button>
              </div>
            </div>
          `).join('')}

          <div style="margin-top:16px; display:flex; flex-wrap:wrap; gap:6px;">
            ${selectedTalents.map((t) => `<span class="tier-chip rarity-txt-${t.rarity}">[${esc(t.name)}]</span>`).join('')}
          </div>
        </div>

        <div class="step-footer" style="max-width:720px; margin:0 auto;">
          <span style="font-size:13px; color:var(--text-muted);">提示：地狱硬核写实难度，4 年按时毕业是真高手！</span>
          <button id="btn-begin-run" class="btn btn-gold btn-lg" type="button" ${remainPoints !== 0 ? 'disabled' : ''}>🎓 正式入学，开启读博！</button>
        </div>
      </section>
    `;
  }

  function renderHUD(snap) {
    const disc = config.getDiscipline(snap.disciplineId);
    const isHEU = snap.disciplineId === 'heu_name';
    const heu = snap.heuStats || { countA: 0, countB: 0, countC: 0 };

    const hairColor = snap.hair > 50 ? 'var(--ok)' : (snap.hair > 25 ? 'var(--warn)' : 'var(--danger)');
    const thesisColor = snap.thesis >= 100 ? 'var(--ok)' : 'var(--accent)';

    const paperStatusLabel = (status) => {
      if (status === 'accepted') return '<span class="paper-status-ok">已录用</span>';
      if (status === 'rejected') return '<span class="paper-status-rej">被拒</span>';
      if (status === 'major_rev') return '<span class="paper-status-rev">大修</span>';
      if (status === 'minor_rev') return '<span class="paper-status-rev">小修</span>';
      return '<span>外审中</span>';
    };

    const recentPapers = [...snap.papers].reverse().slice(0, 8);

    return `
      <aside class="hud-panel ${snap.isDelayed ? 'delayed' : ''}">
        <div>
          <div class="hud-date">
            <span class="hud-date-text">${esc(snap.dateLabel)}</span>
            <span class="hud-disc-tag ${isHEU ? 'heu' : ''}">${esc(disc.shortTag)}</span>
          </div>
          <div style="font-size:11.5px; color:var(--text-dim); margin-top:2px;">第 ${snap.month} / 48 月（上限 96 月）</div>
        </div>

        ${snap.isDelayed ? `<div class="delay-pill">⚠️ 已进入延毕期${snap.isPostSixYears ? '（满6年结业停宿舍）' : ''}</div>` : ''}

        <div class="stat-grid">
          <div class="stat-box"><span class="k" style="color:#58a6ff;">智商</span><span class="v">${snap.stats.INT}</span></div>
          <div class="stat-box"><span class="k" style="color:#3fb950;">体质</span><span class="v">${snap.stats.VIT}</span></div>
          <div class="stat-box"><span class="k" style="color:#d29922;">心态</span><span class="v">${snap.stats.SAN}</span></div>
          <div class="stat-box"><span class="k" style="color:#bc8cff;">家境</span><span class="v">${snap.stats.LUK}</span></div>
        </div>

        <div class="meter-block">
          <div class="meter-head"><span>💇 发量（尊严值）</span><b>${snap.hair}%</b></div>
          <div class="meter-bar"><div class="meter-fill" style="width:${snap.hair}%; background:${hairColor};"></div></div>
        </div>

        <div class="meter-block">
          <div class="meter-head"><span>📘 学位大论文进度</span><b>${snap.thesis}%</b></div>
          <div class="meter-bar"><div class="meter-fill" style="width:${snap.thesis}%; background:${thesisColor};"></div></div>
        </div>

        <div class="meter-block">
          <div class="meter-head"><span>🤝 导师关系</span><b>${snap.advisor}/100</b></div>
          <div class="meter-bar"><div class="meter-fill" style="width:${snap.advisor}%; background:var(--rarity-legendary);"></div></div>
        </div>

        <div class="meter-block">
          <div class="meter-head"><span>🔬 当前研究攒稿</span><b>${snap.researchProgress}/162</b></div>
          <div class="meter-bar"><div class="meter-fill" style="width:${Math.min(100, Math.round((snap.researchProgress / 162) * 100))}%; background:var(--rarity-epic);"></div></div>
        </div>

        <div class="paper-summary">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>📄 论文成果看板</strong>
            <span style="font-family:var(--font-mono); font-size:11.5px; color:${isHEU ? (heu.meetsNormal ? 'var(--ok)' : 'var(--warn)') : (snap.pubScore >= disc.gradPubReq ? 'var(--ok)' : 'var(--warn)')};">
              ${isHEU ? (heu.meetsNormal ? '达标 ✓' : '需 1A / 2B / 1B+2C') : `${snap.pubScore} / ${disc.gradPubReq} 分`}
            </span>
          </div>
          ${isHEU ? `
            <div class="paper-tiers">
              <span class="tier-chip" style="color:var(--rarity-legendary);">A类: ${heu.countA}</span>
              <span class="tier-chip" style="color:var(--rarity-rare);">B类: ${heu.countB}</span>
              <span class="tier-chip">C类: ${heu.countC}</span>
            </div>
          ` : `
            <div class="paper-tiers">
              <span class="tier-chip">已录用: ${snap.acceptedCount} 篇</span>
              <span class="tier-chip">在投: ${snap.papers.filter((p) => ['under_review', 'major_rev', 'minor_rev'].includes(p.status)).length}</span>
            </div>
          `}
          ${recentPapers.length ? `
            <ul class="paper-mini-list">
              ${recentPapers.map((p) => `
                <li class="paper-mini-item">
                  <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">[${p.tier}${p.esiUpgraded ? '↑' : ''}] ${esc(p.venue)}</span>
                  ${paperStatusLabel(p.status)}
                </li>
              `).join('')}
            </ul>
          ` : '<div style="font-size:11.5px; color:var(--text-dim); margin-top:6px;">暂未投稿，加油攒科研进度！</div>'}
        </div>

        <div class="hud-meta">
          <div>💰 存款彩蛋：<b style="font-family:var(--font-mono); color:var(--text);">¥${snap.money.toLocaleString()}</b> <span style="font-size:10.5px;">（纯吐槽无惩罚）</span></div>
          ${snap.flags.heu_campus ? `<div>📍 校区：${snap.flags.heu_campus === 'yantai' ? '烟台研究院 · 行知楼（一公寓）' : '哈尔滨本部 · 船海楼'}</div>` : ''}
          <div>🧭 方向：${esc(snap.topic)}</div>
          ${snap.flags.heu_hardcore_group ? '<div style="color:var(--rarity-legendary);">⚡ 硬核本命组：免组会 · 早八晚九</div>' : ''}
        </div>

        <div class="hud-talents">
          ${snap.talents.map((t) => `<span class="tier-chip rarity-txt-${t.rarity}">${esc(t.name)}</span>`).join('')}
        </div>
      </aside>
    `;
  }

  function renderSimulation(snap, { autoPlay, speed }) {
    const choice = snap.activeChoice;
    const logsDesc = [...snap.logs].reverse();

    return `
      <section class="sim-layout">
        ${renderHUD(snap)}

        <div class="timeline-col">
          <div class="control-bar">
            <button id="btn-next-month" class="btn btn-primary" type="button" ${choice || snap.ended ? 'disabled' : ''}>下一月 <span style="opacity:0.75; font-size:11px;">(Space)</span></button>
            <button id="btn-autoplay" class="btn ${autoPlay ? 'btn-gold' : ''}" type="button" ${choice || snap.ended ? 'disabled' : ''}>${autoPlay ? '⏸ 暂停' : '▶ 自动推进'}</button>
            <button id="btn-skip-stop" class="btn" type="button" ${choice || snap.ended ? 'disabled' : ''}>⏭ 跳至节点</button>
            <div class="speed-group" role="group" aria-label="倍速">
              ${[1, 2, 4].map((sp) => `<button class="speed-btn ${speed === sp ? 'active' : ''}" data-speed="${sp}" type="button">${sp}x</button>`).join('')}
            </div>
            <button id="btn-restart-mid" class="btn btn-ghost btn-sm" type="button" title="放弃当前重新开始">重开</button>
          </div>

          ${choice ? `
            <div class="choice-card">
              <span class="choice-badge">${esc(choice.badge)}</span>
              <h3>${esc(choice.title)}</h3>
              <p>${rich(choice.desc)}</p>
              <div class="choice-list">
                ${choice.choices.map((c, idx) => `
                  <button class="choice-btn ${c.recommended ? 'recommended' : ''}" data-choice="${c.index}" type="button">
                    <span class="lbl">${idx + 1}. ${esc(c.label)}</span>
                    ${c.hint ? `<span class="hint">${esc(c.hint)}</span>` : ''}
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          ${snap.ended ? `
            <div style="text-align:center; padding:12px;">
              <button id="btn-view-summary" class="btn btn-gold btn-lg" type="button">📜 查看完整结算报告</button>
            </div>
          ` : ''}

          <div class="event-feed" id="event-feed">
            ${logsDesc.map((log) => `
              <article class="log-card type-${esc(log.type)}">
                <div class="log-head">
                  <span class="log-date">${esc(log.dateLabel)}</span>
                  ${log.title ? `<span style="font-size:11.5px; color:var(--rarity-legendary); font-weight:700;">${esc(log.title)}</span>` : ''}
                </div>
                <p class="log-text">${rich(log.text)}</p>
                ${log.tags && log.tags.length ? `
                  <div class="log-tags">
                    ${log.tags.map((tg) => `<span class="${tagClass(tg)}">${esc(tg)}</span>`).join('')}
                  </div>
                ` : ''}
              </article>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderSummary(summary, inheritedTalentId) {
    const e = summary.ending;
    const rarityMeta = config.RARITY_META[e.rarity];
    return `
      <section class="summary-card">
        <div class="summary-hero">
          <div style="display:flex; align-items:center; gap:16px;">
            <span class="summary-icon">${e.icon}</span>
            <div class="summary-title">
              <span class="talent-rarity rarity-txt-${e.rarity}" style="font-weight:800;">${rarityMeta.label}结局 · ${esc(summary.disciplineName)}</span>
              <h2>${esc(e.title)}</h2>
              <div style="font-size:13px; color:var(--text-muted);">历时 <b>${esc(summary.durationLabel)}</b>（${esc(summary.dateLabel)}） · 综合得分 <b style="font-family:var(--font-mono);">${summary.score}</b></div>
            </div>
          </div>
          <div class="grade-badge" style="color:${summary.gradeColor};">
            <div class="g">${esc(summary.grade)}</div>
            <div class="gl">${esc(summary.gradeLabel)}</div>
          </div>
        </div>

        <div class="summary-epilogue">${rich(e.epilogue)}</div>

        <div class="summary-grid">
          <div class="summary-box"><div class="v">${summary.acceptedPapers.length}</div><div class="k">已录用论文</div></div>
          <div class="summary-box"><div class="v">${summary.thesis}%</div><div class="k">大论文进度</div></div>
          <div class="summary-box"><div class="v">${summary.hair}%</div><div class="k">剩余发量</div></div>
          <div class="summary-box"><div class="v">¥${summary.money.toLocaleString()}</div><div class="k">毕业存款彩蛋</div></div>
        </div>

        ${summary.acceptedPapers.length ? `
          <div class="inherit-picker">
            <h4>📄 已发表代表作墙</h4>
            <div style="display:flex; flex-direction:column; gap:5px; font-size:13px;">
              ${summary.acceptedPapers.map((p) => `<div><span class="tier-chip" style="margin-right:6px;">${p.tier}类${p.esiUpgraded ? '↑ESI' : ''}</span> <b>${esc(p.venue)}</b> — ${esc(p.title)}</div>`).join('')}
            </div>
          </div>
        ` : ''}

        ${summary.highlights.length ? `
          <div class="inherit-picker">
            <h4>⚡ 生涯关键抉择</h4>
            <ul style="margin:0; padding-left:18px; font-size:13px; color:var(--text-muted);">
              ${summary.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}
            </ul>
          </div>
        ` : ''}

        <div class="inherit-picker">
          <h4>🎁 选择 1 个天赋带入下一局（继承）</h4>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            ${summary.talents.map((t) => `
              <button class="btn btn-sm ${inheritedTalentId === t.id ? 'btn-gold' : ''}" data-inherit="${esc(t.id)}" type="button">
                ${inheritedTalentId === t.id ? '✓ ' : ''}[${esc(t.name)}]
              </button>
            `).join('')}
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
          <button id="btn-copy-report" class="btn btn-primary btn-lg" type="button">📋 一键复制战报</button>
          <button id="btn-play-again" class="btn btn-gold btn-lg" type="button">🔁 带天赋再来一局</button>
          <button id="btn-open-codex-end" class="btn btn-lg" type="button">📚 图鉴</button>
        </div>
      </section>
    `;
  }

  function renderCodexBody(tab, storeData) {
    if (tab === 'endings') {
      return `
        <div style="font-size:13px; color:var(--text-muted);">已解锁 <b>${storeData.unlockedEndings.length} / ${endingsMod.ENDINGS.length}</b> 个结局</div>
        <div class="codex-grid">
          ${endingsMod.ENDINGS.map((e) => {
            const unlocked = storeData.unlockedEndings.includes(e.id);
            const meta = config.RARITY_META[e.rarity];
            return `
              <div class="codex-item ${unlocked ? '' : 'locked'}">
                <h4 class="rarity-txt-${e.rarity}">${unlocked ? `${e.icon} ${esc(e.title)}` : `🔒 未解锁 (${meta.label})`}</h4>
                <p>${unlocked ? rich(e.epilogue) : `线索：${esc(e.hint)}`}</p>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }
    if (tab === 'talents') {
      return `
        <div style="font-size:13px; color:var(--text-muted);">已遇见 <b>${storeData.seenTalents.length} / ${talentsMod.TALENTS.length}</b> 个天赋</div>
        <div class="codex-grid">
          ${talentsMod.TALENTS.map((t) => {
            const seen = storeData.seenTalents.includes(t.id);
            const meta = config.RARITY_META[t.rarity];
            return `
              <div class="codex-item ${seen ? '' : 'locked'}">
                <h4 class="rarity-txt-${t.rarity}">${seen ? esc(t.name) : `🔒 ？？？`} <small>[${meta.label}]</small></h4>
                <p>${seen ? esc(t.desc) : '抽到后解锁详情'}</p>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }
    if (!storeData.history.length) {
      return '<p style="color:var(--text-muted); text-align:center; padding:24px;">还没有历史重开记录，快去读个博试试吧！</p>';
    }
    return `
      <div style="display:flex; flex-direction:column; gap:8px;">
        ${storeData.history.map((h) => `
          <div class="codex-item" style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
            <div>
              <h4 class="rarity-txt-${h.endingRarity}">${esc(h.endingTitle)} <small style="color:var(--text-dim);">(${esc(h.grade)} · ${h.score}分)</small></h4>
              <p>${esc(h.disciplineName)} · 历时 ${esc(h.durationLabel)} · 录用 ${h.paperCount} 篇</p>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  return {
    renderTitle,
    renderDisciplineSelect,
    renderTalentDraw,
    renderStatAlloc,
    renderSimulation,
    renderSummary,
    renderCodexBody
  };
});
