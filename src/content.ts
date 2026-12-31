/* Everything you will normally edit lives in this file.
   Empty text ("") or an empty list ([]) shows a tidy "coming soon" placeholder on the site.
   Picture paths start from the "public" folder: "/covers/siklo.webp" is public/covers/siklo.webp.
   Your editor underlines typos and missing fields, and "npm run build" stops if a picture is missing. */
import type { Award, Invite, Profile, Project, Role, SkillGroup } from "./lib/types";

export const PROFILE: Profile = {
  firstNames: "John Calvin",
  lastName: "Samson",
  headline: "Full-Stack Developer",
  intro: "Every good show starts backstage. That’s where you’ll find me, turning first ideas into finished web apps and games.",
  about: "Student, co-founder, leader and artist. I study computer science at Batangas State University as a DOST Merit Scholar, build websites for small businesses with Camyx Solutions, and create games for people to enjoy. I’ve represented a class of 41 and led a digital literacy program for more than 30 residents. Away from code, I play the piano and compose music.",
  location: "Silang, Cavite, Philippines",
  github: "https://github.com/notvyn",
  email: "johncalvinsamson@gmail.com",
  formLink: "https://formspree.io/f/maejljqj",   // where the request form sends to. Empty ("") opens the visitor's email app instead
  resume: "/resume.pdf",   // the PDF in public. Replace that file to update it
  logo: "e",       // "e" note, record and keys. The older ones: "a" monogram, "b" note, "c" string, "d" cursor
  opening: true,   // the opening animation (once per visit)
  cursor: true,    // the piano-key cursor (mouse users only)
};

/* One entry is one backstage pass. Four fit across the rail. */
export const EXPERIENCE: Role[] = [
  { role: "Co-founder", group: "Camyx Solutions", text: "Six of us build websites and booking systems for small businesses in Batangas. I manage projects, from requirements to handover.",
    photo: { src: "", caption: "" } },
  { role: "Student intern", group: "GoCrayons Digital Inc.", text: "My work immersion. I built my first game and learned the fundamentals of game development from senior developers.",
    photo: { src: "", caption: "" } },
  { role: "Class representative", group: "Three semesters", text: "I coordinated announcements and deadlines, and built KomSy3 so 41 students could check one calendar.",
    photo: { src: "", caption: "" } },
  { role: "Project lead", group: "TechTalk, 2026", text: "Our digital literacy program helped more than 30 residents of Soro-soro Ilaya, Batangas City.",
    photo: { src: "", caption: "" } }
];

/* One entry is one string. Tag each skill with the slugs of the projects that use it. */
export const SKILLS: SkillGroup[] = [
  { group: "Languages", items: [["Python", "komsy3"], ["TypeScript", "siklo"], ["Java", "roll-of-fate"], ["C++", "carthub"]] },
  { group: "Front end", items: [["React", "siklo"], ["React Native", "aerosense"], ["HTML and CSS", "kaagap", "komsy3"]] },
  { group: "Back end", items: [["Flask", "komsy3"], ["Cloudflare", "parol-studio"], ["PythonAnywhere", "komsy3"]] },
  { group: "Data", items: [["SQLAlchemy", "komsy3"], ["SQLite", "komsy3"], ["Dexie.js", "siklo"]] },
  { group: "Games and 3D", items: [["LibGDX", "roll-of-fate"], ["Godot", "dodge-bonnie"], ["Unity", "arlearn"], ["Three.js", "parol-studio"]] },
  { group: "Tools", items: [["Git", "roll-of-fate", "parol-studio", "aerosense", "kaagap", "carthub"], ["Vitest", "siklo"]] }
];

/* One entry is one record. The first one is on show when the page opens.
   slug      short name used in links: /projects/slug
   type      "Web apps" or "Games" (or a new word, which becomes a new filter)
   line      one short sentence for the shelf and the turntable
   summary   one or two sentences for the top of the project page
   status    optional, such as "Work in progress". Take the line out when the project is done
   shots     screenshots or .mp4 clips, 16:9. The first one plays in the turntable lid.
   parts     the sections of the project page; image is optional */
export const PROJECTS: Project[] = [
  {
    slug: "roll-of-fate", name: "Roll of Fate", type: "Games", color: "#4a2010",
    cover: "/covers/roll-of-fate.webp",
    line: "Snakes and Ladders with battles, items and choices.",
    summary: "A desktop game that adds battles, items and choices to a 100-tile Snakes and Ladders board.",
    role: "Project lead and documentation", team: "Three people",
    tools: ["Java", "LibGDX", "Git"],
    problem: "A dice roll decided almost everything. How could players influence the outcome?",
    did: "I led our three-person team and documented how turns, encounters and combat fit together.",
    shots: [
      { src: "/projects/roll-of-fate/battle.webp", alt: "A wild Forest Python blocks the path" },
      { src: "/projects/roll-of-fate/forest.webp", alt: "The Emerald Forest board" },
      { src: "/projects/roll-of-fate/shepherd.webp", alt: "The Pale Shepherd speaks to the player" },
      { src: "/projects/roll-of-fate/summit.webp", alt: "The Crimson Summit under a red moon" }
    ],
    parts: [
      { title: "The board", text: "A roll moves the player across a 100-tile board. I documented when a turn ends and when it passes to an encounter.", image: "/projects/roll-of-fate/forest.webp", alt: "The Emerald Forest board" },
      { title: "The Pale Shepherd", text: "It starts pursuing players after a delay that depends on party size. The rules describe when pursuit begins and whom it targets.", image: "/projects/roll-of-fate/shepherd.webp", alt: "The Pale Shepherd speaks to the player" },
      { title: "Two sets of cooldowns", text: "Heroes have separate cooldowns for board and combat skills. The distinction matters when a player enters a battle.", image: "/projects/roll-of-fate/summit.webp", alt: "The Crimson Summit under a red moon" }
    ],
    credits: "John Emmanuel Seda led programming. Dorothy Anne Domanico led design and asset development. I coordinated the project and documentation.",
    links: [["View the repository", "https://github.com/Slytherin-io/Snakes-and-Ladders-Roll-of-Fate"]]
  },
  {
    slug: "komsy3", name: "KomSy3", type: "Web apps", color: "#c9ab78",
    cover: "/covers/komsy3.webp",
    line: "One shared calendar for a class of 41.",
    summary: "A class management app that brings deadlines, announcements, schedules and notes together for 41 students.",
    role: "Developer", team: "Personal project",
    tools: ["Python", "Flask", "SQLAlchemy", "SQLite", "Bootstrap"],
    problem: "Announcements and deadlines kept getting buried in our class group chat.",
    did: "I built the original desktop planner, rebuilt it as a web app and deployed it on PythonAnywhere for my classmates.",
    shots: [
      { src: "/projects/komsy3/dashboard.webp", alt: "The dashboard with upcoming deadlines and the latest announcement" },
      { src: "/projects/komsy3/deadlines.webp", alt: "Deadlines colored by how soon they are due" },
      { src: "/projects/komsy3/announcements.webp", alt: "Class announcements with a count of who has seen them" },
      { src: "/projects/komsy3/wallpaper.webp", alt: "The generator that turns a schedule into a phone wallpaper" }
    ],   // these show made-up sample data
    parts: [
      { title: "Why move to the web?", text: "The original Tkinter planner only helped the person using that computer. My classmates needed to look up the same deadline from their own devices." },
      { title: "Linking the records", text: "I used Flask for browser requests and SQLAlchemy to connect deadlines to courses. The calendar and course pages can show the same record.", image: "/projects/komsy3/deadlines.webp", alt: "Deadlines colored by how soon they are due" },
      { title: "A timetable you already look at", text: "The wallpaper generator turns the class schedule into a phone lock screen, so nobody has to open the app to find the next room.", image: "/projects/komsy3/wallpaper.webp", alt: "The generator that turns a schedule into a phone wallpaper" },
      { title: "What changed", text: "Our class now has one place to look for updates. Officers can post and edit while everyone else reads. The application source is private." }
    ],
    credits: "", links: []   // ADD the live address when you are happy to share it
  },
  {
    slug: "parol-studio", name: "Parol Studio", type: "Web apps", color: "#7a1626",
    cover: "/covers/parol-studio.webp",
    line: "Make a Christmas lantern and send it home.",
    summary: "A free web app for designing a Filipino Christmas lantern in 3D and sending it as an animated greeting.",
    role: "Developer", team: "Personal project",
    tools: ["JavaScript", "Three.js", "Vite", "Cloudflare"],
    problem: "Parols in the windows are part of coming home for Christmas. How do you share that with family who are far away?",
    did: "I designed and built the app, from the 3D lanterns and drawing tools to the greeting editor and the links people share.",
    shots: [
      { src: "/projects/parol-studio/studio.webp", alt: "The studio with a glowing star parol and its color palettes" },
      { src: "/projects/parol-studio/draw.webp", alt: "Drawing a custom eight-pointed lantern outline" },
      { src: "/projects/parol-studio/greeting.webp", alt: "Timing the text of an animated Christmas greeting" },
      { src: "/projects/parol-studio/home.webp", alt: "Finished parols hanging outside a Filipino home at night" }
    ],
    parts: [
      { title: "Draw your own", text: "Start from a template or draw the outline yourself. Symmetry, mirroring and guides help a rough sketch become a balanced lantern.", image: "/projects/parol-studio/draw.webp", alt: "Drawing a custom eight-pointed lantern outline" },
      { title: "A greeting that moves", text: "Text and effects sit on a six-second timeline. The result can be saved as an image or a short vertical video.", image: "/projects/parol-studio/greeting.webp", alt: "Timing the text of an animated Christmas greeting" },
      { title: "Somewhere to hang it", text: "Finished parols can hang outside a 3D Filipino home. Visitors arrive by link and find a welcome letter.", image: "/projects/parol-studio/home.webp", alt: "Finished parols hanging outside a Filipino home at night" },
      { title: "Links that keep a secret", text: "Short links store an encrypted copy for 1, 7 or 30 days. The key stays in the link itself, so the server never receives it." },
      { title: "Built to stay free", text: "The app caps its own daily uploads to stay inside Cloudflare’s free plan. Full links hold the whole design and need no server." }
    ],
    credits: "", links: [["Visit Parol Studio", "https://parolstudio.pages.dev"]]
  },
  {
    slug: "siklo", name: "SIKLO", type: "Web apps", color: "#17402c",
    cover: "/covers/siklo.webp",
    line: "Expenses, budgets and savings in one offline app.",
    summary: "A money companion for students. It brings expenses, budgets and savings together and works offline.",
    role: "Developer", team: "Personal project",
    tools: ["React", "TypeScript", "Tailwind CSS", "Dexie.js", "Vitest"],
    problem: "A balance alone doesn’t tell a student what they can spend before their next allowance.",
    did: "I built the app, from the transaction and budget views to the storage on the device, and wrote tests for the money calculations.",
    shots: [
      { src: "/projects/siklo/overview.webp", alt: "The overview with available money and a daily spending guide" },
      { src: "/projects/siklo/budget.webp", alt: "Monthly budgets with a daily pace for each category" },
      { src: "/projects/siklo/savings.webp", alt: "Savings goals with milestones" },
      { src: "/projects/siklo/transactions.webp", alt: "Searchable transactions grouped by category" }
    ],   // the app's own sample data
    parts: [
      { title: "Safe to spend", text: "SIKLO divides what is left of the budget by the days left in the period. The answer is one number a student can check before buying lunch.", image: "/projects/siklo/overview.webp", alt: "The overview with available money and a daily spending guide" },
      { title: "Money that isn’t spare", text: "Savings goals set money aside from the available balance, so the same peso is never counted twice.", image: "/projects/siklo/savings.webp", alt: "Savings goals with milestones" },
      { title: "Offline first", text: "Dexie.js stores every record in the browser, so logging a fare works without a data connection. A JSON export gives the user a portable backup." },
      { title: "Whole centavos", text: "Amounts are stored as whole centavos instead of decimals, which keeps rounding errors out of the totals." }
    ],
    credits: "", links: []
  },
  {
    slug: "aerosense", name: "AeroSense", type: "Mobile apps", color: "#47203f",
    cover: "/covers/aerosense.webp",
    line: "A gas alarm that tells you what to do next.",
    summary: "A ceiling gas sensor and a mobile app that warn a household about LPG, hydrogen and carbon monoxide.",
    role: "Mobile app developer", team: "Group research project",
    tools: ["React Native", "Expo", "ESP32"],
    problem: "An alarm says something is wrong. It doesn’t say which gas it is, what to do, or whether everyone got out.",
    did: "I built most of the mobile app’s features, from the live gas readings to the evacuation screen.",
    shots: [
      { src: "/projects/aerosense/app.webp", alt: "Three screens: gas levels, a safe reading and a gas leak alert" },
      { src: "/projects/aerosense/evacuation.webp", alt: "The evacuation check-in and the emergency hotlines" },
      { src: "/projects/aerosense/settings.webp", alt: "The settings with an alarm test and larger text, beside the gas levels" }
    ],   // the app's own demo mode
    parts: [
      { title: "When the alarm goes off", text: "The app names the gas, gives safety steps and lists who has checked in outside. Hotlines such as 911 and the Red Cross are one tap away.", image: "/projects/aerosense/evacuation.webp", alt: "The evacuation check-in and the emergency hotlines" },
      { title: "Readable under stress", text: "Text can be enlarged, instructions are read aloud, and a demo mode lets a family practice without real gas.", image: "/projects/aerosense/settings.webp", alt: "The settings with an alarm test and larger text, beside the gas levels" },
      { title: "No internet needed", text: "The app reads the ESP32 sensor directly over local Wi-Fi, so an outage doesn’t silence it." },
      { title: "What it is, and isn’t", text: "It is a physics research prototype, tested indoors on a bench. It isn’t a certified safety device." }
    ],
    credits: "", links: [["View the repository", "https://github.com/notvyn/AeroSense"]]   // ADD groupmates' names to credits
  },
  {
    slug: "kaagap", name: "KAAGAP", type: "Web apps", color: "#8a3416",
    cover: "/covers/kaagap.webp",
    line: "A guide to staying ready for disasters.",
    summary: "A website that helps Filipino families prepare for typhoons, earthquakes, floods, eruptions and landslides.",
    role: "Project designer", team: "Team project",
    tools: ["HTML", "CSS", "Git"],
    problem: "Advice on what to do in a disaster is scattered, and people look for it when they have the least time to read.",
    did: "I designed the layout and built the pages as KAAGAP’s design and layout manager.",
    shots: [
      { src: "/projects/kaagap/home.webp", alt: "The KAAGAP home page" },
      { src: "/projects/kaagap/typhoon.webp", alt: "The typhoon page with a menu of the other hazards" },
      { src: "/projects/kaagap/before.webp", alt: "Advice on what to do before a disaster" }
    ],
    parts: [
      { title: "One page for each hazard", text: "Five hazards share one layout and one side menu, so a reader who learns one page can use the rest.", image: "/projects/kaagap/typhoon.webp", alt: "The typhoon page with a menu of the other hazards" },
      { title: "Before, during, after", text: "The advice follows the order people need it in. Each hazard then has its own safety page.", image: "/projects/kaagap/before.webp", alt: "Advice on what to do before a disaster" }
    ],
    credits: "Drancel Rosales managed and wrote the content. I handled design and layout.",
    links: [["Visit KAAGAP", "https://notvyn.github.io/KAAGAP-CC100/Pages/index.html"], ["View the repository", "https://github.com/notvyn/KAAGAP-CC100"]]
  },
  {
    slug: "carthub", name: "CartHub", type: "Console apps", color: "#154650",
    cover: "/covers/carthub.webp",
    line: "A grocery list that follows you to checkout.",
    summary: "A C++ console app that takes a grocery list from planning, to shopping, to a saved receipt.",
    role: "Developer", team: "Personal project",
    tools: ["C++", "Git"],
    problem: "A paper list doesn’t tell you what the cart costs until you reach the cashier.",
    did: "I wrote the app and its doubly linked list for my data structures final.",
    shots: [
      { src: "/projects/carthub/shopping.webp", alt: "Shopping mode with prices and a running total" },
      { src: "/projects/carthub/planning.webp", alt: "Planning mode with a draft grocery list" },
      { src: "/projects/carthub/checkout.webp", alt: "Checkout mode with the receipt summary" }
    ],
    parts: [
      { title: "Three modes", text: "Planning drafts the list, shopping adds the live prices, and checkout writes the receipt to a file. Each mode only offers the actions that make sense there.", image: "/projects/carthub/planning.webp", alt: "Planning mode with a draft grocery list" },
      { title: "Why a linked list?", text: "Removing an item from the middle only changes its two neighbors. An array would have to move everything after it.", image: "/projects/carthub/checkout.webp", alt: "Checkout mode with the receipt summary" },
      { title: "No double entries", text: "Adding an item that is already on the list updates its quantity instead of making a second line." },
      { title: "Picking up where you left off", text: "The list is saved when you quit and loaded the next time you open the app." }
    ],
    credits: "", links: [["View the repository", "https://github.com/notvyn/CartHub"]]
  },
  {
    slug: "dodge-bonnie", name: "Dodge Bonnie", type: "Games", color: "#1d2836",
    cover: "/covers/dodge-bonnie.webp",
    line: "Survive the dark, and don’t forget the music box.",
    summary: "A small survival game in Godot. Dodge what comes out of the dark, grab a pick-up, and wind the music box in time.",
    role: "Game developer", team: "",
    tools: ["Godot", "GDScript"],
    problem: "Dodging alone gets repetitive. What would make a player leave a safe spot?",
    did: "I started from Godot’s Dodge the Creeps sample and added pick-ups, rising difficulty, a second way to lose, menus and a high score.",
    shots: [
      { src: "/projects/dodge-bonnie/pickups.webp", alt: "Diagram of the three pick-ups and the music box deadline" },
      { src: "/projects/dodge-bonnie/difficulty.webp", alt: "Chart of enemies per second rising in six steps as the score climbs" }
    ],   // diagrams on purpose: the game's characters belong to someone else
    parts: [
      { title: "A reason to move", text: "The music box appears somewhere on the map and has to be wound in 14.5 seconds. Ignore it, and the run ends no matter how well you dodge.", image: "/projects/dodge-bonnie/pickups.webp", alt: "Diagram of the three pick-ups and the music box deadline" },
      { title: "Harder in steps", text: "Enemies spawn faster and move quicker at six score marks, from one every 0.8 seconds to one every 0.28.", image: "/projects/dodge-bonnie/difficulty.webp", alt: "Chart of enemies per second rising in six steps as the score climbs" },
      { title: "Fair hits", text: "After a hit, the player blinks and can’t be hurt for a moment, so one mistake never costs two lives." },
      { title: "A fan game", text: "It’s a non-commercial learning project. Its characters come from Five Nights at Freddy’s by Scott Cawthon, so this page shows diagrams instead of game art." }
    ],
    credits: "", links: []
  },
  /* ---- ADD the facts when they're ready: role, team, problem, what you did, screenshots ---- */
  {
    slug: "arlearn", name: "ARLearn", type: "Mobile apps", color: "#5d430f",
    cover: "/covers/arlearn.webp",
    line: "Lessons that step off the page.",
    summary: "An augmented reality app that walks students through the research process. It earned an outstanding research award in senior high school.",
    role: "", team: "", tools: ["Unity"],
    problem: "Doing a first study means juggling questions, hypotheses, methods and data, and it’s hard to see how the steps fit together.",
    did: "",   // ADD what you built yourself. The section shows once this is filled in
    shots: [
      { src: "/projects/arlearn/app.webp", alt: "The home screen with Learn, Create and Practice, beside the research steps floating over a desk" },
      { src: "/projects/arlearn/steps.webp", alt: "Cards in the camera view: writing a research question, forming a hypothesis and choosing a method" }
    ],
    parts: [
      { title: "Six steps in the room", text: "The camera view fills with cards, from writing a research question to drawing a conclusion. Each has a short example, and a panel below explains the whole flow.", image: "/projects/arlearn/steps.webp", alt: "Cards in the camera view: writing a research question, forming a hypothesis and choosing a method" },
      { title: "Learn, create, practice", text: "The home screen splits the app into three parts, so students can go from reading about research to trying it." }
    ],
    credits: "", links: []
  },
  /* ---- Template: fill this in when the facts are ready ---- */
  {
    slug: "diwa", name: "Diwa", type: "Web apps", color: "#28235a",
    cover: "/covers/diwa.webp", status: "Work in progress",
    line: "A personal library for ideas and saved links.",
    summary: "A personal library for the ideas and links I’d otherwise lose. I’m still building it.",
    role: "", team: "Solo project", tools: [],
    problem: "I save things on TikTok, Instagram, Facebook and other sites, then can’t find them when I need them.",
    did: "One place for links and ideas, on desktop and phone. I’m designing it to ask for as little input as possible.",
    shots: [], parts: [], credits: "", links: []
  }
];

/* The last album on the shelf. It isn't a project: it invites the visitor to start one, and opens the request form. */
export const INVITE: Invite = {
  name: "Yours could be next", color: "#8a5a1c", cover: "/covers/yours.webp",
  line: "Have a website, an app or a game in mind? Tell me about it.",
  button: "Send a request",
};

/* The certificate on the home page. Up to nine awards are all listed; from the tenth on, the first eight show and a button leads to /awards,
   so keep the strongest ones first.
   proof: makes the award a link. Use the address of a public post or news story ("https://..."),
   or a scan in public/certificates ("/certificates/predict-2026.webp"). Cover ID numbers before adding a scan. */
export const AWARDS: Award[] = [
  { name: "Predict 2026", result: "Champion", proof: "" },
  { name: "CS BootCamp Beyond Dimension", result: "Champion", proof: "" },
  { name: "DOST Merit Scholar", result: "Scholarship", proof: "" },
  { name: "START x DataCamp Scholar", result: "Scholarship", proof: "" },
  { name: "PalaSSCpan V8.0", result: "Top 8", proof: "" },
  { name: "ExcelCICSior Quiz Bee", result: "Top 10 finalist", proof: "" },
  { name: "Dean’s Lister", result: "Batangas State University", proof: "" },
  { name: "Best in Narrative", result: "Tale of the Hollow Flames", proof: "" },
  { name: "ARLearn", result: "Outstanding research award", proof: "" },
];
