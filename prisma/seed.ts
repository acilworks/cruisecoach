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
    questionTextIn: "Ceritakan tentang pengalaman Anda di dapur profesional dan mengapa Anda ingin bekerja di kapal pesiar.",
    sampleAnswer: "I have worked in a commercial restaurant kitchen for two years where I was responsible for food prep, basic cooking, and keeping my station organized. I want to work on a cruise ship because I enjoy working in dynamic, fast-paced environments, and I want to grow my career under international culinary standards.",
    sampleAnswerIn: "Saya telah bekerja di dapur restoran komersial selama dua tahun di mana saya bertanggung jawab atas persiapan makanan, memasak dasar, dan menjaga stasiun kerja saya tetap teratur. Saya ingin bekerja di kapal pesiar karena saya senang bekerja di lingkungan yang dinamis dan serba cepat, serta ingin mengembangkan karier saya di bawah standar kuliner internasional.",
    keywords: "professional kitchen, food prep, station organization, fast-paced, career growth"
  },
  {
    role: "Cook Helper",
    category: "Technical",
    difficulty: "Medium",
    questionText: "How do you handle food prep for large quantities of food under time pressure?",
    questionTextIn: "Bagaimana Anda menangani persiapan makanan dalam jumlah besar di bawah tekanan waktu?",
    sampleAnswer: "I always start with a clear plan and set up my mise en place. I organize my workstation first, gather all ingredients and tools, and prioritize tasks based on cooking times. Working efficiently and maintaining a steady pace helps me deliver high-quality prep work on time without panic.",
    sampleAnswerIn: "Saya selalu memulai dengan rencana yang jelas dan menyiapkan mise en place saya. Saya merapikan stasiun kerja saya terlebih dahulu, mengumpulkan semua bahan dan peralatan, lalu memprioritaskan tugas berdasarkan waktu memasak. Bekerja secara efisien dan menjaga ritme yang stabil membantu saya menyelesaikan persiapan berkualitas tinggi tepat waktu tanpa panik.",
    keywords: "mise en place, prioritize, organize, efficiency, time management"
  },
  {
    role: "Cook Helper",
    category: "Safety",
    difficulty: "Hard",
    questionText: "What are the core safety temperatures for cooking poultry and storing cold food?",
    questionTextIn: "Berapakah suhu keamanan inti untuk memasak daging unggas dan menyimpan makanan dingin?",
    sampleAnswer: "According to food safety standards, poultry must be cooked to a minimum internal temperature of 165°F (74°C) to kill harmful bacteria. Cold food must be stored at or below 40°F (4°C) to keep it out of the temperature danger zone, which is between 40°F and 140°F.",
    sampleAnswerIn: "Menurut standar keamanan pangan, daging unggas harus dimasak hingga suhu internal minimum 165°F (74°C) untuk membunuh bakteri berbahaya. Makanan dingin harus disimpan pada atau di bawah 40°F (4°C) untuk menjaganya tetap di luar zona bahaya suhu, yaitu antara 40°F dan 140°F.",
    keywords: "165 degrees, 40 degrees, danger zone, internal temperature, food safety"
  },
  {
    role: "Cook Helper",
    category: "Safety",
    difficulty: "Easy",
    questionText: "How do you prevent cross-contamination at your cooking station?",
    questionTextIn: "Bagaimana Anda mencegah kontaminasi silang di stasiun memasak Anda?",
    sampleAnswer: "I prevent cross-contamination by using color-coded cutting boards—for example, red for raw meat and green for vegetables. I wash and sanitize my knives and boards after every task, wash my hands frequently, and store raw meats on the bottom shelves of the walk-in cooler below ready-to-eat foods.",
    sampleAnswerIn: "Saya mencegah kontaminasi silang dengan menggunakan talenan berkode warna—misalnya, merah untuk daging mentah dan hijau untuk sayuran. Saya mencuci dan menyucihamakan (sanitize) pisau serta talenan saya setelah setiap tugas, mencuci tangan sesering mungkin, dan menyimpan daging mentah di rak paling bawah lemari pendingin di bawah makanan yang siap santap.",
    keywords: "color-coded cutting boards, sanitize, wash hands, raw meat, bottom shelf"
  },
  {
    role: "Cook Helper",
    category: "Behavioral",
    difficulty: "Medium",
    questionText: "What would you do if a chef told you that your food prep does not meet the cruise line's standard?",
    questionTextIn: "Apa yang akan Anda lakukan jika koki memberi tahu Anda bahwa persiapan makanan Anda tidak memenuhi standar perusahaan kapal pesiar?",
    sampleAnswer: "I would listen carefully, accept the feedback respectfully, and ask for specific details on what needs to be corrected. I would then immediately redo the work to meet the required standards and ensure I pay closer attention to the instructions next time.",
    sampleAnswerIn: "Saya akan mendengarkan dengan saksama, menerima masukan tersebut dengan hormat, dan menanyakan detail spesifik tentang apa yang perlu diperbaiki. Saya kemudian akan segera mengerjakan ulang persiapan tersebut untuk memenuhi standar yang disyaratkan dan memastikan saya lebih memperhatikan instruksi di lain waktu.",
    keywords: "listen, feedback, respect, correct, quality standard"
  },

  // GALLEY UTILITY QUESTIONS
  {
    role: "Galley Utility",
    category: "General",
    difficulty: "Easy",
    questionText: "What is your understanding of the Galley Utility role on a cruise ship?",
    questionTextIn: "Apa pemahaman Anda tentang peran Galley Utility di kapal pesiar?",
    sampleAnswer: "The Galley Utility is responsible for maintaining the highest level of cleanliness and sanitation in the kitchen. This includes washing dishes, pots, and pans, cleaning food prep areas, sweeping and mopping floors, and handling waste disposal in accordance with safety regulations.",
    sampleAnswerIn: "Galley Utility bertanggung jawab untuk menjaga tingkat kebersihan dan sanitasi tertinggi di dapur. Ini termasuk mencuci piring, panci, dan wajan, membersihkan area persiapan makanan, menyapu dan mengepel lantai, serta menangani pembuangan limbah sesuai dengan peraturan keselamatan.",
    keywords: "cleanliness, sanitation, washing dishes, garbage disposal, kitchen maintenance"
  },
  {
    role: "Galley Utility",
    category: "Safety",
    difficulty: "Hard",
    questionText: "How familiar are you with USPH (United States Public Health) standards, and why are they important?",
    questionTextIn: "Seberapa kenal Anda dengan standar USPH (United States Public Health), dan mengapa standar tersebut penting?",
    sampleAnswer: "I am familiar with USPH standards. They are critical on cruise ships to prevent foodborne illness outbreaks. USPH requires strict cleaning schedules, proper chemical sanitizing concentrations, correct water temperatures, and detailed record-keeping. Following USPH keeps the guests and crew safe.",
    sampleAnswerIn: "Saya sangat familier dengan standar USPH. Standar ini sangat penting di kapal pesiar untuk mencegah wabah penyakit akibat makanan (foodborne illness). USPH mewajibkan jadwal pembersihan yang ketat, konsentrasi sanitasi kimia yang tepat, suhu air yang benar, dan pencatatan yang terperinci. Mematuhi USPH menjaga keselamatan tamu dan kru.",
    keywords: "USPH, foodborne illness, sanitation, sanitizing concentration, safety"
  },
  {
    role: "Galley Utility",
    category: "Technical",
    difficulty: "Medium",
    questionText: "Can you describe the steps of the three-sink dishwashing method?",
    questionTextIn: "Dapatkah Anda menjelaskan langkah-langkah metode pencucian piring tiga bak (three-sink)?",
    sampleAnswer: "The three-sink method consists of: first, scraping food scraps off; second, washing in the first sink with hot water and detergent (around 110°F); third, rinsing in the second sink with clean warm water; and fourth, sanitizing in the third sink with a chemical solution or hot water (at least 171°F), then air drying.",
    sampleAnswerIn: "Metode tiga bak terdiri dari: pertama, membuang sisa makanan; kedua, mencuci di bak pertama dengan air panas dan detergen (sekitar 110°F); ketiga, membilas di bak kedua dengan air hangat bersih; dan keempat, menyucihamakan di bak ketiga dengan larutan kimia atau air panas (minimal 171°F), lalu dikeringkan dengan udara (air dry).",
    keywords: "wash, rinse, sanitize, hot water, air dry"
  },
  {
    role: "Galley Utility",
    category: "Safety",
    difficulty: "Medium",
    questionText: "What precautions do you take when handling strong chemical cleaning agents?",
    questionTextIn: "Tindakan pencegahan apa yang Anda ambil saat menangani bahan pembersih kimia yang keras?",
    sampleAnswer: "I always wear the proper Personal Protective Equipment (PPE), including heavy-duty rubber gloves, eye goggles, and an apron. I follow the chemical manufacturer's instructions for dilution, ensure the area is well-ventilated, and check the Safety Data Sheets (SDS) if I have questions.",
    sampleAnswerIn: "Saya selalu mengenakan Alat Pelindung Diri (APD) yang tepat, termasuk sarung tangan karet tebal, kacamata pelindung (goggles), dan celemek. Saya mengikuti petunjuk produsen kimia untuk pengenceran, memastikan area tersebut memiliki ventilasi yang baik, dan memeriksa Safety Data Sheets (SDS) jika saya memiliki pertanyaan.",
    keywords: "PPE, gloves, goggles, dilution, SDS, safety instructions"
  },
  {
    role: "Galley Utility",
    category: "Behavioral",
    difficulty: "Medium",
    questionText: "How would you handle a heavy workload during peak dining hours when dishes are piling up?",
    questionTextIn: "Bagaimana Anda menangani beban kerja yang berat selama jam makan sibuk ketika piring menumpuk?",
    sampleAnswer: "I would stay calm, focus on my task, and prioritize washing essential items first, like plates and silverware needed for service. I would communicate with my team, work efficiently, and maintain a steady pace to keep the workflow moving smoothly without compromising safety.",
    sampleAnswerIn: "Saya akan tetap tenang, fokus pada tugas saya, dan memprioritaskan pencucian barang-barang penting terlebih dahulu, seperti piring dan sendok garpu yang dibutuhkan untuk pelayanan. Saya akan berkomunikasi dengan tim saya, bekerja secara efisien, dan menjaga ritme yang stabil agar alur kerja berjalan lancar tanpa mengorbankan keselamatan.",
    keywords: "stay calm, prioritize, teamwork, communication, efficiency"
  },

  // KITCHEN STEWARD QUESTIONS
  {
    role: "Kitchen Steward",
    category: "General",
    difficulty: "Easy",
    questionText: "Why do you want to work as a Kitchen Steward on our cruise ship?",
    questionTextIn: "Mengapa Anda ingin bekerja sebagai Kitchen Steward di kapal pesiar kami?",
    sampleAnswer: "I want to work as a Kitchen Steward because I take pride in keeping workspaces organized and clean. I enjoy being part of a team that supports the kitchen's success, and I believe working on a cruise ship will give me excellent training, discipline, and international experience.",
    sampleAnswerIn: "Saya ingin bekerja sebagai Kitchen Steward karena saya bangga menjaga kebersihan dan kerapian area kerja. Saya senang menjadi bagian dari tim yang mendukung kesuksesan dapur, dan saya yakin bekerja di kapal pesiar akan memberi saya pelatihan, disiplin, dan pengalaman internasional yang sangat baik.",
    keywords: "organized, clean, team support, discipline, cruise career"
  },
  {
    role: "Kitchen Steward",
    category: "Safety",
    difficulty: "Medium",
    questionText: "How do you handle waste segregation and disposal in the galley according to marine regulations?",
    questionTextIn: "Bagaimana Anda menangani pemisahan dan pembuangan limbah di dapur kapal (galley) sesuai dengan peraturan maritim?",
    sampleAnswer: "I follow MARPOL regulations strictly. In the galley, waste must be segregated into color-coded bins: food waste, plastics, paper/cardboard, and glass/metals. Plastics are never thrown overboard; food waste is processed separately. I ensure all bins are correctly labeled and emptied regularly.",
    sampleAnswerIn: "Saya mematuhi peraturan MARPOL dengan ketat. Di dapur, limbah harus dipisahkan ke dalam tempat sampah berkode warna: limbah makanan, plastik, kertas/karton, dan kaca/logam. Plastik tidak boleh dibuang ke laut; limbah makanan diproses secara terpisah. Saya memastikan semua tempat sampah diberi label dengan benar dan dikosongkan secara teratur.",
    keywords: "MARPOL, waste segregation, color-coded bins, food waste, recycling"
  },
  {
    role: "Kitchen Steward",
    category: "Technical",
    difficulty: "Easy",
    questionText: "Describe how you would thoroughly clean and sanitize a large food preparation table.",
    questionTextIn: "Jelaskan bagaimana Anda akan membersihkan dan menyucihamakan meja persiapan makanan yang besar secara menyeluruh.",
    sampleAnswer: "First, I scrape off any loose food particles. Then, I wash the surface with warm water and detergent using a clean cloth. Next, I rinse it with clean water. After that, I apply the chemical sanitizer at the correct parts-per-million (ppm) ratio, and finally, I let it air dry completely.",
    sampleAnswerIn: "Pertama, saya membuang sisa-sisa makanan yang menempel. Kemudian, saya mencuci permukaannya dengan air hangat dan detergen menggunakan kain bersih. Selanjutnya, saya membilasnya dengan air bersih. Setelah itu, saya mengoleskan cairan sanitasi kimia dengan rasio bagian per juta (ppm) yang tepat, dan terakhir, membiarkannya kering sendiri dengan udara.",
    keywords: "scrape, wash, rinse, chemical sanitizer, air dry"
  },
  {
    role: "Kitchen Steward",
    category: "Behavioral",
    difficulty: "Medium",
    questionText: "How do you coordinate with Cook Helpers and Galley Utilities to keep the kitchen running smoothly?",
    questionTextIn: "Bagaimana Anda berkoordinasi dengan Cook Helper dan Galley Utility untuk menjaga dapur tetap berjalan lancar?",
    sampleAnswer: "I maintain open communication. I check in with the Cook Helpers to see when they need their prep areas cleaned, and coordinate with Galley Utilities to ensure clean pots and pans are delivered back to the cooking line. Working as one unit prevents bottlenecks and maintains safety.",
    sampleAnswerIn: "Saya menjaga komunikasi yang terbuka. Saya berkoordinasi dengan Cook Helper untuk mengetahui kapan mereka membutuhkan area persiapan dibersihkan, dan berkoordinasi dengan Galley Utility untuk memastikan panci dan wajan bersih dikembalikan ke stasiun memasak. Bekerja sebagai satu kesatuan mencegah penumpukan pekerjaan dan menjaga keselamatan.",
    keywords: "communication, coordinate, teamwork, clean pans, prevent bottlenecks"
  },
  {
    role: "Kitchen Steward",
    category: "Safety",
    difficulty: "Medium",
    questionText: "What would you do if you noticed a colleague slipping or handling equipment unsafely in the galley?",
    questionTextIn: "Apa yang akan Anda lakukan jika Anda melihat rekan kerja tergelincir atau menggunakan peralatan secara tidak aman di dapur kapal?",
    sampleAnswer: "I would immediately point out the danger to them nicely to prevent an accident. If there is a spill, I would place a 'Wet Floor' sign and clean it up immediately. I believe in a 'Safety First' culture, so I would also report any persistent unsafe behaviors or hazards to the supervisor.",
    sampleAnswerIn: "Saya akan segera mengingatkan bahaya tersebut kepada mereka dengan baik untuk mencegah kecelakaan. Jika ada tumpahan cairan, saya akan memasang papan tanda 'Wet Floor' dan segera membersihkannya. Saya percaya pada budaya 'Keselamatan Utama', sehingga saya juga akan melaporkan perilaku tidak aman yang terus berulang atau bahaya lainnya kepada pengawas.",
    keywords: "safety first, spill cleanup, wet floor sign, alert colleague, report hazards"
  },
  // WAITERS QUESTIONS
  {
    role: "Waiters",
    category: "General",
    difficulty: "Easy",
    questionText: "Tell me about your experience as a waiter and why you want to work on a cruise ship.",
    questionTextIn: "Ceritakan tentang pengalaman Anda sebagai pramusaji dan mengapa Anda ingin bekerja di kapal pesiar.",
    sampleAnswer: "I have worked as a waiter in a fine dining restaurant for two years. I am skilled in table setting, guest service, and order taking. I want to work on a cruise ship to experience a high-standard hospitality environment and meet international guests.",
    sampleAnswerIn: "Saya telah bekerja sebagai pramusaji di restoran berkelas selama dua tahun. Saya terampil dalam penataan meja, pelayanan tamu, dan pencatatan pesanan. Saya ingin bekerja di kapal pesiar untuk merasakan lingkungan perhotelan berstandar tinggi dan melayani tamu internasional.",
    keywords: "waiter, fine dining, guest service, table setting"
  },
  // HOUSEKEEPING QUESTIONS
  {
    role: "Housekeeping Attendant",
    category: "General",
    difficulty: "Easy",
    questionText: "What are the standard cleaning procedures for guest cabins on a cruise ship?",
    questionTextIn: "Bagaimana prosedur pembersihan standar untuk kabin tamu di kapal pesiar?",
    sampleAnswer: "The cleaning procedures involve stripping and remaking beds, dusting all surfaces, cleaning the bathroom thoroughly, vacuuming the carpet, replenishing towels and amenities, and conducting a final inspection to meet cruise standards.",
    sampleAnswerIn: "Prosedur pembersihan meliputi melepas dan merapikan tempat tidur, membersihkan debu di semua permukaan, membersihkan kamar mandi secara menyeluruh, menyedot debu karpet, mengisi ulang handuk dan fasilitas kamar, serta melakukan pemeriksaan akhir untuk memenuhi standar kapal.",
    keywords: "guest cabins, strip beds, dust surfaces, vacuum, towels"
  },
  // LAUNDRY QUESTIONS
  {
    role: "Laundry Technician",
    category: "General",
    difficulty: "Easy",
    questionText: "How do you handle different fabric types and chemical detergents in a ship laundry?",
    questionTextIn: "Bagaimana Anda menangani berbagai jenis kain dan detergen kimia di binatu kapal?",
    sampleAnswer: "I sort linens and fabrics by color and material, adjust washing temperatures accordingly, use correct ratios of chemical detergents, and strictly follow safety data sheets for handling laundry chemicals.",
    sampleAnswerIn: "Saya memilah linen dan kain berdasarkan warna dan bahan, menyesuaikan suhu pencucian, menggunakan rasio detergen kimia yang tepat, dan mematuhi lembar data keselamatan (SDS) untuk penanganan bahan kimia binatu.",
    keywords: "fabric types, sort linens, laundry chemicals, detergent ratio"
  }
];

async function main() {
  console.log("Start seeding...");

  // Seed default admin user
  const adminUsername = "admin";
  const adminPasswordHash = hashPassword("admin123");
  await prisma.user.upsert({
    where: { username: adminUsername },
    update: {
      status: "ACTIVE",
    },
    create: {
      username: adminUsername,
      name: "Administrator",
      passwordHash: adminPasswordHash,
      role: "admin",
      status: "ACTIVE",
    },
  });
  console.log(`Seeded admin user (Username: ${adminUsername})`);

  // Seed training programs
  const programsToSeed = [
    { name: "Galley Steward", description: "Learn USPH sanitation standards, waste management (MARPOL), and kitchen stewarding operations." },
    { name: "Cook Helper", description: "Master kitchen preparation, station organization, cooking temperatures, and professional knife skills." },
    { name: "Waiters", description: "Learn restaurant table setting, guest hosting, beverage service, and international dining etiquette." },
    { name: "Housekeeping Attendant", description: "Master guest cabin cleaning, turn-down service, laundry management, and sanitation guidelines." },
    { name: "Laundry Technician", description: "Master heavy laundry operation, chemical safety, fabric care, and clothing pressing procedures." }
  ];

  console.log("Seeding training programs...");
  const programMap: { [name: string]: string } = {};

  for (const p of programsToSeed) {
    const program = await prisma.trainingProgram.upsert({
      where: { name: p.name },
      update: { description: p.description },
      create: {
        name: p.name,
        description: p.description,
        isActive: true,
      },
    });
    programMap[p.name] = program.id;
  }

  for (const q of questions) {
    let programName = q.role;
    if (q.role === "Galley Utility" || q.role === "Kitchen Steward") {
      programName = "Galley Steward";
    }

    const trainingProgramId = programMap[programName];
    if (!trainingProgramId) {
      console.warn(`Warning: Program ${programName} not found in map, skipping question.`);
      continue;
    }

    await prisma.question.create({
      data: {
        trainingProgramId,
        category: q.category,
        difficulty: q.difficulty,
        questionText: q.questionText,
        questionTextIn: q.questionTextIn,
        sampleAnswer: q.sampleAnswer,
        sampleAnswerIn: q.sampleAnswerIn,
        keywords: q.keywords,
      },
    });
    console.log(`Created question for ${programName}`);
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
