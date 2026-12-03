/**
 * Synthetic micro records behind each flag: hourly/salaried/other employees, payroll and
 * hours for last year (ly), July and August. makeRecord() turns a raw array into an object.
 */

export var RECORDS = {
  'FL-01': {
    src: 'R',
    med: 1330,
    ly: [838, 285, 73, 1589.5, 45926],
    jul: [884, 301, 77, 1701.2, 48460],
    aug: [2215, 701, 162, 4158.92, 118811],
    pd7: {
      ly: [1198, 6880.97],
      jul: [1262, 7396.5],
      aug: [1268, 7453.26],
    },
  },
  'FL-02': {
    src: 'R',
    med: 1395,
    ly: [152, 47, 7, 297.1, 8157],
    jul: [158, 49, 7, 311.2, 8474],
    aug: [158, 49, 7, 312940, 8517],
    pd7: {
      ly: [207, 1297.38],
      jul: [214, 1347.19],
      aug: [215, 1354.72],
    },
  },
  'FL-03': {
    src: 'C',
    med: 1160,
    ly: [202, 534, 65, 932.88, 26433],
    jul: [212, 561, 69, 998.61, 27954],
    aug: [212, 561, 69, 998.61, 27954],
    pd7: {
      ly: [795, 4032.16],
      jul: [871, 4498.6],
      aug: [905, 4683.4],
    },
  },
  'FL-04': {
    src: 'I',
    med: 860,
    ly: [2033, 369, 78, 2206.25, 84320],
    jul: [2140, 388, 82, 2362.05, 89001],
    aug: [2165, 392, 83, 2389.19, 90024],
    pd7: {
      ly: [2470, 9629.9],
      jul: [2598, 10314.6],
      aug: [3398, 13709.9],
    },
    fix: {
      protect: {
        v: [2890, 412, 118, 3139.56, 119700],
        note: {
          en: 'Restores every value the respondent reported, not only the total.',
          fr: 'Rétablit toutes les valeurs déclarées par le répondant, pas seulement le total.',
        },
      },
    },
  },
  'FL-05': {
    src: 'I',
    med: 470,
    ly: [314, 36, 21, 169.98, 9052],
    jul: [331, 38, 22, 182.99, 9619],
    aug: [327, 37, 22, 178.33, 9418],
    pd7: null,
  },
  'FL-06': {
    src: 'R',
    med: 1085,
    ly: [206, 37, 8, 269.87, 10210],
    jul: [214, 38, 8, 284.96, 10620],
    aug: [216, 38, 8, 288.46, 45370],
    pd7: {
      ly: [250, 1163.07],
      jul: [259, 1228.28],
      aug: [262, 1243.36],
    },
  },
  'FL-07': {
    src: 'R',
    med: 1330,
    ly: [430, 126, 32, 743.88, 22932],
    jul: [445, 131, 33, 782.6, 23810],
    aug: [906, 267, 67, 1599.6, 48608],
    pd7: {
      ly: [590, 3291.5],
      jul: [611, 3478.22],
      aug: [612, 3507.89],
    },
  },
  'FL-08': {
    src: 'C',
    med: 1160,
    ly: [69, 198, 22, 323.76, 9450],
    jul: [71, 203, 23, 339.17, 9742],
    aug: [71, 203, 23, 339.17, 9742],
    pd7: {
      ly: [290, 1418.24],
      jul: [311, 1550.4],
      aug: [318, 1588.5],
    },
  },
  'FL-09': {
    src: 'I',
    med: 860,
    ly: [888, 91, 33, 738.89, 31676],
    jul: [962, 98, 36, 813.23, 34414],
    aug: [843, 86, 31, 712.32, 30144],
    pd7: {
      ly: [1008, 3234.52],
      jul: [1093, 3582.5],
      aug: [1101, 3626.6],
    },
    fix: {
      protect: {
        v: [970, 99, 36, 823.23, 34808],
        note: {
          en: 'Restores every value the respondent reported, not only the total.',
          fr: 'Rétablit toutes les valeurs déclarées par le répondant, pas seulement le total.',
        },
      },
    },
  },
  'FL-10': {
    src: 'I',
    med: 470,
    ly: [110, 12, 9, 58.53, 3092],
    jul: [124, 14, 10, 67.34, 3522],
    aug: [119, 13, 10, 63.76, 3351],
    pd7: null,
  },
  'FL-11': {
    src: 'R',
    med: 1330,
    ly: [50, 16, 4, 89.62, 2716],
    jul: [52, 17, 4, 95.63, 2840],
    aug: [53, 17, 48, 153.41, 4639],
    pd7: {
      ly: [71, 391.34],
      jul: [74, 415.78],
      aug: [74, 418],
    },
    fix: {
      pd7: {
        v: [53, 17, 4, 97.09, 2879],
        note: {
          en: 'Removes the 44 subcontractors from other employees, with their payroll and hours.',
          fr: 'Retire les 44 sous-traitants des autres employés, avec leur rémunération et leurs heures.',
        },
      },
    },
  },
  'FL-12': {
    src: 'R',
    med: 1085,
    ly: [97, 17, 4, 124.1, 4790],
    jul: [101, 18, 4, 131.86, 5010],
    aug: [102, 18, 4, 133.3, 21650],
    pd7: {
      ly: [117, 532.12],
      jul: [123, 570.82],
      aug: [124, 577.06],
    },
  },
};
RECORDS['FL-13'] = RECORDS['FL-02'];
export function makeRecord(e) {
  return {
    h: e[0],
    s: e[1],
    o: e[2],
    emp: e[0] + e[1] + e[2],
    pay: e[3],
    hrs: e[4],
  };
}
