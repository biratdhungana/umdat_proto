/**
 * Data for the Select files screen: programs (BPS, PD7, LFS), reference periods, the keys files
 * can be matched on, the bronze/silver/gold file list and the in-progress pairings.
 * In-progress dates are shifted to the current week when the page loads.
 */
import { calendar } from '../utils/dates.js';

export var PERIODS = [
  {
    id: '2026-08',
    en: 'August 2026',
    fr: 'août 2026',
  },
  {
    id: '2026-07',
    en: 'July 2026',
    fr: 'juillet 2026',
  },
  {
    id: '2026-06',
    en: 'June 2026',
    fr: 'juin 2026',
  },
];
export var PROGRAMS = [
  {
    id: 'bps',
    access: 'edit',
    keys: ['ent', 'bn'],
    code: {
      en: 'BPS',
      fr: 'ERE',
    },
    the: {
      en: 'BPS',
      fr: 'l’ERE',
    },
    uses: {
      en: 'enterprise IDs',
      fr: 'des identifiants d’entreprise',
    },
    en: 'Business Payrolls Survey (BPS)',
    fr: 'Enquête sur la rémunération auprès des entreprises (ERE)',
    sizes: {
      bronze: '1.6 MB',
      silver: '1.7 MB',
      gold: '1.7 MB',
    },
  },
  {
    id: 'pd7',
    access: 'view',
    keys: ['ent', 'bn'],
    code: {
      en: 'PD7',
      fr: 'PD7',
    },
    the: {
      en: 'PD7',
      fr: 'le PD7',
    },
    uses: {
      en: 'enterprise IDs',
      fr: 'des identifiants d’entreprise',
    },
    en: 'PD7 payroll deductions (CRA)',
    fr: 'Retenues sur la paie PD7 (ARC)',
    sizes: {
      gold: '4.2 MB',
    },
  },
  {
    id: 'lfs',
    access: 'view',
    keys: ['hh'],
    code: {
      en: 'LFS',
      fr: 'EPA',
    },
    the: {
      en: 'LFS',
      fr: 'l’EPA',
    },
    uses: {
      en: 'household IDs',
      fr: 'des identifiants de ménage',
    },
    en: 'Labour Force Survey (LFS)',
    fr: 'Enquête sur la population active (EPA)',
    sizes: {
      gold: '3.1 MB',
    },
  },
];
export var MATCH_KEYS = {
  ent: {
    en: 'Enterprise ID (Business Register)',
    fr: 'Identifiant d’entreprise (Registre des entreprises)',
    short: {
      en: 'enterprise ID',
      fr: 'l’identifiant d’entreprise',
    },
    stat: {
      en: '1,284 of 1,297 BPS units are in PD7 (99.0%)',
      fr: '1\u202F284 des 1\u202F297 unités de l’ERE sont dans le PD7 (99,0\xA0%)',
    },
    same: {
      en: 'all 1,297 BPS units are in both files (100%)',
      fr: 'les 1\u202F297 unités de l’ERE sont dans les deux fichiers (100\xA0%)',
    },
    period: {
      en: '1,291 of 1,297 BPS units are in both periods (99.5%)',
      fr: '1\u202F291 des 1\u202F297 unités de l’ERE sont dans les deux périodes (99,5\xA0%)',
    },
  },
  bn: {
    en: 'Business number (BN9)',
    fr: 'Numéro d’entreprise (NE9)',
    short: {
      en: 'business number',
      fr: 'le numéro d’entreprise',
    },
    stat: {
      en: '1,251 of 1,297 BPS units are in PD7 (96.5%)',
      fr: '1\u202F251 des 1\u202F297 unités de l’ERE sont dans le PD7 (96,5\xA0%)',
    },
    same: {
      en: 'all 1,297 BPS units are in both files (100%)',
      fr: 'les 1\u202F297 unités de l’ERE sont dans les deux fichiers (100\xA0%)',
    },
    period: {
      en: '1,288 of 1,297 BPS units are in both periods (99.3%)',
      fr: '1\u202F288 des 1\u202F297 unités de l’ERE sont dans les deux périodes (99,3\xA0%)',
    },
  },
};
export function buildFiles(e) {
  let t = [];
  PROGRAMS.filter((program) => program.access === e).forEach((program) => {
    PERIODS.forEach((period) => {
      (e === 'edit' ? ['bronze', 'silver', 'gold'] : ['gold']).forEach((item) => {
        t.push({
          id: program.id + '-' + period.id + '-' + item,
          program: program.id,
          period: period.id,
          tier: item,
          keys: program.keys,
          view: e === 'view',
          size: program.sizes[item],
        });
      });
    });
  });
  return t;
}
export var EDIT_FILES = buildFiles('edit');
export var ALL_FILES = buildFiles('edit').concat(buildFiles('view'));
export var FILE_COUNT = ALL_FILES.length;
export var IN_PROGRESS = [
  {
    id: 'merge-seph',
    en: 'SEPH Ontario payroll · August 2026',
    fr: 'Paie de l’EERH en Ontario · août 2026',
    files: 2,
    flags: '5 / 12',
    createdAt: '2026-10-17T13:25:00',
    createdEn: 'Oct. 17, 2026',
    createdFr: '17 oct. 2026',
    openedAt: '2026-10-22T09:18:00',
    dateEn: 'Today, 9:18 a.m.',
    dateFr: 'Aujourd’hui, 9 h 18',
  },
  {
    id: 'merge-org',
    en: 'Ontario organization register · July 2026',
    fr: 'Registre des organisations de l’Ontario · juillet 2026',
    files: 2,
    flags: '2 / 8',
    createdAt: '2026-10-14T10:10:00',
    createdEn: 'Oct. 14, 2026',
    createdFr: '14 oct. 2026',
    openedAt: '2026-10-21T15:42:00',
    dateEn: 'Yesterday, 3:42 p.m.',
    dateFr: 'Hier, 15 h 42',
  },
  {
    id: 'merge-clean',
    en: 'Canada employment benchmark · September 2026',
    fr: 'Repère de l’emploi au Canada · septembre 2026',
    files: 2,
    flags: '0 / 22',
    createdAt: '2026-10-20T08:45:00',
    createdEn: 'Oct. 20, 2026',
    createdFr: '20 oct. 2026',
    openedAt: '2026-10-22T10:06:00',
    dateEn: 'Today, 10:06 a.m.',
    dateFr: 'Aujourd’hui, 10 h 06',
    noFlags: true,
  },
  {
    id: 'merge-vacancies',
    en: 'Job vacancy estimates · Q3 2026',
    fr: 'Estimations des postes vacants · T3 2026',
    files: 3,
    flags: '4 / 15',
    createdAt: '2026-10-11T14:30:00',
    createdEn: 'Oct. 11, 2026',
    createdFr: '11 oct. 2026',
    openedAt: '2026-10-20T11:24:00',
    dateEn: 'Oct. 20, 11:24 a.m.',
    dateFr: '20 oct., 11 h 24',
  },
  {
    id: 'merge-hours',
    en: 'Weekly hours by industry · August 2026',
    fr: 'Heures hebdomadaires par industrie · août 2026',
    files: 2,
    flags: '7 / 19',
    createdAt: '2026-10-08T09:05:00',
    createdEn: 'Oct. 8, 2026',
    createdFr: '8 oct. 2026',
    openedAt: '2026-10-18T16:08:00',
    dateEn: 'Oct. 18, 4:08 p.m.',
    dateFr: '18 oct., 16 h 08',
  },
];
calendar.shiftMerges(IN_PROGRESS);
