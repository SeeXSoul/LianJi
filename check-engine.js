const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const root = __dirname;
const ctx = { console, Date, Math, JSON };
vm.createContext(ctx);
for (const f of ['js/data.js', 'js/engine.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
}

function run(label, profile) {
  ctx.__p = profile;
  const plan = vm.runInContext('FB_ENGINE.buildPlan(__p)', ctx);
  const diet = vm.runInContext('FB_ENGINE.buildDiet(__p, 0, "normal")', ctx);
  const body = vm.runInContext('FB_ENGINE.calcBody(__p)', ctx);

  console.log('===== ' + label);
  console.log('BMR', body.bmr, 'TDEE', body.tdee, '目标', body.kcal, 'kcal | P', body.protein, 'F', body.fat, 'C', body.carb);
  console.log('分化', plan.splitLabel, '| 训练日', plan.days.length);
  plan.days.forEach((d) => {
    console.log(' -', d.name, ':', d.items.map((i) => `${i.ex.name} ${i.scheme.sets}x${i.scheme.reps}`).join(' / '));
  });
  console.log('容量', plan.volume.map((v) => `${v.short}:${v.sets}${v.state === 'ok' ? '' : '(' + v.state + ')'}`).join(' '));
  if (plan.warnings.length) console.log('警告', plan.warnings);
  const d = plan.days[0];
  if (!d || !d.items.length) console.log('!! 空训练日');

  console.log('餐单', diet.meals.map((m) => `${m.name} ${m.total.kcal}kcal`).join(' | '));
  console.log('合计', diet.total.kcal, 'diff', diet.diff.kcal, '| P', diet.total.p, 'C', diet.total.c, 'F', diet.total.f);
  const md = vm.runInContext('FB_ENGINE.toMarkdown(FB_ENGINE.calcBody(__p), FB_ENGINE.buildPlan(__p), FB_ENGINE.buildDiet(__p,0,"normal"), "测试")', ctx);
  console.log('markdown 长度', md.length, '行数', md.split('\n').length);
  console.log('');
}

run('新手 减脂 3天 健身房', { sex: 'male', age: 20, height: 175, weight: 70, activity: 'moderate', goal: 'cut', level: 1, days: 3, equip: ['barbell', 'dumbbell', 'machine', 'cable', 'bench', 'pullupbar'] });
run('进阶 增肌 5天 健身房', { sex: 'male', age: 24, height: 178, weight: 75, activity: 'high', goal: 'bulk', level: 3, days: 5, equip: ['barbell', 'dumbbell', 'machine', 'cable', 'bench', 'pullupbar', 'cardio'] });
run('女生 减脂 4天 只有哑铃+弹力带', { sex: 'female', age: 22, height: 163, weight: 58, activity: 'light', goal: 'cut', level: 1, days: 4, equip: ['dumbbell', 'band'] });
run('居家 2天 纯自重', { sex: 'male', age: 30, height: 172, weight: 80, activity: 'sedentary', goal: 'recomp', level: 1, days: 2, equip: [] });
run('力量 6天 健身房', { sex: 'male', age: 28, height: 180, weight: 85, activity: 'high', goal: 'strength', level: 3, days: 6, equip: ['barbell', 'dumbbell', 'machine', 'cable', 'bench', 'pullupbar', 'cardio', 'kettlebell'] });

/* ---- 数据完整性 ---- */
const gear = vm.runInContext('FB_DATA.gear', ctx);
const exs = vm.runInContext('FB_DATA.exercises', ctx);
const household = vm.runInContext('FB_DATA.household', ctx);
const problems = [];

if (gear.length < 25) problems.push('器械条目偏少: ' + gear.length);
for (const g of gear) {
  ['looks', 'usage', 'adjust', 'safety'].forEach((k) => {
    const v = g[k];
    if (!v || (Array.isArray(v) && !v.length)) problems.push(`${g.id} 缺少 ${k}`);
  });
  for (const id of g.exercises) {
    if (!exs.some((e) => e.id === id)) problems.push(`${g.id} 关联了不存在的动作 ${id}`);
  }
}
if (household.length < 8) problems.push('居家替代条目偏少: ' + household.length);
for (const h of household) {
  ['item', 'load', 'use', 'note'].forEach((k) => { if (!h[k]) problems.push(`${h.item} 缺少 ${k}`); });
}
const withHome = exs.filter((e) => e.home && e.home.length).length;
if (withHome < 20) problems.push('带居家替代的动作偏少: ' + withHome);

console.log('器械条目', gear.length, '| 居家物品', household.length, '| 带居家替代的动作', withHome);
console.log(problems.length ? 'DATA FAIL:\n' + problems.join('\n') : 'DATA PASS');
process.exit(problems.length ? 1 : 0);
