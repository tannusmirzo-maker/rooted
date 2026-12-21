/**
 * Central content file for the Rooted public website.
 *
 * Edit this single file to update text, project history, contact placeholders,
 * and dropdown options without touching any React components.
 *
 * Every placeholder or sample figure is clearly marked with `[EXAMPLE]` or
 * square brackets like `[EMAIL]` so the team can replace them with real data.
 */

export const siteContent = {
  brand: {
    name: "Rooted",
    teamName: "Frozen Horse House",
    city: "Tashkent, Uzbekistan",
    tagline: "Every planted tree deserves a name, a record, and care over time.",
    oneLineMission:
      "We register, map, and monitor young and restored trees in Tashkent so every sapling gets a real chance to grow into shade for future generations.",
    inspirationNote:
      "Inspired by Uzbekistan's tree passport initiative — adapted by students for hands-on local care.",
    description:
      "See the species, age and latest check-up of every tree Frozen Horse House has planted in Tashkent.",
  },

  home: {
    title: "A passport for every tree we plant in Tashkent",
    intro:
      "Scan the tag on a tree to see its species, its age and how it was doing at the last check-up.",
    primaryCta: "Open the map",
    secondaryCta: "Volunteer",
    pictureCredit: "This is Amir Temur Square from above, drawn from the real trees mapped in",
    stepsHeading: "How a passport works",
    steps: {
      tag: {
        title: "Tagged on planting day",
        description: "The tree gets a permanent ID and a QR tag that opens its public page.",
      },
      check: {
        title: "Measured every season",
        description: "Volunteers record height, trunk, leaves, soil and water stress from a phone.",
      },
      flag: {
        title: "Flagged when it struggles",
        description: "Poor health or a missed check-up tells the team which tree to visit first.",
      },
    },
    speciesHeading: "What we plant",
    volunteerTitle: "Help look after them",
    volunteerText:
      "You don't need to know anything about trees to join, we'll show you how to measure one and check its health in about 10 minutes.",
  },

  about: {
    pageTitle: "About Frozen Horse House",
    intro:
      "[EXAMPLE] Frozen Horse House is a student-led environmental group based in Tashkent, Uzbekistan. We started Rooted after noticing that planting saplings is only half the story — without follow-up watering and monitoring, many young city trees struggle during their first two summers.",
    disclaimer:
      "All story paragraphs and past-project figures on this page are clearly marked [EXAMPLE] placeholders. Replace them in src/content/siteContent.ts with your team's real facts.",
    missionTitle: "Our mission & goals",
    goals: [
      {
        title: "Monitor survival, not just planting",
        description:
          "[EXAMPLE] Track every planted sapling for at least 3 years so our team measures real living canopy, not just holes dug on planting day.",
      },
      {
        title: "Learn what works in Tashkent's climate",
        description:
          "[EXAMPLE] Compare native and shade-tolerant species, planting methods, and irrigation types (aryk channels, drip lines, hand watering) using real field data.",
      },
      {
        title: "Make tree care open to neighbors",
        description:
          "[EXAMPLE] Give anyone walking past a tagged tree a simple QR passport page to see what species it is, when it was planted, and how it is doing.",
      },
    ],
    futurePlansTitle: "Plans for the future",
    futurePlans: [
      "[EXAMPLE] Expand monitoring from 1 demo park to 3 school yards and neighborhood mahallas across Tashkent.",
      "[EXAMPLE] Test summer mulching vs. unmulched basins on young chinar and mulberry saplings to reduce water loss.",
      "[EXAMPLE] Print durable QR tags in Uzbek, Russian, and English so more local residents can read tree passports.",
      "[EXAMPLE] Share anonymized seasonal survival reports with local eco-clubs and city greening volunteers.",
    ],
    pastProjectsTitle: "Projects we already completed",
    pastProjects: [
      {
        period: "[EXAMPLE] Autumn 2024",
        title: "[EXAMPLE] School Yard Shade Belt",
        location: "[EXAMPLE] Chilonzor District, Tashkent",
        treesPlanted: "[EXAMPLE] 18 saplings",
        notes:
          "[EXAMPLE] First student trial planting with handwritten paper checklists that later inspired the Rooted web app.",
      },
      {
        period: "[EXAMPLE] Spring 2025",
        title: "[EXAMPLE] Aryk Bank Restoration Pilot",
        location: "[EXAMPLE] Milliy Bog' perimeter path",
        treesPlanted: "[EXAMPLE] 24 trees restored & tagged",
        notes:
          "[EXAMPLE] Mapped existing young ash, mulberry, and hackberry trees and tested summer hand-watering schedules.",
      },
      {
        period: "[EXAMPLE] Autumn 2025",
        title: "[EXAMPLE] Park Micro-Forest Workshop",
        location: "[EXAMPLE] Yakkasaroy District, Tashkent",
        treesPlanted: "[EXAMPLE] 15 native seedlings",
        notes:
          "[EXAMPLE] Invited 30 students and neighbors to practice trunk circumference, crown width, and drought-stress checks.",
      },
    ],
    noteOnData:
      "Note: The 20 trees currently shown on the interactive map are demo records inside Alisher Navoi National Park (Milliy Bog') for classroom presentation.",
  },

  map: {
    pageTitle: "Interactive Tree Map",
    intro:
      "Centered on Alisher Navoi National Park (Milliy Bog') in Tashkent. Every marker shows both a color and a text letter so status is clear without relying on color alone.",
    center: {
      lat: 41.3046,
      lng: 69.2368,
      zoom: 16,
    },
  },

  volunteer: {
    pageTitle: "Join Our Planting & Care Team",
    intro:
      "We organize weekend planting mornings, summer watering rounds, and tree check-up walks in Tashkent. Fill out this form and our coordinator will get in touch.",
    privacyNote:
      "Privacy promise: Your name, phone number, and email are only visible to logged-in Rooted admins. They never appear on the public website.",
    thankYouTitle: "Thank you for raising your hand!",
    thankYouBody:
      "We saved your volunteer application. A coordinator from Frozen Horse House will reach out using the contact details you shared before our next park action.",
    ageGroups: [
      "Under 16 (with parent/teacher)",
      "16–18 (high school)",
      "19–25 (university / young adult)",
      "26–40",
      "41+",
    ],
    districts: [
      "Almazar",
      "Bektemir",
      "Chilonzor",
      "Mirabad",
      "Mirzo Ulugbek",
      "Sergeli",
      "Shaykhontohur",
      "Uchtepa",
      "Yakkasaroy",
      "Yangihayot",
      "Yashnobod",
      "Yunusabad",
      "Outside Tashkent",
    ],
    availabilityOptions: [
      "Weekend mornings",
      "Weekend afternoons",
      "Weekday afternoons",
      "Flexible / depends on school schedule",
      "One-time planting events only",
    ],
  },

  contact: {
    pageTitle: "Contact Frozen Horse House",
    intro:
      "Questions about a tagged tree, school partnerships, or volunteering? Reach out using the placeholders below (replace them in src/content/siteContent.ts).",
    email: "[EMAIL]",
    phone: "[PHONE]",
    telegram: "[TELEGRAM_LINK]",
    instagram: "[INSTAGRAM_HANDLE]",
    address: "[EXAMPLE] Tashkent, Uzbekistan — Alisher Navoi National Park (Milliy Bog') field site",
    officeHours: "[EXAMPLE] Student team replies usually within 2–3 days after classes.",
    safetyTip:
      "Notice a damaged tree tag, illegal pruning, or severe drought stress on a park tree? Send us the Tree ID (for example, PLAORI-2025-0001) and a quick photo.",
  },

  footer: {
    note: "This is a student project in Tashkent, and the trees and measurements shown are demo data.",
  },
} as const;
