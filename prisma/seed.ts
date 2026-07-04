import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { createHash } from "crypto";

const adapter = new PrismaBetterSqlite3({ url: "dev.db" });
const prisma = new PrismaClient({ adapter });

function hashPassword(password: string): string {
  return createHash("sha256").update(password).digest("hex");
}

const questions = [
  // COOK HELPER QUESTIONS
  {
    role: "Cook Helper",
    category: "General",
    difficulty: "Easy",
    questionText: "Tell me about your experience in a professional kitchen and why you want to work on a cruise ship.",
    sampleAnswer: "I have worked in a commercial restaurant kitchen for two years where I was responsible for food prep, basic cooking, and keeping my station organized. I want to work on a cruise ship because I enjoy working in dynamic, fast-paced environments, and I want to grow my career under international culinary standards.",
    keywords: "professional kitchen, food prep, station organization, fast-paced, career growth"
  },
  {
    role: "Cook Helper",
    category: "Technical",
    difficulty: "Medium",
    questionText: "How do you handle food prep for large quantities of food under time pressure?",
    sampleAnswer: "I always start with a clear plan and set up my mise en place. I organize my workstation first, gather all ingredients and tools, and prioritize tasks based on cooking times. Working efficiently and maintaining a steady pace helps me deliver high-quality prep work on time without panic.",
    keywords: "mise en place, prioritize, organize, efficiency, time management"
  },
  {
    role: "Cook Helper",
    category: "Safety",
    difficulty: "Hard",
    questionText: "What are the core safety temperatures for cooking poultry and storing cold food?",
    sampleAnswer: "According to food safety standards, poultry must be cooked to a minimum internal temperature of 165°F (74°C) to kill harmful bacteria. Cold food must be stored at or below 40°F (4°C) to keep it out of the temperature danger zone, which is between 40°F and 140°F.",
    keywords: "165 degrees, 40 degrees, danger zone, internal temperature, food safety"
  },
  {
    role: "Cook Helper",
    category: "Safety",
    difficulty: "Easy",
    questionText: "How do you prevent cross-contamination at your cooking station?",
    sampleAnswer: "I prevent cross-contamination by using color-coded cutting boards—for example, red for raw meat and green for vegetables. I wash and sanitize my knives and boards after every task, wash my hands frequently, and store raw meats on the bottom shelves of the walk-in cooler below ready-to-eat foods.",
    keywords: "color-coded cutting boards, sanitize, wash hands, raw meat, bottom shelf"
  },
  {
    role: "Cook Helper",
    category: "Behavioral",
    difficulty: "Medium",
    questionText: "What would you do if a chef told you that your food prep does not meet the cruise line's standard?",
    sampleAnswer: "I would listen carefully, accept the feedback respectfully, and ask for specific details on what needs to be corrected. I would then immediately redo the work to meet the required standards and ensure I pay closer attention to the instructions next time.",
    keywords: "listen, feedback, respect, correct, quality standard"
  },

  // GALLEY UTILITY QUESTIONS
  {
    role: "Galley Utility",
    category: "General",
    difficulty: "Easy",
    questionText: "What is your understanding of the Galley Utility role on a cruise ship?",
    sampleAnswer: "The Galley Utility is responsible for maintaining the highest level of cleanliness and sanitation in the kitchen. This includes washing dishes, pots, and pans, cleaning food prep areas, sweeping and mopping floors, and handling waste disposal in accordance with safety regulations.",
    keywords: "cleanliness, sanitation, washing dishes, garbage disposal, kitchen maintenance"
  },
  {
    role: "Galley Utility",
    category: "Safety",
    difficulty: "Hard",
    questionText: "How familiar are you with USPH (United States Public Health) standards, and why are they important?",
    sampleAnswer: "I am familiar with USPH standards. They are critical on cruise ships to prevent foodborne illness outbreaks. USPH requires strict cleaning schedules, proper chemical sanitizing concentrations, correct water temperatures, and detailed record-keeping. Following USPH keeps the guests and crew safe.",
    keywords: "USPH, foodborne illness, sanitation, sanitizing concentration, safety"
  },
  {
    role: "Galley Utility",
    category: "Technical",
    difficulty: "Medium",
    questionText: "Can you describe the steps of the three-sink dishwashing method?",
    sampleAnswer: "The three-sink method consists of: first, scraping food scraps off; second, washing in the first sink with hot water and detergent (around 110°F); third, rinsing in the second sink with clean warm water; and fourth, sanitizing in the third sink with a chemical solution or hot water (at least 171°F), then air drying.",
    keywords: "wash, rinse, sanitize, hot water, air dry"
  },
  {
    role: "Galley Utility",
    category: "Safety",
    difficulty: "Medium",
    questionText: "What precautions do you take when handling strong chemical cleaning agents?",
    sampleAnswer: "I always wear the proper Personal Protective Equipment (PPE), including heavy-duty rubber gloves, eye goggles, and an apron. I follow the chemical manufacturer's instructions for dilution, ensure the area is well-ventilated, and check the Safety Data Sheets (SDS) if I have questions.",
    keywords: "PPE, gloves, goggles, dilution, SDS, safety instructions"
  },
  {
    role: "Galley Utility",
    category: "Behavioral",
    difficulty: "Medium",
    questionText: "How would you handle a heavy workload during peak dining hours when dishes are piling up?",
    sampleAnswer: "I would stay calm, focus on my task, and prioritize washing essential items first, like plates and silverware needed for service. I would communicate with my team, work efficiently, and maintain a steady pace to keep the workflow moving smoothly without compromising safety.",
    keywords: "stay calm, prioritize, teamwork, communication, efficiency"
  },

  // KITCHEN STEWARD QUESTIONS
  {
    role: "Kitchen Steward",
    category: "General",
    difficulty: "Easy",
    questionText: "Why do you want to work as a Kitchen Steward on our cruise ship?",
    sampleAnswer: "I want to work as a Kitchen Steward because I take pride in keeping workspaces organized and clean. I enjoy being part of a team that supports the kitchen's success, and I believe working on a cruise ship will give me excellent training, discipline, and international experience.",
    keywords: "organized, clean, team support, discipline, cruise career"
  },
  {
    role: "Kitchen Steward",
    category: "Safety",
    difficulty: "Medium",
    questionText: "How do you handle waste segregation and disposal in the galley according to marine regulations?",
    sampleAnswer: "I follow MARPOL regulations strictly. In the galley, waste must be segregated into color-coded bins: food waste, plastics, paper/cardboard, and glass/metals. Plastics are never thrown overboard; food waste is processed separately. I ensure all bins are correctly labeled and emptied regularly.",
    keywords: "MARPOL, waste segregation, color-coded bins, food waste, recycling"
  },
  {
    role: "Kitchen Steward",
    category: "Technical",
    difficulty: "Easy",
    questionText: "Describe how you would thoroughly clean and sanitize a large food preparation table.",
    sampleAnswer: "First, I scrape off any loose food particles. Then, I wash the surface with warm water and detergent using a clean cloth. Next, I rinse it with clean water. After that, I apply the chemical sanitizer at the correct parts-per-million (ppm) ratio, and finally, I let it air dry completely.",
    keywords: "scrape, wash, rinse, chemical sanitizer, air dry"
  },
  {
    role: "Kitchen Steward",
    category: "Behavioral",
    difficulty: "Medium",
    questionText: "How do you coordinate with Cook Helpers and Galley Utilities to keep the kitchen running smoothly?",
    sampleAnswer: "I maintain open communication. I check in with the Cook Helpers to see when they need their prep areas cleaned, and coordinate with Galley Utilities to ensure clean pots and pans are delivered back to the cooking line. Working as one unit prevents bottlenecks and maintains safety.",
    keywords: "communication, coordinate, teamwork, clean pans, prevent bottlenecks"
  },
  {
    role: "Kitchen Steward",
    category: "Safety",
    difficulty: "Medium",
    questionText: "What would you do if you noticed a colleague slipping or handling equipment unsafely in the galley?",
    sampleAnswer: "I would immediately point out the danger to them nicely to prevent an accident. If there is a spill, I would place a 'Wet Floor' sign and clean it up immediately. I believe in a 'Safety First' culture, so I would also report any persistent unsafe behaviors or hazards to the supervisor.",
    keywords: "safety first, spill cleanup, wet floor sign, alert colleague, report hazards"
  }
];

async function main() {
  console.log("Start seeding...");

  // Seed default admin user
  const adminUsername = "admin";
  const adminPasswordHash = hashPassword("admin123");
  await prisma.user.upsert({
    where: { username: adminUsername },
    update: {},
    create: {
      username: adminUsername,
      name: "Administrator",
      passwordHash: adminPasswordHash,
      role: "admin",
    },
  });
  console.log(`Seeded admin user (Username: ${adminUsername})`);

  for (const q of questions) {
    const question = await prisma.question.upsert({
      where: { id: "" }, // Dummy where since we want to create them if they don't exist
      update: {},
      create: {
        role: q.role,
        category: q.category,
        difficulty: q.difficulty,
        questionText: q.questionText,
        sampleAnswer: q.sampleAnswer,
        keywords: q.keywords,
      },
    });
    console.log(`Created question for ${q.role} (ID: ${question.id})`);
  }
  console.log("Seeding finished.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
