export type InstrumentCategory =
  | 'Clamps & Hemostats'
  | 'Forceps / Pickups'
  | 'Scissors'
  | 'Retractors'
  | 'Needle Drivers';

export const INSTRUMENT_CATEGORIES: readonly InstrumentCategory[] = [
  'Clamps & Hemostats',
  'Forceps / Pickups',
  'Scissors',
  'Retractors',
  'Needle Drivers',
] as const;

export type SilhouetteId =
  | 'mosquito'
  | 'crile'
  | 'kelly'
  | 'kocher'
  | 'allis'
  | 'babcock'
  | 'debakey'
  | 'adson'
  | 'russian'
  | 'bonney'
  | 'metzenbaum'
  | 'mayo'
  | 'army-navy'
  | 'richardson'
  | 'deaver'
  | 'malleable';

export interface LookAlikeItem {
  name: string;
  silhouette: SilhouetteId;
  keyDifferentiator: string;
  primaryUse: string;
  trap?: string;
}

export interface LookAlikeGroup {
  id: string;
  title: string;
  subtitle: string;
  category: InstrumentCategory;
  items: LookAlikeItem[];
}

export const LOOK_ALIKE_GROUPS: LookAlikeGroup[] = [
  {
    id: 'lookalike-hemostats',
    title: 'Mosquito vs. Crile vs. Kelly',
    subtitle: 'Hemostat jaw length & serration extent',
    category: 'Clamps & Hemostats',
    items: [
      {
        name: 'Mosquito (Halsted)',
        silhouette: 'mosquito',
        keyDifferentiator: 'Small, fine delicate jaws with FULL transverse serrations',
        primaryUse: 'Small bleeders, superficial vessels, delicate clamping',
      },
      {
        name: 'Crile',
        silhouette: 'crile',
        keyDifferentiator: 'Medium jaws with FULL transverse serrations to the box lock',
        primaryUse: 'Larger vessels and subcutaneous tissue hemostasis',
      },
      {
        name: 'Kelly',
        silhouette: 'kelly',
        keyDifferentiator: 'Medium jaws — HALF-serrated (distal half only, smooth proximal jaw)',
        primaryUse: 'Clamping tissue, larger vessels, tagging suture ties',
      },
    ],
  },
  {
    id: 'lookalike-graspers',
    title: 'Kocher vs. Allis vs. Babcock',
    subtitle: 'Traumatic teeth vs. atraumatic loop',
    category: 'Clamps & Hemostats',
    items: [
      {
        name: 'Kocher',
        silhouette: 'kocher',
        keyDifferentiator: 'Heavy transverse serrations + 1×2 interlocking TEETH at tip',
        primaryUse: 'Tough fascia, thyroid/bone retraction, heavy clamping',
        trap: 'NEVER use on bowel, vessels, or nerves',
      },
      {
        name: 'Allis',
        silhouette: 'allis',
        keyDifferentiator: 'Inward-curving row of small sharp teeth (traumatic grasp)',
        primaryUse: 'Holding fascia or tissue being resected (appendix base, specimen)',
        trap: 'Avoid on viable bowel you plan to keep',
      },
      {
        name: 'Babcock',
        silhouette: 'babcock',
        keyDifferentiator: 'Smooth, broad fenestrated ATRAUMATIC loop — zero teeth',
        primaryUse: 'Tubular structures: appendix, bowel, ureter, fallopian tube',
      },
    ],
  },
  {
    id: 'lookalike-forceps',
    title: 'DeBakey vs. Adson vs. Russian vs. Bonney',
    subtitle: 'Atraumatic vascular ridges vs. toothed pickups',
    category: 'Forceps / Pickups',
    items: [
      {
        name: 'DeBakey',
        silhouette: 'debakey',
        keyDifferentiator: 'Long slender jaws with fine longitudinal ATRAUMATIC ridges',
        primaryUse: 'Vessels, bowel, delicate visceral handling',
      },
      {
        name: 'Adson (Toothed)',
        silhouette: 'adson',
        keyDifferentiator: 'Short broad thumb handle tapering to fine 1×2 teeth at tip',
        primaryUse: 'Skin closure, dermal edge eversion, delicate fascia',
        trap: 'Never grab vessels or bowel with toothed Adson',
      },
      {
        name: 'Russian',
        silhouette: 'russian',
        keyDifferentiator: 'Broad, cupped circular serrated tip (spoon-like grip)',
        primaryUse: 'Thick tissue, dense fascia, needle grasping during closure',
      },
      {
        name: 'Bonney / Ferris-Smith',
        silhouette: 'bonney',
        keyDifferentiator: 'Heavy, wide toothed jaws (1×2 heavy teeth + serrations)',
        primaryUse: 'Thick abdominal fascia, sternal/orthopedic tissue',
        trap: 'Crushes skin, bowel, and vessels',
      },
    ],
  },
  {
    id: 'lookalike-scissors',
    title: 'Metzenbaum vs. Mayo Scissors',
    subtitle: 'Shank-to-blade ratio & tissue vs. suture rule',
    category: 'Scissors',
    items: [
      {
        name: 'Metzenbaum ("Metz")',
        silhouette: 'metzenbaum',
        keyDifferentiator: 'Long slender shank with short, narrow delicate blades',
        primaryUse: 'Delicate soft-tissue dissection and undermining ONLY',
        trap: 'NEVER cut suture or heavy fascia (ruins blade alignment)',
      },
      {
        name: 'Mayo (Straight / Curved)',
        silhouette: 'mayo',
        keyDifferentiator: 'Thick, heavy blades with roughly 1:1 shank-to-blade proportion',
        primaryUse: 'Straight Mayo = cutting suture; Curved Mayo = heavy fascia/tissue',
      },
    ],
  },
  {
    id: 'lookalike-retractors',
    title: 'Army-Navy vs. Richardson vs. Deaver vs. Malleable',
    subtitle: 'Superficial vs. deep abdominal retraction',
    category: 'Retractors',
    items: [
      {
        name: 'Army-Navy',
        silhouette: 'army-navy',
        keyDifferentiator: 'Double-ended flat right-angle blades (one slightly longer)',
        primaryUse: 'Superficial skin, subcutaneous tissue, port-site incisions',
      },
      {
        name: 'Richardson',
        silhouette: 'richardson',
        keyDifferentiator: 'Hollow grip handle with deep curved lipped right-angle blade',
        primaryUse: 'Deep abdominal wall / fascia retraction in open cases',
      },
      {
        name: 'Deaver',
        silhouette: 'deaver',
        keyDifferentiator: 'Wide, smooth question-mark ("?") curved ribbon blade',
        primaryUse: 'Deep intra-abdominal viscera and liver retraction (pad with lap)',
      },
      {
        name: 'Malleable (Ribbon)',
        silhouette: 'malleable',
        keyDifferentiator: 'Flat, bendable stainless strip shaped by hand to fit field',
        primaryUse: 'Protecting bowel during fascial closure & custom packing shield',
      },
    ],
  },
];

export interface OrInstrument {
  id: string;
  name: string;
  category: InstrumentCategory;
  visualTell: string;
  primaryUse: string;
  neverUseOn?: string;
  aliases?: string[];
}

export const OR_INSTRUMENTS: OrInstrument[] = [
  {
    id: 'inst-mosquito',
    name: 'Mosquito (Halsted)',
    category: 'Clamps & Hemostats',
    visualTell: 'Small fine jaws; transverse serrations run FULL length of jaw',
    primaryUse: 'Pinpoint hemostasis on small dermal/subcutaneous bleeders',
    aliases: ['halsted', 'hemostat'],
  },
  {
    id: 'inst-crile',
    name: 'Crile',
    category: 'Clamps & Hemostats',
    visualTell: 'Medium hemostat; transverse serrations run FULL length of jaw',
    primaryUse: 'Clamping moderate vessels and soft tissue pedicles',
    aliases: ['hemostat', 'snap'],
  },
  {
    id: 'inst-kelly',
    name: 'Kelly',
    category: 'Clamps & Hemostats',
    visualTell: 'Medium hemostat; HALF-serrated (distal 50% serrated, proximal smooth)',
    primaryUse: 'Clamping larger vessels/tissue, tagging suture tails, blunt spreading',
    aliases: ['hemostat', 'half serrated'],
  },
  {
    id: 'inst-mixter',
    name: 'Right-Angle (Mixter)',
    category: 'Clamps & Hemostats',
    visualTell: 'Sharp 90-degree bent tip with fine transverse serrations',
    primaryUse: 'Circumferential dissection behind vessels, cystic duct, or passing ties/vessel loops',
    neverUseOn: 'Blind forceful poking behind posterior vessel wall (avulsion risk)',
    aliases: ['right angle', 'mixter', 'lahey'],
  },
  {
    id: 'inst-kocher',
    name: 'Kocher (Ochsner)',
    category: 'Clamps & Hemostats',
    visualTell: 'Heavy straight/curved jaws with full serrations + 1×2 interlocking teeth at tip',
    primaryUse: 'Grasping thick fascia during abdominal closure, heavy pedicles, bone',
    neverUseOn: 'NEVER on bowel, vessels, or nerves (crushing + tearing)',
    aliases: ['ochsner'],
  },
  {
    id: 'inst-allis',
    name: 'Allis',
    category: 'Clamps & Hemostats',
    visualTell: 'Flat blade tip with small inward-pointing interlocking teeth',
    primaryUse: 'Holding fascia, breast flaps, or tissue slated for excision',
    neverUseOn: 'Viable bowel wall or vascular structures',
  },
  {
    id: 'inst-babcock',
    name: 'Babcock',
    category: 'Clamps & Hemostats',
    visualTell: 'Rounded, fenestrated smooth atraumatic loop (no teeth)',
    primaryUse: 'Atraumatic grasp of appendix, bowel, ureter, or fallopian tube',
  },
  {
    id: 'inst-debakey',
    name: 'DeBakey Forceps',
    category: 'Forceps / Pickups',
    visualTell: 'Slender narrow tips with fine longitudinal atraumatic ribs',
    primaryUse: 'Handling blood vessels, bowel, grafts, and delicate tissue',
    neverUseOn: 'Grabbing suture needles (destroys fine ridges)',
    aliases: ['pickups', 'vascular pickups'],
  },
  {
    id: 'inst-adson',
    name: 'Adson Forceps (1×2 Teeth)',
    category: 'Forceps / Pickups',
    visualTell: 'Short broad thumb handle tapering sharply to fine 1×2 teeth',
    primaryUse: 'Skin closure, holding dermal edges without crushing epidermis',
    neverUseOn: 'Vessels, nerves, or bowel wall',
    aliases: ['adsons', 'pickups'],
  },
  {
    id: 'inst-russian',
    name: 'Russian Forceps',
    category: 'Forceps / Pickups',
    visualTell: 'Broad circular cupped tip with radiating serrations',
    primaryUse: 'Dense tissue, thick fascia, grasping suture needles during closure',
    neverUseOn: 'Delicate vessels or bowel',
  },
  {
    id: 'inst-bonney',
    name: 'Bonney / Ferris-Smith',
    category: 'Forceps / Pickups',
    visualTell: 'Heavy wide jaws with coarse 1×2 teeth and serrated grip platform',
    primaryUse: 'Heavy abdominal fascia and orthopedic/tough fibrous tissue',
    neverUseOn: 'Skin, bowel, or neurovascular bundles',
    aliases: ['ferris-smith', 'ferris smith'],
  },
  {
    id: 'inst-metzenbaum',
    name: 'Metzenbaum Scissors ("Metz")',
    category: 'Scissors',
    visualTell: 'Long narrow shank with short, slender curved blades',
    primaryUse: 'Fine tissue dissection, spreading planes, undermining',
    neverUseOn: 'NEVER cut suture, drains, or dense fascia',
    aliases: ['metz', 'metzenbaum'],
  },
  {
    id: 'inst-mayo',
    name: 'Mayo Scissors (Straight / Curved)',
    category: 'Scissors',
    visualTell: 'Thick heavy blades (1:1 shank-to-blade ratio)',
    primaryUse: 'Straight Mayo for cutting suture/ties; Curved Mayo for fascia and tough tissue',
    aliases: ['suture scissors', 'straight mayo', 'curved mayo'],
  },
  {
    id: 'inst-army-navy',
    name: 'Army-Navy Retractor',
    category: 'Retractors',
    visualTell: 'Double-ended flat right-angle stainless blades with central fenestration',
    primaryUse: 'Superficial skin and subcutaneous retraction (hernia, port sites)',
  },
  {
    id: 'inst-richardson',
    name: 'Richardson Retractor',
    category: 'Retractors',
    visualTell: 'Hollow handle with deep curved lipped blade at 90 degrees',
    primaryUse: 'Deep abdominal wall and fascial retraction',
  },
  {
    id: 'inst-deaver',
    name: 'Deaver Retractor',
    category: 'Retractors',
    visualTell: 'Wide question-mark shaped curved stainless ribbon',
    primaryUse: 'Deep liver, spleen, or visceral retraction (always pad with moist lap sponge)',
    neverUseOn: 'Direct unpadded traction on liver/spleen capsule (tears capsule)',
  },
  {
    id: 'inst-malleable',
    name: 'Malleable (Ribbon) Retractor',
    category: 'Retractors',
    visualTell: 'Smooth bendable flat metal strip with rounded ends',
    primaryUse: 'Custom-bent bowel shield during fascial closure or deep pelvic retraction',
    aliases: ['ribbon'],
  },
  {
    id: 'inst-mayo-hegar',
    name: 'Mayo-Hegar Needle Driver',
    category: 'Needle Drivers',
    visualTell: 'Sturdy cross-hatched jaws (often gold rings = tungsten carbide inserts)',
    primaryUse: 'Workhorse driver for medium-to-heavy needles (0/1 fascia, 2-0/3-0 closure)',
    aliases: ['needle holder', 'driver'],
  },
  {
    id: 'inst-ryder-webster',
    name: 'Ryder / Webster Needle Driver',
    category: 'Needle Drivers',
    visualTell: 'Ryder = narrow tapered vascular jaws; Webster = small smooth/fine plastic jaws',
    primaryUse: 'Ryder for 4-0 to 6-0 vascular needles; Webster for 4-0/5-0 subcuticular skin closure',
    neverUseOn: 'Heavy 0/1 fascial needles (sprung/broken jaws)',
    aliases: ['ryder', 'webster'],
  },
  {
    id: 'inst-castroviejo',
    name: 'Castroviejo Needle Driver',
    category: 'Needle Drivers',
    visualTell: 'Pencil-grip spring-loaded handle with delicate pointed micro-jaws (no finger rings)',
    primaryUse: 'Fine vascular anastomoses (6-0 to 8-0 Prolene), microsurgery, ophthalmology',
    neverUseOn: 'Standard skin or fascial needles',
    aliases: ['castro', 'micro driver'],
  },
  {
    id: 'inst-bovie',
    name: 'Bovie (Monopolar Electrocautery)',
    category: 'Scissors',
    visualTell: 'Pencil handpiece (Yellow = Cut, Blue = Coag) requiring patient grounding pad',
    primaryUse: 'Incising subcutaneous/fascial planes and pinpoint vessel coagulation',
    neverUseOn: 'Digits/penis (end-artery thermal spread) or unshielded near pacemakers/bowel',
    aliases: ['electrocautery', 'monopolar', 'cautery'],
  },
  {
    id: 'inst-bipolar',
    name: 'Bipolar Forceps',
    category: 'Forceps / Pickups',
    visualTell: 'Two insulated tines — current flows ONLY between tips (no grounding pad needed)',
    primaryUse: 'Precise hemostasis near nerves (RLN, facial nerve), thyroid, digits, neurosurgery',
    aliases: ['energy', 'electrocautery'],
  },
  {
    id: 'inst-energy',
    name: 'Harmonic / LigaSure',
    category: 'Clamps & Hemostats',
    visualTell: 'Harmonic = ultrasonic 55 kHz blade; LigaSure = advanced bipolar vessel sealer',
    primaryUse: 'Sealing & dividing vessels up to 5 mm (Harmonic) or 7 mm (LigaSure) with minimal spread',
    neverUseOn: 'Touching active hot blade directly to bowel/nerves immediately after firing',
    aliases: ['harmonic', 'ligasure', 'vessel sealer', 'ultrasonic'],
  },
];
