/**
 * Reference lists: provinces and territories, NAICS industries, the 20 two-digit sectors and the analyst's default
 * assigned industries and provinces, period labels, filing frequencies and the
 * reason codes an analyst picks when changing a value. Every label has an en and fr version.
 */

export var PROVINCES = {
  ON: {
    en: 'Ontario',
    fr: 'Ontario',
  },
  QC: {
    en: 'Quebec',
    fr: 'Québec',
  },
  BC: {
    en: 'British Columbia',
    fr: 'Colombie-Britannique',
  },
  AB: {
    en: 'Alberta',
    fr: 'Alberta',
  },
  NS: {
    en: 'Nova Scotia',
    fr: 'Nouvelle-Écosse',
  },
  NL: {
    en: 'Newfoundland and Labrador',
    fr: 'Terre-Neuve-et-Labrador',
  },
  PE: {
    en: 'Prince Edward Island',
    fr: 'Île-du-Prince-Édouard',
  },
  NB: {
    en: 'New Brunswick',
    fr: 'Nouveau-Brunswick',
  },
  MB: {
    en: 'Manitoba',
    fr: 'Manitoba',
  },
  SK: {
    en: 'Saskatchewan',
    fr: 'Saskatchewan',
  },
  YT: {
    en: 'Yukon',
    fr: 'Yukon',
  },
  NT: {
    en: 'Northwest Territories',
    fr: 'Territoires du Nord-Ouest',
  },
  NU: {
    en: 'Nunavut',
    fr: 'Nunavut',
  },
  CA: {
    en: 'Canada',
    fr: 'Canada',
  },
};
// Provinces and territories an analyst can be assigned to, in the standard east-to-west order.
export var PROVINCE_ORDER = [
  'NL',
  'PE',
  'NS',
  'NB',
  'QC',
  'ON',
  'MB',
  'SK',
  'AB',
  'BC',
  'YT',
  'NT',
  'NU',
];
export var INDUSTRIES = {
  2361: {
    en: 'Residential building construction',
    fr: 'Construction résidentielle',
  },
  23: {
    en: 'Construction',
    fr: 'Construction',
  },
  3363: {
    en: 'Motor vehicle parts manufacturing',
    fr: 'Fabrication de pièces pour véhicules automobiles',
  },
  '31-33': {
    en: 'Manufacturing',
    fr: 'Fabrication',
  },
  6211: {
    en: 'Offices of physicians',
    fr: 'Cabinets de médecins',
  },
  62: {
    en: 'Health care and social assistance',
    fr: 'Soins de santé et assistance sociale',
  },
  5613: {
    en: 'Employment services',
    fr: 'Services d’emploi',
  },
  56: {
    en: 'Administrative and support, waste management and remediation services',
    fr: 'Services administratifs, services de soutien, services de gestion des déchets et services d’assainissement',
  },
  7225: {
    en: 'Full-service restaurants and limited-service eating places',
    fr: 'Restaurants à service complet et établissements de restauration à service restreint',
  },
  72: {
    en: 'Accommodation and food services',
    fr: 'Services d’hébergement et de restauration',
  },
  4841: {
    en: 'General freight trucking',
    fr: 'Transport par camion de marchandises diverses',
  },
  '48-49': {
    en: 'Transportation and warehousing',
    fr: 'Transport et entreposage',
  },
  11: {
    en: 'Agriculture, forestry, fishing and hunting',
    fr: 'Agriculture, foresterie, pêche et chasse',
  },
  21: {
    en: 'Mining, quarrying, and oil and gas extraction',
    fr: 'Extraction minière, exploitation en carrière, et extraction de pétrole et de gaz',
  },
  22: {
    en: 'Utilities',
    fr: 'Services publics',
  },
  41: {
    en: 'Wholesale trade',
    fr: 'Commerce de gros',
  },
  '44-45': {
    en: 'Retail trade',
    fr: 'Commerce de détail',
  },
  51: {
    en: 'Information and cultural industries',
    fr: 'Industrie de l’information et industrie culturelle',
  },
  52: {
    en: 'Finance and insurance',
    fr: 'Finance et assurances',
  },
  53: {
    en: 'Real estate and rental and leasing',
    fr: 'Services immobiliers et services de location et de location à bail',
  },
  54: {
    en: 'Professional, scientific and technical services',
    fr: 'Services professionnels, scientifiques et techniques',
  },
  55: {
    en: 'Management of companies and enterprises',
    fr: 'Gestion de sociétés et d’entreprises',
  },
  61: {
    en: 'Educational services',
    fr: 'Services d’enseignement',
  },
  71: {
    en: 'Arts, entertainment and recreation',
    fr: 'Arts, spectacles et loisirs',
  },
  81: {
    en: 'Other services (except public administration)',
    fr: 'Autres services (sauf les administrations publiques)',
  },
  91: {
    en: 'Public administration',
    fr: 'Administrations publiques',
  },
  ALL: {
    en: 'All industries',
    fr: 'Ensemble des industries',
  },
};
// The 20 two-digit NAICS sectors an analyst can be assigned to, in NAICS order (keys of INDUSTRIES).
// The synthetic flags only fall in 23, 31-33, 48-49, 56, 62 and 72.
export var SECTORS = [
  '11',
  '21',
  '22',
  '23',
  '31-33',
  '41',
  '44-45',
  '48-49',
  '51',
  '52',
  '53',
  '54',
  '55',
  '56',
  '61',
  '62',
  '71',
  '72',
  '81',
  '91',
];
// The analyst's assigned sectors and provinces when the demo starts. Changed in Settings.
export var DEFAULT_ASSIGNMENT = {
  sectors: ['23', '48-49'],
  provs: ['NS', 'ON'],
};
export var PERIOD_LABELS = {
  '2025-08': {
    en: 'Aug 2025',
    fr: 'août 2025',
  },
  '2026-06': {
    en: 'Jun 2026',
    fr: 'juin 2026',
  },
  '2026-07': {
    en: 'Jul 2026',
    fr: 'juill. 2026',
  },
  '2026-08': {
    en: 'Aug 2026',
    fr: 'août 2026',
  },
};
export var FREQUENCIES = {
  M: {
    en: 'Monthly',
    fr: 'Mensuelle',
  },
  Q: {
    en: 'Quarterly',
    fr: 'Trimestrielle',
  },
};
export var REASONS = [
  {
    c: 'DUPL',
    en: 'Double-counted employees',
    fr: 'Employés comptés en double',
  },
  {
    c: 'UNIT',
    en: 'Reported in the wrong unit',
    fr: 'Déclaré dans la mauvaise unité',
  },
  {
    c: 'IMPUT',
    en: 'Missing report, imputed',
    fr: 'Déclaration manquante, imputée',
  },
  {
    c: 'CONF',
    en: 'Confirmed with respondent',
    fr: 'Confirmé auprès du répondant',
  },
  {
    c: 'PAYFQ',
    en: 'Remittance frequency change',
    fr: 'Changement de fréquence de versement',
  },
  {
    c: 'ACCEPT',
    en: 'Accepted as is',
    fr: 'Accepté tel quel',
  },
  {
    c: 'OTHER',
    en: 'Other (note required)',
    fr: 'Autre (note requise)',
  },
];
export var REASON_INDEX = {};
REASONS.forEach(function (reason, index) {
  REASON_INDEX[reason.c] = index;
});
