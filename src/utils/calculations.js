// ── CORE CALCULATION ENGINE ───────────────────────────────────────────────────

export const fmtINR = (v) => {
  if (!isFinite(v)) return '—';
  return '₹' + Number(v.toFixed(2)).toLocaleString('en-IN');
};

export const fmtPct = (v) => {
  if (!isFinite(v)) return '—';
  return (v * 100).toFixed(1) + '%';
};

export const fmt2 = (v, d = 2) => {
  if (!isFinite(v)) return '—';
  return v.toFixed(d);
};

export function calculateCosting(s, F) {
  const orderQty   = s.orderQty || 0;
  const planCutQty = orderQty * (F.planCutQtyPct || 1.01);

  // ── Domestic Trims ──
  let domTotal = 0;
  const domRows = (s.domTrims || []).map((r) => {
    const qty = r.consumption > 0
      ? (planCutQty * r.consumption * (1 + r.wastage)) / (r.convFactor || 1)
      : 0;
    const amt = qty * r.rate;
    const pp  = orderQty > 0 ? amt / orderQty : 0;
    domTotal += pp;
    return { ...r, qty, amt, pp };
  });

  // ── Import Trims ──
  let impTotal = 0;
  const impRows = (s.impTrims || []).map((r) => {
    const qty    = r.consumption > 0
      ? (planCutQty * r.consumption * (1 + r.wastage)) / (r.convFactor || 1)
      : 0;
    const amtUSD = qty * r.rate * (1 + (r.duty || 0));
    const amtINR = amtUSD * (s.exRate || 86);
    const pp     = orderQty > 0 ? amtINR / orderQty : 0;
    impTotal += pp;
    return { ...r, qty, amtUSD, amtINR, pp };
  });

  // ── Revenue ──
  const revenue = (s.fobPrice || 0) * (s.exRate || 86);

  // ── Material ──
  const bodyFab  = (s.fabRate || 0) * (s.fabCons || 0);
  const trimF1   = (s.tf1Rate || 0) * (s.tf1Cons || 0);
  const trimF2   = (s.tf2Rate || 0) * (s.tf2Cons || 0);
  const totalMat = bodyFab + trimF1 + trimF2 + domTotal + impTotal;
  const cm1      = revenue - totalMat;

  // ── Conversion ──
  const cm       = s.cm       || 0;
  const testing  = s.testing  || 0;
  const va       = s.va       || 0;
  const sampPct  = s.sampPct  !== undefined ? s.sampPct : (F.samplingPct || 0.005);
  const sampBase = totalMat + cm + testing + va;
  const sampCost = sampBase * sampPct;
  const totalConv = cm + testing + va + sampCost;
  const cm2      = cm1 - totalConv;

  // ── Logistics (auto by order type) ──
  let logistics = 0;
  const ot = s.orderType || '';
  if      (ot === 'Domestic')    logistics = F.domesticLogistics  || 10;
  else if (ot === 'Export FOB')  logistics = F.fobLogistics       || 7;
  else if (ot === 'Export CIF')  logistics = (F.fobLogistics || 7) + (F.cifLogisticsExtra || 0.015) * revenue;

  // ── Overheads ──
  const valLoss  = totalMat  * (s.valLoss !== undefined ? s.valLoss : (F.valueLossPct  || 0.01));
  const ovhAmt   = (totalMat + totalConv) * (s.ovhPct !== undefined ? s.ovhPct : (F.overheadPct || 0.15));
  const totalOvh = logistics + valLoss + ovhAmt;
  const ebitda   = cm2 - totalOvh;

  // ── Commission & Finance ──
  const commAmt = revenue * (s.commPct !== undefined ? s.commPct : (F.agentCommissionPct || 0.03));
  const finAmt  = revenue * ((s.finRate !== undefined ? s.finRate : (F.financeRatePa || 0.08)) / 365)
                * (s.creditDays !== undefined ? s.creditDays : (F.creditDays || 90));
  const totalCF = commAmt + finAmt;
  const netReal = ebitda - totalCF;

  // ── Order Totals ──
  const Q = orderQty;
  return {
    planCutQty,
    revenue,
    bodyFab, trimF1, trimF2,
    domTotal, impTotal,
    totalMat, cm1,
    sampCost, totalConv, cm2,
    logistics, valLoss, ovhAmt, totalOvh,
    ebitda,
    commAmt, finAmt, totalCF,
    netReal,
    profit: netReal > 0,
    domRows, impRows,
    // Order level
    oRev:    revenue   * Q,
    oMat:    totalMat  * Q,
    oCm1:    cm1       * Q,
    oConv:   totalConv * Q,
    oCm2:    cm2       * Q,
    oOvh:    totalOvh  * Q,
    oEbitda: ebitda    * Q,
    oCf:     totalCF   * Q,
    oNet:    netReal   * Q,
  };
}

// ── Default costing state ─────────────────────────────────────────────────────
export function makeDefaultState(matrix, formulas) {
  const { DOM_TRIMS_DEF, IMP_TRIMS_DEF } = require('../data/masterData');
  return {
    style:          matrix.styles[0],
    buyer:          matrix.buyers[0],
    poNo:           '',
    merchandiser:   matrix.merchandisers[0],
    segment:        matrix.segments[0],
    category:       matrix.categories[0],
    orderType:      matrix.orderTypes[0],
    costingDate:    new Date().toISOString().slice(0, 10),
    orderQty:       6780,
    productionType: matrix.productionTypes[0],
    currency:       matrix.currencies[0],
    exRate:         86,
    fobPrice:       6.5,
    fabDesc:        matrix.fabricDescriptions[0],
    fabSource:      matrix.fabricSources[0],
    fabRate:        150,
    fabCons:        1.32,
    tf1Rate: 0, tf1Cons: 0,
    tf2Rate: 0, tf2Cons: 0,
    cm:       150,
    testing:  2,
    va:       0,
    sampPct:  formulas.samplingPct,
    valLoss:  formulas.valueLossPct,
    ovhPct:   formulas.overheadPct,
    commPct:  formulas.agentCommissionPct,
    creditDays: formulas.creditDays,
    finRate:  formulas.financeRatePa,
    domTrims: DOM_TRIMS_DEF.map(t => ({
      name: t.name, unit: t.unit, consumption: 0,
      wastage: t.wastage, rate: t.rate, convFactor: t.convFactor || 1,
    })),
    impTrims: IMP_TRIMS_DEF.map(t => ({
      name: t.name, unit: t.unit, consumption: 0,
      wastage: t.wastage, rate: t.rate, convFactor: t.convFactor || 1, duty: t.duty || 0.01,
    })),
  };
}
