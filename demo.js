// Beispieldaten: zwölf Wochen Training, Essen, Schlaf und Schritte. Werden nie gespeichert.
function makeDemo() {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
  const now = Core.today(), plan = Core.buildPlan('gym-ul4', 'muskel'), out = { main: {}, workouts: {}, days: {}, foods: {}, recipes: {} };
  const p = { goal: 'muskel', sex: 'm', age: 31, cm: 181, kg: 79.5, act: 1.4, days: 4, eq: 'gym', stepGoal: 8000, sleepGoal: 480, bar: 20 };
  out.main.profile = p; out.main.plans = { list: [plan], active: plan.id };
  const start = { bench: 65, row: 57.5, dbpress: 20, latpull: 55, pushdown: 25, dbcurl: 12, squat: 85, rdl: 75, legext: 45, calfstand: 60, legraise: 0, incdb: 24, pullup: 0, machpress: 40, cablerow: 52.5, fly: 12.5, lateral: 9, hammer: 14, deadlift: 110, legpress: 140, legcurl: 40, hipthrust: 80, calfsit: 35, cablecrunch: 35 };
  const by = Object.fromEntries(EXERCISES.map(e => [e.id, e])), st = {}; let k = 0;
  const mon = Core.addDays(Core.weekStart(now), -77);
  for (let w = 0; w < 12; w++) for (const [j, off] of [0, 1, 3, 5].entries()) {
    const date = Core.addDays(mon, w * 7 + off); if (date >= now || (w % 5 === 3 && j === 3)) continue;
    const d = plan.days[k++ % 4], t = Core.parse(date).setHours(17, 40 + Math.floor(rr(0, 40))), id = 'w' + t;
    out.workouts[id] = { id, date, start: t, end: t + rr(52, 74) * 6e4, name: d.name, planId: plan.id, dayId: d.id, ex: d.ex.map(e => {
      const s = st[e.id] ||= { w: start[e.id], r: e.lo + 1 }, sets = Array.from({ length: e.sets }, (_, i) => ({ w: s.w, r: Math.max(e.lo - 1, s.r - (i > 1 && rnd() < .5 ? 1 : 0)), done: true }));
      if (rnd() < .62) s.r++; if (s.r > e.hi) { if (by[e.id].inc && s.w) { s.w += by[e.id].inc; s.r = e.lo; } else s.r = e.hi + (rnd() < .3 ? 1 : 0); }
      return { id: e.id, sets };
    }) };
  }
  const F = Object.fromEntries(FOODS.map(f => [f.id, f])), R = r => RECIPES.find(x => x.id === r);
  const food = (m, id, g) => ({ id: uid('e'), meal: m, fid: id, n: F[id].n, g, ...Core.portion(F[id], g) }), rec = (m, id) => ({ id: uid('e'), meal: m, rid: id, n: R(id).n, qty: 1, ...Core.recipeSum(R(id), i => F[i]) });
  for (let i = 83; i >= 0; i--) {
    const date = Core.addDays(now, -i), wd = Core.parse(date).getDay(), d = { steps: Math.round(rr(5200, 11800)), sleep: Math.round(rr(375, 505)) };
    if (i % 2 === 0) d.kg = Core.r1(77.6 + (83 - i) * .023 + rr(-.45, .45));
    if (i < 35) { d.water = Math.round(rr(5, 11)) * 250; d.food = [rec(0, ['porridge', 'skyrbowl', 'overnight', 'ruehrei'][i % 4]), rec(1, ['huehnchenbowl', 'wrap', 'nudelsalat', 'kartoffelquark'][i % 4]), rec(2, ['chili', 'lachs', 'linsenbolo', 'steak', 'tofucurry'][i % 5]), food(3, 'banane', 120), rec(3, 'shake'), food(3, 'mandeln', wd ? 25 : 50)]; if (rnd() < .5) d.food.push(food(2, 'vkbrot', 100)); }
    if (!i) { d.steps = 4120; d.sleep = 442; d.water = 750; d.food = d.food.slice(0, 1); }
    out.days[date] = d;
  }
  const o = { diet: 'alles', al: [], co: [], no: [], yes: [], min: 35, snack: true, pers: 1 }, mp = Meal.generate(o, Core.targets(p), { recipes: RECIPES, foodBy: i => F[i], seed: 5 }); out.main.diet = o; out.main.mealplan = { kind: 'auto', days: mp.days, at: now, kcal: Core.targets(p).kcal };
  return out;
}
