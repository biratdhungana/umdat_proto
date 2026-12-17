/**
 * The validation flags (FL-01 to FL-13) that make up the queue, plus the extra records used
 * for the merged-data and no-flags views. After the list is defined, the code below adds the
 * manual-entry option, attaches each flag's record, sorts by priority and builds lookups.
 */
import { RECORDS, makeRecord } from './records.js';
import { calendar } from '../utils/dates.js';

export var FLAGS = [
  {
    id: 'FL-01',
    target: {
      en: 'BPS employees',
      fr: 'Employés (ERE)',
    },
    ref: {
      en: 'PD7 employees · 1,268',
      fr: 'Employés (PD7) · 1 268',
    },
    pri: 'High',
    type: 'mismatch',
    check: 'emp',
    ent: 'ENT-40721',
    name: 'Harbourview Homes Ltd.',
    naics: '2361',
    prov: 'ON',
    v: 'EMP',
    sf: 1.085,
    cur: 3078,
    jul: 1262,
    cells: ['EMP|2361|ON', 'EMP|23|ON', 'EMP|2361|CA', 'EMP|23|CA', 'EMP|ALL|ON', 'EMP|ALL|CA'],
    cols: [
      {
        en: 'BPS employees',
        fr: 'Employés (ERE)',
      },
      {
        en: 'PD7 employees',
        fr: 'Employés (PD7)',
      },
      {
        en: 'BPS − PD7',
        fr: 'ERE − PD7',
      },
    ],
    hist: [
      [
        '2025-08',
        [
          [1196, 'int'],
          [1198, 'int'],
          [-2, 'sint'],
        ],
      ],
      [
        '2026-06',
        [
          [1251, 'int'],
          [1251, 'int'],
          [0, 'sint'],
        ],
      ],
      [
        '2026-07',
        [
          [1262, 'int'],
          [1262, 'int'],
          [0, 'sint'],
        ],
      ],
      [
        '2026-08',
        [
          [3078, 'int', 1],
          [1268, 'int'],
          [1810, 'sint', 1],
        ],
      ],
    ],
    rule: {
      en: 'BPS and PD7 employee counts should be within 10% of each other. August: 3,078 in BPS vs 1,268 in PD7 (+142.7%).',
      fr: 'Les effectifs ERE et PD7 devraient être à moins de 10 % l’un de l’autre. Août : 3 078 à l’ERE contre 1 268 au PD7 (+142,7 %).',
    },
    found: {
      en: 'In August, the BPS report for this enterprise also covered 1,810 employees of ENT-40733, which already reports those employees. They are counted twice.',
      fr: 'En août, la déclaration à l’ERE de cette entreprise couvrait aussi 1 810 employés de l’entreprise ENT-40733, qui déclare déjà ces employés. Ils sont comptés deux fois.',
    },
    opts: [
      {
        k: 'keep',
        val: 3078,
        reason: 'ACCEPT',
        label: {
          en: 'Keep the BPS value',
          fr: 'Conserver la valeur de l’ERE',
        },
        desc: {
          en: 'Leave the estimate as it is. The double count stays in August.',
          fr: 'Laisser l’estimation telle quelle. Le double compte reste en août.',
        },
      },
      {
        k: 'pd7',
        val: 1268,
        rec: true,
        reason: 'DUPL',
        label: {
          en: 'Use the PD7 value',
          fr: 'Utiliser la valeur PD7',
        },
        desc: {
          en: 'Matches the PD7 remittance and July’s trend. Removes the 1,810 employees already counted under ENT-40733.',
          fr: 'Concorde avec le versement PD7 et la tendance de juillet. Retire les 1 810 employés déjà comptés sous ENT-40733.',
        },
        note: {
          en: 'BPS report also covered ENT-40733; duplicate 1,810 removed.',
          fr: 'La déclaration ERE couvrait aussi ENT-40733; doublon de 1 810 retiré.',
        },
      },
      {
        k: 'manual',
        reason: 'DUPL',
        label: {
          en: 'Enter a value',
          fr: 'Saisir une valeur',
        },
        desc: {
          en: 'For a partial correction you can document.',
          fr: 'Pour une correction partielle que vous pouvez justifier.',
        },
      },
    ],
  },
  {
    id: 'FL-02',
    target: {
      en: 'Weekly payroll (K$), as reported',
      fr: 'Rémunération hebdo (k$), telle que déclarée',
    },
    ref: null,
    pri: 'High',
    type: 'units',
    check: 'awe',
    ent: 'ENT-30719',
    name: 'Pièces Laurentides inc.',
    naics: '3363',
    prov: 'QC',
    v: 'AWE',
    cur: 312940,
    cellDelta: -93.4,
    linked: 'FL-13',
    cells: [
      'AWE|3363|QC',
      'AWE|31-33|QC',
      'AWE|3363|CA',
      'AWE|31-33|CA',
      'AWE|ALL|QC',
      'AWE|ALL|CA',
    ],
    cols: [
      {
        en: 'Employees',
        fr: 'Employés',
      },
      {
        en: 'Weekly payroll (K$)',
        fr: 'Rémunération hebdo (k$)',
      },
      {
        en: 'Avg weekly earnings',
        fr: 'Rémun. hebdo moyenne',
      },
    ],
    hist: [
      [
        '2025-08',
        [
          [206, 'int'],
          [297.1, 'd2'],
          [1442.23, 'money'],
        ],
      ],
      [
        '2026-06',
        [
          [212, 'int'],
          [309.8, 'd2'],
          [1461.32, 'money'],
        ],
      ],
      [
        '2026-07',
        [
          [214, 'int'],
          [311.2, 'd2'],
          [1454.21, 'money'],
        ],
      ],
      [
        '2026-08',
        [
          [214, 'int'],
          [312940, 'd2', 1],
          [1462336.45, 'money', 1],
        ],
      ],
    ],
    rule: {
      en: 'Average weekly earnings more than 3 times the cell median are outliers. August is $1,462,336.45.',
      fr: 'Une rémunération hebdomadaire moyenne de plus de 3 fois la médiane de la cellule est aberrante. Août : 1 462 336,45 $.',
    },
    found: {
      en: 'Payroll was reported in dollars instead of thousands: 312,940.00 K$ ÷ 1,000 = 312.94 K$, in line with July (311.20 K$). E&I capped the value as an outlier, but the capped value still adds $93.40 to the cell average.',
      fr: 'La rémunération a été déclarée en dollars plutôt qu’en milliers : 312 940,00 k$ ÷ 1 000 = 312,94 k$, ce qui concorde avec juillet (311,20 k$). Le système V&I a plafonné la valeur aberrante, mais la valeur plafonnée ajoute encore 93,40 $ à la moyenne de la cellule.',
    },
    opts: [
      {
        k: 'div',
        val: 312.94,
        rec: true,
        reason: 'UNIT',
        label: {
          en: 'Divide by 1,000',
          fr: 'Diviser par 1 000',
        },
        desc: {
          en: '312.94 K$, or $1,462.34 a week per employee, close to July. Also clears FL-13.',
          fr: '312,94 k$, soit 1 462,34 $ par employé par semaine, près de juillet. Règle aussi FL-13.',
        },
        note: {
          en: 'Reported in dollars, not thousands; divided by 1,000.',
          fr: 'Déclaré en dollars et non en milliers; divisé par 1 000.',
        },
      },
      {
        k: 'keep',
        val: 312940,
        reason: 'ACCEPT',
        label: {
          en: 'Keep as reported',
          fr: 'Conserver tel que déclaré',
        },
        desc: {
          en: 'The capped outlier stays in the August average.',
          fr: 'La valeur aberrante plafonnée reste dans la moyenne d’août.',
        },
      },
      {
        k: 'manual',
        reason: 'UNIT',
        label: {
          en: 'Enter a value (K$)',
          fr: 'Saisir une valeur (k$)',
        },
        desc: {
          en: 'If the respondent sent a corrected figure.',
          fr: 'Si le répondant a envoyé un chiffre corrigé.',
        },
      },
    ],
  },
  {
    id: 'FL-03',
    target: {
      en: 'BPS employees, carried forward',
      fr: 'Employés (ERE), valeur reportée',
    },
    ref: {
      en: 'PD7 employees · 905',
      fr: 'Employés (PD7) · 905',
    },
    pri: 'Med',
    type: 'move',
    check: 'move',
    ent: 'ENT-53201',
    name: 'Coastline Medical Clinics Inc.',
    naics: '6211',
    prov: 'BC',
    v: 'EMP',
    sf: 0.992,
    cur: 842,
    rep: null,
    cells: ['EMP|6211|BC', 'EMP|62|BC', 'EMP|6211|CA', 'EMP|62|CA', 'EMP|ALL|BC', 'EMP|ALL|CA'],
    cols: [
      {
        en: 'BPS employees',
        fr: 'Employés (ERE)',
      },
      {
        en: 'Source',
        fr: 'Source',
      },
      {
        en: 'PD7 employees',
        fr: 'Employés (PD7)',
      },
    ],
    hist: [
      [
        '2025-08',
        [
          [801, 'int'],
          ['R', 'code'],
          [795, 'int'],
        ],
      ],
      [
        '2026-06',
        [
          [842, 'int'],
          ['R', 'code'],
          [846, 'int'],
        ],
      ],
      [
        '2026-07',
        [
          [842, 'int'],
          ['C', 'code', 1],
          [871, 'int'],
        ],
      ],
      [
        '2026-08',
        [
          [842, 'int', 1],
          ['C', 'code', 1],
          [905, 'int'],
        ],
      ],
    ],
    rule: {
      en: 'A unit carried forward two months in a row while PD7 shows growth is flagged. Its PD7 count is up 7.0% since June.',
      fr: 'Une unité reportée deux mois de suite alors que le PD7 montre une hausse est signalée. Son nombre d’employés PD7 affiche +7,0 % depuis juin.',
    },
    found: {
      en: 'No BPS report since June, so the system carried 842 forward in July and August. The clinic group’s PD7 remittances show 871 in July and 905 in August.',
      fr: 'Aucune déclaration à l’ERE depuis juin : le système a donc reporté 842 en juillet et en août. Les versements PD7 de ce groupe de cliniques indiquent 871 en juillet et 905 en août.',
    },
    opts: [
      {
        k: 'pd7',
        val: 905,
        rec: true,
        reason: 'IMPUT',
        label: {
          en: 'Use the PD7 value',
          fr: 'Utiliser la valeur PD7',
        },
        desc: {
          en: 'The unit’s own August PD7 count. July stays carried forward until the BPS report arrives.',
          fr: 'Le nombre d’employés PD7 d’août de l’unité. Juillet reste reporté jusqu’à l’arrivée de la déclaration à l’ERE.',
        },
        note: {
          en: 'No BPS report since June; August set to PD7 (905).',
          fr: 'Aucune déclaration ERE depuis juin; août fixé au PD7 (905).',
        },
      },
      {
        k: 'trend',
        val: 861,
        reason: 'IMPUT',
        label: {
          en: 'Use the cell trend',
          fr: 'Utiliser la tendance de la cellule',
        },
        desc: {
          en: 'June’s 842 grown at the cell’s trend (+1.1% a month).',
          fr: 'Les 842 de juin, augmentés selon la tendance de la cellule (+1,1 % par mois).',
        },
        note: {
          en: 'No BPS report since June; August imputed at the cell trend.',
          fr: 'Aucune déclaration ERE depuis juin; août imputé selon la tendance de la cellule.',
        },
      },
      {
        k: 'keep',
        val: 842,
        reason: 'ACCEPT',
        label: {
          en: 'Keep carried forward',
          fr: 'Conserver la valeur reportée',
        },
        desc: {
          en: 'Wait for the BPS report and revise next month.',
          fr: 'Attendre la déclaration à l’ERE et réviser le mois prochain.',
        },
      },
    ],
  },
  {
    id: 'FL-04',
    target: {
      en: 'Employees in the estimate (E&I imputed)',
      fr: 'Employés dans l’estimation (imputés par V&I)',
    },
    ref: {
      en: 'Reported by respondent · 3,420',
      fr: 'Déclaré par le répondant · 3 420',
    },
    pri: 'Med',
    type: 'imp',
    check: 'imp',
    ent: 'ENT-27704',
    name: 'Prairie Staffing Solutions Ltd.',
    naics: '5613',
    prov: 'AB',
    v: 'EMP',
    sf: 1.012,
    cur: 2640,
    rep: 3420,
    cells: ['EMP|5613|AB', 'EMP|56|AB', 'EMP|5613|CA', 'EMP|56|CA', 'EMP|ALL|AB', 'EMP|ALL|CA'],
    cols: [
      {
        en: 'Reported',
        fr: 'Déclaré',
      },
      {
        en: 'In estimate',
        fr: 'Dans l’estimation',
      },
      {
        en: 'Source',
        fr: 'Source',
      },
    ],
    hist: [
      [
        '2025-08',
        [
          [2480, 'int'],
          [2480, 'int'],
          ['R', 'code'],
        ],
      ],
      [
        '2026-06',
        [
          [2590, 'int'],
          [2590, 'int'],
          ['R', 'code'],
        ],
      ],
      [
        '2026-07',
        [
          [2610, 'int'],
          [2610, 'int'],
          ['R', 'code'],
        ],
      ],
      [
        '2026-08',
        [
          [3420, 'int'],
          [2640, 'int', 1],
          ['I', 'code', 1],
        ],
      ],
    ],
    rule: {
      en: 'A reported value replaced by E&I needs an analyst review. August’s report was up 31.0% on July.',
      fr: 'Une valeur déclarée remplacée par le système V&I doit être revue par un analyste. La déclaration d’août était en hausse de 31,0 % par rapport à juillet.',
    },
    found: {
      en: `The E&I outlier rule replaced the reported 3,420 with an imputed 2,640 on ${calendar.md(20, 'en')} at 2:00 a.m. Collection confirmed 3,420 by phone the same morning: a new wildfire-season staffing contract.`,
      fr: `La règle des valeurs aberrantes du système V&I a remplacé les 3 420 déclarés par une valeur imputée de 2 640 le ${calendar.md(20, 'fr')} à 2 h. La collecte a confirmé 3 420 par téléphone le matin même : un nouveau contrat de dotation pour la saison des feux de forêt.`,
    },
    opts: [
      {
        k: 'protect',
        val: 3420,
        rec: true,
        reason: 'CONF',
        label: {
          en: 'Restore 3,420 and protect it',
          fr: 'Rétablir 3 420 et protéger la valeur',
        },
        desc: {
          en: `Confirmed by phone on ${calendar.md(20, 'en')}. Protection stops E&I from overwriting it again at cut-in.`,
          fr: `Confirmé par téléphone le ${calendar.md(20, 'fr')} La protection empêche le système V&I de l’écraser de nouveau à l’intégration.`,
        },
        note: {
          en: `Confirmed by phone ${calendar.md(20, 'en')} (AUD-1029); value protected.`,
          fr: `Confirmé par téléphone le ${calendar.md(20, 'fr')} (AUD-1029); valeur protégée.`,
        },
      },
      {
        k: 'keep',
        val: 2640,
        reason: 'ACCEPT',
        label: {
          en: 'Keep the imputed value',
          fr: 'Conserver la valeur imputée',
        },
        desc: {
          en: 'E&I’s 2,640 stays and the confirmation is set aside.',
          fr: 'Les 2 640 du système V&I restent et la confirmation est mise de côté.',
        },
      },
    ],
  },
  {
    id: 'FL-05',
    target: {
      en: 'Employees, imputed',
      fr: 'Employés, valeur imputée',
    },
    ref: null,
    pri: 'Low',
    type: 'freq',
    check: 'freq',
    ent: 'ENT-22481',
    name: 'Lakeside Grill Group Inc.',
    naics: '7225',
    prov: 'ON',
    v: 'EMP',
    sf: 1.04,
    cur: 386,
    rep: null,
    cells: ['EMP|7225|ON', 'EMP|72|ON', 'EMP|7225|CA', 'EMP|72|CA', 'EMP|ALL|ON', 'EMP|ALL|CA'],
    cols: [
      {
        en: 'Employees',
        fr: 'Employés',
      },
      {
        en: 'Source',
        fr: 'Source',
      },
      {
        en: 'Remittance frequency',
        fr: 'Fréquence de versement',
      },
    ],
    hist: [
      [
        '2025-08',
        [
          [371, 'int'],
          ['R', 'code'],
          ['M', 'pf'],
        ],
      ],
      [
        '2026-06',
        [
          [386, 'int'],
          ['R', 'code'],
          ['M', 'pf'],
        ],
      ],
      [
        '2026-07',
        [
          [391, 'int'],
          ['R', 'code'],
          ['Q', 'pf', 1],
        ],
      ],
      [
        '2026-08',
        [
          [386, 'int', 1],
          ['I', 'code', 1],
          ['Q', 'pf'],
        ],
      ],
    ],
    rule: {
      en: 'The frequency on file (monthly) no longer matches CRA (quarterly since July).',
      fr: 'La fréquence au dossier (mensuelle) ne correspond plus à celle de l’ARC (trimestrielle depuis juillet).',
    },
    found: {
      en: 'The business switched to quarterly remittances in July. With monthly still on file, August was imputed from June (386) instead of July (391).',
      fr: 'L’entreprise est passée à des versements trimestriels en juillet. Comme la fréquence mensuelle est toujours au dossier, août a été imputé à partir de juin (386) plutôt que de juillet (391).',
    },
    opts: [
      {
        k: 'quarterly',
        val: 394,
        rec: true,
        reason: 'PAYFQ',
        label: {
          en: 'Set quarterly from July 2026',
          fr: 'Passer à trimestriel dès juillet 2026',
        },
        desc: {
          en: 'August is re-imputed from July with the cell’s seasonal movement: 394.',
          fr: 'Août est imputé de nouveau à partir de juillet avec le mouvement saisonnier de la cellule : 394.',
        },
        note: {
          en: 'CRA shows quarterly since Jul 2026; August re-imputed from July.',
          fr: 'L’ARC indique trimestriel depuis juill. 2026; août imputé à partir de juillet.',
        },
      },
      {
        k: 'keep',
        val: 386,
        reason: 'ACCEPT',
        label: {
          en: 'Keep monthly on file',
          fr: 'Conserver mensuel au dossier',
        },
        desc: {
          en: 'August stays imputed from June. The flag comes back next month.',
          fr: 'Août reste imputé à partir de juin. Le signalement reviendra le mois prochain.',
        },
      },
    ],
  },
  {
    id: 'FL-06',
    target: {
      en: 'Total weekly hours, as reported',
      fr: 'Heures hebdo totales, telles que déclarées',
    },
    ref: null,
    pri: 'Low',
    type: 'hrs',
    check: 'hrs',
    ent: 'ENT-80299',
    name: 'Bluenose Freight Ltd.',
    naics: '4841',
    prov: 'NS',
    v: 'HRS',
    cur: 45370,
    cellDelta: -2.4,
    cells: [
      'HRS|4841|NS',
      'HRS|48-49|NS',
      'HRS|4841|CA',
      'HRS|48-49|CA',
      'HRS|ALL|NS',
      'HRS|ALL|CA',
    ],
    cols: [
      {
        en: 'Employees',
        fr: 'Employés',
      },
      {
        en: 'Total weekly hours',
        fr: 'Heures hebdo totales',
      },
      {
        en: 'Hours per employee',
        fr: 'Heures par employé',
      },
    ],
    hist: [
      [
        '2025-08',
        [
          [251, 'int'],
          [10210, 'int'],
          [40.7, 'd1'],
        ],
      ],
      [
        '2026-06',
        [
          [258, 'int'],
          [10540, 'int'],
          [40.9, 'd1'],
        ],
      ],
      [
        '2026-07',
        [
          [260, 'int'],
          [10620, 'int'],
          [40.8, 'd1'],
        ],
      ],
      [
        '2026-08',
        [
          [262, 'int'],
          [45370, 'int', 1],
          [173.2, 'd1', 1],
        ],
      ],
    ],
    rule: {
      en: 'More than 80 paid hours per employee per week is outside the edit bounds. August is 173.2.',
      fr: 'Plus de 80 heures rémunérées par employé par semaine sort des bornes de vérification. Août : 173,2.',
    },
    found: {
      en: 'The hours look monthly, not weekly: 45,370 ÷ 4.33 weeks = 10,478, or 40.0 hours per employee, in line with July.',
      fr: 'Les heures semblent mensuelles et non hebdomadaires : 45 370 ÷ 4,33 semaines = 10 478, soit 40,0 heures par employé, ce qui concorde avec juillet.',
    },
    opts: [
      {
        k: 'convert',
        val: 10478,
        rec: true,
        reason: 'UNIT',
        label: {
          en: 'Convert to weekly (÷ 4.33)',
          fr: 'Convertir en heures hebdo (÷ 4,33)',
        },
        desc: {
          en: '10,478 hours, or 40.0 per employee.',
          fr: '10 478 heures, soit 40,0 par employé.',
        },
        note: {
          en: 'Monthly hours reported as weekly; divided by 4.33.',
          fr: 'Heures mensuelles déclarées comme hebdomadaires; divisées par 4,33.',
        },
      },
      {
        k: 'keep',
        val: 45370,
        reason: 'ACCEPT',
        label: {
          en: 'Keep as reported',
          fr: 'Conserver tel que déclaré',
        },
        desc: {
          en: 'Hours for 4841·NS stay inflated in August.',
          fr: 'Les heures de 4841·NS restent gonflées en août.',
        },
      },
      {
        k: 'manual',
        reason: 'UNIT',
        label: {
          en: 'Enter total weekly hours',
          fr: 'Saisir les heures hebdo totales',
        },
        desc: {
          en: 'If the respondent sent a corrected figure.',
          fr: 'Si le répondant a envoyé un chiffre corrigé.',
        },
      },
    ],
  },
  {
    id: 'FL-07',
    target: {
      en: 'BPS employees',
      fr: 'Employés (ERE)',
    },
    ref: {
      en: 'PD7 employees · 612',
      fr: 'Employés (PD7) · 612',
    },
    pri: 'High',
    type: 'mismatch',
    check: 'emp',
    ent: 'ENT-41552',
    name: 'Trillium Framing Co.',
    naics: '2361',
    prov: 'ON',
    v: 'EMP',
    sf: 1.085,
    cur: 1240,
    cells: ['EMP|2361|ON', 'EMP|23|ON', 'EMP|2361|CA', 'EMP|23|CA', 'EMP|ALL|ON', 'EMP|ALL|CA'],
    cols: [
      {
        en: 'BPS employees',
        fr: 'Employés (ERE)',
      },
      {
        en: 'PD7 employees',
        fr: 'Employés (PD7)',
      },
      {
        en: 'BPS − PD7',
        fr: 'ERE − PD7',
      },
    ],
    hist: [
      [
        '2025-08',
        [
          [588, 'int'],
          [590, 'int'],
          [-2, 'sint'],
        ],
      ],
      [
        '2026-06',
        [
          [604, 'int'],
          [606, 'int'],
          [-2, 'sint'],
        ],
      ],
      [
        '2026-07',
        [
          [609, 'int'],
          [611, 'int'],
          [-2, 'sint'],
        ],
      ],
      [
        '2026-08',
        [
          [1240, 'int', 1],
          [612, 'int'],
          [628, 'sint', 1],
        ],
      ],
    ],
    rule: {
      en: 'BPS and PD7 employee counts should be within 10% of each other. August: 1,240 in BPS vs 612 in PD7 (+102.6%).',
      fr: 'Les effectifs ERE et PD7 devraient être à moins de 10 % l’un de l’autre. Août : 1 240 à l’ERE contre 612 au PD7 (+102,6 %).',
    },
    found: {
      en: 'The August BPS report covers two pay periods: the respondent added July’s late pay period to August’s.',
      fr: 'La déclaration à l’ERE d’août couvre deux périodes de paie : le répondant a ajouté la période de paie en retard de juillet à celle d’août.',
    },
    opts: [
      {
        k: 'keep',
        val: 1240,
        reason: 'ACCEPT',
        label: {
          en: 'Keep the BPS value',
          fr: 'Conserver la valeur de l’ERE',
        },
        desc: {
          en: 'The doubled period stays in August.',
          fr: 'La période en double reste en août.',
        },
      },
      {
        k: 'pd7',
        val: 612,
        rec: true,
        reason: 'DUPL',
        label: {
          en: 'Use the PD7 value',
          fr: 'Utiliser la valeur PD7',
        },
        desc: {
          en: 'Matches PD7 and July. Removes the doubled pay period.',
          fr: 'Concorde avec le PD7 et juillet. Retire la période de paie en double.',
        },
        note: {
          en: 'BPS covered two pay periods; set to PD7 (612).',
          fr: 'L’ERE couvrait deux périodes de paie; fixé au PD7 (612).',
        },
      },
      {
        k: 'manual',
        reason: 'DUPL',
        label: {
          en: 'Enter a value',
          fr: 'Saisir une valeur',
        },
        desc: {
          en: 'For a partial correction you can document.',
          fr: 'Pour une correction partielle que vous pouvez justifier.',
        },
      },
    ],
  },
  {
    id: 'FL-08',
    target: {
      en: 'BPS employees, carried forward',
      fr: 'Employés (ERE), valeur reportée',
    },
    ref: {
      en: 'PD7 employees · 318',
      fr: 'Employés (PD7) · 318',
    },
    pri: 'Med',
    type: 'move',
    check: 'move',
    ent: 'ENT-53877',
    name: 'Island Family Health Group',
    naics: '6211',
    prov: 'BC',
    v: 'EMP',
    sf: 0.992,
    cur: 297,
    rep: null,
    cells: ['EMP|6211|BC', 'EMP|62|BC', 'EMP|6211|CA', 'EMP|62|CA', 'EMP|ALL|BC', 'EMP|ALL|CA'],
    cols: [
      {
        en: 'BPS employees',
        fr: 'Employés (ERE)',
      },
      {
        en: 'Source',
        fr: 'Source',
      },
      {
        en: 'PD7 employees',
        fr: 'Employés (PD7)',
      },
    ],
    hist: [
      [
        '2025-08',
        [
          [289, 'int'],
          ['R', 'code'],
          [290, 'int'],
        ],
      ],
      [
        '2026-06',
        [
          [297, 'int'],
          ['R', 'code'],
          [299, 'int'],
        ],
      ],
      [
        '2026-07',
        [
          [297, 'int', 1],
          ['C', 'code', 1],
          [311, 'int'],
        ],
      ],
      [
        '2026-08',
        [
          [297, 'int', 1],
          ['C', 'code', 1],
          [318, 'int'],
        ],
      ],
    ],
    rule: {
      en: 'Two months carried forward with no movement while PD7 grew 6.4%.',
      fr: 'Deux mois reportés sans mouvement alors que le PD7 a augmenté de 6,4 %.',
    },
    found: {
      en: 'No BPS report since June, so the system carried 297 forward. The clinic opened a second site in July, which PD7 already includes.',
      fr: 'Aucune déclaration à l’ERE depuis juin : le système a donc reporté 297. La clinique a ouvert un deuxième site en juillet, que le PD7 inclut déjà.',
    },
    opts: [
      {
        k: 'pd7',
        val: 318,
        rec: true,
        reason: 'IMPUT',
        label: {
          en: 'Use the PD7 value',
          fr: 'Utiliser la valeur PD7',
        },
        desc: {
          en: 'The unit’s own August PD7 count, including the new site.',
          fr: 'Le nombre d’employés PD7 d’août de l’unité, y compris le nouveau site.',
        },
        note: {
          en: 'No BPS report since June; August set to PD7 (318).',
          fr: 'Aucune déclaration ERE depuis juin; août fixé au PD7 (318).',
        },
      },
      {
        k: 'keep',
        val: 297,
        reason: 'ACCEPT',
        label: {
          en: 'Keep carried forward',
          fr: 'Conserver la valeur reportée',
        },
        desc: {
          en: 'Wait for the BPS report and revise next month.',
          fr: 'Attendre la déclaration à l’ERE et réviser le mois prochain.',
        },
      },
    ],
  },
  {
    id: 'FL-09',
    target: {
      en: 'Employees in the estimate (E&I imputed)',
      fr: 'Employés dans l’estimation (imputés par V&I)',
    },
    ref: {
      en: 'Reported by respondent · 1,105',
      fr: 'Déclaré par le répondant · 1 105',
    },
    pri: 'Med',
    type: 'imp',
    check: 'imp',
    ent: 'ENT-27951',
    name: 'Chinook Cleaning Services Ltd.',
    naics: '5613',
    prov: 'AB',
    v: 'EMP',
    sf: 1.012,
    cur: 960,
    rep: 1105,
    cells: ['EMP|5613|AB', 'EMP|56|AB', 'EMP|5613|CA', 'EMP|56|CA', 'EMP|ALL|AB', 'EMP|ALL|CA'],
    cols: [
      {
        en: 'Reported',
        fr: 'Déclaré',
      },
      {
        en: 'In estimate',
        fr: 'Dans l’estimation',
      },
      {
        en: 'Source',
        fr: 'Source',
      },
    ],
    hist: [
      [
        '2025-08',
        [
          [1012, 'int'],
          [1012, 'int'],
          ['R', 'code'],
        ],
      ],
      [
        '2026-06',
        [
          [1088, 'int'],
          [1088, 'int'],
          ['R', 'code'],
        ],
      ],
      [
        '2026-07',
        [
          [1096, 'int'],
          [1096, 'int'],
          ['R', 'code'],
        ],
      ],
      [
        '2026-08',
        [
          [1105, 'int'],
          [960, 'int', 1],
          ['I', 'code', 1],
        ],
      ],
    ],
    rule: {
      en: 'E&I replaced a reported value that later passed follow-up.',
      fr: 'Le système V&I a remplacé une valeur déclarée qui a ensuite passé le suivi.',
    },
    found: {
      en: `The respondent confirmed 1,105 by email on ${calendar.md(18, 'en')}; E&I had imputed 960.`,
      fr: `Le répondant a confirmé 1 105 par courriel le ${calendar.md(18, 'fr')}; V&I avait imputé 960.`,
    },
    opts: [
      {
        k: 'protect',
        val: 1105,
        rec: true,
        reason: 'CONF',
        label: {
          en: 'Restore 1,105 and protect it',
          fr: 'Rétablir 1 105 et protéger la valeur',
        },
        desc: {
          en: 'Confirmed by email. Protection stops E&I overwriting it.',
          fr: 'Confirmé par courriel. La protection empêche V&I de l’écraser.',
        },
        note: {
          en: `Confirmed by email ${calendar.md(18, 'en')}; value protected.`,
          fr: `Confirmé par courriel le ${calendar.md(18, 'fr')}; valeur protégée.`,
        },
      },
      {
        k: 'keep',
        val: 960,
        reason: 'ACCEPT',
        label: {
          en: 'Keep the imputed value',
          fr: 'Conserver la valeur imputée',
        },
        desc: {
          en: 'E&I’s 960 stays.',
          fr: 'Les 960 de V&I restent.',
        },
      },
    ],
  },
  {
    id: 'FL-10',
    target: {
      en: 'Employees, imputed',
      fr: 'Employés, valeur imputée',
    },
    ref: null,
    pri: 'Low',
    type: 'freq',
    check: 'freq',
    ent: 'ENT-22710',
    name: 'Queen West Cafés Inc.',
    naics: '7225',
    prov: 'ON',
    v: 'EMP',
    sf: 1.04,
    cur: 142,
    rep: null,
    cells: ['EMP|7225|ON', 'EMP|72|ON', 'EMP|7225|CA', 'EMP|72|CA', 'EMP|ALL|ON', 'EMP|ALL|CA'],
    cols: [
      {
        en: 'Employees',
        fr: 'Employés',
      },
      {
        en: 'Source',
        fr: 'Source',
      },
      {
        en: 'Remittance frequency',
        fr: 'Fréquence de versement',
      },
    ],
    hist: [
      [
        '2025-08',
        [
          [131, 'int'],
          ['R', 'code'],
          ['M', 'pf'],
        ],
      ],
      [
        '2026-06',
        [
          [142, 'int'],
          ['R', 'code'],
          ['M', 'pf'],
        ],
      ],
      [
        '2026-07',
        [
          [148, 'int'],
          ['R', 'code'],
          ['Q', 'pf', 1],
        ],
      ],
      [
        '2026-08',
        [
          [142, 'int', 1],
          ['I', 'code', 1],
          ['Q', 'pf'],
        ],
      ],
    ],
    rule: {
      en: 'Frequency on file (monthly) no longer matches CRA (quarterly).',
      fr: 'La fréquence au dossier (mensuelle) ne correspond plus à celle de l’ARC (trimestrielle).',
    },
    found: {
      en: 'Switched to quarterly in July; August was imputed from June (142) instead of July (148).',
      fr: 'Passée à trimestriel en juillet; août imputé à partir de juin (142) plutôt que juillet (148).',
    },
    opts: [
      {
        k: 'quarterly',
        val: 150,
        rec: true,
        reason: 'PAYFQ',
        label: {
          en: 'Set quarterly from July 2026',
          fr: 'Passer à trimestriel dès juillet 2026',
        },
        desc: {
          en: 'August re-imputed from July: 150.',
          fr: 'Août imputé de nouveau à partir de juillet : 150.',
        },
        note: {
          en: 'CRA quarterly since Jul 2026; re-imputed from July.',
          fr: 'ARC trimestriel depuis juill. 2026; imputé à partir de juillet.',
        },
      },
      {
        k: 'keep',
        val: 142,
        reason: 'ACCEPT',
        label: {
          en: 'Keep monthly on file',
          fr: 'Conserver mensuel au dossier',
        },
        desc: {
          en: 'August stays imputed from June.',
          fr: 'Août reste imputé à partir de juin.',
        },
      },
    ],
  },
  {
    id: 'FL-11',
    target: {
      en: 'BPS employees',
      fr: 'Employés (ERE)',
    },
    ref: {
      en: 'PD7 employees · 74',
      fr: 'Employés (PD7) · 74',
    },
    pri: 'Low',
    type: 'mismatch',
    check: 'emp',
    ent: 'ENT-48120',
    name: 'Moraine Custom Homes',
    naics: '2361',
    prov: 'ON',
    v: 'EMP',
    sf: 1.085,
    cur: 118,
    cells: ['EMP|2361|ON', 'EMP|23|ON', 'EMP|2361|CA', 'EMP|23|CA', 'EMP|ALL|ON', 'EMP|ALL|CA'],
    cols: [
      {
        en: 'BPS employees',
        fr: 'Employés (ERE)',
      },
      {
        en: 'PD7 employees',
        fr: 'Employés (PD7)',
      },
      {
        en: 'BPS − PD7',
        fr: 'ERE − PD7',
      },
    ],
    hist: [
      [
        '2025-08',
        [
          [70, 'int'],
          [71, 'int'],
          [-1, 'sint'],
        ],
      ],
      [
        '2026-06',
        [
          [73, 'int'],
          [73, 'int'],
          [0, 'sint'],
        ],
      ],
      [
        '2026-07',
        [
          [73, 'int'],
          [74, 'int'],
          [-1, 'sint'],
        ],
      ],
      [
        '2026-08',
        [
          [118, 'int', 1],
          [74, 'int'],
          [44, 'sint', 1],
        ],
      ],
    ],
    rule: {
      en: 'BPS and PD7 employee counts should be within 10% of each other. August: 118 in BPS vs 74 in PD7 (+59.5%).',
      fr: 'Les effectifs ERE et PD7 devraient être à moins de 10 % l’un de l’autre. Août : 118 à l’ERE contre 74 au PD7 (+59,5 %).',
    },
    found: {
      en: 'The BPS report included seasonal subcontractors for August only.',
      fr: 'La déclaration à l’ERE incluait des sous-traitants saisonniers pour août seulement.',
    },
    opts: [
      {
        k: 'keep',
        val: 118,
        reason: 'ACCEPT',
        label: {
          en: 'Keep the BPS value',
          fr: 'Conserver la valeur de l’ERE',
        },
        desc: {
          en: 'The subcontractors stay in August.',
          fr: 'Les sous-traitants restent en août.',
        },
      },
      {
        k: 'pd7',
        val: 74,
        rec: true,
        reason: 'DUPL',
        label: {
          en: 'Use the PD7 value',
          fr: 'Utiliser la valeur PD7',
        },
        desc: {
          en: 'Removes the 44 subcontractors counted elsewhere.',
          fr: 'Retire les 44 sous-traitants comptés ailleurs.',
        },
        note: {
          en: 'BPS included subcontractors; set to PD7 (74).',
          fr: 'L’ERE incluait des sous-traitants; fixé au PD7 (74).',
        },
      },
    ],
  },
  {
    id: 'FL-12',
    target: {
      en: 'Total weekly hours, as reported',
      fr: 'Heures hebdo totales, telles que déclarées',
    },
    ref: null,
    pri: 'Low',
    type: 'hrs',
    check: 'hrs',
    ent: 'ENT-80412',
    name: 'Fundy Logistics Inc.',
    naics: '4841',
    prov: 'NS',
    v: 'HRS',
    cur: 21650,
    cellDelta: -1.1,
    cells: [
      'HRS|4841|NS',
      'HRS|48-49|NS',
      'HRS|4841|CA',
      'HRS|48-49|CA',
      'HRS|ALL|NS',
      'HRS|ALL|CA',
    ],
    cols: [
      {
        en: 'Employees',
        fr: 'Employés',
      },
      {
        en: 'Total weekly hours',
        fr: 'Heures hebdo totales',
      },
      {
        en: 'Hours per employee',
        fr: 'Heures par employé',
      },
    ],
    hist: [
      [
        '2025-08',
        [
          [118, 'int'],
          [4790, 'int'],
          [40.6, 'd1'],
        ],
      ],
      [
        '2026-06',
        [
          [122, 'int'],
          [4980, 'int'],
          [40.8, 'd1'],
        ],
      ],
      [
        '2026-07',
        [
          [123, 'int'],
          [5010, 'int'],
          [40.7, 'd1'],
        ],
      ],
      [
        '2026-08',
        [
          [124, 'int'],
          [21650, 'int', 1],
          [174.6, 'd1', 1],
        ],
      ],
    ],
    rule: {
      en: 'More than 80 paid hours per employee per week is out of bounds. August is 174.6.',
      fr: 'Plus de 80 heures par employé par semaine sort des bornes. Août : 174,6.',
    },
    found: {
      en: 'Hours look monthly: 21,650 ÷ 4.33 = 5,000, or 40.3 per employee.',
      fr: 'Les heures semblent mensuelles : 21 650 ÷ 4,33 = 5 000, soit 40,3 par employé.',
    },
    opts: [
      {
        k: 'convert',
        val: 5000,
        rec: true,
        reason: 'UNIT',
        label: {
          en: 'Convert to weekly (÷ 4.33)',
          fr: 'Convertir en heures hebdo (÷ 4,33)',
        },
        desc: {
          en: '5,000 hours, or 40.3 per employee.',
          fr: '5 000 heures, soit 40,3 par employé.',
        },
        note: {
          en: 'Monthly hours reported as weekly; divided by 4.33.',
          fr: 'Heures mensuelles déclarées comme hebdomadaires; divisées par 4,33.',
        },
      },
      {
        k: 'keep',
        val: 21650,
        reason: 'ACCEPT',
        label: {
          en: 'Keep as reported',
          fr: 'Conserver tel que déclaré',
        },
        desc: {
          en: 'Hours stay inflated in August.',
          fr: 'Les heures restent gonflées en août.',
        },
      },
    ],
  },
  {
    id: 'FL-13',
    target: {
      en: 'Weekly payroll (K$), as reported',
      fr: 'Rémunération hebdo (k$), telle que déclarée',
    },
    ref: {
      en: 'PD7 monthly payroll · 1,354.72 K$',
      fr: 'Rémunération mensuelle PD7 · 1 354,72 k$',
    },
    pri: 'High',
    type: 'mismatch',
    check: 'ratio',
    ent: 'ENT-30719',
    name: 'Pièces Laurentides inc.',
    naics: '3363',
    prov: 'QC',
    v: 'AWE',
    cur: 312940,
    cellDelta: -93.4,
    linked: 'FL-02',
    cells: [
      'AWE|3363|QC',
      'AWE|31-33|QC',
      'AWE|3363|CA',
      'AWE|31-33|CA',
      'AWE|ALL|QC',
      'AWE|ALL|CA',
    ],
    cols: [
      {
        en: 'BPS weekly payroll (K$)',
        fr: 'Rémunération hebdo ERE (k$)',
      },
      {
        en: 'PD7 monthly payroll (K$)',
        fr: 'Rémunération mensuelle PD7 (k$)',
      },
      {
        en: 'Payroll ratio',
        fr: 'Ratio de rémunération',
      },
    ],
    hist: [
      [
        '2025-08',
        [
          [297.1, 'd2'],
          [1297.38, 'd2'],
          [0.23, 'd3'],
        ],
      ],
      [
        '2026-06',
        [
          [309.8, 'd2'],
          [1340.6, 'd2'],
          [0.231, 'd3'],
        ],
      ],
      [
        '2026-07',
        [
          [311.2, 'd2'],
          [1347.19, 'd2'],
          [0.231, 'd3'],
        ],
      ],
      [
        '2026-08',
        [
          [312940, 'd2', 1],
          [1354.72, 'd2'],
          [232.1, 'd1', 1],
        ],
      ],
    ],
    rule: {
      en: 'The payroll ratio (BPS average weekly ÷ PD7 average monthly earnings) should sit between 0.18 and 0.28. August is 232.1.',
      fr: 'Le ratio de rémunération (moyenne hebdo ERE ÷ moyenne mensuelle PD7) devrait se situer entre 0,18 et 0,28. Août : 232,1.',
    },
    found: {
      en: 'The ratio is about 1,000 times too high because August payroll was reported in dollars, not thousands. It is the same value as FL-02, so one fix clears both flags.',
      fr: 'Le ratio est environ 1 000 fois trop élevé parce que la rémunération d’août a été déclarée en dollars et non en milliers. C’est la même valeur que FL-02 : une seule correction règle les deux signalements.',
    },
    opts: [
      {
        k: 'div',
        val: 312.94,
        rec: true,
        reason: 'UNIT',
        label: {
          en: 'Divide by 1,000',
          fr: 'Diviser par 1 000',
        },
        desc: {
          en: '312.94 K$, a payroll ratio of 0.232, in line with July. Also clears FL-02.',
          fr: '312,94 k$, soit un ratio de rémunération de 0,232, comme en juillet. Règle aussi FL-02.',
        },
        note: {
          en: 'Reported in dollars, not thousands; divided by 1,000.',
          fr: 'Déclaré en dollars et non en milliers; divisé par 1 000.',
        },
      },
      {
        k: 'keep',
        val: 312940,
        reason: 'ACCEPT',
        label: {
          en: 'Keep as reported',
          fr: 'Conserver tel que déclaré',
        },
        desc: {
          en: 'The ratio stays at 232.1 and the capped outlier stays in the August average.',
          fr: 'Le ratio reste à 232,1 et la valeur aberrante plafonnée reste dans la moyenne d’août.',
        },
      },
      {
        k: 'manual',
        reason: 'UNIT',
        label: {
          en: 'Enter a value (K$)',
          fr: 'Saisir une valeur (k$)',
        },
        desc: {
          en: 'If the respondent sent a corrected figure.',
          fr: 'Si le répondant a envoyé un chiffre corrigé.',
        },
      },
    ],
  },
];
FLAGS.forEach(function (flag) {
  if (
    !flag.opts.some(function (opt) {
      return opt.k === 'manual';
    })
  ) {
    var t =
      flag.opts.filter(function (opt) {
        return opt.rec;
      })[0] || flag.opts[0];
    var n =
      flag.v === 'AWE'
        ? {
            en: 'Enter a value (K$)',
            fr: 'Saisir une valeur (k$)',
          }
        : flag.v === 'HRS'
          ? {
              en: 'Enter total weekly hours',
              fr: 'Saisir les heures hebdo totales',
            }
          : {
              en: 'Enter a value',
              fr: 'Saisir une valeur',
            };
    flag.opts.push({
      k: 'manual',
      reason: t.reason,
      label: n,
      desc: {
        en: 'Enter a corrected value and document the reason for the change.',
        fr: 'Saisissez une valeur corrigée et consignez la raison de la modification.',
      },
    });
  }
});
FLAGS.forEach(function (flag) {
  var record = RECORDS[flag.id];
  flag.recLy = makeRecord(record.ly);
  flag.recJul = makeRecord(record.jul);
  flag.rec = makeRecord(record.aug);
  flag.recSrc = record.src;
  flag.recMed = record.med;
  if (flag.rep === undefined) {
    flag.rep = flag.cur;
  }
  flag.pd7 = record.pd7
    ? {
        ly: {
          emp: record.pd7.ly[0],
          pay: record.pd7.ly[1],
        },
        jul: {
          emp: record.pd7.jul[0],
          pay: record.pd7.jul[1],
        },
        aug: {
          emp: record.pd7.aug[0],
          pay: record.pd7.aug[1],
        },
      }
    : null;
  flag.opts.forEach(function (opt) {
    if (record.fix && record.fix[opt.k]) {
      opt.fixRec = makeRecord(record.fix[opt.k].v);
      opt.fixNote = record.fix[opt.k].note;
    }
  });
});
export var PRIORITY_ORDER = {
  High: 0,
  Med: 1,
  Low: 2,
};
FLAGS.sort(function (a, b) {
  return PRIORITY_ORDER[a.pri] - PRIORITY_ORDER[b.pri] || a.id.localeCompare(b.id);
});
export var MERGED_FLAGS = [
  ['FL-01', 'MD-013', 'ENT-61204', 'Maple Leaf Renovations Ltd.'],
  ['FL-02', 'MD-014', 'ENT-31682', 'Laurentian Auto Components Inc.'],
  ['FL-03', 'MD-015', 'ENT-54931', 'Pacific Family Practice Network'],
  ['FL-04', 'MD-016', 'ENT-28844', 'Alberta Workforce Partners Ltd.'],
  ['FL-05', 'MD-017', 'ENT-23567', 'Northern Table Restaurants Inc.'],
  ['FL-06', 'MD-018', 'ENT-81943', 'Atlantic Haulage Services Ltd.'],
  ['FL-07', 'MD-019', 'ENT-42678', 'Cedar Ridge Developments Inc.'],
  ['FL-08', 'MD-020', 'ENT-55702', 'Vancouver Community Clinics'],
  ['FL-09', 'MD-021', 'ENT-29186', 'Foothills Facility Services Ltd.'],
  ['FL-10', 'MD-022', 'ENT-23891', 'Lakeshore Dining Company Inc.'],
].map(function (item) {
  var t = FLAGS.filter(function (flag) {
    return flag.id === item[0];
  })[0];
  return Object.assign({}, t, {
    id: item[1],
    ent: item[2],
    name: item[3],
    pri: 'Merged',
    mergedOnly: true,
  });
});
export var CLEAN_RECORDS = [
  ['FL-01', 'CL-001', 'ENT-90114', 'Aurora Textiles Cooperative'],
  ['FL-02', 'CL-002', 'ENT-90227', 'Prairie Grain Analytics Ltd.'],
  ['FL-03', 'CL-003', 'ENT-90338', 'St. Lawrence Marine Services'],
  ['FL-04', 'CL-004', 'ENT-90441', 'Capital Region Childcare Network'],
  ['FL-05', 'CL-005', 'ENT-90553', 'North Coast Renewable Energy Corp.'],
  ['FL-06', 'CL-006', 'ENT-90669', 'Red River Food Processing Inc.'],
  ['FL-07', 'CL-007', 'ENT-90772', 'Eastern Valley Pharmacy Group'],
  ['FL-08', 'CL-008', 'ENT-90885', 'Rocky Mountain Equipment Rentals'],
  ['FL-09', 'CL-009', 'ENT-90996', 'Lakehead Digital Services Ltd.'],
  ['FL-10', 'CL-010', 'ENT-91008', 'Bay of Fundy Fisheries Cooperative'],
  ['FL-11', 'CL-011', 'ENT-91119', 'Metro Transit Support Services'],
  ['FL-12', 'CL-012', 'ENT-91224', 'Northern Pines Forestry Ltd.'],
  ['FL-01', 'CL-013', 'ENT-91337', 'Sunrise Hospitality Group'],
  ['FL-02', 'CL-014', 'ENT-91442', 'Central Plains Logistics Inc.'],
  ['FL-03', 'CL-015', 'ENT-91558', 'Bluewater Medical Laboratories'],
  ['FL-04', 'CL-016', 'ENT-91663', 'West Island Property Management'],
  ['FL-05', 'CL-017', 'ENT-91774', 'Saskatoon Community Care Alliance'],
  ['FL-06', 'CL-018', 'ENT-91889', 'Fraser Valley Produce Packers'],
  ['FL-07', 'CL-019', 'ENT-91995', 'Kingston Technical Consulting'],
  ['FL-08', 'CL-020', 'ENT-92007', 'Cape Breton Tourism Services'],
  ['FL-09', 'CL-021', 'ENT-92118', 'Yellowknife Building Maintenance'],
  ['FL-10', 'CL-022', 'ENT-92229', 'Moncton Retail Distribution Ltd.'],
].map(function (item) {
  var t = FLAGS.filter(function (flag) {
    return flag.id === item[0];
  })[0];
  return Object.assign({}, t, {
    id: item[1],
    ent: item[2],
    name: item[3],
    pri: 'Merged',
    mergedOnly: true,
  });
});
export var FLAG_BY_ID = {};
FLAGS.concat(MERGED_FLAGS, CLEAN_RECORDS).forEach(function (flag) {
  flag.recIdx = 0;
  flag.opts.forEach(function (opt, index) {
    if (opt.rec) {
      flag.recIdx = index;
    }
  });
  FLAG_BY_ID[flag.id] = flag;
});
export var FLAG_BY_ENT = {};
FLAGS.forEach(function (flag) {
  if (!FLAG_BY_ENT[flag.ent]) {
    FLAG_BY_ENT[flag.ent] = flag.id;
  }
});
