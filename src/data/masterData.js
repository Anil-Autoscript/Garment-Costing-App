// ── MASTER DATA ──────────────────────────────────────────────────────────────

export const DEFAULT_MATRIX = {
  styles: ['SQUARE NECK PINAFORE','A-LINE DRESS','SHIRT DRESS','CARGO PANTS','SHORTS','JUMPSUIT','SKIRT','BLOUSE'],
  buyers: ['NABIL','H&M','ZARA','MARKS & SPENCER','NEXT','PRIMARK','GAP','C&A','WALMART'],
  merchandisers: ['MEGHALI','RINA','PRIYA','AMIT','SURESH','KAVITA','ROHIT'],
  segments: ['NFR-NON FR','FR','PREMIUM','ECONOMY','MID RANGE'],
  categories: ['Girls Pinafore','Boys Shirt','Ladies Dress','Kids Shorts','Mens Trouser','Womens Top','Unisex Jacket'],
  orderTypes: ['Export CIF','Export FOB','Export Air','Domestic'],
  productionTypes: ['In House Factory','Job Work','Sub-Contract','CMT'],
  fabricDescriptions: ['100% POLYESTER — UNIVERSAL TEXTILE CO. LTD.','100% COTTON','COTTON-POLY BLEND','LINEN','VISCOSE','NYLON','FLEECE','INTERLOCK KNIT'],
  fabricSources: ['Domestic','Import Duty Paid','Import Adv Lic'],
  currencies: ['USD','EUR','GBP','AED'],
};

export const DEFAULT_FORMULAS = {
  planCutQtyPct:      1.01,
  samplingPct:        0.005,
  valueLossPct:       0.01,
  overheadPct:        0.15,
  agentCommissionPct: 0.03,
  creditDays:         90,
  financeRatePa:      0.08,
  fobLogistics:       7,
  cifLogisticsExtra:  0.015,
  domesticLogistics:  10,
};

export const FORMULA_META = [
  { key:'planCutQtyPct',      label:'Plan Cut Qty Factor',     unit:'×',    desc:'Order qty × this (1.01 = +1%)' },
  { key:'samplingPct',        label:'Sampling Cost %',         unit:'%',    desc:'% of Material+CM+Testing+VA' },
  { key:'valueLossPct',       label:'Value Loss %',            unit:'%',    desc:'% of Total Material Cost' },
  { key:'overheadPct',        label:'Overhead %',              unit:'%',    desc:'% of Material + Conversion' },
  { key:'agentCommissionPct', label:'Agent Commission %',      unit:'%',    desc:'% of Revenue (FOB in INR)' },
  { key:'creditDays',         label:'Credit Days',             unit:'days', desc:'Default finance credit period' },
  { key:'financeRatePa',      label:'Finance Rate p.a.',       unit:'%',    desc:'Annual finance interest rate' },
  { key:'fobLogistics',       label:'FOB Logistics (₹/pcs)',   unit:'₹',    desc:'Fixed ₹ per piece for FOB/CIF' },
  { key:'cifLogisticsExtra',  label:'CIF Extra Logistics %',   unit:'%',    desc:'% of Revenue added for CIF' },
  { key:'domesticLogistics',  label:'Domestic Logistics (₹)',  unit:'₹',    desc:'Fixed ₹ per piece Domestic' },
];

export const DOM_TRIMS_DEF = [
  { name:'MAIN WITH SIZE LABEL',     unit:'Nos',  rate:14,    wastage:0.01, convFactor:1 },
  { name:'SIZE LABEL',               unit:'Nos',  rate:0,     wastage:0.01, convFactor:1 },
  { name:'WASH CARE LABEL',          unit:'Nos',  rate:0,     wastage:0.01, convFactor:1 },
  { name:'TAB LABEL',                unit:'Nos',  rate:0,     wastage:0.01, convFactor:1 },
  { name:'POCKET LABEL',             unit:'Nos',  rate:0,     wastage:0.01, convFactor:1 },
  { name:'WOVEN / KNITTED ELASTIC',  unit:'Mtrs', rate:0.3,   wastage:0.01, convFactor:1 },
  { name:'FUSING MICRODOT',          unit:'Mtrs', rate:0,     wastage:0.01, convFactor:1 },
  { name:'FUSING WOVEN',             unit:'Mtrs', rate:0,     wastage:0.01, convFactor:1 },
  { name:'PIPING CORD',              unit:'Nos',  rate:0,     wastage:0.01, convFactor:1 },
  { name:'VELCRO',                   unit:'Mtrs', rate:13,    wastage:0.01, convFactor:1 },
  { name:'YKK ZIPPER',               unit:'Nos',  rate:23.61, wastage:0.01, convFactor:1 },
  { name:'BUTTON (MOQ 6 Gross)',      unit:'Nos',  rate:0,     wastage:0.01, convFactor:1 },
  { name:'18L RING SNAP BUTTON',     unit:'Nos',  rate:1.74,  wastage:0.01, convFactor:1 },
  { name:'1.5CM HERRINGBONE TAPE',   unit:'Mtrs', rate:5,     wastage:0.01, convFactor:1 },
  { name:'THREAD 80 TKT',            unit:'Mtrs', rate:500,   wastage:0.01, convFactor:10000 },
  { name:'THREAD 80 TKT - CONTRAST', unit:'Mtrs', rate:500,   wastage:0.01, convFactor:10000 },
  { name:'POCKETING THREAD',         unit:'Mtrs', rate:500,   wastage:0.01, convFactor:10000 },
  { name:'EMBROIDERY THREAD',        unit:'Mtrs', rate:26.8,  wastage:0.01, convFactor:2000 },
  { name:'SMOKING ELASTIC THREAD',   unit:'Mtrs', rate:550,   wastage:0.01, convFactor:18000 },
  { name:'COLLAR BONE',              unit:'Nos',  rate:0,     wastage:0.01, convFactor:1 },
  { name:'M PIN',                    unit:'Nos',  rate:0,     wastage:0.01, convFactor:1 },
  { name:'U PIN',                    unit:'Nos',  rate:0,     wastage:0.01, convFactor:1 },
  { name:'BACK SUPPORTER',           unit:'Nos',  rate:13,    wastage:0.01, convFactor:1 },
  { name:'BUTTERFLY',                unit:'Nos',  rate:13,    wastage:0.01, convFactor:1 },
  { name:'HANGTAG',                  unit:'Nos',  rate:0.3,   wastage:0.01, convFactor:1 },
  { name:'POLYBAG',                  unit:'Nos',  rate:70,    wastage:0.01, convFactor:1 },
  { name:'SIZE STICKER',             unit:'Nos',  rate:2.5,   wastage:0.01, convFactor:1 },
  { name:'BARCODE STICKER',          unit:'Nos',  rate:75,    wastage:0.01, convFactor:1 },
  { name:'RUBBER BAND',              unit:'Nos',  rate:2.65,  wastage:0.01, convFactor:1 },
  { name:'CARTON BOX',               unit:'Nos',  rate:2.45,  wastage:0.01, convFactor:1 },
];

export const IMP_TRIMS_DEF = [
  { name:'Fusing (MOQ 100 Mtr)',      unit:'Mtrs', rate:2,    wastage:0.11, duty:0.01, convFactor:100 },
  { name:'VELCRO',                    unit:'Mtrs', rate:0.25, wastage:0.11, duty:0.01, convFactor:1 },
  { name:'ELASTIC',                   unit:'Mtrs', rate:2.8,  wastage:0.11, duty:0.01, convFactor:1 },
  { name:'EMB Thread',                unit:'Mtrs', rate:14,   wastage:0.06, duty:0.01, convFactor:1000 },
  { name:'BUTTON (MOQ 6 Gross)',       unit:'Nos',  rate:4,    wastage:0.11, duty:0.01, convFactor:144 },
  { name:'SNAP BUTTON (MOQ 5 Gross)', unit:'Nos',  rate:2.85, wastage:0.11, duty:0.01, convFactor:1 },
  { name:'RTAPE',                     unit:'Mtrs', rate:0.18, wastage:0.11, duty:0.01, convFactor:1 },
  { name:'zipper',                    unit:'Nos',  rate:1.5,  wastage:0.11, duty:0.01, convFactor:1 },
  { name:'MAIN LABEL',                unit:'Nos',  rate:0.01, wastage:0.11, duty:0.01, convFactor:1 },
  { name:'THREAD',                    unit:'Mtrs', rate:14,   wastage:0.06, duty:0.01, convFactor:1000 },
  { name:'Size label',                unit:'Nos',  rate:0,    wastage:0.11, duty:0.01, convFactor:1 },
  { name:'Washcare Label',            unit:'Nos',  rate:0,    wastage:0.11, duty:0.01, convFactor:1 },
  { name:'Polybag',                   unit:'Nos',  rate:0,    wastage:0.11, duty:0.01, convFactor:1 },
  { name:'Carton Box',                unit:'Nos',  rate:0,    wastage:0.11, duty:0.01, convFactor:1 },
  { name:'Body Support',              unit:'Nos',  rate:0,    wastage:0.11, duty:0.01, convFactor:1 },
  { name:'Main Tag',                  unit:'Nos',  rate:0,    wastage:0.11, duty:0.01, convFactor:1 },
  { name:'Collar Bone',               unit:'Nos',  rate:0,    wastage:0.11, duty:0.01, convFactor:1 },
];

export const ADMIN_PASSWORD_KEY = 'ft_admin_pw_v3';
export const DEFAULT_PASSWORD   = 'FT@Admin2024';
export const STORAGE_KEYS = {
  matrix:   'ft_matrix_v3',
  formulas: 'ft_formulas_v3',
  history:  'ft_history_v3',
  email:    'ft_email_v3',
};
