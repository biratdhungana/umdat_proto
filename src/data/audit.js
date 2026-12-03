/**
 * Audit trail entries that already exist when the demo starts. New commits are added on top.
 */
import { FLAGS } from './flags.js';
import { FREEZE_DAY1_4PM, FREEZE_DAY3_7AM, at, calendar } from '../utils/dates.js';

export var AUDIT_SEED = [
  {
    id: 'AUD-1012',
    t: at(16, 2, 0),
    who: 'ei',
    kind: 'IMPUTE',
    ent: 'ENT-27951',
    field: 'emp',
    from: 1105,
    to: 960,
    why: {
      en: 'Outlier rule, imputed',
      fr: 'Règle des valeurs aberrantes, imputé',
    },
  },
  {
    id: 'AUD-1019',
    t: at(19, 9, 15),
    who: 'coll',
    kind: 'CONTACT',
    ent: 'ENT-27951',
    field: 'emp',
    confirm: 1105,
    why: {
      en: 'Confirmed by email',
      fr: 'Confirmé par courriel',
    },
    note: {
      en: `The respondent’s email of ${calendar.md(18, 'en')} confirms 1,105 employees.`,
      fr: `Le courriel du répondant du ${calendar.md(18, 'fr')} confirme 1 105 employés.`,
    },
  },
  {
    id: 'AUD-1021',
    t: FREEZE_DAY1_4PM,
    who: 'sys',
    kind: 'CUTOFF',
    why: {
      en: 'Cut-off',
      fr: 'Date limite',
    },
    note: {
      en: 'August 2026 data received by 4:00 p.m. go into the preliminary estimate.',
      fr: 'Les données d’août 2026 reçues avant 16 h entrent dans l’estimation provisoire.',
    },
  },
  {
    id: 'AUD-1022',
    t: FREEZE_DAY1_4PM + 60,
    who: 'sys',
    kind: 'CARRY',
    ent: 'ENT-53201',
    field: 'emp',
    to: 842,
    why: {
      en: 'Carried forward from June',
      fr: 'Reporté depuis juin',
    },
    note: {
      en: 'No BPS report since June.',
      fr: 'Aucune déclaration à l’ERE depuis juin.',
    },
  },
  {
    id: 'AUD-1023',
    t: FREEZE_DAY1_4PM + 60,
    who: 'sys',
    kind: 'CARRY',
    ent: 'ENT-53877',
    field: 'emp',
    to: 297,
    why: {
      en: 'Carried forward from June',
      fr: 'Reporté depuis juin',
    },
    note: {
      en: 'No BPS report since June.',
      fr: 'Aucune déclaration à l’ERE depuis juin.',
    },
  },
  {
    id: 'AUD-1024',
    t: at(20, 2, 0),
    who: 'ei',
    kind: 'IMPUTE',
    ent: 'ENT-27704',
    field: 'emp',
    from: 3420,
    to: 2640,
    why: {
      en: 'Outlier rule, imputed',
      fr: 'Règle des valeurs aberrantes, imputé',
    },
  },
  {
    id: 'AUD-1025',
    t: at(20, 2, 0),
    who: 'ei',
    kind: 'IMPUTE',
    ent: 'ENT-22481',
    field: 'emp',
    to: 386,
    why: {
      en: 'No August report, imputed from June',
      fr: 'Aucune déclaration d’août, imputé à partir de juin',
    },
    note: {
      en: 'Monthly remittance frequency on file.',
      fr: 'Fréquence de versement mensuelle au dossier.',
    },
  },
  {
    id: 'AUD-1026',
    t: at(20, 2, 0),
    who: 'ei',
    kind: 'IMPUTE',
    ent: 'ENT-22710',
    field: 'emp',
    to: 142,
    why: {
      en: 'No August report, imputed from June',
      fr: 'Aucune déclaration d’août, imputé à partir de juin',
    },
    note: {
      en: 'Monthly remittance frequency on file.',
      fr: 'Fréquence de versement mensuelle au dossier.',
    },
  },
  {
    id: 'AUD-1029',
    t: at(20, 10, 12),
    who: 'coll',
    kind: 'CONTACT',
    ent: 'ENT-27704',
    field: 'emp',
    confirm: 3420,
    why: {
      en: 'Confirmed by phone',
      fr: 'Confirmé par téléphone',
    },
    note: {
      en: 'New wildfire-season staffing contract.',
      fr: 'Nouveau contrat de dotation pour la saison des feux de forêt.',
    },
  },
  {
    id: 'AUD-1031',
    t: FREEZE_DAY3_7AM,
    who: 'sys',
    kind: 'FLAGS',
    why: {
      en: 'Overnight checks',
      fr: 'Contrôles de nuit',
    },
    note: (function () {
      var e = {
        High: 0,
        Med: 0,
        Low: 0,
      };
      FLAGS.forEach(function (flag) {
        e[flag.pri]++;
      });
      return {
        en:
          FLAGS.length +
          ' flags raised for August 2026 (' +
          e.High +
          ' high, ' +
          e.Med +
          ' medium, ' +
          e.Low +
          ' low).',
        fr:
          FLAGS.length +
          ' signalements générés pour août 2026 (' +
          e.High +
          ' élevés, ' +
          e.Med +
          ' moyens, ' +
          e.Low +
          ' faibles).',
      };
    })(),
  },
  {
    id: 'AUD-1032',
    t: at(21, 9, 20),
    who: 'diane',
    kind: 'QUESTION',
    q: true,
    why: {
      en: 'Question opened',
      fr: 'Question ouverte',
    },
    note: {
      en: 'Q-07 on 2361·ON: employment +3.1% in August.',
      fr: 'Q-07 sur 2361·ON : emploi +3,1 % en août.',
    },
  },
];
