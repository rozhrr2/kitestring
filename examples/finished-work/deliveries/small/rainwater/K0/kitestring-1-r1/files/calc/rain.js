// Rough rainwater model for allotment shed roofs. Monthly steps, so it is approximate.
// All rainfall split and demand numbers are assumptions unless marked as user-supplied.

const ROOF_M2 = 12;          // user-supplied: 3 m x 4 m per shed (plan area)
const ANNUAL_MM = 650;       // user-supplied: station average
const EFFICIENCY = 0.8;      // assumption: first-flush, gutter and splash losses
const PLOTS = 20;            // user-supplied: actively watering in summer

// Assumed UK monthly share of annual rain (lowland England-type profile). Sums to 100%.
const SHARE = { Jan: 9, Feb: 7, Mar: 7, Apr: 6, May: 6, Jun: 7, Jul: 8, Aug: 9, Sep: 9, Oct: 10, Nov: 11, Dec: 11 };
const MONTHS = Object.keys(SHARE);
const sumShare = MONTHS.reduce((a, m) => a + SHARE[m], 0);
if (sumShare !== 100) throw new Error('shares must sum to 100, got ' + sumShare);

// Watering demand assumption: litres per plot per week, by month (0 = no watering need).
// Two scenarios because we have no metered use figure.
const WEEKS_PER_MONTH = 4.35;
function demandFor(litresPerPlotWeek) {
  const f = { Apr: 0.5, May: 0.5, Jun: 1, Jul: 1, Aug: 1, Sep: 0.5 };
  const d = {};
  for (const m of MONTHS) d[m] = (f[m] || 0) * PLOTS * litresPerPlotWeek * WEEKS_PER_MONTH;
  return d;
}

// Simulate a set of tanks (each fed by catchment/n), monthly steps, starting empty in January.
// Runs two years and reports the second, so tanks start the year with carry-over, not empty.
function sim(tankCount, capacityEach, catchmentTotalM2, demand) {
  const perTankCatch = catchmentTotalM2 / tankCount;
  let stored = new Array(tankCount).fill(0);
  let harvestAll = 0, overflowAll = 0, unmetAll = 0, demandAll = 0, summerMet = 0, summerDemand = 0;
  for (let year = 0; year < 2; year++) {
  harvestAll = 0; overflowAll = 0; unmetAll = 0; demandAll = 0; summerMet = 0; summerDemand = 0;
  for (const m of MONTHS) {
    const rainL = (ANNUAL_MM * SHARE[m] / 100) / 1000 * perTankCatch * 1000; // m3 -> L per tank
    const dPerTank = demand[m] / tankCount;
    let mHarvest = 0, mOver = 0, mUnmet = 0;
    for (let i = 0; i < tankCount; i++) {
      const inflow = rainL * EFFICIENCY;
      mHarvest += inflow;
      let level = stored[i] + inflow;
      if (level > capacityEach) { mOver += level - capacityEach; level = capacityEach; }
      const used = Math.min(level, dPerTank);
      level -= used;
      mUnmet += dPerTank - used;
      stored[i] = level;
    }
    harvestAll += mHarvest; overflowAll += mOver; unmetAll += mUnmet; demandAll += demand[m];
    if (['Jun', 'Jul', 'Aug'].includes(m)) { summerDemand += demand[m]; summerMet += demand[m] - mUnmet; }
  }
  }
  return {
    annualHarvestL: Math.round(harvestAll),
    overflowL: Math.round(overflowAll),
    summerDemandL: Math.round(summerDemand),
    summerMetPct: summerDemand ? Math.round(100 * summerMet / summerDemand) : 0,
    annualDemandMetPct: demandAll ? Math.round(100 * (demandAll - unmetAll) / demandAll) : 0,
  };
}

const catchPerShed = ROOF_M2 * ANNUAL_MM / 1000 * 1000; // litres before losses per shed
console.log('Per shed, before losses (L/yr):', catchPerShed, ' check: 12 m2 x 0.65 m = 7.8 m3');
console.log('Both sheds, before losses (L/yr):', catchPerShed * 2);
console.log('Both sheds, after efficiency (L/yr):', Math.round(catchPerShed * 2 * EFFICIENCY));

const scenarios = [
  { name: 'Water butts (2 x 200 L)', n: 2, cap: 200, catch: ROOF_M2 * 2 },
  { name: 'Two IBCs (2 x 1000 L)', n: 2, cap: 1000, catch: ROOF_M2 * 2 },
  { name: 'Buried tank 5,000 L (1 tank, both sheds)', n: 1, cap: 5000, catch: ROOF_M2 * 2 },
  { name: 'Buried tank 10,000 L (1 tank, both sheds)', n: 1, cap: 10000, catch: ROOF_M2 * 2 },
];

for (const useRate of [50, 100]) {
  const demand = demandFor(useRate);
  console.log(`\n--- Demand scenario: ${useRate} L per plot per week, ${PLOTS} plots, Apr-Sep ---`);
  console.log('Summer (Jun-Aug) demand, L:', Math.round(demand.Jun + demand.Jul + demand.Aug));
  for (const s of scenarios) {
    const r = sim(s.n, s.cap, s.catch, demand);
    console.log(s.name.padEnd(44), JSON.stringify(r));
  }
}

// Monthly rainfall to show the summer dip, litres collected per shed roof after losses
console.log('\nPer-shed collection by month (L, after losses):');
for (const m of MONTHS) {
  const l = ROOF_M2 * (ANNUAL_MM * SHARE[m] / 100) / 1000 * 1000 * EFFICIENCY;
  console.log(m, Math.round(l));
}
