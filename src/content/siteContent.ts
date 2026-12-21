/**
 * Central content file for the Rooted public website.
 *
 * Edit this single file to update text, project history, contact placeholders,
 * and dropdown options without touching any React components.
 *
 * Sample text is flagged with `about.isSample`, which shows a notice on the
 * About page. Contact details are empty until the team fills them in.
 */

export const siteContent = {
  brand: {
    name: "Rooted",
    teamName: "Frozen Horse House",
    city: "Tashkent, Uzbekistan",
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
      "We're a student environmental group in Tashkent, and we started Rooted because a lot of young trees in the city dry out in their first two summers when nobody waters or checks on them.",
    /** Set to false once the goals, plans and projects below are the team's real ones. */
    isSample: true,
    sampleNote: "The story, plans and projects on this page are sample text until the team adds its own.",
    goalsTitle: "What we want to do",
    goals: [
      {
        title: "Count the trees that live",
        description: "Follow every sapling for at least three years after it's planted.",
      },
      {
        title: "Learn what works here",
        description:
          "Compare species, planting methods and watering (aryk channels, drip lines, by hand) using our own field data.",
      },
      {
        title: "Let neighbours in",
        description: "Anyone passing a tagged tree can see what it is and report a problem.",
      },
    ],
    plansTitle: "What's next",
    plans: [
      "Go from one park to three school yards and mahallas.",
      "Test mulched against bare basins on young chinar and mulberry.",
      "Print tags in Uzbek, Russian and English.",
      "Share seasonal survival reports with local eco-clubs.",
    ],
    projectsTitle: "So far",
    projects: [
      {
        period: "Autumn 2024",
        title: "School yard shade belt",
        location: "Chilonzor",
        result: "18 saplings",
        notes: "This was our first planting, and the paper checklists we used for it later turned into Rooted.",
      },
      {
        period: "Spring 2025",
        title: "Aryk bank restoration",
        location: "Milliy Bog'",
        result: "24 trees tagged",
        notes: "Mapped young ash, mulberry and hackberry, and tried out summer hand-watering.",
      },
      {
        period: "Autumn 2025",
        title: "Micro-forest workshop",
        location: "Yakkasaroy",
        result: "15 seedlings",
        notes: "30 students and neighbours practised measuring trees and spotting drought stress.",
      },
    ],
  },

  map: {
    pageTitle: "Tree map",
    center: {
      lat: 41.3046,
      lng: 69.2368,
      zoom: 16,
    },
  },

  volunteer: {
    pageTitle: "Volunteer with us",
    intro:
      "We plant on weekend mornings, water through the summer and check on the trees every season, so leave your details if you'd like to join and a coordinator will get in touch.",
    privacyNote: "Only the Rooted team can see what you send.",
    thankYouTitle: "Thank you, we've got it",
    thankYouBody: "A coordinator will contact you before the next planting or check-up day.",
    ageGroups: [
      "Under 16 (with parent/teacher)",
      "16 to 18 (high school)",
      "19 to 25 (university / young adult)",
      "26 to 40",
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
    pageTitle: "Contact",
    /**
     * Fill these in and the page turns them into links. Anything left empty
     * shows as "Not added yet".
     */
    email: "", // name@example.com
    phone: "", // +998 90 123 45 67
    telegram: "", // username, without @
    instagram: "", // username, without @
    site: "Alisher Navoi National Park (Milliy Bog'), Tashkent",
    reportTitle: "Is a tree in trouble?",
    reportText:
      "Scan its tag or find it on the map, then send a report from its page without making an account.",
  },

  footer: {
    note: "This is a student project in Tashkent, and the trees and measurements shown are demo data.",
  },
} as const;
