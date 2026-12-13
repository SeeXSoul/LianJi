/* 练己 · 计算与生成引擎
 * 纯函数，无依赖，可在浏览器与 Node 中运行。
 */
var FB_ENGINE = (function () {
  'use strict';

  var D = null;
  function data() {
    if (!D) D = (typeof FB_DATA !== 'undefined') ? FB_DATA : null;
    return D;
  }

  function round(n, d) {
    var m = Math.pow(10, d || 0);
    return Math.round(n * m) / m;
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  /* ---------- 1. 体能与宏量 ---------- */
  var ACTIVITY = {
    sedentary: { label: '久坐（几乎不运动）', k: 1.2 },
    light: { label: '轻度（每周 1～3 次）', k: 1.375 },
    moderate: { label: '中度（每周 3～5 次）', k: 1.55 },
    high: { label: '高度（每周 6～7 次）', k: 1.725 },
    athlete: { label: '极高（每天两练/体力劳动）', k: 1.9 }
  };

  function calcBody(profile) {
    var w = +profile.weight, h = +profile.height, a = +profile.age;
    var bmr = 10 * w + 6.25 * h - 5 * a + (profile.sex === 'female' ? -161 : 5);
    var act = ACTIVITY[profile.activity] || ACTIVITY.moderate;
    var tdee = bmr * act.k;
    var goal = profile.goal || 'maintain';

    var factor = { cut: 0.8, bulk: 1.1, recomp: 0.95, maintain: 1, strength: 1.05 }[goal] || 1;
    var text = {
      cut: '在 TDEE 基础上减 20%，每周掉 0.5～0.8% 体重；掉太快会先掉肌肉。',
      bulk: '在 TDEE 基础上加 10%，每周涨 0.25～0.5kg；涨太快多半是脂肪。',
      recomp: '略低于 TDEE（-5%）+ 高蛋白 + 力量训练，适合新手或体脂偏高。',
      maintain: '按 TDEE 吃，训练日与休息日可上下浮动 100kcal。',
      strength: '略高于 TDEE（+5%），保证恢复；体重稳定比数字好看更重要。'
    }[goal] || '';

    var kcal = tdee * factor;
    var pPerKg = goal === 'cut' ? 2.0 : goal === 'bulk' ? 1.8 : goal === 'recomp' ? 2.0 : 1.7;
    var protein = w * pPerKg;
    var fat = w * (goal === 'cut' ? 0.8 : 0.9);
    var carb = (kcal - protein * 4 - fat * 9) / 4;
    if (carb < w) carb = w;
    var bmi = w / Math.pow(h / 100, 2);

    return {
      bmr: round(bmr, 0), tdee: round(tdee, 0), activity: act.label,
      kcal: round(kcal, 0), protein: round(protein, 0), fat: round(fat, 0), carb: round(carb, 0),
      proteinPerKg: round(pPerKg, 1), bmi: round(bmi, 1),
      bmiLabel: bmi < 18.5 ? '偏瘦' : bmi < 24 ? '正常' : bmi < 28 ? '超重' : '肥胖',
      goalText: text
    };
  }

  /* ---------- 2. 训练计划 ---------- */
  function equipSet(profile) {
    var set = { bodyweight: true };
    (profile.equip || []).forEach(function (e) { set[e] = true; });
    return set;
  }

  var COMPOUND = { squat: 1, hinge: 1, pushH: 1, pushV: 1, pullV: 1, pullH: 1 };

  function isAvailable(ex, equip) {
    var ok = (ex.equip || []).every(function (e) { return equip[e]; });
    if (ok) return true;
    return !!(ex.alt && ex.alt.some(function (e) { return equip[e]; }));
  }

  function pickSplit(days) {
    if (days <= 3) return 'full';
    if (days === 4) return 'upperLower';
    return 'ppl';
  }

  function buildTrainingDays(days) {
    var key = pickSplit(days);
    var tpl = data().splits[key];
    var out = [];
    for (var i = 0; i < days; i++) out.push(tpl.days[i % tpl.days.length]);
    return { key: key, label: tpl.label, days: out };
  }

  var MUSCLE_ORDER = ['quads', 'chest', 'back', 'lats', 'shoulders', 'glutes', 'hams', 'biceps', 'triceps', 'calves', 'core'];
  function musclePriority(m) {
    var i = MUSCLE_ORDER.indexOf(m);
    return i < 0 ? 99 : i;
  }

  function pickExercises(day, exercises, equip, level, goal, usage, warned) {
    var chosen = [];
    var usedIds = {};
    var usedPatterns = {};
    var perMuscle = {};
    var warnings = [];
    var baseSlots = goal === 'strength' ? 4 : 5;
    var slots = clamp(Math.max(baseSlots, day.targets.length), baseSlots, goal === 'strength' ? 4 : 7);

    var pool = exercises.filter(function (ex) {
      return ex.primary && ex.primary.length && isAvailable(ex, equip);
    });

    function score(ex, m) {
      var s = (usage[ex.id] || 0) * 10;
      s += ex.primary[0] === m ? 0 : 3;
      s += Math.abs(ex.level - level);
      s += COMPOUND[ex.pattern] ? 0 : 0.5;
      return s;
    }

    var targets = day.targets.slice().sort(function (a, b) { return musclePriority(a) - musclePriority(b); });
    var remaining = targets.slice();

    function take(m, allowPatterns) {
      function okPattern(ex) {
        return !allowPatterns || allowPatterns.indexOf(ex.pattern) >= 0;
      }
      var cands = pool.filter(function (ex) {
        return ex.primary[0] === m && !usedIds[ex.id] && okPattern(ex);
      });
      if (!cands.length) {
        // 允许用协同肌，但不能抢走还没轮到的那块肌肉的主项
        cands = pool.filter(function (ex) {
          return ex.primary.indexOf(m) >= 0 && !usedIds[ex.id] && remaining.indexOf(ex.primary[0]) < 0 && okPattern(ex);
        });
      }
      if (!cands.length) return null;
      var fresh = cands.filter(function (ex) { return !usedPatterns[ex.pattern]; });
      var list = fresh.length ? fresh : cands;
      list.sort(function (a, b) { return score(a, m) - score(b, m); });
      var ex = list[0];
      usedIds[ex.id] = true;
      usedPatterns[ex.pattern] = (usedPatterns[ex.pattern] || 0) + 1;
      usage[ex.id] = (usage[ex.id] || 0) + 1;
      perMuscle[m] = (perMuscle[m] || 0) + 1;
      return ex;
    }

    targets.forEach(function (m) {
      if (chosen.length >= slots) return;
      var ex = take(m);
      remaining = remaining.filter(function (x) { return x !== m; });
      if (ex) { chosen.push({ ex: ex, muscle: m }); return; }
      if (!warned[m]) {
        warned[m] = true;
        warnings.push('当前勾选的器械练不到「' + data().muscles[m] + '」，已跳过或换用相近动作。');
      }
    });

    // 补位：给已有目标肌群再加一个不同模式的动作（每肌群每天最多 2 个）
    var guard = 0;
    var allow = day.patterns || null;
    while (chosen.length < slots && guard++ < 24) {
      var added = false;
      for (var i = 0; i < targets.length && chosen.length < slots; i++) {
        var m = targets[i];
        if ((perMuscle[m] || 0) >= 2) continue;
        var ex = take(m, allow);
        if (ex) { chosen.push({ ex: ex, muscle: m }); added = true; }
      }
      if (!added) break;
    }

    return { list: chosen, warnings: warnings };
  }

  function setRepScheme(goal, ex, level) {
    var compound = !!COMPOUND[ex.pattern];
    var sets, reps, rest, rpe;
    if (goal === 'strength') {
      sets = compound ? 5 : 3; reps = compound ? '3～5' : '6～8'; rest = compound ? '180 秒' : '90 秒'; rpe = '7～8';
    } else if (goal === 'bulk') {
      sets = compound ? 4 : 3; reps = compound ? '6～10' : '10～12'; rest = compound ? '150 秒' : '75 秒'; rpe = '8';
    } else if (goal === 'cut') {
      sets = 3; reps = compound ? '8～12' : '12～15'; rest = compound ? '120 秒' : '60 秒'; rpe = '7～8';
    } else {
      sets = 3; reps = compound ? '8～12' : '10～15'; rest = compound ? '120 秒' : '60 秒'; rpe = '7～8';
    }
    if (level === 1) { sets = Math.min(3, sets); rest = compound ? '90～120 秒' : '60 秒'; }
    if (level === 3 && !compound) sets = Math.min(4, sets + 1);
    return { sets: sets, reps: reps, rest: rest, rpe: rpe };
  }

  /* 热身：通用有氧 + 按当天动作模式挑动态热身；拉伸：按当天主练肌群挑 */
  function buildWarmup(items) {
    var drills = [];
    var seen = {};
    items.forEach(function (it) {
      var list = data().warmupByPattern[it.ex.pattern] || [];
      list.forEach(function (d) {
        if (!seen[d.name]) { seen[d.name] = 1; drills.push(d); }
      });
    });
    return [data().warmupGeneral].concat(drills.slice(0, 4));
  }

  function buildStretch(items) {
    var out = [];
    var seen = {};
    items.forEach(function (it) {
      it.ex.primary.forEach(function (m) {
        var s = data().stretchByMuscle[m];
        if (s && !seen[s.name]) { seen[s.name] = 1; out.push(s); }
      });
    });
    return out.slice(0, 5);
  }

  function buildPlan(profile) {
    var equip = equipSet(profile);
    var days = clamp(+profile.days || 3, 2, 6);
    var level = profile.level || 2;
    var goal = profile.goal || 'maintain';
    var split = buildTrainingDays(days);

    var usage = {};
    var warned = {};
    var volume = {};
    var allWarnings = [];

    var planDays = split.days.map(function (d, di) {
      var picked = pickExercises(d, data().exercises, equip, level, goal, usage, warned);
      picked.warnings.forEach(function (w) {
        if (allWarnings.indexOf(w) < 0) allWarnings.push(w);
      });
      var items = picked.list.map(function (p) {
        var scheme = setRepScheme(goal, p.ex, level);
        var pm = p.ex.primary[0];
        volume[pm] = (volume[pm] || 0) + scheme.sets;
        p.ex.secondary.forEach(function (s) {
          if (s !== pm) volume[s] = (volume[s] || 0) + scheme.sets * 0.5;
        });
        return { ex: p.ex, scheme: scheme };
      });
      return {
        name: d.name, index: di, items: items,
        warmup: buildWarmup(items),
        stretch: buildStretch(items)
      };
    });

    var ranges = goal === 'strength' ? [6, 16] : level === 1 ? [6, 16] : level === 2 ? [8, 20] : [10, 24];
    var volumeRows = Object.keys(volume).map(function (m) {
      var v = round(volume[m], 0);
      return {
        muscle: data().muscles[m] || m, short: data().muscleShort[m] || m,
        sets: v, state: v < ranges[0] ? 'low' : v > ranges[1] ? 'high' : 'ok'
      };
    }).sort(function (a, b) { return b.sets - a.sets; });

    var cardio = goal === 'cut'
      ? '减脂期每周加 2～3 次有氧（坡度走 30 分钟或划船 20 分钟），放在力量训练之后或另一时段。'
      : goal === 'strength'
        ? '力量期有氧每周 1～2 次、每次 20 分钟即可，别影响恢复。'
        : '有氧每周 2 次、每次 20～30 分钟，作为心肺与恢复的补充。';

    return {
      splitKey: split.key, splitLabel: split.label, days: planDays,
      volume: volumeRows, range: ranges, warnings: allWarnings, cardio: cardio,
      progression: [
        '双重渐进：先把每组做到区间上限（如 8～12 全做到 12），下次同动作加重 2.5kg（上肢）/ 5kg（下肢），再回到区间下限。',
        'RPE 7～8：每组结束时还能再做 2～3 次；真正力竭只留最后一组。',
        '连续 4～6 周后安排 1 周减量（组数减半、重量维持），再继续加重。',
        '某动作连续两周重量上不去，先看睡眠和吃够没有，再考虑换动作。'
      ]
    };
  }

  /* ---------- 3. 饮食 ---------- */
  var MEAL_PLAN = [
    { name: '早餐', ratio: 0.27 },
    { name: '午餐', ratio: 0.35 },
    { name: '加餐', ratio: 0.12 },
    { name: '晚餐', ratio: 0.26 }
  ];

  var PROTEIN_POOL = {
    breakfast: ['鸡蛋', '蛋白（蛋清）', '脱脂牛奶', '无糖希腊酸奶', '豆浆（无糖）'],
    main: ['鸡胸肉（生）', '鸡腿肉（去皮）', '牛里脊', '瘦猪里脊', '虾仁', '金枪鱼罐头（水浸）', '北豆腐'],
    snack: ['无糖希腊酸奶', '乳清蛋白粉', '脱脂牛奶']
  };
  var CARB_POOL = {
    breakfast: ['生燕麦', '全麦面包', '馒头', '白粥'],
    main: ['米饭（熟）', '红薯', '意大利面（熟）', '土豆'],
    snack: ['香蕉', '苹果', '玉米']
  };
  var FAT_POOL = ['橄榄油', '花生酱', '杏仁', '核桃', '牛油果'];
  var VEG_POOL = ['西兰花', '菠菜', '番茄', '生菜', '蘑菇', '青椒', '芦笋', '紫甘蓝'];

  function findFood(name) {
    return data().foods.filter(function (f) { return f.name === name; })[0];
  }
  function rotate(arr, i) { return arr[i % arr.length]; }

  function makeItem(food, grams, note) {
    var k = grams / 100;
    return {
      food: food, role: food.role,
      name: food.name, grams: round(grams, 0), note: note || '',
      kcal: round(food.kcal * k, 0), p: round(food.p * k, 1),
      c: round(food.c * k, 1), f: round(food.f * k, 1)
    };
  }

  function setGrams(item, grams) {
    item.grams = round(Math.max(0, grams), 0);
    var k = item.grams / 100;
    item.kcal = round(item.food.kcal * k, 0);
    item.p = round(item.food.p * k, 1);
    item.c = round(item.food.c * k, 1);
    item.f = round(item.food.f * k, 1);
  }

  function sumItems(items) {
    return items.reduce(function (a, it) {
      a.kcal += it.kcal; a.p += it.p; a.c += it.c; a.f += it.f; return a;
    }, { kcal: 0, p: 0, c: 0, f: 0 });
  }

  // 把一餐的热量校准到目标附近：先动碳水和脂肪，再动蛋白
  function rebalance(items, targetKcal) {
    var t = sumItems(items);
    if (!t.kcal || !targetKcal) return;
    var ratio = targetKcal / t.kcal;
    if (ratio > 0.98 && ratio < 1.02) return;
    items.forEach(function (it) {
      if (it.role === 'carb' || it.role === 'fat') setGrams(it, it.grams * ratio);
    });
    t = sumItems(items);
    if (t.kcal > targetKcal * 1.06 || t.kcal < targetKcal * 0.92) {
      var r2 = targetKcal / t.kcal;
      items.forEach(function (it) {
        if (it.role === 'protein') setGrams(it, Math.max(20, it.grams * Math.min(r2, 1.25)));
      });
    }
  }

  function buildMeal(meal, target, dayIndex, mi, dietMode) {
    var isSnack = meal.name === '加餐';
    var poolKey = isSnack ? 'snack' : (meal.name === '早餐' ? 'breakfast' : 'main');
    var carbKey = isSnack ? 'snack' : (meal.name === '早餐' ? 'breakfast' : 'main');

    var pName = rotate(PROTEIN_POOL[poolKey], dayIndex + mi * 3);
    var cName = rotate(CARB_POOL[carbKey], dayIndex + mi * 2);
    if (dietMode === 'veg') {
      pName = rotate(['北豆腐', '豆浆（无糖）', '豆干', '无糖希腊酸奶'], dayIndex + mi);
    }

    var pf = findFood(pName), cf = findFood(cName);
    var items = [];

    var pGrams = clamp(target.p / (pf.p / 100), 30, 400);
    items.push(makeItem(pf, pGrams));

    var cLeft = target.c - pf.c * pGrams / 100;
    var cGrams = clamp(cLeft / (cf.c / 100), 0, 400);
    if (cGrams >= 20) items.push(makeItem(cf, cGrams));

    var fatSoFar = pf.f * pGrams / 100 + cf.f * cGrams / 100;
    var fatLeft = target.f - fatSoFar;
    if (fatLeft > 3) {
      var ff = findFood(rotate(FAT_POOL, dayIndex + mi));
      items.push(makeItem(ff, clamp(fatLeft / (ff.f / 100), 5, 80)));
    }

    if (!isSnack || dietMode === 'veg') {
      items.push(makeItem(findFood(rotate(VEG_POOL, dayIndex + mi)), 150, '蔬菜 150g 起步，随便吃'));
    }

    var veg = items[items.length - 1];
    var vegKcal = veg.role === 'veg' ? veg.kcal : 0;
    rebalance(items, target.kcal - vegKcal);
    var total = sumItems(items);

    return {
      name: meal.name,
      target: { kcal: round(target.kcal, 0), p: round(target.p, 0), c: round(target.c, 0), f: round(target.f, 0) },
      items: items,
      total: { kcal: round(total.kcal, 0), p: round(total.p, 0), c: round(total.c, 0), f: round(total.f, 0) }
    };
  }

  function buildDiet(profile, dayIndex, dietMode) {
    var body = calcBody(profile);
    var meals = MEAL_PLAN.map(function (m, mi) {
      return buildMeal(m, {
        kcal: body.kcal * m.ratio, p: body.protein * m.ratio,
        c: body.carb * m.ratio, f: body.fat * m.ratio
      }, dayIndex || 0, mi, dietMode || 'normal');
    });
    var total = meals.reduce(function (acc, m) {
      acc.kcal += m.total.kcal; acc.p += m.total.p; acc.c += m.total.c; acc.f += m.total.f;
      return acc;
    }, { kcal: 0, p: 0, c: 0, f: 0 });

    return {
      body: body, meals: meals,
      total: { kcal: round(total.kcal, 0), p: round(total.p, 0), c: round(total.c, 0), f: round(total.f, 0) },
      diff: {
        kcal: round(total.kcal - body.kcal, 0), p: round(total.p - body.protein, 0),
        c: round(total.c - body.carb, 0), f: round(total.f - body.fat, 0)
      }
    };
  }

  function exchangeTable() {
    var foods = data().foods;
    function byRole(role) { return foods.filter(function (f) { return f.role === role; }); }
    function gramsFor(list, macro, amount) {
      return list.map(function (f) {
        var per100 = f[macro];
        if (!per100) return null;
        return { name: f.name, grams: round(amount / per100 * 100, 0), kcal: round(f.kcal * (amount / per100), 0) };
      }).filter(Boolean).sort(function (a, b) { return a.grams - b.grams; });
    }
    return {
      protein: gramsFor(byRole('protein'), 'p', 20),
      carb: gramsFor(byRole('carb'), 'c', 40),
      fat: gramsFor(byRole('fat'), 'f', 10)
    };
  }

  /* ---------- 4. 导出 Markdown ---------- */
  function toMarkdown(profile, plan, diet, title) {
    var body = calcBody(profile);
    var L = [];
    L.push('# ' + (title || '练己 · 我的训练与饮食计划'));
    L.push('');
    L.push('> 由「练己」在本地生成（' + new Date().toLocaleDateString('zh-CN') + '）。数值为估算，身体不适请就医。');
    L.push('');
    L.push('## 一、身体与目标');
    L.push('');
    L.push('| 项目 | 数值 |');
    L.push('| --- | --- |');
    L.push('| 身高 / 体重 | ' + profile.height + ' cm / ' + profile.weight + ' kg |');
    L.push('| BMI | ' + body.bmi + '（' + body.bmiLabel + '） |');
    L.push('| 基础代谢 BMR | ' + body.bmr + ' kcal |');
    L.push('| 每日总消耗 TDEE | ' + body.tdee + ' kcal（' + body.activity + '） |');
    L.push('| 目标摄入 | ' + body.kcal + ' kcal |');
    L.push('| 蛋白质 / 脂肪 / 碳水 | ' + body.protein + ' g / ' + body.fat + ' g / ' + body.carb + ' g |');
    L.push('');
    L.push(body.goalText);
    L.push('');
    L.push('## 二、训练计划（' + plan.splitLabel + '）');
    L.push('');
    plan.days.forEach(function (d) {
      L.push('### ' + d.name);
      L.push('');
      L.push('| 动作 | 组数 × 次数 | 组间休息 | RPE |');
      L.push('| --- | --- | --- | --- |');
      d.items.forEach(function (it) {
        L.push('| ' + it.ex.name + ' | ' + it.scheme.sets + ' × ' + it.scheme.reps + ' | ' + it.scheme.rest + ' | ' + it.scheme.rpe + ' |');
      });
      L.push('');
      L.push('**热身（5～8 分钟）**');
      L.push('');
      d.warmup.forEach(function (w) { L.push('- ' + w.name + '：' + w.dose); });
      L.push('');
      L.push('**训练后拉伸（每个动作 30 秒左右，不痛为度）**');
      L.push('');
      d.stretch.forEach(function (s) { L.push('- ' + s.name + '：' + s.dose); });
      L.push('');
    });
    L.push('### 每周容量（每肌群组数）');
    L.push('');
    L.push('| 肌群 | 组数 | 评估 |');
    L.push('| --- | --- | --- |');
    plan.volume.forEach(function (v) {
      L.push('| ' + v.muscle + ' | ' + v.sets + ' | ' + (v.state === 'ok' ? '合适' : v.state === 'low' ? '偏低' : '偏高') + ' |');
    });
    L.push('');
    L.push('> ' + plan.cardio);
    L.push('');
    L.push('### 渐进规则');
    L.push('');
    plan.progression.forEach(function (p) { L.push('- ' + p); });
    L.push('');
    L.push('## 三、一日饮食');
    L.push('');
    diet.meals.forEach(function (m) {
      L.push('### ' + m.name + '（约 ' + m.total.kcal + ' kcal）');
      L.push('');
      L.push('| 食物 | 克数 | 热量 | 蛋白 | 碳水 | 脂肪 |');
      L.push('| --- | --- | --- | --- | --- | --- |');
      m.items.forEach(function (it) {
        L.push('| ' + it.name + ' | ' + it.grams + ' g | ' + it.kcal + ' | ' + it.p + ' | ' + it.c + ' | ' + it.f + ' |');
      });
      L.push('');
    });
    L.push('**全天合计**：' + diet.total.kcal + ' kcal，蛋白 ' + diet.total.p + ' g，碳水 ' + diet.total.c + ' g，脂肪 ' + diet.total.f + ' g。');
    L.push('');
    return L.join('\n');
  }

  return {
    ACTIVITY: ACTIVITY, calcBody: calcBody, buildPlan: buildPlan, buildDiet: buildDiet,
    exchangeTable: exchangeTable, toMarkdown: toMarkdown, setRepScheme: setRepScheme,
    findFood: findFood, isAvailable: isAvailable, round: round
  };
})();
