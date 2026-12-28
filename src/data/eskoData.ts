export interface LiftCategory {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  cardDescription: string;
  heroImage: string;
  gallery: string[];
  capacityRange: string;
  speedRange: string;
  operation: string;
  efficiency: string;
  compliance: string;
  overview: string;
  highlights: string[];
  specifications: { label: string; value: string }[];
  recommendedDoors: string[];
  cabinFinishes: { name: string; finish: string; ceiling: string; floor: string; swatch: string }[];
  idealFor: string[];
  driveOptions: string[];
}

export interface LiftDoor {
  id: string;
  name: string;
  category: 'Manual' | 'Automatic' | 'Vision' | 'Glass';
  material: string;
  image: string;
  description: string;
  features: string[];
  idealFor: string;
  openingType: string;
  safety: string;
}

export interface DriveSystem {
  id: string;
  name: string;
  subtitle: string;
  image: string;
  badge: string;
  description: string;
  specs: { label: string; value: string }[];
  benefits: string[];
  bestFor: string;
}

export interface ShaftComponent {
  id: string;
  name: string;
  category: 'Drive & Control' | 'Car & Cabin' | 'Guidance' | 'Safety';
  description: string;
  x: number; // % on shaft-cutaway.png
  y: number; // % on shaft-cutaway.png
}

export interface DimensionRow {
  persons: number;
  loadKg: number;
  carCenterW: number;
  carCenterD: number;
  wellCenterW: number;
  wellCenterD: number;
  carSideW: number;
  carSideD: number;
  wellSideW: number;
  wellSideD: number;
  entrance: number;
  shaftOpening: number;
}

export interface SpeedClearanceRow {
  speed: string;
  pitDepth: number;
  overheadMin: number;
  clearDoorOpening: number;
  belowLintel: number;
}

export interface OfficeLocation {
  id: string;
  type: 'Head Office' | 'Branch Office';
  city: string;
  state: string;
  address: string;
  serviceArea: string;
}

export const BRAND_INFO = {
  name: 'ESKO LIFTS',
  tagline: 'Practical and stylish lifts',
  email: 'eskolifts@gmail.com',
  phone: '+91 91007 19475',
  whatsapp: '+91 91007 19475',
  instagramHandle: 'esko.lifts',
  instagramUrl: 'https://www.instagram.com/esko.lifts/',
  youtubeUrl: 'https://www.youtube.com/@eskoliftspracticalandstylishli',
  brochurePath: '/brochure/ESKO-Lifts-Catalogue.pdf',
  logoPath: '/images/esko-logo.png',
  pillars: ['Manufacturer', 'Designing', 'Installation'] as const,
};

export const OFFICE_LOCATIONS: OfficeLocation[] = [
  {
    id: 'hyderabad',
    type: 'Head Office',
    city: 'Hyderabad',
    state: 'Telangana',
    address: 'Flat No. G1, 4-32-1/114/G, Pardha Sai Classic, Kukatpally, Vivekananda Nagar, Hyderabad - 72, T.G.',
    serviceArea: 'Hyderabad & Telangana Region',
  },
  {
    id: 'ananthapuramu',
    type: 'Branch Office',
    city: 'Anantapur',
    state: 'Andhra Pradesh',
    address: '# 4-1757/A, Papampet, Kalyandurgam Road, Anantapur - 515001, Andhra Pradesh.',
    serviceArea: 'Anantapur & Rayalaseema West',
  },
  {
    id: 'kurnool',
    type: 'Branch Office',
    city: 'Kurnool',
    state: 'Andhra Pradesh',
    address: '# 91/4-35-76, Opp. TGV Petrol Bunk, Baba Officers Colony, Santosh Nagar, Kurnool - 518004, Andhra Pradesh.',
    serviceArea: 'Kurnool & Central AP Corridor',
  },
];

export const STATS = [
  { value: '15+', label: 'Years of Expertise', icon: 'award' },
  { value: '2500+', label: 'Installations', icon: 'building' },
  { value: '8', label: 'Lift Categories', icon: 'layers' },
  { value: '3', label: 'Service Locations', icon: 'map-pin' },
];

export const LIFT_DOORS: LiftDoor[] = [
  {
    id: 'collapsible-door',
    name: 'Collapsible Door',
    category: 'Manual',
    material: 'Mild Steel (MS) Powder Coated',
    image: '/images/catalog/door-collapsible.png',
    description:
      'Economical, durable lattice-style manual folding door built for rugged reliability in low-rise apartments, goods shafts, and utility installations.',
    features: ['Space-saving accordion fold', 'Heavy-duty channel guides', 'Interlocked safety lock', 'Low maintenance'],
    idealFor: 'Goods Lifts & Budget Residential',
    openingType: 'Manual Side Folding',
    safety: 'Electromechanical interlock contact',
  },
  {
    id: 'ms-ss-swing-door',
    name: 'MS or SS Swing Door',
    category: 'Manual',
    material: 'Mild Steel / Stainless Steel 304',
    image: '/images/catalog/door-swing.png',
    description:
      'Clean hinged landing door featuring a vertical vision grill slot, sleek powder-coated or hairline SS finish, and smooth self-closing hinges.',
    features: ['Available in MS or SS 304', 'Vertical vision strip', 'Flush architectural look', 'Heavy-duty door closer'],
    idealFor: 'Home Lifts & Compact Residential',
    openingType: 'Manual Hinged Swing',
    safety: 'Cam-lock & safety circuit interlock',
  },
  {
    id: 'ss-half-vision-auto',
    name: 'SS Half Vision Auto Door',
    category: 'Vision',
    material: 'Hairline Stainless Steel 304 + Toughened Glass',
    image: '/images/catalog/door-ss-half-vision.png',
    description:
      'Automatic sliding landing door balancing stainless steel durability with generous dual half-height toughened glass vision panels.',
    features: ['Toughened safety glass panels', 'Smooth VVVF auto operator', 'Infrared light curtain', 'Hairline SS finish'],
    idealFor: 'Residential & Commercial Lifts',
    openingType: 'Center / Telescopic Auto',
    safety: 'Full-height IR curtain sensor',
  },
  {
    id: 'ms-small-vision-auto',
    name: 'MS Small Vision Auto Door',
    category: 'Vision',
    material: 'Powder-Coated MS + Dual Glass Windows',
    image: '/images/catalog/door-ms-small-vision.png',
    description:
      'Refined automatic sliding door combining custom color-matched MS panels with slim rectangular vision windows for clear landing visibility.',
    features: ['Custom powder-coat finishes', 'Slim dual vision windows', 'Quiet belt-driven operator', 'Cost-effective automatic'],
    idealFor: 'Apartments & Institutional Buildings',
    openingType: 'Center / Telescopic Auto',
    safety: 'Anti-pinch IR edge detection',
  },
  {
    id: 'ss-big-vision-auto',
    name: 'SS Big Vision Auto Door',
    category: 'Automatic',
    material: 'SS 304 Frame + Full-Height Framed Glass',
    image: '/images/catalog/door-ss-big-vision.png',
    description:
      'Architectural stainless steel automatic door featuring expansive tall vision panels that brighten lobbies and create an open contemporary aesthetic.',
    features: ['Expansive tall viewing area', 'Precision SS 304 narrow stile', 'Whisper-quiet closing', 'Lobby light flow'],
    idealFor: 'Showrooms, Offices & Premium Villas',
    openingType: 'Center / Telescopic Auto',
    safety: 'Multi-beam door protection curtain',
  },
  {
    id: 'ss-glass-auto',
    name: 'SS Glass Auto Door',
    category: 'Glass',
    material: 'SS 304 Trim + Clear/Tinted Toughened Glass',
    image: '/images/catalog/door-ss-glass.png',
    description:
      'Flagship full-glass automatic elevator door framed in slim brushed stainless steel for panoramic lobbies, hotels, malls, and signature residences.',
    features: ['Full panoramic glass transparency', 'Laminated/toughened safety glass', 'Architectural slim-line frame', 'Premium VVVF drive'],
    idealFor: 'Commercial Atriums, Hotels & Luxury Homes',
    openingType: 'Center Opening Automatic',
    safety: 'Laminated safety glass + IR curtain',
  },
];

/** Every cabin includes PVC flooring; designer ceilings are an optional extra. */
export const CABIN_FINISH_OPTIONS = [
  {
    name: 'SS Hairline',
    finish: 'Brushed stainless steel 304 panels',
    ceiling: 'Designer ceiling (optional)',
    floor: 'PVC flooring included',
    swatch: 'linear-gradient(115deg, #C9CED6 0%, #A7AEB9 48%, #BCC2CB 100%)',
  },
  {
    name: 'SS Mirror',
    finish: 'Mirror-polished stainless steel',
    ceiling: 'Designer ceiling (optional)',
    floor: 'PVC flooring included',
    swatch: 'linear-gradient(115deg, #F1F4F8 0%, #B9C2CE 46%, #E6EBF1 100%)',
  },
  {
    name: 'SS Gold',
    finish: 'Gold-finish stainless steel',
    ceiling: 'Designer ceiling (optional)',
    floor: 'PVC flooring included',
    swatch: 'linear-gradient(115deg, #E9CF93 0%, #C29A4B 50%, #DDBD78 100%)',
  },
  {
    name: 'Rose Gold',
    finish: 'Rose gold-finish stainless steel',
    ceiling: 'Designer ceiling (optional)',
    floor: 'PVC flooring included',
    swatch: 'linear-gradient(115deg, #EBC3B1 0%, #C48A76 50%, #DFAF9C 100%)',
  },
  {
    name: 'Bronze',
    finish: 'Bronze-finish stainless steel',
    ceiling: 'Designer ceiling (optional)',
    floor: 'PVC flooring included',
    swatch: 'linear-gradient(115deg, #A47A55 0%, #6E4A2E 50%, #92694A 100%)',
  },
  {
    name: 'Black Mirror',
    finish: 'Black mirror-finish stainless steel',
    ceiling: 'Designer ceiling (optional)',
    floor: 'PVC flooring included',
    swatch: 'linear-gradient(115deg, #454B55 0%, #14181F 50%, #333943 100%)',
  },
  {
    name: 'Wood Cabin',
    finish: 'Wood-finish wall panels',
    ceiling: 'Designer ceiling (optional)',
    floor: 'PVC flooring included',
    swatch: 'linear-gradient(115deg, #A8754B 0%, #7F5233 50%, #996843 100%)',
  },
];

export const LIFT_CATEGORIES: LiftCategory[] = [
  {
    id: 'passenger',
    slug: 'passenger-lifts',
    name: 'Passenger Lifts',
    shortName: 'Passenger Lifts',
    tagline: 'Comfort, safety and efficiency for residential, commercial and public buildings.',
    cardDescription: 'For commercial & public spaces',
    heroImage: '/images/cabin-luxury.jpg',
    gallery: [
      '/images/cabin-luxury.jpg',
      '/images/hero-elevator.jpg',
      '/images/catalog/door-ss-half-vision.png',
      '/images/catalog/door-ss-glass.png',
    ],
    capacityRange: '6 – 16 Persons (408 – 1088 Kg)',
    speedRange: '0.7 – 1.5 m/s',
    operation: 'Smooth & Quiet VVVF',
    efficiency: 'Energy Efficient',
    compliance: 'Compliant with Safety Standards',
    overview:
      'Our passenger elevators are engineered for safe, comfortable, and reliable vertical transportation across residential complexes, commercial towers, and institutional buildings. Every unit is custom-configured with precision traction drives, smooth VVVF acceleration, and customizable cabin interiors.',
    highlights: [
      'Smooth and silent operation with VVVF drive control',
      'Space-optimized center opening & telescopic side opening plans',
      'Energy-efficient MRL, Montanari M67, or Gear Motor options',
      'Customizable cabin finishes, LED ceilings, and door glazing',
      'Automatic Rescue Device (ARD) compatible for power outages',
    ],
    specifications: [
      { label: 'Capacity Range', value: '6, 8, 10 or 16 Persons (408 – 1088 Kg)' },
      { label: 'Rated Speed', value: '0.7 to 1.0 m/s, 1.25 m/s, 1.5 m/s' },
      { label: 'Door Types', value: 'Center Opening / Telescopic Side Opening' },
      { label: 'Pit Depth', value: '1600 mm (up to 1.25 m/s) / 1800 mm (1.5 m/s)' },
      { label: 'Overhead Minimum', value: '4800 mm – 5500 mm' },
      { label: 'Power Supply', value: '400V, 3-Phase, 4-Wire, 50Hz + 230V 1-Phase' },
      { label: 'Drive Options', value: 'MRL Motor / Montanari M67 / Gear Motor' },
      { label: 'Shaft Wall Requirement', value: 'Min. 150 mm RCC or 230 mm brick' },
    ],
    recommendedDoors: ['ss-half-vision-auto', 'ms-small-vision-auto', 'ss-big-vision-auto', 'ss-glass-auto'],
    cabinFinishes: CABIN_FINISH_OPTIONS,
    idealFor: ['Apartments & Gated Communities', 'Corporate Offices', 'Hotels & Malls', 'Educational Institutions'],
    driveOptions: ['MRL Motor', 'Montanari M67', 'Gear Motor'],
  },
  {
    id: 'hospital',
    slug: 'hospital-lifts',
    name: 'Hospital Lifts',
    shortName: 'Hospital Lifts',
    tagline: 'Wide, jerk-free patient and stretcher transportation engineered for healthcare reliability.',
    cardDescription: 'Safe and spacious patient transport',
    heroImage: '/images/lift-hospital.jpg',
    gallery: ['/images/lift-hospital.jpg', '/images/catalog/door-ss-half-vision.png', '/images/cabin-luxury.jpg'],
    capacityRange: '16 – 26 Persons (1088 – 1768 Kg)',
    speedRange: '0.7 – 1.5 m/s',
    operation: 'Jerk-Free Medical Leveling',
    efficiency: 'ARD Backup Ready',
    compliance: 'Healthcare Safety Grade',
    overview:
      'Designed specifically for hospitals, diagnostic centers, and clinics, ESKO Hospital Lifts prioritize extra-deep cabins for stretchers and wheelchairs, whisper-quiet acceleration, hygienic SS 304 interiors, and ultra-accurate floor leveling to prevent bumps during patient transit.',
    highlights: [
      'Deep cabins engineered for stretchers, beds, and medical staff',
      'Hygienic brushed Stainless Steel 304 walls — easy to sanitize',
      'Priority emergency override key switch for critical care',
      'Extra-wide automatic doors with multi-beam infrared curtain',
      'Ultra-smooth jerk-free braking and floor leveling accuracy',
    ],
    specifications: [
      { label: 'Typical Capacity', value: '16, 20 or 26 Persons (Stretcher Grade)' },
      { label: 'Rated Speed', value: '0.7 – 1.5 m/s (VVVF controlled)' },
      { label: 'Door Width', value: '1000 mm – 1300 mm Clear Entrance' },
      { label: 'Interior Material', value: 'Anti-microbial / Hairline SS 304' },
      { label: 'Lighting', value: 'Glare-free indirect medical LED ceiling' },
      { label: 'Emergency Mode', value: 'Priority fire & stretcher key switch + ARD' },
    ],
    recommendedDoors: ['ss-half-vision-auto', 'ss-big-vision-auto'],
    cabinFinishes: CABIN_FINISH_OPTIONS.slice(0, 2),
    idealFor: ['Multi-Specialty Hospitals', 'Diagnostic Labs', 'Nursing Homes', 'Rehabilitation Centers'],
    driveOptions: ['MRL Motor', 'Montanari M67'],
  },
  {
    id: 'commercial',
    slug: 'commercial-lifts',
    name: 'Commercial Lifts',
    shortName: 'Commercial Lifts',
    tagline: 'High-traffic vertical mobility built for offices, shopping complexes, and hotels.',
    cardDescription: 'Built for high-traffic efficiency',
    heroImage: '/images/lift-commercial.jpg',
    gallery: ['/images/lift-commercial.jpg', '/images/hero-elevator.jpg', '/images/catalog/door-ss-glass.png'],
    capacityRange: '5 Persons – 1 Ton (340 – 1000 Kg)',
    speedRange: '1.0 – 1.5 m/s',
    operation: 'Duplex / Group Dispatch',
    efficiency: 'High-Duty Energy Saver',
    compliance: 'Commercial Building Code',
    overview:
      'Engineered to handle continuous peak-hour traffic with minimal wait times, ESKO Commercial Lifts combine durable Italian-grade Montanari M67 or MRL traction machines with intelligent microprocessor dispatching, sleek architectural finishes, and energy-efficient LED & standby modes.',
    highlights: [
      'Continuous high-duty cycle rating for busy corporate lobbies',
      'Smart group / duplex collective control reduces wait time',
      'Premium stainless steel and panoramic glass cabin aesthetics',
      'Auto fan & lighting sleep mode reduces standby power usage',
      'Integrated intercom, overload sensor, and ARD safety suite',
    ],
    specifications: [
      { label: 'Capacity Range', value: '5 Persons (340 Kg) up to 1 Ton' },
      { label: 'Rated Speed', value: '1.0 m/s, 1.25 m/s, 1.5 m/s' },
      { label: 'Control System', value: 'Simplex / Duplex Full Collective Microprocessor' },
      { label: 'Power Supply', value: '400V, 3-Phase, 50Hz' },
      { label: 'Door Configuration', value: 'Center Opening Automatic' },
      { label: 'Drive Machine', value: 'Montanari M67 / High-Efficiency MRL' },
    ],
    recommendedDoors: ['ss-glass-auto', 'ss-big-vision-auto', 'ss-half-vision-auto'],
    cabinFinishes: CABIN_FINISH_OPTIONS,
    idealFor: ['IT Parks & Corporate Offices', 'Shopping Malls', 'Hotels & Convention Halls', 'Banks & Showrooms'],
    driveOptions: ['Montanari M67', 'MRL Motor'],
  },
  {
    id: 'residential',
    slug: 'residential-lifts',
    name: 'Residential Lifts',
    shortName: 'Residential Lifts',
    tagline: 'Whisper-quiet comfort and stylish design tailored for modern apartment buildings.',
    cardDescription: 'Comfort and style for homes',
    heroImage: '/images/lift-residential.jpg',
    gallery: ['/images/lift-residential.jpg', '/images/cabin-luxury.jpg', '/images/catalog/door-ms-small-vision.png'],
    capacityRange: '6 – 10 Persons (408 – 680 Kg)',
    speedRange: '0.7 – 1.0 m/s',
    operation: 'Low-Noise Everyday Comfort',
    efficiency: 'Low Power Consumption',
    compliance: 'Residential Safety Standard',
    overview:
      'Built for daily family convenience in apartments and mid-rise residential blocks, ESKO Residential Lifts deliver smooth rides, compact shaft footprints, and warm interior palettes that complement contemporary lobby architecture while keeping running and maintenance costs low.',
    highlights: [
      'Compact shaft widths starting at just 1400 mm (side opening)',
      'Low noise and low vibration — peaceful near living spaces',
      'Choice of auto vision doors, swing doors, or collapsible gates',
      'Built-in overload protection and emergency rescue lighting',
      'Custom cabin colors matched to your apartment lobby decor',
    ],
    specifications: [
      { label: 'Capacity Range', value: '6, 8 or 10 Persons (408 – 680 Kg)' },
      { label: 'Rated Speed', value: '0.7 to 1.0 m/s' },
      { label: 'Pit Depth', value: '1600 mm' },
      { label: 'Minimum Overhead', value: '4800 mm' },
      { label: 'Door Options', value: 'Auto Vision / Swing / Collapsible' },
      { label: 'Drive Options', value: 'MRL Motor / Gear Motor' },
    ],
    recommendedDoors: ['ss-half-vision-auto', 'ms-small-vision-auto', 'ms-ss-swing-door'],
    cabinFinishes: CABIN_FINISH_OPTIONS,
    idealFor: ['Apartment Complexes', 'Duplex Residences', 'Boutique Housing Projects', 'Hostels & PG Buildings'],
    driveOptions: ['MRL Motor', 'Gear Motor'],
  },
  {
    id: 'home',
    slug: 'home-lifts',
    name: 'Home Lifts',
    shortName: 'Home Lifts',
    tagline: 'Compact, elegant, and effortless elevators crafted for private villas and residences.',
    cardDescription: 'Compact, safe and elegant',
    heroImage: '/images/lift-home.jpg',
    gallery: ['/images/lift-home.jpg', '/images/catalog/door-ss-glass.png', '/images/catalog/door-swing.png'],
    capacityRange: 'Up to 6 Persons (408 Kg)',
    speedRange: '0.4 – 0.7 m/s',
    operation: 'Single / Three Phase Smooth',
    efficiency: 'Whisper-Quiet Eco Drive',
    compliance: 'Child & Senior Safe',
    overview:
      'Transform multi-level living with an ESKO Home Lift engineered for private villas, duplexes, and renovation homes. Offering minimal pit depth, sleek glass-shaft aesthetics, and gentle start-stop comfort ideal for seniors and families.',
    highlights: [
      'Steel structure option adds a lift to an already-built home',
      'Elegant panoramic glass or brushed steel enclosures',
      'Soft start-stop engineered for elderly & family comfort',
      'Safety glass doors with infrared curtain or swing interlock',
      'Low energy draw suitable for domestic power supplies',
    ],
    specifications: [
      { label: 'Capacity Range', value: 'Up to 6 Persons (408 Kg)' },
      { label: 'Rated Speed', value: '0.4 to 0.7 m/s' },
      { label: 'Power Supply', value: '230V 1-Phase or 400V 3-Phase' },
      { label: 'Stops Supported', value: 'G+1 to G+4 Residential Levels' },
      { label: 'Shaft Options', value: 'RCC / Brick / Steel structure for already-built homes' },
      { label: 'Door Options', value: 'SS Glass Auto / MS-SS Swing Door' },
    ],
    recommendedDoors: ['ss-glass-auto', 'ss-big-vision-auto', 'ms-ss-swing-door'],
    cabinFinishes: CABIN_FINISH_OPTIONS,
    idealFor: ['Independent Villas', 'Luxury Duplexes', 'Senior-Friendly Homes', 'Penthouse Residences'],
    driveOptions: ['MRL Motor', 'Hydraulic Drive'],
  },
  {
    id: 'goods',
    slug: 'goods-lifts',
    name: 'Goods Lifts',
    shortName: 'Goods Lifts',
    tagline: 'Heavy-duty vertical material handling engineered for factories, warehouses, and retail.',
    cardDescription: 'Heavy-duty material handling',
    heroImage: '/images/lift-goods.jpg',
    gallery: ['/images/lift-goods.jpg', '/images/catalog/door-collapsible.png', '/images/catalog/motor-gear.png'],
    capacityRange: '5 Persons – 1 Ton (340 – 1000 Kg)',
    speedRange: '0.25 – 0.5 m/s',
    operation: 'Rugged High-Torque Drive',
    efficiency: 'Built for Continuous Load',
    compliance: 'Industrial Safety Grade',
    overview:
      'Constructed with reinforced chequered steel floors, heavy-gauge structural frames, and robust geared traction motors, ESKO Goods Lifts move palletized cargo, machinery, and inventory safely across industrial and commercial floors.',
    highlights: [
      'Heavy-duty chequered steel floor plate for pallet jacks & trolleys',
      'Robust Gear Motor traction built for extreme starting torque',
      'Wide clear openings for forklift or hand-truck access',
      'Reinforced collapsible or heavy MS sliding landing gates',
      'Bumper protection rails prevent cargo impact damage',
    ],
    specifications: [
      { label: 'Load Capacity', value: '340 Kg (5 Persons) up to 1 Ton' },
      { label: 'Rated Speed', value: '0.25 to 0.5 m/s' },
      { label: 'Flooring', value: 'Anti-skid MS Chequered Plate' },
      { label: 'Cabin Construction', value: 'Heavy-gauge MS Powder Coated / SS' },
      { label: 'Drive System', value: 'Heavy-Duty Gear Motor / Hydraulic' },
      { label: 'Door Type', value: 'Collapsible Gate / Heavy MS Bi-Parting' },
    ],
    recommendedDoors: ['collapsible-door', 'ms-ss-swing-door'],
    cabinFinishes: [
      {
        name: 'Industrial MS Chequered',
        finish: 'Powder-coated steel with side bumper rails',
        ceiling: 'Protected industrial LED cage lamp',
        floor: 'Heavy-gauge anti-skid chequered plate',
        swatch: '#475569',
      },
    ],
    idealFor: ['Manufacturing Plants', 'Warehouses & Cold Storage', 'Supermarkets & Retail Back-of-House', 'Auto Workshops'],
    driveOptions: ['Gear Motor'],
  },
  {
    id: 'hydraulic',
    slug: 'hydraulic-lifts',
    name: 'Hydraulic Lifts',
    shortName: 'Hydraulic Lifts',
    tagline: 'Versatile low-rise lifting with no overhead machine room required and whisper-smooth descent.',
    cardDescription: 'Low-rise efficiency without headroom',
    heroImage: '/images/lift-hydraulic.jpg',
    gallery: ['/images/lift-hydraulic.jpg', '/images/lift-home.jpg', '/images/catalog/door-ss-glass.png'],
    capacityRange: 'From 6 Persons (408 Kg)',
    speedRange: '0.3 – 0.6 m/s',
    operation: 'Gravity-Assisted Smooth Lowering',
    efficiency: 'Zero Power on Descent',
    compliance: 'Rupture-Valve Protected',
    overview:
      'Ideal for low-rise buildings, showrooms, villas, and sites with limited overhead clearance, ESKO Hydraulic Lifts eliminate the need for a top-floor machine room. Powered by a precision hydraulic power pack and safety rupture valves, they deliver exceptionally smooth rides.',
    highlights: [
      'No overhead machine room required — ideal for low-rise retrofits',
      'Gravity-assisted lowering consumes zero lifting motor power',
      'Automatic emergency lowering to nearest floor during power loss',
      'Hydraulic hose-rupture safety valve prevents uncontrolled descent',
      'Compact power unit can be positioned remotely near the shaft',
    ],
    specifications: [
      { label: 'Typical Travel', value: 'G+1 to G+4 (Low-Rise Applications)' },
      { label: 'Capacity', value: 'From 6 Persons (408 Kg), goods up to 1 Ton' },
      { label: 'Rated Speed', value: '0.3 to 0.6 m/s' },
      { label: 'Machine Room', value: 'Compact remote cabinet (ground level)' },
      { label: 'Safety Valve', value: 'Integrated pressure relief & rupture valve' },
      { label: 'Descent Mode', value: 'Smooth hydraulic gravity descent' },
    ],
    recommendedDoors: ['ss-glass-auto', 'ss-big-vision-auto', 'ms-ss-swing-door'],
    cabinFinishes: CABIN_FINISH_OPTIONS,
    idealFor: ['Low-Rise Villas & Bungalows', 'Car & Retail Showrooms', 'Heritage Building Retrofits', 'Scissor & Freight Platforms'],
    driveOptions: ['Hydraulic Power Pack'],
  },
  {
    id: 'mrl',
    slug: 'mrl-lifts',
    name: 'MRL Lifts',
    shortName: 'MRL Lifts',
    tagline: 'Machine room-less lifts with the motor inside the shaft, so nothing is built on your roof.',
    cardDescription: 'No machine room, pitless option',
    heroImage: '/images/passenger-lift-lobby.jpg',
    gallery: [
      '/images/passenger-lift-lobby.jpg',
      '/images/lift-shaft-interior.jpg',
      '/images/catalog/motor-mrl.png',
      '/images/catalog/door-ms-small-vision.png',
    ],
    capacityRange: 'From 6 Persons (408 Kg)',
    speedRange: '0.7 – 1.0 m/s',
    operation: 'Quiet Gearless Drive',
    efficiency: 'Up to 40% Less Energy',
    compliance: 'ARD & Arkel Control',
    overview:
      'MRL means machine room-less. A compact gearless motor sits inside the top of the lift shaft, so there is no separate room to build on the terrace. That keeps the roofline clean and the terrace free, which is why MRL lifts suit luxury homes, villas and modern apartments. Where digging a pit is difficult, ask us about the pitless option.',
    highlights: [
      'No machine room: the motor sits inside the lift shaft',
      'Pitless option where a pit cannot be dug, confirmed at site survey',
      'Gearless motor runs quietly, with no gearbox oil to change',
      'Uses up to 40% less energy than a geared lift',
      'Automatic Rescue Device (ARD) brings you to a floor in a power cut',
      'Arkel control system for smooth starts, stops and levelling',
    ],
    specifications: [
      { label: 'Machine Room', value: 'Not required' },
      { label: 'Motor', value: 'Gearless, fitted inside the shaft' },
      { label: 'Capacity', value: 'From 6 Persons (408 Kg)' },
      { label: 'Rated Speed', value: '0.7 to 1.0 m/s' },
      { label: 'Pit', value: 'No pit option available (confirmed at site survey)' },
      { label: 'Top Floor Height', value: '10 ft in our sample G+2 plan' },
      { label: 'Doors', value: 'Small vision, half vision or glass auto doors' },
      { label: 'Control System', value: 'Arkel' },
      { label: 'Power Cut Safety', value: 'Automatic Rescue Device (ARD)' },
    ],
    recommendedDoors: ['ms-small-vision-auto', 'ss-half-vision-auto', 'ss-big-vision-auto', 'ss-glass-auto'],
    cabinFinishes: CABIN_FINISH_OPTIONS,
    idealFor: ['Luxury Homes & Villas', 'Duplex & Triplex Houses', 'Modern Apartments', 'Homes With Terrace Gardens'],
    driveOptions: ['MRL Motor'],
  },
];

export const DRIVE_SYSTEMS: DriveSystem[] = [
  {
    id: 'mrl-motor',
    name: 'MRL Motor',
    subtitle: 'Machine Room-Less Gearless Traction',
    image: '/images/catalog/motor-mrl.png',
    badge: 'Space Saving',
    description:
      'Space-saving and energy-efficient gearless permanent magnet motor designed to sit neatly inside the elevator shaft — eliminating the need for a dedicated rooftop machine room.',
    specs: [
      { label: 'Architecture', value: 'Gearless PMSM (In-Shaft)' },
      { label: 'Energy Savings', value: 'Up to 40% vs geared systems' },
      { label: 'Noise Level', value: 'Ultra-low (< 52 dB)' },
      { label: 'Oil Lubrication', value: 'Zero oil — eco-friendly' },
    ],
    benefits: [
      'Saves valuable rooftop real estate & civil construction cost',
      'Whisper-quiet ride with virtually zero mechanical vibration',
      'Lower electricity bills and regenerative-ready efficiency',
      'Compact sealed bearings reduce periodic servicing',
    ],
    bestFor: 'Modern Residential, Home Lifts & Commercial Towers',
  },
  {
    id: 'montanari-m67',
    name: 'Montanari M67',
    subtitle: 'Italian Precision Traction Machine',
    image: '/images/catalog/motor-montanari-m67.png',
    badge: 'Trusted Global Brand',
    description:
      'A proven, high-precision traction machine renowned worldwide for smooth torque delivery, long mechanical service life, and dependable performance under continuous commercial duty.',
    specs: [
      { label: 'Series', value: 'Montanari M67 Traction' },
      { label: 'Static Load', value: 'High-duty commercial rated' },
      { label: 'Brake System', value: 'Dual-shoe electromagnetic safety brake' },
      { label: 'Drive Pairing', value: 'VVVF Closed-Loop Controller' },
    ],
    benefits: [
      'Proven global engineering with high-precision worm gearing',
      'Effortless smooth starts and pinpoint floor leveling',
      'Designed for demanding multi-shift commercial and hospital use',
      'Readily available genuine spare parts and easy servicing',
    ],
    bestFor: 'High-Traffic Commercial, Hospitals & Multi-Storey Passenger Lifts',
  },
  {
    id: 'gear-motor',
    name: 'Gear Motor',
    subtitle: 'Heavy-Duty Geared Traction Drive',
    image: '/images/catalog/motor-gear.png',
    badge: 'Heavy Duty',
    description:
      'Robust and cost-effective traction solution engineered with rugged castings and high starting torque to reliably power goods lifts, freight elevators, and standard residential shafts.',
    specs: [
      { label: 'Construction', value: 'Heavy-duty cast steel base & gearbox' },
      { label: 'Torque Profile', value: 'High starting torque for heavy loads' },
      { label: 'Maintenance', value: 'Rugged, serviceable oil-bath gearbox' },
      { label: 'Best Pairing', value: 'Goods & Low/Mid-Rise Passenger Lifts' },
    ],
    benefits: [
      'Cost-effective capital investment with long operational life',
      'Handles heavy freight loads and uneven pallet distribution',
      'Thermally robust for demanding industrial environments',
      'Simple, proven maintenance workflow for technicians',
    ],
    bestFor: 'Goods Lifts, Warehouses, Factories & Budget Residential',
  },
];

export const SHAFT_COMPONENTS: ShaftComponent[] = [
  {
    id: 'machine-drive',
    name: 'Machine Drive',
    category: 'Drive & Control',
    description: 'The primary traction unit (MRL, Montanari M67, or Gear Motor) that raises and lowers the elevator car via steel suspension ropes.',
    x: 42,
    y: 16,
  },
  {
    id: 'overspeed-governor',
    name: 'Overspeed Governor',
    category: 'Safety',
    description: 'Precision mechanical safety device monitoring rope speed; instantly triggers safety brakes if downward speed exceeds rated limits.',
    x: 54,
    y: 17,
  },
  {
    id: 'control-cabinet',
    name: 'Control Cabinet',
    category: 'Drive & Control',
    description: 'Microprocessor-based VVVF brain of the elevator coordinating floor calls, door interlocks, acceleration curves, and safety relays.',
    x: 66,
    y: 18,
  },
  {
    id: 'elevator-car',
    name: 'Elevator Car',
    category: 'Car & Cabin',
    description: 'Structurally reinforced passenger or goods cabin finished in SS 304, glass, or custom architectural interiors with LED lighting.',
    x: 50,
    y: 36,
  },
  {
    id: 'apron',
    name: 'Apron',
    category: 'Safety',
    description: 'Rigid vertical metal toe-guard panel below the car threshold protecting passengers from the open shaft if the car stops between floors.',
    x: 59,
    y: 43,
  },
  {
    id: 'counterweight-guide-rails',
    name: 'Counterweight Guide Rails',
    category: 'Guidance',
    description: 'Precision-machined T-section steel rails guiding the counterweight stack vertically with minimal friction.',
    x: 34,
    y: 43,
  },
  {
    id: 'guide-rail-bracket',
    name: 'Guide Rail Fixing Bracket',
    category: 'Guidance',
    description: 'Heavy-duty structural steel wall anchors that lock guide rails rigidly to the RCC or brick hoistway walls.',
    x: 40,
    y: 50,
  },
  {
    id: 'landing-doors',
    name: 'Landing Doors',
    category: 'Safety',
    description: 'Floor-level interlocked doors (auto sliding, glass, swing, or collapsible) that open only when the elevator car is safely aligned.',
    x: 58,
    y: 56,
  },
  {
    id: 'car-guide-rail',
    name: 'Car Guide Rail',
    category: 'Guidance',
    description: 'High-tolerance vertical steel rails ensuring the elevator cabin rides smoothly without sway or side-to-side vibration.',
    x: 44,
    y: 63,
  },
  {
    id: 'tension-pulley',
    name: 'Tension Pulley',
    category: 'Safety',
    description: 'Bottom pit pulley that maintains calibrated tension on the overspeed governor rope for reliable instant engagement.',
    x: 56,
    y: 72,
  },
  {
    id: 'counterweight-frame',
    name: 'Counterweight Frame',
    category: 'Car & Cabin',
    description: 'Weighted steel frame balancing the cabin plus ~40-50% of rated load, drastically reducing motor energy demand.',
    x: 43,
    y: 79,
  },
  {
    id: 'car-buffer',
    name: 'Car Buffer',
    category: 'Safety',
    description: 'Heavy-duty shock-absorbing spring or hydraulic cylinders anchored in the pit floor to safely cushion over-travel.',
    x: 49,
    y: 89,
  },
];

export const PASSENGER_DIMENSIONS: DimensionRow[] = [
  { persons: 4, loadKg: 272, carCenterW: 800, carCenterD: 900, wellCenterW: 1600, wellCenterD: 1350, carSideW: 800, carSideD: 900, wellSideW: 1400, wellSideD: 1400, entrance: 700, shaftOpening: 1040 },
  { persons: 5, loadKg: 340, carCenterW: 1000, carCenterD: 900, wellCenterW: 1600, wellCenterD: 1350, carSideW: 1000, carSideD: 900, wellSideW: 1550, wellSideD: 1400, entrance: 700, shaftOpening: 1040 },
  { persons: 6, loadKg: 408, carCenterW: 1000, carCenterD: 1100, wellCenterW: 1800, wellCenterD: 1500, carSideW: 1000, carSideD: 1100, wellSideW: 1550, wellSideD: 1550, entrance: 800, shaftOpening: 1140 },
  { persons: 6, loadKg: 408, carCenterW: 1100, carCenterD: 1000, wellCenterW: 1800, wellCenterD: 1450, carSideW: 1100, carSideD: 1000, wellSideW: 1650, wellSideD: 1450, entrance: 800, shaftOpening: 1140 },
  { persons: 7, loadKg: 476, carCenterW: 1200, carCenterD: 1050, wellCenterW: 1800, wellCenterD: 1450, carSideW: 1200, carSideD: 1050, wellSideW: 1800, wellSideD: 1500, entrance: 800, shaftOpening: 1140 },
  { persons: 8, loadKg: 544, carCenterW: 1100, carCenterD: 1300, wellCenterW: 1800, wellCenterD: 1650, carSideW: 1100, carSideD: 1300, wellSideW: 1700, wellSideD: 1700, entrance: 800, shaftOpening: 1140 },
  { persons: 8, loadKg: 544, carCenterW: 1200, carCenterD: 1200, wellCenterW: 1800, wellCenterD: 1600, carSideW: 1200, carSideD: 1200, wellSideW: 1800, wellSideD: 1600, entrance: 800, shaftOpening: 1140 },
  { persons: 9, loadKg: 612, carCenterW: 1200, carCenterD: 1350, wellCenterW: 1800, wellCenterD: 1800, carSideW: 1200, carSideD: 1350, wellSideW: 1800, wellSideD: 1800, entrance: 800, shaftOpening: 1140 },
  { persons: 9, loadKg: 612, carCenterW: 1250, carCenterD: 1300, wellCenterW: 1850, wellCenterD: 1750, carSideW: 1250, carSideD: 1300, wellSideW: 1850, wellSideD: 1750, entrance: 800, shaftOpening: 1140 },
  { persons: 10, loadKg: 680, carCenterW: 1350, carCenterD: 1350, wellCenterW: 2000, wellCenterD: 1800, carSideW: 1350, carSideD: 1350, wellSideW: 1900, wellSideD: 1800, entrance: 900, shaftOpening: 1240 },
  { persons: 13, loadKg: 884, carCenterW: 1400, carCenterD: 1750, wellCenterW: 2200, wellCenterD: 2100, carSideW: 1400, carSideD: 1750, wellSideW: 2050, wellSideD: 2150, entrance: 1000, shaftOpening: 1340 },
  { persons: 15, loadKg: 1020, carCenterW: 1500, carCenterD: 1800, wellCenterW: 2200, wellCenterD: 2150, carSideW: 1500, carSideD: 1800, wellSideW: 2050, wellSideD: 2200, entrance: 1000, shaftOpening: 1340 },
  { persons: 16, loadKg: 1088, carCenterW: 1500, carCenterD: 1950, wellCenterW: 2250, wellCenterD: 2350, carSideW: 1500, carSideD: 1950, wellSideW: 2150, wellSideD: 2400, entrance: 1000, shaftOpening: 1340 },
];

export const SPEED_CLEARANCES: SpeedClearanceRow[] = [
  { speed: '0.7 to 1.0 m/s', pitDepth: 1600, overheadMin: 4800, clearDoorOpening: 2000, belowLintel: 2260 },
  { speed: '1.25 m/s', pitDepth: 1600, overheadMin: 5000, clearDoorOpening: 2100, belowLintel: 2360 },
  { speed: '1.5 m/s', pitDepth: 1800, overheadMin: 5500, clearDoorOpening: 2200, belowLintel: 2460 },
];

export const ENGINEERING_NOTES: string[] = [
  'All dimensions are in millimeters (mm).',
  'All dimensions are for clear finished lift wells after plastering.',
  'All walls minimum 150 mm RCC or 230 mm brick (hoistway front wall 230 mm brick preferred).',
  'RCC machine room structural floor slab 150 mm thick designed to sustain minimum 1000 Kg/m² UDL.',
  'Power supply 400 volts, 3 phase, 4 wires, 50 Hz and 230 volts 1 phase terminating in a MCCB/ELCB switch to be provided by clients.',
  'For specific requirements our local representative will be happy to work with you in the preparation of working drawings.',
];

export const PROJECTS = [
  {
    id: 'kukatpally-commercial',
    title: 'Commercial Atrium Tower',
    location: 'Kukatpally, Hyderabad',
    category: 'Commercial Lifts',
    specs: '2 × 13 Persons · 1.25 m/s · Montanari M67',
    image: '/images/lift-commercial.jpg',
    description: 'Twin panoramic glass commercial elevators serving a 7-floor corporate and retail complex with duplex collective dispatch.',
  },
  {
    id: 'ananthapuramu-hospital',
    title: 'Multi-Specialty Care Center',
    location: 'Kalyandurgam Rd, Anantapur',
    category: 'Hospital Lifts',
    specs: '15 Persons Stretcher · 1.0 m/s · MRL',
    image: '/images/lift-hospital.jpg',
    description: 'Hygienic SS 304 stretcher elevator engineered for whisper-quiet, jerk-free patient mobility across inpatient wards.',
  },
  {
    id: 'kurnool-residences',
    title: 'Modern Residential Enclave',
    location: 'Santosh Nagar, Kurnool',
    category: 'Residential Lifts',
    specs: '8 Persons · 1.0 m/s · SS Half Vision Auto',
    image: '/images/lift-residential.jpg',
    description: 'Dual passenger lifts tailored with warm stone-friendly bronze interiors and energy-saving LED cabins.',
  },
  {
    id: 'jubilee-villa',
    title: 'Private Glass Villa Lift',
    location: 'Hyderabad, Telangana',
    category: 'Home Lifts',
    specs: '4 Persons · Hydraulic / MRL · SS Glass Auto',
    image: '/images/lift-home.jpg',
    description: 'Compact shaft-integrated panoramic glass residence elevator complementing an open-concept staircase atrium.',
  },
  {
    id: 'industrial-warehouse',
    title: 'Heavy-Duty Freight Shaft',
    location: 'Kurnool Industrial Corridor',
    category: 'Goods Lifts',
    specs: '2000 Kg · 0.5 m/s · Gear Motor',
    image: '/images/lift-goods.jpg',
    description: 'Reinforced industrial goods lift with chequered flooring, wide clear entrance, and high-torque geared traction.',
  },
  {
    id: 'showroom-hydraulic',
    title: 'Architectural Glass Showroom',
    location: 'Anantapur, Andhra Pradesh',
    category: 'Hydraulic Lifts',
    specs: '6 Persons · 0.5 m/s · Low-Headroom',
    image: '/images/lift-hydraulic.jpg',
    description: 'Low-rise hydraulic glass elevator requiring zero rooftop machine room, maximizing upper-floor glass skylight views.',
  },
];
