// Reproduces the water figures in the committee paper.
// Units: 1 m2 x 1 mm of rain = 1 litre.

const rainMm = 650;            // USER: average annual rainfall (local weather station page)
const sheds = 2;
const roofM2 = 12;             // USER: each shed roof 3 m x 4 m
const efficiency = 0.8;        // ESTIMATE: losses from gutters, first flush, roof material (0.7-0.9)
const summerShare = 0.20;      // ESTIMATE: share of annual rain falling June-August (no monthly data supplied)
const plots = 20;              // USER: plots actively watering in summer
const lPerPlotDay = 15;        // ESTIMATE: litres per active plot per day (range 10-20)
const days = 92;               // June-August
const priceM3 = 2.5;           // ESTIMATE: GBP per cubic metre, check against our bill

const roofArea = sheds * roofM2;
const grossAnnual = roofArea * rainMm;
const annual = grossAnnual * efficiency;
const summerRainGross = roofArea * rainMm * summerShare;
const summerHarvest = summerRainGross * efficiency;
const demand = plots * lPerPlotDay * days;
const demandLo = plots * 10 * days;
const demandHi = plots * 20 * days;

// Storage and yields. annualCapture = share of annual harvest that can be caught.
// summerYield = central judgement of water available June-August (not derived from a model).
const options = [
  { name: 'Water butts (4 x 200 L)', storage: 800, annualCapture: 0.30, summerYield: 500 },
  { name: 'Two IBCs (2 x 1,000 L)', storage: 2000, annualCapture: 0.85, summerYield: 3500 },
  { name: 'Buried tank (10,000 L)', storage: 10000, annualCapture: 0.90, summerYield: 9000 },
];

const r = (x) => Math.round(x);
console.log('Roof area (sheds):', roofArea, 'm2');
console.log('Gross annual rain on sheds:', r(grossAnnual), 'L');
console.log('Effective annual harvest (x' + efficiency + '):', r(annual), 'L');
console.log('Summer (Jun-Aug) harvest:', r(summerHarvest), 'L');
console.log('Summer demand (central, 15 L/plot/day):', r(demand), 'L; range', r(demandLo), 'to', r(demandHi), 'L');
console.log('Max share of summer demand the sheds could ever supply:', (100 * annual / demand).toFixed(0) + '%');
console.log('');
for (const o of options) {
  const cap = o.annualCapture * annual;
  console.log(o.name);
  console.log('  storage:', o.storage, 'L');
  console.log('  annual collected:', r(cap), 'L');
  console.log('  June-Aug available:', o.summerYield, 'L =', (100 * o.summerYield / demand).toFixed(1) + '% of summer demand');
  console.log('  annual value at GBP' + priceM3 + '/m3: GBP', (cap / 1000 * priceM3).toFixed(0));
}
