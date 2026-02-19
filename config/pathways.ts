import { ConditionPathway } from '@/lib/types';

export const PATHWAYS: ConditionPathway[] = [
  {
    id: 'incontinence',
    name: 'Urinary Incontinence',
    slug: 'incontinence',
    description: {
      kids: 'I deal with daytime accidents',
      teens: 'I experience urinary incontinence',
    },
    exerciseIds: [
      'belly-breathing',
      'dead-bugs',
      'bridge-pose',
      'pelvic-tilts',
      'kegels-quick-flicks',
      'kegels-long-holds',
      'happy-baby',
      'childs-pose',
    ],
  },
  {
    id: 'enuresis',
    name: 'Nocturnal Enuresis',
    slug: 'enuresis',
    description: {
      kids: 'I deal with bedwetting',
      teens: 'I experience bedwetting',
    },
    exerciseIds: [
      'belly-breathing',
      'dead-bugs',
      'squatty-potty',
      'bridge-pose',
      'pelvic-tilts',
      'kegels-quick-flicks',
      'kegels-long-holds',
      'happy-baby',
      'childs-pose',
    ],
  },
  {
    id: 'constipation',
    name: 'Constipation',
    slug: 'constipation',
    description: {
      kids: 'I deal with constipation',
      teens: 'I experience constipation',
    },
    exerciseIds: [
      'belly-breathing',
      'ilu-massage',
      'dead-bugs',
      'squatty-potty',
      'bridge-pose',
      'pelvic-tilts',
      'happy-baby',
      'childs-pose',
    ],
  },
];

export const WARMUP_IDS = ['belly-breathing', 'childs-pose'];
export const COOLDOWN_IDS = ['happy-baby', 'belly-breathing'];
