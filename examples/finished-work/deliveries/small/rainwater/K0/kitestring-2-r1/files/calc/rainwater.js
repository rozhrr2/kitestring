// Rainwater options for the allotment: roof yield, summer supply, and cover.
// All inputs are assumptions unless stated. Run: node calc/rainwater.js

const roofM2 = 12;            // each shed roof, 3 m x 4 m (brief)
const sheds = 2;              // east and west sheds (east gutter to be repaired)
const collectEff = 0.8;       // share of rain reaching the tank (assumed, typical pitched roof 0.7-0.9)

// Monthly rainfall, mm. Assumed lowland-UK profile scaled to 650 mm/yr (brief). Replace with station data.
const rain = { Jan:55, Feb:45, Mar:50, Apr:45, May:50, Jun:45, Jul:50, Aug:50, Sep:60, Oct:70, Nov:70, Dec:60 };
const summer = ['Jun','Jul','Aug'];

const annualMm = Object.values(rain).reduce((a,b)=>a+b,0);
const litresPerMmPerShed = roofM2 * collectEff; // 1 mm over 1 m2 = 1 L
const summerMm = summer.reduce((a,m)=>a+rain[m],0);

const annualPerShed = annualMm * litresPerMmPerShed;
const summerPerShed = summerMm * litresPerMmPerShed;
const summerRoofs = summerPerShed * sheds;

// Demand (assumption, replace with metered summer volume from the water bill if available)
const plots = 20, waterPerWeek = 2, litresPerWatering = 25, summerWeeks = 13;
const demandSummer = plots * waterPerWeek * litresPerWatering * summerWeeks;
const demandPerDay = demandSummer / 92;

function opt(name, storageL, captureLo, captureHi, roofsServed) {
  const base = roofsServed * summerPerShed;
  const capLo = base * captureLo, capHi = base * captureHi;
  // Assume the store is full on 1 June (filled over winter, overflow lost), so it adds its capacity.
  const availLo = storageL + capLo, availHi = storageL + capHi;
  return {
    name, storageL,
    summerCaptureL: [Math.round(capLo), Math.round(capHi)],
    summerAvailableL: [Math.round(availLo), Math.round(availHi)],
    shareOfDemandPct: [Math.round(100*availLo/demandSummer), Math.round(100*availHi/demandSummer)],
    daysNoRain: Math.round(storageL / demandPerDay),
  };
}

const out = {
  roof: {
    rainfallAnnualMm: annualMm,
    litresPerMmPerShed: litresPerMmPerShed,
    annualPerShedL: Math.round(annualPerShed),
    annualBothShedsL: Math.round(annualPerShed*sheds),
    summerMm, summerPerShedL: Math.round(summerPerShed), summerBothShedsL: Math.round(summerRoofs),
    check_brief_78000: 12 * 650 / 1000 * 1000, // 650 mm = 0.65 m; 12 m2 x 0.65 m = 7.8 m3 = 7,800 L
  },
  demand: { summerL: demandSummer, perDayL: Math.round(demandPerDay) },
  options: [
    opt('Water butts 2 x 200 L (one per shed)', 400, 0.60, 0.85, 2),
    opt('IBCs 2 x 1000 L (one per shed)', 2000, 0.85, 0.95, 2),
    opt('Buried tank 5000 L (both sheds piped in)', 5000, 0.90, 0.95, 2),
  ],
};
console.log(JSON.stringify(out, null, 2));
