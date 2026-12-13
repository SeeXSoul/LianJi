/* 练己 · 界面逻辑 */
(function () {
  'use strict';

  var D = FB_DATA, E = FB_ENGINE;
  var KEY_PROFILE = 'lianji.profile.v1';
  var KEY_DONE = 'lianji.done.v1';
  var state = { profile: null, plan: null, diet: null, dietDay: 0, dietMode: 'normal' };

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.hidden = true; }, 1800);
  }

  /* ---------------- 身体示意图 ---------------- */
  var REGIONS = {
    glutes: '<ellipse cx="45" cy="66" rx="5" ry="4"/><ellipse cx="55" cy="66" rx="5" ry="4"/>',
    hams: '<ellipse cx="45" cy="84" rx="4.6" ry="11"/><ellipse cx="55" cy="84" rx="4.6" ry="11"/>',
    quads: '<ellipse cx="45" cy="82" rx="4.4" ry="11"/><ellipse cx="55" cy="82" rx="4.4" ry="11"/>',
    calves: '<ellipse cx="44" cy="116" rx="3.4" ry="7.5"/><ellipse cx="56" cy="116" rx="3.4" ry="7.5"/>',
    core: '<rect x="45" y="43" width="10" height="16" rx="3"/>',
    back: '<path d="M40 35 L45 39 L45 57 L39.5 55 Z"/><path d="M60 35 L55 39 L55 57 L60.5 55 Z"/>',
    lats: '<path d="M38.5 38 L45 42 L45 56 L38 53 Z"/><path d="M61.5 38 L55 42 L55 56 L62 53 Z"/>',
    chest: '<ellipse cx="45" cy="36.5" rx="5.6" ry="4.6"/><ellipse cx="55" cy="36.5" rx="5.6" ry="4.6"/>',
    shoulders: '<circle cx="37" cy="31" r="4.8"/><circle cx="63" cy="31" r="4.8"/>',
    biceps: '<ellipse cx="33" cy="43" rx="3" ry="7" transform="rotate(-8 33 43)"/><ellipse cx="67" cy="43" rx="3" ry="7" transform="rotate(8 67 43)"/>',
    triceps: '<ellipse cx="35.4" cy="44.5" rx="2.4" ry="6.6" transform="rotate(-8 35.4 44.5)"/><ellipse cx="64.6" cy="44.5" rx="2.4" ry="6.6" transform="rotate(8 64.6 44.5)"/>'
  };

  function bodySVG(muscles, cls) {
    var on = {};
    (muscles || []).forEach(function (m) { on[m] = true; });
    var order = ['glutes', 'hams', 'quads', 'calves', 'core', 'back', 'lats', 'chest', 'shoulders', 'biceps', 'triceps'];
    var hi = order.filter(function (m) { return on[m]; }).map(function (m) {
      return '<g class="hl" fill="#4f63e8" opacity="0.8">' + REGIONS[m] + '</g>';
    }).join('');
    return '<svg class="' + (cls || 'body-svg') + '" viewBox="0 0 100 145" aria-hidden="true">' +
      '<g fill="#dfe3ec" stroke="#9aa7bf" stroke-width="1.1">' +
      '<circle cx="50" cy="14.5" r="8"/>' +
      '<rect x="46" y="22" width="8" height="6" rx="2"/>' +
      '<path d="M39 27 Q50 23 61 27 L63 52 Q60 63 50 66 Q40 63 37 52 Z"/>' +
      '<path d="M39 28 L33 33 L30 47 L28.5 62 L33 63 L36 48 L40 35 Z"/>' +
      '<path d="M61 28 L67 33 L70 47 L71.5 62 L67 63 L64 48 L60 35 Z"/>' +
      '<path d="M44 66 L43 88 L42 112 L41 132 L47 132 L48 112 L49 88 L50 66 Z"/>' +
      '<path d="M56 66 L57 88 L58 112 L59 132 L53 132 L52 112 L51 88 L50 66 Z"/>' +
      '</g>' + hi + '</svg>';
  }

  /* ---------------- 器械图标 ---------------- */
  var ICONS = {
    barbell: '<line x1="8" y1="24" x2="40" y2="24"/><rect x="12" y="15" width="5" height="18" rx="2"/><rect x="31" y="15" width="5" height="18" rx="2"/><rect x="5" y="18" width="4" height="12" rx="1.5"/><rect x="39" y="18" width="4" height="12" rx="1.5"/>',
    dumbbell: '<line x1="16" y1="24" x2="32" y2="24"/><rect x="10" y="15" width="6" height="18" rx="2"/><rect x="32" y="15" width="6" height="18" rx="2"/>',
    machine: '<rect x="10" y="10" width="28" height="26" rx="3"/><line x1="10" y1="22" x2="38" y2="22"/><rect x="18" y="26" width="12" height="4" rx="2"/>',
    cable: '<circle cx="32" cy="12" r="4"/><line x1="32" y1="16" x2="32" y2="28"/><path d="M32 28 l-7 6"/><rect x="16" y="32" width="10" height="4" rx="2"/><line x1="12" y1="8" x2="32" y2="12"/>',
    kettlebell: '<path d="M18 20 a8 8 0 1 1 12 0" fill="none"/><circle cx="24" cy="29" r="9"/>',
    band: '<path d="M8 30 C14 16, 22 34, 28 18 S 38 26, 40 14" fill="none"/>',
    body: '<circle cx="24" cy="10" r="4"/><line x1="24" y1="14" x2="24" y2="28"/><line x1="24" y1="18" x2="14" y2="12"/><line x1="24" y1="18" x2="34" y2="12"/><line x1="24" y1="28" x2="17" y2="40"/><line x1="24" y1="28" x2="31" y2="40"/>',
    pullup: '<line x1="6" y1="10" x2="42" y2="10"/><line x1="10" y1="10" x2="10" y2="20"/><line x1="38" y1="10" x2="38" y2="20"/><path d="M18 10 v6 a6 6 0 0 0 12 0 v-6" fill="none"/>',
    bench: '<rect x="6" y="22" width="36" height="6" rx="3"/><line x1="12" y1="28" x2="8" y2="40"/><line x1="36" y1="28" x2="40" y2="40"/><rect x="20" y="14" width="8" height="8" rx="2"/>',
    cardio: '<rect x="6" y="18" width="30" height="8" rx="2"/><path d="M36 22 L44 34"/><circle cx="12" cy="34" r="4"/><circle cx="30" cy="34" r="4"/><line x1="6" y1="14" x2="36" y2="14"/>'
  };

  function gearSVG(kind) {
    return '<svg class="gear-icon" width="46" height="46" viewBox="0 0 48 48" fill="none" stroke="#4f63e8" stroke-width="2.4" stroke-linecap="round">' +
      (ICONS[kind] || ICONS.machine) + '</svg>';
  }

  /* ---------------- 档案 ---------------- */
  var DEFAULT_PROFILE = {
    sex: 'male', age: 22, height: 175, weight: 70, activity: 'moderate',
    goal: 'maintain', level: 2, days: 3,
    equip: ['barbell', 'dumbbell', 'machine', 'cable', 'bench', 'pullupbar']
  };

  function loadProfile() {
    try {
      var raw = localStorage.getItem(KEY_PROFILE);
      if (raw) return Object.assign({}, DEFAULT_PROFILE, JSON.parse(raw));
    } catch (e) { /* ignore */ }
    return Object.assign({}, DEFAULT_PROFILE);
  }

  function saveProfile(p) {
    try { localStorage.setItem(KEY_PROFILE, JSON.stringify(p)); } catch (e) { /* ignore */ }
  }

  function renderEquipChips() {
    var box = $('#equip-chips');
    box.innerHTML = '';
    D.equipment.forEach(function (eq) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (state.profile.equip.indexOf(eq.id) >= 0 ? ' on' : '');
      b.textContent = eq.name;
      b.title = eq.desc;
      b.onclick = function () {
        var i = state.profile.equip.indexOf(eq.id);
        if (i >= 0) state.profile.equip.splice(i, 1);
        else state.profile.equip.push(eq.id);
        b.classList.toggle('on');
      };
      box.appendChild(b);
    });
  }

  function writeForm(p) {
    $('#f-sex').value = p.sex;
    $('#f-age').value = p.age;
    $('#f-height').value = p.height;
    $('#f-weight').value = p.weight;
    $('#f-activity').value = p.activity;
    $('#f-goal').value = p.goal;
    $('#f-level').value = String(p.level);
    $('#f-days').value = String(p.days);
    renderEquipChips();
  }

  function readForm() {
    return {
      sex: $('#f-sex').value,
      age: +$('#f-age').value || 22,
      height: +$('#f-height').value || 170,
      weight: +$('#f-weight').value || 65,
      activity: $('#f-activity').value,
      goal: $('#f-goal').value,
      level: +$('#f-level').value,
      days: +$('#f-days').value,
      equip: state.profile.equip.slice()
    };
  }

  function generate(silent) {
    var p = readForm();
    state.profile = p;
    saveProfile(p);
    state.plan = E.buildPlan(p);
    state.diet = E.buildDiet(p, state.dietDay, state.dietMode);
    renderProfileResult();
    renderPlan();
    renderDiet();
    if (!silent) toast('方案已生成');
  }

  function renderProfileResult() {
    var b = E.calcBody(state.profile);
    var box = $('#profile-result');
    box.hidden = false;
    box.innerHTML =
      '<h2>你的每日额度</h2>' +
      '<div class="stat-row">' +
      stat('基础代谢 BMR', b.bmr, 'kcal') +
      stat('每日总消耗', b.tdee, 'kcal') +
      stat('目标摄入', b.kcal, 'kcal') +
      stat('BMI', b.bmi, b.bmiLabel) +
      '</div>' +
      '<div class="stat-row">' +
      stat('蛋白质', b.protein, 'g / 天') +
      stat('脂肪', b.fat, 'g / 天') +
      stat('碳水', b.carb, 'g / 天') +
      stat('蛋白系数', b.proteinPerKg, 'g/kg') +
      '</div>' +
      '<div class="notice info">' + esc(b.goalText) + '</div>' +
      '<p class="hint">活动量按「' + esc(b.activity) + '」计算。两周后如果体重没往目标走，按 ±150kcal 微调，别一次改太多。</p>' +
      '<div class="actions"><button class="primary" id="btn-go-plan">看训练计划 →</button></div>';

    box.querySelector('#btn-go-plan').onclick = function () { switchTab('plan'); };
  }

  function stat(k, v, unit) {
    return '<div class="stat"><div class="k">' + esc(k) + '</div><div class="v">' + esc(v) +
      (unit ? ' <small>' + esc(unit) + '</small>' : '') + '</div></div>';
  }

  /* ---------------- 训练计划 ---------------- */
  function weekKey() {
    var now = new Date();
    var t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var day = (t.getDay() + 6) % 7;
    t.setDate(t.getDate() - day + 3);
    var first = new Date(t.getFullYear(), 0, 4);
    var week = 1 + Math.round(((t - first) / 86400000 - 3 + ((first.getDay() + 6) % 7)) / 7);
    return now.getFullYear() + '-W' + week;
  }

  function loadDone() {
    try { return JSON.parse(localStorage.getItem(KEY_DONE) || '{}'); } catch (e) { return {}; }
  }
  function saveDone(map) {
    try { localStorage.setItem(KEY_DONE, JSON.stringify(map)); } catch (e) { /* ignore */ }
  }

  function onlyBodyweight(equip) {
    return !equip || !equip.some(function (id) { return id !== 'bodyweight'; });
  }

  function renderPlan() {
    var plan = state.plan;
    if (!plan) return;
    var totalSets = plan.days.reduce(function (a, d) {
      return a + d.items.reduce(function (x, it) { return x + it.scheme.sets; }, 0);
    }, 0);

    $('#plan-head').innerHTML =
      '<h2>' + esc(plan.splitLabel) + ' · 每周 ' + plan.days.length + ' 练</h2>' +
      '<p class="hint">每天 ' + (plan.days[0] ? plan.days[0].items.length : 0) + ' 个动作，全周约 ' + totalSets +
      ' 组。带勾选框的记录本周完成情况，周日自动清零。</p>' +
      (plan.warnings.length ? plan.warnings.map(function (w) { return '<div class="notice">' + esc(w) + '</div>'; }).join('') : '') +
      (onlyBodyweight(state.profile.equip) ?
        '<div class="notice info">你目前只勾了自重。想加负荷可以用水瓶、书包或油桶——见「器械指南」底部的「没器械？用身边的物品」。</div>' : '') +
      '<div class="actions"><button class="ghost" id="btn-export-plan">导出 Markdown</button>' +
      '<button class="ghost" id="btn-print">打印 / 存 PDF</button></div>';

    $('#btn-export-plan').onclick = exportMarkdown;
    $('#btn-print').onclick = function () { window.print(); };

    var done = loadDone();
    var wk = weekKey();
    var box = $('#plan-days');
    box.innerHTML = '';

    plan.days.forEach(function (d) {
      var el = document.createElement('div');
      el.className = 'day-card';
      var rows = d.items.map(function (it, idx) {
        var key = wk + '|' + d.index + '|' + it.ex.id;
        var isDone = !!done[key];
        return '<div class="ex-row">' +
          '<div class="check' + (isDone ? ' on' : '') + '" data-key="' + esc(key) + '">✓</div>' +
          '<div class="name"><a href="#ex-' + esc(it.ex.id) + '" data-ex="' + esc(it.ex.id) + '">' + esc(it.ex.name) + '</a></div>' +
          '<div class="scheme">' + it.scheme.sets + ' × ' + esc(it.scheme.reps) + '</div>' +
          '<div class="tag">休息 ' + esc(it.scheme.rest) + ' · RPE ' + esc(it.scheme.rpe) + '</div>' +
          '</div>';
      }).join('');

      var warm = d.warmup && d.warmup.length
        ? '<div class="prep warm"><b>热身 · 5～8 分钟</b><ul>' +
          d.warmup.map(function (w) { return '<li>' + esc(w.name) + '：' + esc(w.dose) + '</li>'; }).join('') +
          '</ul></div>'
        : '';
      var stretch = d.stretch && d.stretch.length
        ? '<div class="prep stretch"><b>训练后拉伸</b><ul>' +
          d.stretch.map(function (s) { return '<li>' + esc(s.name) + '：' + esc(s.dose) + '</li>'; }).join('') +
          '</ul></div>'
        : '';

      el.innerHTML = '<div class="day-head"><h3>' + esc(d.name) + '</h3>' +
        '<span class="meta">动作 ' + d.items.length + ' 个</span></div>' + warm + rows + stretch;
      box.appendChild(el);
    });

    box.querySelectorAll('.check').forEach(function (c) {
      c.onclick = function () {
        var k = c.getAttribute('data-key');
        var map = loadDone();
        if (map[k]) delete map[k]; else map[k] = 1;
        saveDone(map);
        c.classList.toggle('on');
        renderProgress();
      };
    });
    box.querySelectorAll('.name a').forEach(function (a) {
      a.onclick = function (ev) {
        ev.preventDefault();
        switchTab('library');
        $('#lib-search').value = a.textContent;
        renderLibrary();
      };
    });

    renderVolume();
    renderProgress();

    $('#plan-volume').innerHTML =
      '<h3>每周容量（每肌群组数）</h3><p class="hint">参考区间 ' + plan.range[0] + '～' + plan.range[1] +
      ' 组；低于下限加组数，高于上限先减孤立动作。</p><div class="vol-wrap">' +
      plan.volume.map(function (v) {
        return '<span class="vol ' + v.state + '">' + esc(v.short) + ' ' + v.sets + ' 组</span>';
      }).join('') + '</div>' +
      '<div class="notice info" style="margin-top:14px">' + esc(plan.cardio) + '</div>' +
      '<h3>渐进规则</h3><ul class="clean">' +
      plan.progression.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>';
  }

  function renderVolume() { /* 由 renderPlan 内联渲染 */ }

  function renderProgress() {
    var plan = state.plan;
    if (!plan) return;
    var done = loadDone();
    var wk = weekKey();
    var all = [];
    plan.days.forEach(function (d) { d.items.forEach(function (it) { all.push(wk + '|' + d.index + '|' + it.ex.id); }); });
    var finished = all.filter(function (k) { return done[k]; }).length;
    var pct = all.length ? Math.round(finished / all.length * 100) : 0;
    $('#plan-progress').innerHTML = '<h3>本周完成度</h3>' +
      '<div class="stat-row">' + stat('已完成动作', finished + ' / ' + all.length, '') + stat('进度', pct, '%') +
      stat('连续达标', streak(), '周') + '</div>' +
      '<div style="height:8px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden">' +
      '<div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#7c8cff,#3ddad7)"></div></div>';
  }

  function streak() {
    var map = loadDone();
    var keys = Object.keys(map);
    var weeks = {};
    keys.forEach(function (k) { weeks[k.split('|')[0]] = true; });
    return Object.keys(weeks).length ? Object.keys(weeks).length : 0;
  }

  /* ---------------- 动作库 ---------------- */
  function initLibrary() {
    var mm = $('#lib-muscle');
    Object.keys(D.muscles).forEach(function (k) {
      var o = document.createElement('option');
      o.value = k; o.textContent = D.muscles[k];
      mm.appendChild(o);
    });
    var ee = $('#lib-equip');
    D.equipment.forEach(function (eq) {
      var o = document.createElement('option');
      o.value = eq.id; o.textContent = eq.name;
      ee.appendChild(o);
    });
    ['#lib-search', '#lib-muscle', '#lib-equip', '#lib-level', '#lib-kind'].forEach(function (s) {
      var el = $(s);
      if (!el) return;
      el.addEventListener('input', renderLibrary);
      el.addEventListener('change', renderLibrary);
    });
  }

  function searchUrl(name) {
    return 'https://search.bilibili.com/all?keyword=' + encodeURIComponent(name + ' 教学');
  }

  function videoOf(id) {
    return (typeof FB_VIDEOS !== 'undefined' && FB_VIDEOS[id]) ? FB_VIDEOS[id] : null;
  }

  function homeBlock(ex) {
    if (!ex.home || !ex.home.length) return '';
    return '<div class="home-alt"><b>没器械可以用</b><ul>' + ex.home.map(function (h) {
      return '<li>用 <b>' + esc(h.item) + '</b>（' + esc(h.load) + '）—— ' + esc(h.note) + '</li>';
    }).join('') + '</ul></div>';
  }

  function videoAction(ex) {
    if (videoOf(ex.id)) {
      return '<button class="video-btn" data-video="' + esc(ex.id) + '">▶ 在页面内看示范</button>';
    }
    return '<a class="video" target="_blank" rel="noopener" href="' + searchUrl(ex.name) +
      '">在 B 站搜这个动作的示范 →</a>';
  }

  function openVideo(ex) {
    var v = videoOf(ex.id);
    if (!v) return;
    var body = $('#video-body');
    var hint = $('#video-hint');
    $('#video-title').textContent = ex.name + ' · 动作示范';

    if (typeof v === 'string') {
      body.innerHTML = '<iframe src="https://player.bilibili.com/player.html?bvid=' + encodeURIComponent(v) +
        '&page=1&high_quality=1&danmaku=0&autoplay=0" allow="autoplay; fullscreen" allowfullscreen></iframe>';
      hint.innerHTML = '<a target="_blank" rel="noopener" href="https://www.bilibili.com/video/' +
        encodeURIComponent(v) + '">打不开？去 B 站原页面</a>';
    } else {
      body.innerHTML = '<video src="' + esc(v.src) + '" controls playsinline preload="metadata"></video>';
      hint.textContent = '本地视频';
    }

    var modal = $('#video-modal');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeVideo() {
    var modal = $('#video-modal');
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    var body = $('#video-body');
    if (body) body.innerHTML = ''; // 清掉 iframe，停止播放
    document.body.style.overflow = '';
  }

  function initVideoModal() {
    var modal = $('#video-modal');
    if (!modal) return;
    modal.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.hasAttribute && t.hasAttribute('data-close')) closeVideo();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeVideo();
    });
  }

  function renderMobility(q, muscle, kind) {
    var list = D.mobility.filter(function (x) {
      if (kind && x.kind !== kind) return false;
      if (q && x.name.indexOf(q) < 0) return false;
      if (muscle && x.muscles.indexOf(muscle) < 0) return false;
      return true;
    });
    var box = $('#lib-list');
    box.innerHTML = list.length ? list.map(function (x) {
      var label = x.kind === 'warmup' ? '热身' : '拉伸';
      return '<div class="ex-card" id="ex-' + esc(x.id) + '">' +
        (showImages() && x.image ? '<img class="ex-photo" src="' + esc(x.image) + '" alt="' + esc(x.name) + '" loading="lazy" />' : '') +
        '<div class="top"><div><span class="gear-cat">' + label + '</span>' +
        '<h3>' + esc(x.name) + '</h3>' +
        '<div class="muscles">剂量：' + esc(x.dose) + '</div></div></div>' +
        '<ul>' + x.cues.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' +
        (x.mistakes.length ? '<ul class="bad">' + x.mistakes.map(function (c) { return '<li>✕ ' + esc(c) + '</li>'; }).join('') + '</ul>' : '') +
        '</div>';
    }).join('') : '<div class="card">没有符合条件的热身/拉伸动作。</div>';

    box.querySelectorAll('.ex-photo').forEach(function (img) {
      img.onerror = function () { img.style.display = 'none'; };
    });
  }

  function renderLibrary() {
    var q = ($('#lib-search').value || '').trim();
    var m = $('#lib-muscle').value;
    var eq = $('#lib-equip').value;
    var lv = $('#lib-level').value;
    var kindEl = $('#lib-kind');
    var kind = kindEl ? kindEl.value : '';

    if (kind) { renderMobility(q, m, kind); return; }
    var list = D.exercises.filter(function (ex) {
      if (q && ex.name.indexOf(q) < 0 && (ex.pattern || '').indexOf(q) < 0) return false;
      if (m && ex.primary.indexOf(m) < 0 && ex.secondary.indexOf(m) < 0) return false;
      if (eq && ex.equip.indexOf(eq) < 0 && (ex.alt || []).indexOf(eq) < 0) return false;
      if (lv && String(ex.level) !== lv) return false;
      return true;
    });

    var box = $('#lib-list');
    box.innerHTML = list.map(function (ex) {
      var alts = ex.alts.map(function (id) {
        var t = D.exercises.filter(function (e) { return e.id === id; })[0];
        return t ? '<a href="#ex-' + t.id + '" data-ex="' + t.id + '">' + esc(t.name) + '</a>' : '';
      }).filter(Boolean).join('、');
      var photo = '';
      if (showImages() && ex.images) {
        photo = '<img class="ex-photo" src="' + esc(ex.images.side || ex.images.front) + '" alt="' +
          esc(ex.name) + ' 动作示范" loading="lazy" />';
      }
      return '<div class="ex-card" id="ex-' + esc(ex.id) + '">' +
        photo +
        '<div class="top">' + bodySVG(ex.primary) +
        '<div><h3>' + esc(ex.name) + '</h3>' +
        '<div class="muscles">' + ex.primary.map(function (x) { return D.muscleShort[x]; }).join(' · ') +
        (ex.secondary.length ? '（辅助：' + ex.secondary.map(function (x) { return D.muscleShort[x]; }).join('、') + '）' : '') +
        '</div></div>' +
        '<span class="lvl l' + ex.level + '" style="margin-left:auto">' + ['', '入门', '进阶', '挑战'][ex.level] + '</span>' +
        '</div>' +
        '<div class="tag">器械：' + ex.equip.map(function (e) { return equipName(e); }).join(' / ') + '</div>' +
        '<ul>' + ex.cues.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' +
        (ex.mistakes.length ? '<ul class="bad">' + ex.mistakes.map(function (c) { return '<li>✕ ' + esc(c) + '</li>'; }).join('') + '</ul>' : '') +
        (alts ? '<div class="alts">替代动作：' + alts + '</div>' : '') +
        homeBlock(ex) +
        videoAction(ex) +
        '</div>';
    }).join('');

    box.querySelectorAll('.video-btn').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-video');
        var ex = D.exercises.filter(function (e) { return e.id === id; })[0];
        if (ex) openVideo(ex);
      };
    });

    // 图片加载失败就隐藏，避免出现破图占位
    box.querySelectorAll('.gear-photo, .ex-photo').forEach(function (img) {
      img.onerror = function () { img.style.display = 'none'; };
    });

    box.querySelectorAll('a[data-ex]').forEach(function (a) {
      a.onclick = function (ev) {
        ev.preventDefault();
        var id = a.getAttribute('data-ex');
        $('#lib-search').value = '';
        $('#lib-muscle').value = '';
        $('#lib-equip').value = '';
        $('#lib-level').value = '';
        renderLibrary();
        var target = document.getElementById('ex-' + id);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
    });

    if (!list.length) box.innerHTML = '<div class="card">没有符合条件的动作，换个筛选试试。</div>';
  }

  function equipName(id) {
    var e = D.equipment.filter(function (x) { return x.id === id; })[0];
    return e ? e.name : id;
  }

  /* ---------------- 器械 ---------------- */
  var GEAR_CATS = [
    { id: '', label: '全部' },
    { id: 'cardio', label: '有氧' },
    { id: 'machine', label: '力量器械' },
    { id: 'free', label: '自由重量' },
    { id: 'tool', label: '小工具' }
  ];
  var CAT_LABEL = { cardio: '有氧', machine: '力量器械', free: '自由重量', tool: '小工具' };

  function showImages() {
    return !(typeof window !== 'undefined' && window.FB_NO_IMAGES);
  }

  function renderGear() {
    var cat = state.gearCat || '';
    var box = $('#gear-list');
    var filter = $('#gear-filter');

    if (filter) {
      filter.innerHTML = GEAR_CATS.map(function (c) {
        return '<button type="button" class="chip' + (cat === c.id ? ' on' : '') + '" data-cat="' + c.id + '">' +
          c.label + '</button>';
      }).join('');
      filter.querySelectorAll('[data-cat]').forEach(function (b) {
        b.onclick = function () { state.gearCat = b.getAttribute('data-cat'); renderGear(); };
      });
    }

    function block(title, items, cls) {
      if (!items || !items.length) return '';
      return '<div><b>' + title + '</b><ul class="' + (cls || '') + '">' +
        items.map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul></div>';
    }

    var list = D.gear.filter(function (g) { return !cat || g.cat === cat; });

    box.innerHTML = list.map(function (g) {
      var related = g.exercises.map(function (id) {
        var ex = D.exercises.filter(function (e) { return e.id === id; })[0];
        return ex ? '<a href="#ex-' + id + '" data-ex="' + id + '">' + esc(ex.name) + '</a>' : '';
      }).filter(Boolean);

      return '<div class="gear-card">' +
        (showImages() && g.image ? '<img class="gear-photo" src="' + esc(g.image) + '" alt="' + esc(g.name) +
          ' 参考图" loading="lazy" />' : '') +
        '<div class="top"><div><span class="gear-cat">' + (CAT_LABEL[g.cat] || '') + '</span>' +
        '<h3>' + esc(g.name) + '</h3></div></div>' +
        '<div class="looks"><b>怎么认</b>' + esc(g.looks) + '</div>' +
        block('怎么用', g.usage) +
        block('怎么调', g.adjust) +
        block('安全', g.safety, 'bad') +
        (related.length ? '<div class="alts">相关动作：' + related.join('、') + '</div>' : '') +
        (g.alt ? '<div class="alts">没有它：' + esc(g.alt) + '</div>' : '') +
        '</div>';
    }).join('');

    box.querySelectorAll('a[data-ex]').forEach(function (a) {
      a.onclick = function (ev) {
        ev.preventDefault();
        switchTab('library');
        $('#lib-search').value = a.textContent;
        renderLibrary();
      };
    });

    renderHousehold();
  }

  function renderHousehold() {
    var box = $('#home-list');
    if (!box) return;
    box.innerHTML = '<div class="card" style="margin-top:18px">' +
      '<h2>没器械？用身边的物品</h2>' +
      '<p class="hint">重量是估算，先做轻一点确认动作能做对，再往上加。所有替代都要注意「别脱手、别打滑」。</p>' +
      '<table><thead><tr><th>物品</th><th>约重 / 作用</th><th>能替代</th><th>注意</th></tr></thead><tbody>' +
      D.household.map(function (h) {
        return '<tr><td><b>' + esc(h.item) + '</b></td><td>' + esc(h.load) + '</td><td>' + esc(h.use) +
          '</td><td>' + esc(h.note) + '</td></tr>';
      }).join('') +
      '</tbody></table></div>';
  }

  /* ---------------- 饮食 ---------------- */
  function renderDiet() {
    var d = state.diet;
    if (!d) return;
    var b = d.body;

    $('#diet-head').innerHTML =
      '<h2>一日饮食框架 · ' + b.kcal + ' kcal</h2>' +
      '<p class="hint">蛋白 ' + b.protein + ' g · 碳水 ' + b.carb + ' g · 脂肪 ' + b.fat + ' g。食材克数按生重估算，熟食按标注。</p>' +
      '<div class="stat-row">' +
      stat('方案合计', d.total.kcal, 'kcal') +
      stat('蛋白', d.total.p, 'g') +
      stat('碳水', d.total.c, 'g') +
      stat('脂肪', d.total.f, 'g') +
      '</div>' +
      '<div class="notice info">与目标差 ' + (d.diff.kcal > 0 ? '+' : '') + d.diff.kcal + ' kcal。' +
      '差 100kcal 以内可以直接用；超过就调下表中任意一项的克数。</div>' +
      '<div class="actions">' +
      '<button class="ghost" id="btn-next-day">换一天（不同食材）</button>' +
      '<button class="ghost" id="btn-veg">素食版</button>' +
      '<button class="ghost" id="btn-export-diet">导出 Markdown</button>' +
      '</div>';

    $('#btn-next-day').onclick = function () {
      state.dietDay = (state.dietDay + 1) % 7;
      state.diet = E.buildDiet(state.profile, state.dietDay, state.dietMode);
      renderDiet();
    };
    $('#btn-veg').onclick = function () {
      state.dietMode = state.dietMode === 'veg' ? 'normal' : 'veg';
      state.diet = E.buildDiet(state.profile, state.dietDay, state.dietMode);
      renderDiet();
      toast(state.dietMode === 'veg' ? '已切换素食版' : '已切回常规版');
    };
    $('#btn-export-diet').onclick = exportMarkdown;

    $('#diet-meals').innerHTML = d.meals.map(function (m) {
      return '<div class="meal">' +
        '<div class="meal-head"><h3>' + esc(m.name) + '</h3><span class="kcal">约 ' + m.total.kcal + ' kcal</span></div>' +
        '<table><thead><tr><th>食物</th><th class="num">克数</th><th class="num">热量</th><th class="num">蛋白</th><th class="num">碳水</th><th class="num">脂肪</th></tr></thead><tbody>' +
        m.items.map(function (it) {
          return '<tr><td>' + esc(it.name) + '</td><td class="num">' + it.grams + ' g</td><td class="num">' + it.kcal +
            '</td><td class="num">' + it.p + '</td><td class="num">' + it.c + '</td><td class="num">' + it.f + '</td></tr>';
        }).join('') +
        '</tbody></table></div>';
    }).join('');

    var ex = E.exchangeTable();
    function exTable(title, rows, unit) {
      return '<div><h3>' + title + '</h3><table><thead><tr><th>食物</th><th class="num">份量</th><th class="num">热量</th></tr></thead><tbody>' +
        rows.slice(0, 8).map(function (r) {
          return '<tr><td>' + esc(r.name) + '</td><td class="num">' + r.grams + ' g</td><td class="num">' + r.kcal + ' kcal</td></tr>';
        }).join('') + '</tbody></table></div>';
    }

    $('#diet-exchange').innerHTML = '<h2>等价交换表</h2>' +
      '<p class="hint">按「重量」换着吃，热量和宏量基本不变。每格都是 <b>' + '等量营养' + '</b>。</p>' +
      '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:22px">' +
      exTable('≈ 20g 蛋白', ex.protein) +
      exTable('≈ 40g 碳水', ex.carb) +
      exTable('≈ 10g 脂肪', ex.fat) +
      '</div>';

    var tips = [
      '食堂公式：一荤（掌心大小瘦肉）＋ 一素（两拳）＋ 主食（一拳到一拳半），油多的菜过一下水。',
      '外食：先点蛋白和蔬菜，主食最后加。火锅选清汤，蘸料用醋＋蒜，不用麻酱。',
      '训练日把碳水多的那餐放在训练前后 2 小时内，休息日少 30～50g 主食。',
      '体重每周固定同一时间称（起床排空后），看 7 天平均值，不看单日波动。',
      '饿得受不了先加蔬菜和蛋白，别一上来砍主食；睡眠 7 小时比任何补剂都重要。'
    ];
    $('#diet-tips').innerHTML = '<h2>执行提示</h2><ul class="clean">' +
      tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
  }

  /* ---------------- 导出 ---------------- */
  function exportMarkdown() {
    var md = E.toMarkdown(state.profile, state.plan, state.diet, '练己 · 我的训练与饮食计划');
    var blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '练己-训练饮食计划.md';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast('已导出 Markdown');
  }

  /* ---------------- 标签切换 ---------------- */
  function switchTab(name) {
    if (!document.getElementById('panel-' + name)) return;
    $$('#tabs button').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === name); });
    $$('.tab-panel').forEach(function (p) { p.classList.toggle('active', p.id === 'panel-' + name); });
    if (history.replaceState) {
      try { history.replaceState(null, '', '#' + name); } catch (e) { /* file:// 下会抛 SecurityError，忽略 */ }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- PWA ---------------- */
  function initPWA() {
    if (typeof navigator === 'undefined') return;
    if (typeof location !== 'undefined' && location.protocol === 'file:') return;

    // 沙箱 iframe（如各种预览面板）里读取 serviceWorker 会抛 SecurityError，不能直接判空
    var sw;
    try { sw = navigator.serviceWorker; } catch (e) { return; }
    if (!sw) return;

    sw.register('sw.js').catch(function () { /* 离线可用性降级，不影响功能 */ });

    // 新版本接管时自动刷新一次，避免「改版后还看到旧样式」
    var hadController = !!sw.controller;
    var reloading = false;
    sw.addEventListener('controllerchange', function () {
      if (!hadController || reloading) return;
      reloading = true;
      if (typeof location !== 'undefined' && location.reload) location.reload();
    });

    var btn = $('#btn-install');
    if (!btn) return;
    var deferred = null;

    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferred = e;
      btn.hidden = false;
    });
    btn.onclick = function () {
      if (!deferred) { btn.hidden = true; return; }
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; btn.hidden = true; });
    };
    window.addEventListener('appinstalled', function () { btn.hidden = true; });
  }

  function isIOS() {
    if (typeof navigator === 'undefined') return false;
    if (/iPad|iPhone|iPod/.test(navigator.userAgent || '')) return true;
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  }

  function isStandalone() {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
    return typeof navigator !== 'undefined' && navigator.standalone === true;
  }

  function initInstallHint() {
    var tip = $('#install-tip');
    if (!tip || typeof navigator === 'undefined') return;
    if (isStandalone()) return;

    var dismissed = false;
    try { dismissed = localStorage.getItem('lianji.installTip') === '1'; } catch (e) { /* ignore */ }
    if (dismissed) return;

    function show(html) {
      tip.innerHTML = '<span>' + html + '</span><button type="button" class="tip-close">知道了</button>';
      tip.hidden = false;
      var close = tip.querySelector('.tip-close');
      if (close) {
        close.onclick = function () {
          tip.hidden = true;
          try { localStorage.setItem('lianji.installTip', '1'); } catch (e2) { /* ignore */ }
        };
      }
    }

    if (isIOS()) {
      show('<b>装到桌面：</b>点底部「分享」→「添加到主屏幕」，之后打开就没有地址栏');
      return;
    }
    if (/Android/i.test(navigator.userAgent || '')) {
      setTimeout(function () {
        var btn = $('#btn-install');
        if (!btn || btn.hidden) show('<b>装到桌面：</b>点右上角 ⋮ →「安装应用」');
      }, 3500);
    }
  }

  /* ---------------- 初始化 ---------------- */
  function init() {
    state.profile = loadProfile();
    writeForm(state.profile);
    initLibrary();
    renderGear();

    $$('#tabs button').forEach(function (b) {
      b.onclick = function () { switchTab(b.getAttribute('data-tab')); };
    });

    $('#btn-generate').onclick = function () { generate(); };
    $('#btn-reset').onclick = function () {
      state.profile = Object.assign({}, DEFAULT_PROFILE, { equip: DEFAULT_PROFILE.equip.slice() });
      writeForm(state.profile);
      generate(true);
      toast('已恢复默认');
    };

    generate(true);
    renderLibrary();
    initVideoModal();
    initPWA();
    initInstallHint();
    var hash = (location.hash || '').replace('#', '');
    if (hash && document.getElementById('panel-' + hash)) switchTab(hash);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
