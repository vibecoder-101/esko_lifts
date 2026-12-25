/** Sizes are [width, depth] in millimetres, taken from ESKO working drawings. */
type Size = [width: number, depth: number];

export interface LiftPlan {
  id: string;
  label: string;
  title: string;
  summary: string;
  /** Upper floors, so 2 means G+2. */
  upperFloors: number;
  well: Size;
  cabin: Size;
  /** Left wall of the well to the left side of the cabin. */
  cabinX: number;
  /** Cabin front to the front wall of the well. */
  doorZone: number;
  opening: number;
  /** Left wall of the well to the left side of the door opening. */
  openingX: number;
  /** Distance between guide rails (DBG). */
  carDbg?: number;
  counterweightDbg?: number;
  /** What sits beside the cabin: a counterweight, or a hydraulic piston. */
  balance: 'rear' | 'right' | 'piston';
  /** Where the machine sits. */
  machine: 'shaft' | 'room' | 'hydraulic';
  doors?: string;
  wallOpening?: string;
  topFloor?: string;
  pit?: string;
  /** Lift categories this plan is shown on. */
  liftIds: string[];
}

export const LIFT_PLANS: LiftPlan[] = [
  {
    id: 'mrl',
    label: 'MRL',
    title: 'MRL Lift',
    summary: 'The gearless motor sits at the top of the shaft, so the building needs no machine room.',
    upperFloors: 2,
    well: [1500, 1500],
    cabin: [1100, 1150],
    cabinX: 200,
    doorZone: 150,
    opening: 700,
    openingX: 400,
    carDbg: 1170,
    counterweightDbg: 850,
    balance: 'rear',
    machine: 'shaft',
    doors: 'Small vision auto doors',
    wallOpening: '900 × 2250',
    topFloor: '10 ft',
    pit: '4 ft',
    liftIds: ['mrl'],
  },
  {
    id: 'traction',
    label: 'Traction, single slab',
    title: 'Traction Lift with Single Slab',
    summary: 'The motor rests on C-channels inside the shaft, so one roof slab is enough.',
    upperFloors: 3,
    well: [1200, 1200],
    cabin: [900, 900],
    cabinX: 150,
    doorZone: 50,
    opening: 800,
    openingX: 200,
    carDbg: 970,
    counterweightDbg: 850,
    balance: 'rear',
    machine: 'shaft',
    wallOpening: '800 × 2300',
    liftIds: ['passenger', 'residential'],
  },
  {
    id: 'bed',
    label: 'Bed lift',
    title: 'Bed Lift',
    summary: 'A long cabin takes a hospital bed or stretcher with attendants, driven from a machine room above.',
    upperFloors: 5,
    well: [2000, 3200],
    cabin: [1300, 2400],
    cabinX: 200,
    doorZone: 150,
    opening: 900,
    openingX: 380,
    carDbg: 1410,
    counterweightDbg: 1100,
    balance: 'right',
    machine: 'room',
    doors: 'Auto doors',
    liftIds: ['hospital'],
  },
  {
    id: 'hydraulic',
    label: 'Hydraulic',
    title: 'Hydraulic Lift',
    summary: 'Compact enough to fit inside a staircase well, with the piston at the side of the cabin.',
    upperFloors: 2,
    well: [1250, 910],
    cabin: [850, 850],
    cabinX: 300,
    doorZone: 30,
    opening: 550,
    openingX: 350,
    balance: 'piston',
    machine: 'hydraulic',
    doors: 'Telescopic doors',
    liftIds: ['hydraulic', 'home'],
  },
];

export const planForLift = (liftId: string) =>
  LIFT_PLANS.find((plan) => plan.liftIds.includes(liftId));

/** Minimum shaft width for each clear door opening, traction and gearless lifts (mm). */
export interface DoorShaftRow {
  opening: number;
  header: number;
  shaft: number;
}

const rows = (list: Array<[number, number, number]>): DoorShaftRow[] =>
  list.map(([opening, header, shaft]) => ({ opening, header, shaft }));

export const DOOR_SHAFT_SIZES = [
  {
    id: 'telescopic',
    title: 'Telescopic Side Opening (LH / RH)',
    rows: rows([
      [500, 875, 1035],
      [550, 935, 1095],
      [600, 1000, 1160],
      [650, 1050, 1210],
      [700, 1135, 1295],
      [750, 1235, 1395],
      [800, 1285, 1445],
      [900, 1450, 1610],
      [1000, 1595, 1755],
    ]),
  },
  {
    id: 'centre',
    title: 'Center Opening',
    rows: rows([
      [500, 1140, 1180],
      [550, 1190, 1230],
      [600, 1290, 1330],
      [650, 1340, 1380],
      [700, 1460, 1500],
      [750, 1610, 1650],
      [800, 1660, 1700],
      [900, 1890, 1930],
      [1000, 2080, 2120],
    ]),
  },
];
