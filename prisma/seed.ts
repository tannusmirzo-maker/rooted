/**
 * Demo database seed script for Rooted (Frozen Horse House).
 *
 * Creates:
 * - 6 required Tashkent tree species
 * - 4 demo admin accounts (one per role)
 * - 20 demo trees inside Alisher Navoi National Park (Milliy Bog'), Tashkent
 *   each with 2–4 updates over time (most healthy, a few needing attention,
 *   1 dead, 1 transplanted, 2 overdue for check-up >60 days)
 * - 3 demo volunteer applications (new, contacted, accepted)
 *
 * Safe to run on an empty database or via `npm run db:reset`.
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { suggestOverallHealth } from "../src/lib/health";
import { calculateAgeYears } from "../src/lib/format";
import type {
  DiebackLevel,
  HealthClass,
  IrrigationMethod,
  LeafCondition,
  PlantingMethod,
  SoilCondition,
  SurvivalStatus,
} from "../src/lib/constants";

const prisma = new PrismaClient();

interface SeedUpdateInput {
  date: string; // ISO date YYYY-MM-DD
  authorCode: string;
  survivalStatus: SurvivalStatus;
  heightM: number;
  crownHeightM: number;
  crownWidthM: number;
  trunkCircumferenceCm: number;
  latOffset?: number;
  lngOffset?: number;
  areaDescription?: string;
  plantingMethod?: PlantingMethod;
  irrigationMethod?: IrrigationMethod;
  leafCondition: LeafCondition;
  diseaseOrPests?: boolean;
  diseaseOrPestsNote?: string;
  visibleDamage?: boolean;
  visibleDamageNote?: string;
  dieback?: DiebackLevel;
  soilCondition: SoilCondition;
  waterStress?: boolean;
  waterStressNote?: string;
  overallHealthOverride?: HealthClass;
  notes: string;
  illustration: string;
  caption: string;
}

interface SeedTreeSpec {
  speciesCode: string;
  plantedAt: string;
  parkZone: string;
  lat: number;
  lng: number;
  areaDescription: string;
  plantingMethod: PlantingMethod;
  irrigationMethod: IrrigationMethod;
  createdByCode: string;
  updates: SeedUpdateInput[];
}

const SPECIES_DATA = [
  {
    code: "PLAORI",
    scientificName: "Platanus orientalis",
    commonName: "Oriental plane",
    localName: "Chinar",
    description:
      "Iconic Central Asian shade tree with broad lobed leaves and mottled peeling bark. Thrives near aryk channels.",
  },
  {
    code: "CATBIG",
    scientificName: "Catalpa bignonioides",
    commonName: "Southern catalpa",
    localName: "Katalpa",
    description:
      "Fast-growing ornamental park tree with large heart-shaped leaves and cream summer flower clusters.",
  },
  {
    code: "MORALB",
    scientificName: "Morus alba",
    commonName: "White mulberry",
    localName: "Oq tut",
    description:
      "Hardy, drought-tolerant tree deeply rooted in Uzbek history. Provides cooling shade and sweet early-summer fruit.",
  },
  {
    code: "FRASOG",
    scientificName: "Fraxinus sogdiana",
    commonName: "Sogdian ash",
    localName: "So'g'd shumtoli",
    description:
      "Native Central Asian ash well adapted to hot summers and valley soils when watered during establishment.",
  },
  {
    code: "CELCAU",
    scientificName: "Celtis caucasica",
    commonName: "Caucasian hackberry",
    localName: "Dagdagan",
    description:
      "Resilient dryland tree with small orange-brown berries beloved by birds. Excellent for heat-island streets.",
  },
  {
    code: "JUNSER",
    scientificName: "Juniperus seravschanica",
    commonName: "Zeravshan juniper",
    localName: "Zarafshon archasi",
    description:
      "Evergreen mountain conifer native to Uzbekistan, prized for year-round greenery and drought tolerance.",
  },
];

// Coordinates sit cleanly inside and along the walkways of Alisher Navoi National Park (Milliy Bog'), Tashkent.
const TREE_SPECS: SeedTreeSpec[] = [
  // 1. Healthy mature-ish chinar near main promenade
  {
    speciesCode: "PLAORI",
    plantedAt: "2023-03-18",
    parkZone: "North Promenade",
    lat: 41.3069,
    lng: 69.2361,
    areaDescription: "Wide soil basin beside stone footpath, 2 m from a working aryk channel.",
    plantingMethod: "nursery_sapling",
    irrigationMethod: "aryk_channel",
    createdByCode: "ADM-0001",
    updates: [
      {
        date: "2024-04-12",
        authorCode: "ADM-0001",
        survivalStatus: "alive",
        heightM: 3.4,
        crownHeightM: 1.8,
        crownWidthM: 1.9,
        trunkCircumferenceCm: 14.5,
        leafCondition: "healthy",
        soilCondition: "healthy_moist",
        notes: "Strong spring leaf-out after winter pruning of lower shoots.",
        illustration: "/illustrations/chinar.svg",
        caption: "Demo illustration: Spring growth check",
      },
      {
        date: "2025-07-08",
        authorCode: "ADM-0002",
        survivalStatus: "alive",
        heightM: 4.9,
        crownHeightM: 2.7,
        crownWidthM: 3.1,
        trunkCircumferenceCm: 21.0,
        leafCondition: "healthy",
        soilCondition: "mulched",
        notes: "Added bark mulch ring to hold moisture during July heatwave.",
        illustration: "/illustrations/chinar.svg",
        caption: "Demo illustration: Summer canopy",
      },
      {
        date: "2026-11-18",
        authorCode: "ADM-0003",
        survivalStatus: "alive",
        heightM: 6.1,
        crownHeightM: 3.4,
        crownWidthM: 4.0,
        trunkCircumferenceCm: 26.8,
        leafCondition: "leafless_normal",
        soilCondition: "mulched",
        notes: "Normal late-autumn leaf drop. Trunk stake removed earlier this year.",
        illustration: "/illustrations/chinar.svg",
        caption: "Demo illustration: Autumn dormancy check",
      },
    ],
  },
  // 2. Healthy chinar planted in 2025
  {
    speciesCode: "PLAORI",
    plantedAt: "2025-03-22",
    parkZone: "East Aryk Walk",
    lat: 41.3056,
    lng: 69.2398,
    areaDescription: "Sunny lawn strip beside the eastern aryk bend; soft soil.",
    plantingMethod: "nursery_sapling",
    irrigationMethod: "drip",
    createdByCode: "ADM-0002",
    updates: [
      {
        date: "2025-05-03",
        authorCode: "ADM-0002",
        survivalStatus: "alive",
        heightM: 2.1,
        crownHeightM: 0.9,
        crownWidthM: 0.8,
        trunkCircumferenceCm: 8.2,
        leafCondition: "healthy",
        soilCondition: "healthy_moist",
        notes: "Settled well after Navruz planting event; drip emitter working.",
        illustration: "/illustrations/sapling.svg",
        caption: "Demo illustration: Newly planted sapling",
      },
      {
        date: "2026-11-24",
        authorCode: "ADM-0004",
        survivalStatus: "alive",
        heightM: 3.1,
        crownHeightM: 1.5,
        crownWidthM: 1.7,
        trunkCircumferenceCm: 12.6,
        leafCondition: "leafless_normal",
        soilCondition: "mulched",
        notes: "One full meter of growth in 18 months. Tie checked so it does not cut bark.",
        illustration: "/illustrations/chinar.svg",
        caption: "Demo illustration: Second-year check",
      },
    ],
  },
  // 3. Chinar needing attention (Poor — compacted soil, trunk damage, water stress)
  {
    speciesCode: "PLAORI",
    plantedAt: "2024-04-06",
    parkZone: "South Entrance Plaza",
    lat: 41.3021,
    lng: 69.2364,
    areaDescription: "Small tree pit surrounded by foot traffic and paving tiles near kiosk.",
    plantingMethod: "nursery_sapling",
    irrigationMethod: "hand_watering",
    createdByCode: "ADM-0001",
    updates: [
      {
        date: "2024-06-15",
        authorCode: "ADM-0001",
        survivalStatus: "alive",
        heightM: 2.5,
        crownHeightM: 1.2,
        crownWidthM: 1.3,
        trunkCircumferenceCm: 10.1,
        leafCondition: "healthy",
        soilCondition: "compacted",
        notes: "Visitors sometimes cut across the pit. Added simple rope marker.",
        illustration: "/illustrations/chinar.svg",
        caption: "Demo illustration: Initial summer check",
      },
      {
        date: "2025-08-02",
        authorCode: "ADM-0003",
        survivalStatus: "alive",
        heightM: 2.8,
        crownHeightM: 1.3,
        crownWidthM: 1.4,
        trunkCircumferenceCm: 11.2,
        leafCondition: "some_yellow_spotted",
        soilCondition: "paved_close",
        waterStress: true,
        waterStressNote: "Curled leaf edges during afternoon heat.",
        notes: "New concrete border reduced water absorption area. Needs urgent watering.",
        illustration: "/illustrations/attention.svg",
        caption: "Demo illustration: Summer heat stress",
      },
      {
        date: "2026-11-12",
        authorCode: "ADM-0002",
        survivalStatus: "alive",
        heightM: 2.9,
        crownHeightM: 1.2,
        crownWidthM: 1.3,
        trunkCircumferenceCm: 11.5,
        leafCondition: "many_damaged",
        visibleDamage: true,
        visibleDamageNote: "Bark scrape about 15 cm long on the east side (likely bike/cart).",
        dieback: "under_25",
        soilCondition: "paved_close",
        waterStress: true,
        waterStressNote: "Soil hard and bone dry 10 cm down.",
        notes: "Recommended enlarging the soil pit and installing a wooden tree guard.",
        illustration: "/illustrations/attention.svg",
        caption: "Demo illustration: Bark scrape and dry pit",
      },
    ],
  },
  // 4. Healthy Southern catalpa
  {
    speciesCode: "CATBIG",
    plantedAt: "2023-10-28",
    parkZone: "Reading Bench Lawn",
    lat: 41.3061,
    lng: 69.2339,
    areaDescription: "Grassy slope next to wooden park benches, morning sun and afternoon shade.",
    plantingMethod: "nursery_sapling",
    irrigationMethod: "drip",
    createdByCode: "ADM-0002",
    updates: [
      {
        date: "2024-05-20",
        authorCode: "ADM-0002",
        survivalStatus: "alive",
        heightM: 2.7,
        crownHeightM: 1.4,
        crownWidthM: 1.6,
        trunkCircumferenceCm: 11.4,
        leafCondition: "healthy",
        soilCondition: "healthy_moist",
        notes: "First small cluster of cream blossoms spotted.",
        illustration: "/illustrations/catalpa.svg",
        caption: "Demo illustration: First flowers",
      },
      {
        date: "2025-06-14",
        authorCode: "ADM-0003",
        survivalStatus: "alive",
        heightM: 3.9,
        crownHeightM: 2.2,
        crownWidthM: 2.7,
        trunkCircumferenceCm: 16.9,
        leafCondition: "healthy",
        soilCondition: "mulched",
        notes: "Broad healthy leaves shading the nearest bench.",
        illustration: "/illustrations/catalpa.svg",
        caption: "Demo illustration: Full summer bloom",
      },
      {
        date: "2026-12-01",
        authorCode: "ADM-0001",
        survivalStatus: "alive",
        heightM: 4.8,
        crownHeightM: 2.8,
        crownWidthM: 3.4,
        trunkCircumferenceCm: 21.5,
        leafCondition: "leafless_normal",
        soilCondition: "mulched",
        notes: "Seed pods hanging cleanly; structurally balanced crown.",
        illustration: "/illustrations/catalpa.svg",
        caption: "Demo illustration: Winter check",
      },
    ],
  },
  // 5. Fair catalpa with minor pest check
  {
    speciesCode: "CATBIG",
    plantedAt: "2024-03-16",
    parkZone: "West Loop Path",
    lat: 41.3044,
    lng: 69.2323,
    areaDescription: "Open park meadow along jogging track; slightly breezy.",
    plantingMethod: "bare_root",
    irrigationMethod: "hand_watering",
    createdByCode: "ADM-0003",
    updates: [
      {
        date: "2024-07-04",
        authorCode: "ADM-0003",
        survivalStatus: "alive",
        heightM: 2.0,
        crownHeightM: 0.9,
        crownWidthM: 1.0,
        trunkCircumferenceCm: 8.6,
        leafCondition: "some_yellow_spotted",
        soilCondition: "dry_cracked",
        notes: "Slow start compared with potted saplings; increased watering to twice weekly.",
        illustration: "/illustrations/sapling.svg",
        caption: "Demo illustration: Bare-root sapling establishing",
      },
      {
        date: "2026-11-28",
        authorCode: "ADM-0004",
        survivalStatus: "alive",
        heightM: 3.2,
        crownHeightM: 1.7,
        crownWidthM: 2.0,
        trunkCircumferenceCm: 13.8,
        leafCondition: "leafless_normal",
        diseaseOrPests: true,
        diseaseOrPestsNote: "Mild powdery mildew spots seen earlier on fallen leaves.",
        soilCondition: "dry_cracked",
        notes: "Raked fallen leaves away to reduce spores next spring.",
        illustration: "/illustrations/catalpa.svg",
        caption: "Demo illustration: Follow-up inspection",
      },
    ],
  },
  // 6. Overdue catalpa (>60 days since last update -> triggers Needs Attention!)
  {
    speciesCode: "CATBIG",
    plantedAt: "2025-03-29",
    parkZone: "Children's Corner",
    lat: 41.3036,
    lng: 69.2336,
    areaDescription: "Edge of lawn near playground fence, partial afternoon shade.",
    plantingMethod: "nursery_sapling",
    irrigationMethod: "drip",
    createdByCode: "ADM-0004",
    updates: [
      {
        date: "2025-06-21",
        authorCode: "ADM-0004",
        survivalStatus: "alive",
        heightM: 1.8,
        crownHeightM: 0.8,
        crownWidthM: 0.9,
        trunkCircumferenceCm: 7.4,
        leafCondition: "healthy",
        soilCondition: "healthy_moist",
        notes: "Kids helped hang the passport tag during workshop day.",
        illustration: "/illustrations/sapling.svg",
        caption: "Demo illustration: Workshop planting",
      },
      {
        date: "2026-09-10",
        authorCode: "ADM-0003",
        survivalStatus: "alive",
        heightM: 2.6,
        crownHeightM: 1.3,
        crownWidthM: 1.5,
        trunkCircumferenceCm: 10.6,
        leafCondition: "some_yellow_spotted",
        soilCondition: "healthy_moist",
        notes: "Slight early leaf yellowing; scheduled for a winter follow-up (overdue!).",
        illustration: "/illustrations/catalpa.svg",
        caption: "Demo illustration: September check",
      },
    ],
  },
  // 7. Thriving White mulberry by aryk
  {
    speciesCode: "MORALB",
    plantedAt: "2022-11-12",
    parkZone: "Heritage Grove",
    lat: 41.3072,
    lng: 69.2383,
    areaDescription: "Deep loamy soil right beside the historic stone-lined aryk.",
    plantingMethod: "nursery_sapling",
    irrigationMethod: "aryk_channel",
    createdByCode: "ADM-0001",
    updates: [
      {
        date: "2023-05-28",
        authorCode: "ADM-0001",
        survivalStatus: "alive",
        heightM: 2.6,
        crownHeightM: 1.3,
        crownWidthM: 1.5,
        trunkCircumferenceCm: 11.8,
        leafCondition: "healthy",
        soilCondition: "healthy_moist",
        notes: "Vigorous shoots; aryk ran reliably throughout May.",
        illustration: "/illustrations/mulberry.svg",
        caption: "Demo illustration: First spring canopy",
      },
      {
        date: "2024-06-18",
        authorCode: "ADM-0002",
        survivalStatus: "alive",
        heightM: 3.7,
        crownHeightM: 2.1,
        crownWidthM: 2.5,
        trunkCircumferenceCm: 17.6,
        leafCondition: "healthy",
        soilCondition: "healthy_moist",
        notes: "First handful of sweet white berries recorded.",
        illustration: "/illustrations/mulberry.svg",
        caption: "Demo illustration: Fruiting season",
      },
      {
        date: "2025-07-19",
        authorCode: "ADM-0003",
        survivalStatus: "alive",
        heightM: 4.6,
        crownHeightM: 2.6,
        crownWidthM: 3.2,
        trunkCircumferenceCm: 22.9,
        leafCondition: "healthy",
        soilCondition: "mulched",
        notes: "Thick shade lowering ground temperature noticeably beside path.",
        illustration: "/illustrations/mulberry.svg",
        caption: "Demo illustration: Shade canopy check",
      },
      {
        date: "2026-11-29",
        authorCode: "ADM-0001",
        survivalStatus: "alive",
        heightM: 5.4,
        crownHeightM: 3.1,
        crownWidthM: 3.8,
        trunkCircumferenceCm: 27.4,
        leafCondition: "leafless_normal",
        soilCondition: "mulched",
        notes: "Benchmark healthy tree for our project report.",
        illustration: "/illustrations/mulberry.svg",
        caption: "Demo illustration: Year 4 measurement",
      },
    ],
  },
  // 8. Healthy micro-forest mulberry
  {
    speciesCode: "MORALB",
    plantedAt: "2024-11-09",
    parkZone: "Student Micro-Forest",
    lat: 41.3052,
    lng: 69.2348,
    areaDescription: "Dense mixed native cluster with thick leaf-litter mulch layer.",
    plantingMethod: "micro_forest",
    irrigationMethod: "drip",
    createdByCode: "ADM-0001",
    updates: [
      {
        date: "2025-04-26",
        authorCode: "ADM-0003",
        survivalStatus: "alive",
        heightM: 1.9,
        crownHeightM: 0.9,
        crownWidthM: 0.9,
        trunkCircumferenceCm: 7.5,
        leafCondition: "healthy",
        soilCondition: "mulched",
        notes: "High soil moisture preserved under 10 cm of woodchips.",
        illustration: "/illustrations/sapling.svg",
        caption: "Demo illustration: Micro-forest sapling",
      },
      {
        date: "2026-12-03",
        authorCode: "ADM-0004",
        survivalStatus: "alive",
        heightM: 3.0,
        crownHeightM: 1.6,
        crownWidthM: 1.9,
        trunkCircumferenceCm: 13.1,
        leafCondition: "leafless_normal",
        soilCondition: "mulched",
        notes: "Thriving faster than isolated lawn saplings of the same age.",
        illustration: "/illustrations/mulberry.svg",
        caption: "Demo illustration: Year 2 micro-forest growth",
      },
    ],
  },
  // 9. TRANSPLANTED White mulberry (explicitly requested in prompt!)
  {
    speciesCode: "MORALB",
    plantedAt: "2024-03-10",
    parkZone: "East Lawn (relocated from Pavilion)",
    lat: 41.3039,
    lng: 69.2389,
    areaDescription: "Original location near construction edge of small park pavilion.",
    plantingMethod: "transplanted",
    irrigationMethod: "hand_watering",
    createdByCode: "ADM-0002",
    updates: [
      {
        date: "2024-06-05",
        authorCode: "ADM-0002",
        survivalStatus: "alive",
        heightM: 2.3,
        crownHeightM: 1.1,
        crownWidthM: 1.2,
        trunkCircumferenceCm: 9.8,
        leafCondition: "healthy",
        soilCondition: "healthy_moist",
        notes: "Growing next to old walkway; later scheduled for relocation before paving work.",
        illustration: "/illustrations/mulberry.svg",
        caption: "Demo illustration: Original site",
      },
      {
        date: "2025-11-15",
        authorCode: "ADM-0001",
        survivalStatus: "transplanted",
        heightM: 2.8,
        crownHeightM: 1.3,
        crownWidthM: 1.4,
        trunkCircumferenceCm: 12.1,
        latOffset: 0.0008,
        lngOffset: 0.0012,
        areaDescription: "Relocated 130 m northeast to quiet lawn spot with loose soil and morning light.",
        leafCondition: "leafless_normal",
        visibleDamage: true,
        visibleDamageNote: "Small pruned root ends during relocation; staked with double ties.",
        soilCondition: "mulched",
        notes: "Transplanted safely during dormancy before walkway renovation. Coordinates updated.",
        illustration: "/illustrations/sapling.svg",
        caption: "Demo illustration: Replanted with double stakes",
      },
      {
        date: "2026-11-26",
        authorCode: "ADM-0003",
        survivalStatus: "transplanted",
        heightM: 3.1,
        crownHeightM: 1.5,
        crownWidthM: 1.7,
        trunkCircumferenceCm: 13.4,
        latOffset: 0.0008,
        lngOffset: 0.0012,
        areaDescription: "Relocated spot on quiet east lawn near irrigation tap.",
        leafCondition: "leafless_normal",
        soilCondition: "mulched",
        notes: "Survived its first summer in the new spot! Good leaf buds forming for spring.",
        illustration: "/illustrations/mulberry.svg",
        caption: "Demo illustration: One year after relocation",
      },
    ],
  },
  // 10. Healthy mulberry in East Grove
  {
    speciesCode: "MORALB",
    plantedAt: "2025-04-05",
    parkZone: "East Grove",
    lat: 41.3049,
    lng: 69.2406,
    areaDescription: "Park edge with light shade from older trees.",
    plantingMethod: "bare_root",
    irrigationMethod: "aryk_channel",
    createdByCode: "ADM-0003",
    updates: [
      {
        date: "2025-07-12",
        authorCode: "ADM-0003",
        survivalStatus: "alive",
        heightM: 1.7,
        crownHeightM: 0.8,
        crownWidthM: 0.8,
        trunkCircumferenceCm: 6.8,
        leafCondition: "healthy",
        soilCondition: "healthy_moist",
        notes: "Good water access from side aryk branch.",
        illustration: "/illustrations/sapling.svg",
        caption: "Demo illustration: Summer check",
      },
      {
        date: "2026-11-22",
        authorCode: "ADM-0002",
        survivalStatus: "alive",
        heightM: 2.5,
        crownHeightM: 1.3,
        crownWidthM: 1.5,
        trunkCircumferenceCm: 10.2,
        leafCondition: "leafless_normal",
        soilCondition: "healthy_moist",
        notes: "Healthy growth, straight central leader.",
        illustration: "/illustrations/mulberry.svg",
        caption: "Demo illustration: Autumn check",
      },
    ],
  },
  // 11. Healthy Sogdian ash
  {
    speciesCode: "FRASOG",
    plantedAt: "2023-04-02",
    parkZone: "North Meadow",
    lat: 41.3065,
    lng: 69.2374,
    areaDescription: "Open grassy meadow sloping gently toward the central canal.",
    plantingMethod: "nursery_sapling",
    irrigationMethod: "aryk_channel",
    createdByCode: "ADM-0001",
    updates: [
      {
        date: "2024-05-05",
        authorCode: "ADM-0001",
        survivalStatus: "alive",
        heightM: 3.0,
        crownHeightM: 1.6,
        crownWidthM: 1.4,
        trunkCircumferenceCm: 12.2,
        leafCondition: "healthy",
        soilCondition: "healthy_moist",
        notes: "Strong upright shape, native species showing zero leaf scorch.",
        illustration: "/illustrations/ash.svg",
        caption: "Demo illustration: Spring foliage",
      },
      {
        date: "2025-07-26",
        authorCode: "ADM-0004",
        survivalStatus: "alive",
        heightM: 4.3,
        crownHeightM: 2.5,
        crownWidthM: 2.2,
        trunkCircumferenceCm: 18.0,
        leafCondition: "healthy",
        soilCondition: "mulched",
        notes: "Handled 40°C week smoothly.",
        illustration: "/illustrations/ash.svg",
        caption: "Demo illustration: Peak summer",
      },
      {
        date: "2026-12-05",
        authorCode: "ADM-0002",
        survivalStatus: "alive",
        heightM: 5.2,
        crownHeightM: 3.0,
        crownWidthM: 2.8,
        trunkCircumferenceCm: 22.8,
        leafCondition: "leafless_normal",
        soilCondition: "mulched",
        notes: "Bark healthy with no cracks or borer holes.",
        illustration: "/illustrations/ash.svg",
        caption: "Demo illustration: Winter check",
      },
    ],
  },
  // 12. Fair Sogdian ash (bare-root, dry soil)
  {
    speciesCode: "FRASOG",
    plantedAt: "2024-11-16",
    parkZone: "Student Micro-Forest",
    lat: 41.3054,
    lng: 69.2342,
    areaDescription: "Outer edge of micro-forest facing west afternoon sun.",
    plantingMethod: "micro_forest",
    irrigationMethod: "hand_watering",
    createdByCode: "ADM-0002",
    updates: [
      {
        date: "2025-05-11",
        authorCode: "ADM-0002",
        survivalStatus: "alive",
        heightM: 1.9,
        crownHeightM: 0.9,
        crownWidthM: 0.8,
        trunkCircumferenceCm: 7.1,
        leafCondition: "healthy",
        soilCondition: "mulched",
        notes: "Good spring flush.",
        illustration: "/illustrations/sapling.svg",
        caption: "Demo illustration: First spring",
      },
      {
        date: "2026-11-20",
        authorCode: "ADM-0003",
        survivalStatus: "alive",
        heightM: 2.7,
        crownHeightM: 1.4,
        crownWidthM: 1.3,
        trunkCircumferenceCm: 10.9,
        leafCondition: "leafless_normal",
        soilCondition: "dry_cracked",
        waterStress: true,
        waterStressNote: "Late-autumn soil very dry; outer mulch blew away.",
        notes: "Replenished mulch ring; add to spring drip-line extension.",
        illustration: "/illustrations/ash.svg",
        caption: "Demo illustration: Needs fresh mulch",
      },
    ],
  },
  // 13. DEAD Sogdian ash (explicitly requested: 1 dead!)
  {
    speciesCode: "FRASOG",
    plantedAt: "2024-03-30",
    parkZone: "Dry Ridge Path",
    lat: 41.3025,
    lng: 69.2342,
    areaDescription: "Raised dry slope far from aryk channels; rain-only trial plot.",
    plantingMethod: "bare_root",
    irrigationMethod: "rain_only",
    createdByCode: "ADM-0001",
    updates: [
      {
        date: "2024-06-22",
        authorCode: "ADM-0001",
        survivalStatus: "alive",
        heightM: 1.6,
        crownHeightM: 0.6,
        crownWidthM: 0.5,
        trunkCircumferenceCm: 5.9,
        leafCondition: "many_damaged",
        soilCondition: "dry_cracked",
        waterStress: true,
        waterStressNote: "Severe wilting after three weeks without rain.",
        notes: "Rain-only plot is too harsh for first-year bare-root saplings in Tashkent.",
        illustration: "/illustrations/attention.svg",
        caption: "Demo illustration: Severe drought stress",
      },
      {
        date: "2025-04-19",
        authorCode: "ADM-0002",
        survivalStatus: "dead",
        heightM: 1.6,
        crownHeightM: 0.0,
        crownWidthM: 0.0,
        trunkCircumferenceCm: 5.9,
        leafCondition: "leafless_abnormal",
        dieback: "over_50",
        soilCondition: "dry_cracked",
        waterStress: true,
        notes: "No spring leaf buds; scratch test confirmed dry brown cambium. Kept as a lesson on summer irrigation.",
        illustration: "/illustrations/stump.svg",
        caption: "Demo illustration: Recorded loss for project learning",
      },
    ],
  },
  // 14. Healthy Caucasian hackberry
  {
    speciesCode: "CELCAU",
    plantedAt: "2023-11-04",
    parkZone: "South-East Trail",
    lat: 41.3029,
    lng: 69.2391,
    areaDescription: "Warm open path with sandy loam soil and light morning irrigation.",
    plantingMethod: "nursery_sapling",
    irrigationMethod: "drip",
    createdByCode: "ADM-0002",
    updates: [
      {
        date: "2024-05-14",
        authorCode: "ADM-0002",
        survivalStatus: "alive",
        heightM: 2.2,
        crownHeightM: 1.1,
        crownWidthM: 1.3,
        trunkCircumferenceCm: 9.2,
        leafCondition: "healthy",
        soilCondition: "healthy_moist",
        notes: "Hackberry adapted very quickly to Tashkent sun.",
        illustration: "/illustrations/hackberry.svg",
        caption: "Demo illustration: Establishing well",
      },
      {
        date: "2025-08-22",
        authorCode: "ADM-0003",
        survivalStatus: "alive",
        heightM: 3.3,
        crownHeightM: 1.8,
        crownWidthM: 2.2,
        trunkCircumferenceCm: 14.7,
        leafCondition: "healthy",
        soilCondition: "mulched",
        notes: "Small berries attracting sparrows; zero drought signs.",
        illustration: "/illustrations/hackberry.svg",
        caption: "Demo illustration: Late-summer berries",
      },
      {
        date: "2026-12-06",
        authorCode: "ADM-0004",
        survivalStatus: "alive",
        heightM: 4.1,
        crownHeightM: 2.4,
        crownWidthM: 2.9,
        trunkCircumferenceCm: 19.3,
        leafCondition: "leafless_normal",
        soilCondition: "mulched",
        notes: "Strong branch angles and healthy bark.",
        illustration: "/illustrations/hackberry.svg",
        caption: "Demo illustration: Winter inspection",
      },
    ],
  },
  // 15. Fair Caucasian hackberry (minor compacted soil)
  {
    speciesCode: "CELCAU",
    plantedAt: "2025-04-12",
    parkZone: "Picnic Meadow",
    lat: 41.3033,
    lng: 69.2356,
    areaDescription: "Open lawn used for weekend picnics; soil slightly firm.",
    plantingMethod: "bare_root",
    irrigationMethod: "hand_watering",
    createdByCode: "ADM-0003",
    updates: [
      {
        date: "2025-07-05",
        authorCode: "ADM-0003",
        survivalStatus: "alive",
        heightM: 1.6,
        crownHeightM: 0.7,
        crownWidthM: 0.8,
        trunkCircumferenceCm: 6.2,
        leafCondition: "healthy",
        soilCondition: "compacted",
        notes: "Light compaction around stake circle.",
        illustration: "/illustrations/sapling.svg",
        caption: "Demo illustration: First summer",
      },
      {
        date: "2026-11-16",
        authorCode: "ADM-0004",
        survivalStatus: "alive",
        heightM: 2.3,
        crownHeightM: 1.1,
        crownWidthM: 1.2,
        trunkCircumferenceCm: 9.0,
        leafCondition: "leafless_normal",
        soilCondition: "compacted",
        visibleDamage: false,
        notes: "Loosened top 5 cm of soil carefully outside root ball and added compost.",
        illustration: "/illustrations/hackberry.svg",
        caption: "Demo illustration: Soil aeration check",
      },
    ],
  },
  // 16. Healthy micro-forest hackberry
  {
    speciesCode: "CELCAU",
    plantedAt: "2024-11-10",
    parkZone: "Student Micro-Forest",
    lat: 41.3049,
    lng: 69.2351,
    areaDescription: "Interior edge of micro-forest protected from wind.",
    plantingMethod: "micro_forest",
    irrigationMethod: "drip",
    createdByCode: "ADM-0001",
    updates: [
      {
        date: "2025-06-08",
        authorCode: "ADM-0004",
        survivalStatus: "alive",
        heightM: 1.8,
        crownHeightM: 0.9,
        crownWidthM: 1.0,
        trunkCircumferenceCm: 7.3,
        leafCondition: "healthy",
        soilCondition: "mulched",
        notes: "Dense mulch keeping weeds low.",
        illustration: "/illustrations/sapling.svg",
        caption: "Demo illustration: Micro-forest growth",
      },
      {
        date: "2026-12-08",
        authorCode: "ADM-0003",
        survivalStatus: "alive",
        heightM: 2.9,
        crownHeightM: 1.6,
        crownWidthM: 1.8,
        trunkCircumferenceCm: 12.2,
        leafCondition: "leafless_normal",
        soilCondition: "mulched",
        notes: "Very promising dryland native species.",
        illustration: "/illustrations/hackberry.svg",
        caption: "Demo illustration: Year 2 check",
      },
    ],
  },
  // 17. Healthy Zeravshan juniper (evergreen!)
  {
    speciesCode: "JUNSER",
    plantedAt: "2023-10-20",
    parkZone: "Juniper Ridge",
    lat: 41.3063,
    lng: 69.2392,
    areaDescription: "Slightly raised sunny mound with well-drained gravel-loam soil.",
    plantingMethod: "nursery_sapling",
    irrigationMethod: "drip",
    createdByCode: "ADM-0001",
    updates: [
      {
        date: "2024-04-28",
        authorCode: "ADM-0001",
        survivalStatus: "alive",
        heightM: 1.5,
        crownHeightM: 1.2,
        crownWidthM: 0.8,
        trunkCircumferenceCm: 8.4,
        leafCondition: "healthy",
        soilCondition: "healthy_moist",
        notes: "Fresh blue-green tips appearing on all tiers.",
        illustration: "/illustrations/juniper.svg",
        caption: "Demo illustration: Spring needle flush",
      },
      {
        date: "2025-10-05",
        authorCode: "ADM-0002",
        survivalStatus: "alive",
        heightM: 2.1,
        crownHeightM: 1.7,
        crownWidthM: 1.1,
        trunkCircumferenceCm: 11.9,
        leafCondition: "healthy",
        soilCondition: "mulched",
        notes: "Slow steady native growth; minimal water required.",
        illustration: "/illustrations/juniper.svg",
        caption: "Demo illustration: Autumn evergreen",
      },
      {
        date: "2026-12-09",
        authorCode: "ADM-0001",
        survivalStatus: "alive",
        heightM: 2.6,
        crownHeightM: 2.2,
        crownWidthM: 1.4,
        trunkCircumferenceCm: 14.5,
        leafCondition: "healthy",
        soilCondition: "mulched",
        notes: "Vibrant winter color providing year-round windbreak.",
        illustration: "/illustrations/juniper.svg",
        caption: "Demo illustration: Winter evergreen check",
      },
    ],
  },
  // 18. CRITICAL Zeravshan juniper (pests + heavy dieback + water stress!)
  {
    speciesCode: "JUNSER",
    plantedAt: "2024-04-14",
    parkZone: "South-West Wall",
    lat: 41.3027,
    lng: 69.2329,
    areaDescription: "Hot reflected heat spot beside concrete fence; drainage looks poor.",
    plantingMethod: "nursery_sapling",
    irrigationMethod: "rain_only",
    createdByCode: "ADM-0002",
    updates: [
      {
        date: "2024-09-18",
        authorCode: "ADM-0002",
        survivalStatus: "alive",
        heightM: 1.4,
        crownHeightM: 1.1,
        crownWidthM: 0.7,
        trunkCircumferenceCm: 7.2,
        leafCondition: "some_yellow_spotted",
        soilCondition: "dry_cracked",
        waterStress: true,
        waterStressNote: "Lower needles browning slightly after hot August.",
        notes: "Fence reflects heat all afternoon; consider adding drip line.",
        illustration: "/illustrations/juniper.svg",
        caption: "Demo illustration: Early needle browning",
      },
      {
        date: "2026-11-30",
        authorCode: "ADM-0003",
        survivalStatus: "alive",
        heightM: 1.4,
        crownHeightM: 0.9,
        crownWidthM: 0.6,
        trunkCircumferenceCm: 7.4,
        leafCondition: "many_damaged",
        diseaseOrPests: true,
        diseaseOrPestsNote: "Fine webbing and yellowing consistent with spider mites / scale.",
        dieback: "over_50",
        soilCondition: "paved_close",
        waterStress: true,
        waterStressNote: "Dry soil and heavy heat reflection from concrete wall.",
        notes: "Urgent intervention needed: wash foliage, consult park arborist, and water weekly.",
        illustration: "/illustrations/attention.svg",
        caption: "Demo illustration: Urgent mite/drought stress",
      },
    ],
  },
  // 19. Poor / overdue Caucasian hackberry (last check > 60 days ago, pests)
  {
    speciesCode: "CELCAU",
    plantedAt: "2024-03-24",
    parkZone: "Canal Terrace",
    lat: 41.3041,
    lng: 69.2371,
    areaDescription: "Narrow grassy terrace above concrete canal embankment.",
    plantingMethod: "bare_root",
    irrigationMethod: "hand_watering",
    createdByCode: "ADM-0003",
    updates: [
      {
        date: "2025-05-19",
        authorCode: "ADM-0003",
        survivalStatus: "alive",
        heightM: 2.0,
        crownHeightM: 0.9,
        crownWidthM: 1.0,
        trunkCircumferenceCm: 7.9,
        leafCondition: "some_yellow_spotted",
        soilCondition: "eroded",
        notes: "Rain runoff washed away part of the soil basin.",
        illustration: "/illustrations/hackberry.svg",
        caption: "Demo illustration: Basin erosion",
      },
      {
        date: "2026-09-02",
        authorCode: "ADM-0004",
        survivalStatus: "alive",
        heightM: 2.4,
        crownHeightM: 1.1,
        crownWidthM: 1.1,
        trunkCircumferenceCm: 8.8,
        leafCondition: "many_damaged",
        diseaseOrPests: true,
        diseaseOrPestsNote: "Leaf galls and aphid honeydew noticed on underside of leaves.",
        dieback: "under_25",
        soilCondition: "eroded",
        waterStress: true,
        waterStressNote: "Exposed shallow roots drying out.",
        notes: "Needs soil berm rebuilt and follow-up check (now overdue > 60 days).",
        illustration: "/illustrations/attention.svg",
        caption: "Demo illustration: Needs berm and pest check",
      },
    ],
  },
  // 20. Healthy Zeravshan juniper planted in 2025
  {
    speciesCode: "JUNSER",
    plantedAt: "2025-10-18",
    parkZone: "Juniper Ridge",
    lat: 41.3066,
    lng: 69.2397,
    areaDescription: "Sunny gravel-mulched ridge next to older juniper #17.",
    plantingMethod: "nursery_sapling",
    irrigationMethod: "drip",
    createdByCode: "ADM-0004",
    updates: [
      {
        date: "2025-11-28",
        authorCode: "ADM-0004",
        survivalStatus: "alive",
        heightM: 1.1,
        crownHeightM: 0.9,
        crownWidthM: 0.6,
        trunkCircumferenceCm: 5.5,
        leafCondition: "healthy",
        soilCondition: "mulched",
        notes: "Planted during autumn evergreen action; root ball seated cleanly.",
        illustration: "/illustrations/sapling.svg",
        caption: "Demo illustration: Autumn planting",
      },
      {
        date: "2026-12-10",
        authorCode: "ADM-0002",
        survivalStatus: "alive",
        heightM: 1.4,
        crownHeightM: 1.2,
        crownWidthM: 0.8,
        trunkCircumferenceCm: 6.9,
        leafCondition: "healthy",
        soilCondition: "mulched",
        notes: "Strong green winter needles and firm root hold.",
        illustration: "/illustrations/juniper.svg",
        caption: "Demo illustration: One-year evergreen check",
      },
    ],
  },
];

async function main() {
  console.log("Seeding Rooted demo database...");

  // 1. Seed species
  const speciesByCode = new Map<string, number>();
  for (const sp of SPECIES_DATA) {
    const saved = await prisma.species.upsert({
      where: { code: sp.code },
      update: {
        scientificName: sp.scientificName,
        commonName: sp.commonName,
        localName: sp.localName,
        description: sp.description,
      },
      create: sp,
    });
    speciesByCode.set(sp.code, saved.id);
  }

  // 2. Seed one demo admin per role
  // On the public site set ADMIN_PASSWORD in the hosting settings; locally the demo password is used.
  const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || "Rooted2026!", 10);
  const demoAdmins = [
    {
      adminCode: "ADM-0001",
      fullName: "Malika Karimova",
      email: "malika.demo@rooted.local",
      role: "coordinator",
    },
    {
      adminCode: "ADM-0002",
      fullName: "Rustambek Alimov",
      email: "rustambek.demo@rooted.local",
      role: "local_leader",
    },
    {
      adminCode: "ADM-0003",
      fullName: "Diyora Toshmatova",
      email: "diyora.demo@rooted.local",
      role: "participant",
    },
    {
      adminCode: "ADM-0004",
      fullName: "Bekzod Nematov",
      email: "bekzod.demo@rooted.local",
      role: "volunteer",
    },
  ];

  const adminByCode = new Map<string, number>();
  for (const adm of demoAdmins) {
    const saved = await prisma.admin.upsert({
      where: { adminCode: adm.adminCode },
      update: {
        fullName: adm.fullName,
        role: adm.role,
        isActive: true,
        passwordHash,
      },
      create: {
        ...adm,
        passwordHash,
        isActive: true,
      },
    });
    adminByCode.set(adm.adminCode, saved.id);
  }

  // 3. Seed trees & updates (only if empty to stay idempotent)
  const existingTrees = await prisma.tree.count();
  if (existingTrees === 0) {
    const sequenceCounts = new Map<string, number>();

    for (const spec of TREE_SPECS) {
      const speciesId = speciesByCode.get(spec.speciesCode)!;
      const createdById = adminByCode.get(spec.createdByCode)!;
      const plantedAt = new Date(`${spec.plantedAt}T09:00:00Z`);
      const year = plantedAt.getUTCFullYear();
      const prefix = `${spec.speciesCode}-${year}`;
      const nextNum = (sequenceCounts.get(prefix) ?? 0) + 1;
      sequenceCounts.set(prefix, nextNum);
      const treeCode = `${prefix}-${String(nextNum).padStart(4, "0")}`;

      const tree = await prisma.tree.create({
        data: {
          treeCode,
          speciesId,
          plantedAt,
          parkZone: spec.parkZone,
          createdById,
        },
      });

      for (const u of spec.updates) {
        const recordedAt = new Date(`${u.date}T10:00:00Z`);
        const dieback = u.dieback ?? "none";
        const diseaseOrPests = u.diseaseOrPests ?? false;
        const visibleDamage = u.visibleDamage ?? false;
        const waterStress = u.waterStress ?? false;

        const { suggested } = suggestOverallHealth({
          survivalStatus: u.survivalStatus,
          leafCondition: u.leafCondition,
          diseaseOrPests,
          visibleDamage,
          dieback,
          soilCondition: u.soilCondition,
          waterStress,
        });

        await prisma.treeUpdate.create({
          data: {
            treeId: tree.id,
            authorId: adminByCode.get(u.authorCode)!,
            recordedAt,
            speciesId,
            survivalStatus: u.survivalStatus,
            plantedAt,
            ageYears: calculateAgeYears(plantedAt, recordedAt),
            heightM: u.heightM,
            latitude: spec.lat + (u.latOffset ?? 0),
            longitude: spec.lng + (u.lngOffset ?? 0),
            areaDescription: u.areaDescription ?? spec.areaDescription,
            plantingMethod: u.plantingMethod ?? spec.plantingMethod,
            irrigationMethod: u.irrigationMethod ?? spec.irrigationMethod,
            crownHeightM: u.crownHeightM,
            crownWidthM: u.crownWidthM,
            trunkCircumferenceCm: u.trunkCircumferenceCm,
            leafCondition: u.leafCondition,
            diseaseOrPests,
            diseaseOrPestsNote: u.diseaseOrPestsNote ?? null,
            visibleDamage,
            visibleDamageNote: u.visibleDamageNote ?? null,
            dieback,
            soilCondition: u.soilCondition,
            waterStress,
            waterStressNote: u.waterStressNote ?? null,
            suggestedHealth: suggested,
            overallHealth: u.overallHealthOverride ?? suggested,
            notes: u.notes,
            photos: {
              create: [
                {
                  url: u.illustration,
                  storageName: null,
                  caption: u.caption,
                  mimeType: "image/svg+xml",
                  sizeBytes: 0,
                  isDemo: true,
                },
              ],
            },
          },
        });
      }
    }

    // Store sequence counters so future trees never collide or reuse numbers
    for (const [prefix, lastNumber] of sequenceCounts.entries()) {
      await prisma.treeSequence.upsert({
        where: { prefix },
        update: { lastNumber },
        create: { prefix, lastNumber },
      });
    }
    console.log(`Seeded ${TREE_SPECS.length} demo trees.`);
  } else {
    console.log(`Skipped trees (${existingTrees} already present).`);
  }

  // 4. Seed 3 demo volunteer applications (only if empty)
  const existingApps = await prisma.volunteerApplication.count();
  if (existingApps === 0) {
    await prisma.volunteerApplication.createMany({
      data: [
        {
          fullName: "Aziza Rakhimova [DEMO]",
          phone: "+998 90 000 01 01",
          email: "aziza.demo@example.invalid",
          ageGroup: "16–18 (high school)",
          district: "Yunusabad",
          availability: "Weekend mornings",
          motivation:
            "I walk past dry young trees near my school every morning and want to learn how to care for them properly.",
          experience: "Helped plant flowers at our school eco-club last spring.",
          consent: true,
          status: "new",
        },
        {
          fullName: "Sardorbek Usmonov [DEMO]",
          phone: "+998 93 000 02 02",
          email: "sardor.demo@example.invalid",
          ageGroup: "19–25 (university / young adult)",
          district: "Mirzo Ulugbek",
          availability: "Flexible / depends on school schedule",
          motivation:
            "Studying biology and interested in urban heat islands and Tashkent native tree species.",
          experience: "Comfortable mapping GPS points on a phone.",
          consent: true,
          status: "contacted",
          adminNotes: "Messaged via email about Saturday morning Milliy Bog' check-up.",
        },
        {
          fullName: "Kamola Saidova [DEMO]",
          phone: "+998 97 000 03 03",
          email: "kamola.demo@example.invalid",
          ageGroup: "26–40",
          district: "Chilonzor",
          availability: "Weekend mornings",
          motivation:
            "Want to volunteer with my younger brother and bring more lasting shade to our neighborhood parks.",
          experience: "",
          consent: true,
          status: "accepted",
          adminNotes: "Confirmed for next tree tagging and watering shift.",
        },
      ],
    });
    console.log("Seeded 3 demo volunteer applications.");
  } else {
    console.log(`Skipped volunteer apps (${existingApps} already present).`);
  }

  // 5. Seed 3 demo public reports (as if neighbors scanned QR tags)
  const existingReports = await prisma.treeReport.count();
  if (existingReports === 0) {
    const someTrees = await prisma.tree.findMany({ orderBy: { id: "asc" }, take: 6 });
    if (someTrees.length >= 3) {
      await prisma.treeReport.createMany({
        data: [
          {
            treeId: someTrees[1].id,
            issue: "needs_water",
            note: "[DEMO] Leaves are drooping and the soil around the trunk is completely dry.",
            status: "open",
          },
          {
            treeId: someTrees[3].id,
            issue: "tag_missing",
            note: "[DEMO] The QR tag is hanging by one wire and will fall off soon.",
            status: "open",
          },
          {
            treeId: someTrees[5 % someTrees.length].id,
            issue: "damaged",
            note: "[DEMO] A lower branch was broken, probably by a ball.",
            status: "resolved",
            resolvedAt: new Date(),
          },
        ],
      });
      console.log("Seeded 3 demo public reports.");
    }
  }

  console.log(process.env.ADMIN_PASSWORD ? "Done! Admin logins use the ADMIN_PASSWORD value." : "Done! Demo admin logins all use password: Rooted2026!");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
