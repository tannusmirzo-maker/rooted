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
    heroEyebrow: "Student Environmental Project · Frozen Horse House",
    heroTitle: "Give every tree a passport so it grows up safe.",
    heroDescription:
      "Rooted tracks every tree our student team plants or restores in Tashkent. Each tree gets a unique ID, a QR tag, and a living health record updated by volunteers standing right beside it.",
    primaryCta: "Explore the Tree Map",
    secondaryCta: "Join as a Volunteer",
    stepsHeading: "What is a tree passport?",
    stepsSubheading:
      "Just like a passport keeps track of a person's journey, a tree passport helps our community protect urban trees through hot summers, drought, and city growth.",
    steps: [
      {
        number: "01",
        title: "Register & tag",
        description:
          "When we plant or restore a tree, it receives a permanent ID such as PLAORI-2025-0007 and a weather-proof QR tag linking straight to its public page.",
      },
      {
        number: "02",
        title: "Check in over time",
        description:
          "Volunteers return each season to record height, trunk circumference, watering, soil, and a simple leaf health checklist right from a phone.",
      },
      {
        number: "03",
        title: "Spot risks early",
        description:
          "Our map and analysis highlight trees showing drought stress, pests, or overdue check-ups so the team can act before a tree is lost.",
      },
    ],
    statsHeading: "The project in numbers",
    statsNote: "Calculated live from our database of registered tree passports.",
    progressHeading: "Project progress over time",
    progressDescription:
      "Cumulative trees registered each month compared with how many of those trees are still alive today.",
    ctaBannerTitle: "Want to water, measure, or plant with us?",
    ctaBannerText:
      "No botany degree needed — we teach you how to use the measuring tape, read leaf stress, and log updates in 10 minutes.",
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
    note: "Built by students of Frozen Horse House · Demo data marked clearly for replacement.",
    publicPrivacyLine:
      "Public pages never display volunteer or admin personal information.",
  },
} as const;
