// Monthly rainwater balance for the allotment site.
// All inputs marked ASSUMED are my estimates, not the user's figures.
const annualMm = 650;                 // from user (weather station page)
const rawProfile = [80,55,50,45,50,50,55,65,60,75,80,85]; // ASSUMED monthly shape, Jan..Dec
const days = [31,28,31,30,31,30,31,31,30,31,30,31];
const eta = 0.8;                      // ASSUMED runoff + gutter/first-flush efficiency
const roofM2 = 12;                    // user: 3 m x 4 m per shed
const watered = 20 * 20;              // ASSUMED: 20 active plots x 20 m2 watered
const demandRates = { low: 0.5, central: 1.0 }; // ASSUMED L/m2/day, Apr-Sep average

const sum = rawProfile.reduce((a, b) => a + b, 0);
const rain = rawProfile.map(v => v * annualMm / sum);
const LperMm = roofM2 * eta;          // litres per mm of rain, per shed

const options = {
  'Water butts (2 x 200 L, one per shed)': [{ cap: 200, sheds: 1 }, { cap: 200, sheds: 1 }],
  'IBCs (2 x 1,000 L, linked, both sheds)': [{ cap: 2000, sheds: 2 }],
  'Buried tank (5,000 L, both sheds)': [{ cap: 5000, sheds: 2 }],
};

function run(groups, rate) {
  const stock = groups.map(() => 0);
  const r = { captured: 0, capturedSummer: 0, used: 0, usedSummer: 0, overflow: 0 };
  let demandSeason = 0, demandSummer = 0;
  for (let m = 0; m < 12; m++) {
    const demand = (m >= 3 && m <= 8) ? rate * days[m] * watered : 0; // Apr-Sep
    if (m >= 5 && m <= 7) demandSummer += demand;
    demandSeason += demand;
    groups.forEach((g, i) => {
      const inflow = g.sheds * LperMm * rain[m];
      stock[i] += inflow;
      const over = Math.max(0, stock[i] - g.cap);
      stock[i] -= over;
      r.overflow += over;
      const captured = inflow - over;
      r.captured += captured;
      if (m >= 5 && m <= 7) r.capturedSummer += captured;
    });
    let remaining = demand;
    groups.forEach((g, i) => {
      const take = Math.min(stock[i], remaining);
      stock[i] -= take;
      remaining -= take;
      r.used += take;
      if (m >= 5 && m <= 7) r.usedSummer += take;
    });
  }
  return { ...r, demandSeason, demandSummer };
}

const fmt = n => Math.round(n).toLocaleString('en-GB');
console.log('Rain by month (mm, scaled to annual):', rain.map(x => x.toFixed(0)).join(' '));
console.log('Summer (Jun-Aug) share of annual rain:', ((rain[5]+rain[6]+rain[7]) / annualMm * 100).toFixed(0) + '%');
console.log('Per shed per year, before losses:', fmt(roofM2 * annualMm), 'L; after eta:', fmt(roofM2 * eta * annualMm), 'L');
console.log('');
for (const [name, groups] of Object.entries(options)) {
  const capTotal = groups.reduce((a, g) => a + g.cap, 0);
  console.log(name, '| total storage', fmt(capTotal), 'L');
  for (const [label, rate] of Object.entries(demandRates)) {
    const r = run(groups, rate);
    console.log(
      `  demand ${label} (${rate} L/m2/day): season use ${fmt(r.used)} L of ${fmt(r.demandSeason)} L (${(r.used / r.demandSeason * 100).toFixed(0)}%)`,
      `| Jun-Aug use ${fmt(r.usedSummer)} L of ${fmt(r.demandSummer)} L`
    );
  }
  const base = run(groups, demandRates.central);
  console.log(`  rain captured/yr ${fmt(base.captured)} L; Jun-Aug captured ${fmt(base.capturedSummer)} L; overflow lost/yr ${fmt(base.overflow)} L`);
  console.log('');
}
console.log('Summer demand range (Jun-Aug, 20 plots):',
  fmt(demandRates.low * 92 * watered), '-', fmt(demandRates.central * 92 * watered), 'L');
