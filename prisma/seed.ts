import { PrismaClient } from "../src/generated/prisma";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const hash = (password: string) => bcrypt.hashSync(password, 10);

type SeedVariant = {
  label: string;
  retailPrice: number;
  wholesalePrice: number;
  wholesaleMinQty: number;
  stock?: number;
};

type SeedProduct = {
  name: string;
  nameUr: string;
  slug: string;
  description: string;
  descriptionUr: string;
  category: string;
  emoji: string;
  isFeatured?: boolean;
  variants: SeedVariant[];
};

const categories = [
  { name: "Fragrance Oils", nameUr: "خوشبو کے تیل", slug: "fragrance-oils", emoji: "🌿", description: "Premium perfume oils for resellers and perfume makers.", sortOrder: 1 },
  { name: "Attar & Oud", nameUr: "عطر اور عود", slug: "attar-oud", emoji: "🕌", description: "Traditional attars and rich oud blends.", sortOrder: 2 },
  { name: "Empty Bottles", nameUr: "خالی بوتلیں", slug: "empty-bottles", emoji: "🧴", description: "Perfume-grade glass bottles in every size.", sortOrder: 3 },
  { name: "Attar Bottles", nameUr: "عطر کی بوتلیں", slug: "attar-bottles", emoji: "💎", description: "Small roll-on and attar bottles for retail packing.", sortOrder: 4 },
  { name: "Lab & Accessories", nameUr: "لیب اور لوازمات", slug: "accessories", emoji: "🧪", description: "Beakers, cylinders, funnels and mixing tools.", sortOrder: 5 },
  { name: "Gift Sets", nameUr: "گفٹ سیٹ", slug: "gift-sets", emoji: "🎁", description: "Ready-to-gift curated sets at bulk-friendly prices.", sortOrder: 6 },
];

const products: SeedProduct[] = [
  {
    name: "Creed Aventus Inspired Oil",
    nameUr: "کریڈ ایونٹس انسپائرڈ آئل",
    slug: "creed-aventus-inspired-oil",
    description:
      "A confident fruity-smoky profile with pineapple-style freshness, birch smoke and a woody-musk base. One of our best sellers for men's perfume ranges and resale.",
    descriptionUr:
      "پائن ایپل کی تازگی، برچ اسموک اور ووڈی مسک بیس کے ساتھ ایک بااعتماد خوشبو۔ مردوں کے پرفیوم رینج اور ری سیل کے لیے سب سے زیادہ فروخت ہونے والا آئل۔",
    category: "fragrance-oils",
    emoji: "🍍",
    isFeatured: true,
    variants: [
      { label: "100 ml", retailPrice: 3600, wholesalePrice: 3000, wholesaleMinQty: 5, stock: 120 },
      { label: "500 ml", retailPrice: 16000, wholesalePrice: 14000, wholesaleMinQty: 3, stock: 40 },
      { label: "1 kg", retailPrice: 30000, wholesalePrice: 26000, wholesaleMinQty: 2, stock: 20 },
    ],
  },
  {
    name: "Khamrah Inspired Oil",
    nameUr: "خمرہ انسپائرڈ آئل",
    slug: "khamrah-inspired-oil",
    description:
      "Warm dates, cinnamon and creamy vanilla wrapped in amber. A crowd favourite for winter collections and gift packs.",
    descriptionUr:
      "گرم کھجور، دار چینی اور کریمی ونیلا عنبر میں لپٹی ہوئی۔ سردیوں کی کلیکشن اور گفٹ پیک کے لیے پسندیدہ خوشبو۔",
    category: "fragrance-oils",
    emoji: "🍯",
    isFeatured: true,
    variants: [
      { label: "100 ml", retailPrice: 3000, wholesalePrice: 2500, wholesaleMinQty: 5, stock: 150 },
      { label: "500 ml", retailPrice: 13500, wholesalePrice: 11500, wholesaleMinQty: 3, stock: 45 },
      { label: "1 kg", retailPrice: 25000, wholesalePrice: 21000, wholesaleMinQty: 2, stock: 25 },
    ],
  },
  {
    name: "White Oud",
    nameUr: "وائٹ عود",
    slug: "white-oud",
    description:
      "A clean, creamy oud with soft florals and a smooth woody finish. Elegant on its own and a strong base for blending.",
    descriptionUr:
      "نرم پھولوں اور ہموار ووڈی اختتام کے ساتھ صاف اور کریمی عود۔ اکیلا بھی خوبصورت اور مکس کرنے کے لیے مضبوط بیس۔",
    category: "fragrance-oils",
    emoji: "🤍",
    isFeatured: true,
    variants: [
      { label: "100 ml", retailPrice: 3600, wholesalePrice: 3100, wholesaleMinQty: 5, stock: 90 },
      { label: "500 ml", retailPrice: 17000, wholesalePrice: 14500, wholesaleMinQty: 3, stock: 35 },
      { label: "1 kg", retailPrice: 32000, wholesalePrice: 27000, wholesaleMinQty: 2, stock: 18 },
    ],
  },
  {
    name: "Blue Sea",
    nameUr: "بلیو سی",
    slug: "blue-sea",
    description:
      "Fresh aquatic notes with a citrus lift and a clean musk trail. A reliable everyday scent that sells well in every season.",
    descriptionUr:
      "تازہ آبی نوٹس، لیموں کی چمک اور صاف مسک کی خوشبو۔ ہر موسم میں بک جانے والی روزمرہ کی خوشبو۔",
    category: "fragrance-oils",
    emoji: "🌊",
    variants: [
      { label: "100 ml", retailPrice: 2200, wholesalePrice: 1800, wholesaleMinQty: 5, stock: 200 },
      { label: "500 ml", retailPrice: 10000, wholesalePrice: 8500, wholesaleMinQty: 3, stock: 60 },
      { label: "1 kg", retailPrice: 19000, wholesalePrice: 16000, wholesaleMinQty: 2, stock: 30 },
    ],
  },
  {
    name: "Musk Silk",
    nameUr: "مسک سلک",
    slug: "musk-silk",
    description:
      "A soft powdery musk with silky florals and a hint of sweetness. Popular for body mists and feminine ranges.",
    descriptionUr:
      "نرم پاؤڈری مسک، ریشمی پھول اور ہلکی مٹھاس۔ باڈی مسٹ اور زنانہ رینج کے لیے مقبول۔",
    category: "fragrance-oils",
    emoji: "🌸",
    variants: [
      { label: "100 ml", retailPrice: 7500, wholesalePrice: 6500, wholesaleMinQty: 5, stock: 70 },
      { label: "500 ml", retailPrice: 35000, wholesalePrice: 30000, wholesaleMinQty: 3, stock: 22 },
      { label: "1 kg", retailPrice: 68000, wholesalePrice: 58000, wholesaleMinQty: 2, stock: 10 },
    ],
  },
  {
    name: "Gucci Flora Inspired Oil",
    nameUr: "گچی فلورا انسپائرڈ آئل",
    slug: "gucci-flora-inspired-oil",
    description:
      "A bright floral bouquet with peony, citrus and soft vanilla. A safe, giftable profile for retail shelves.",
    descriptionUr:
      "پیونی، لیموں اور نرم ونیلا کے ساتھ روشن پھولوں کا گلدستہ۔ ریٹیل شیلف کے لیے محفوظ اور گفٹ کے قابل خوشبو۔",
    category: "fragrance-oils",
    emoji: "🌺",
    variants: [
      { label: "100 ml", retailPrice: 2800, wholesalePrice: 2300, wholesaleMinQty: 5, stock: 110 },
      { label: "500 ml", retailPrice: 12500, wholesalePrice: 10500, wholesaleMinQty: 3, stock: 40 },
      { label: "1 kg", retailPrice: 24000, wholesalePrice: 20000, wholesaleMinQty: 2, stock: 20 },
    ],
  },
  {
    name: "Hawas Rasasi Inspired Oil",
    nameUr: "حواس راساسی انسپائرڈ آئل",
    slug: "hawas-rasasi-inspired-oil",
    description:
      "A fresh, blue fragrance with apple, bergamot and ambergris. Mass appeal and a steady repeat-purchase item.",
    descriptionUr:
      "سیب، برگاموٹ اور امبرگریس کے ساتھ تازہ نیلی خوشبو۔ ہر کسی کو پسند آنے والی اور بار بار خریدی جانے والی خوشبو۔",
    category: "fragrance-oils",
    emoji: "🌿",
    variants: [
      { label: "100 ml", retailPrice: 2800, wholesalePrice: 2300, wholesaleMinQty: 5, stock: 130 },
      { label: "500 ml", retailPrice: 12500, wholesalePrice: 10500, wholesaleMinQty: 3, stock: 42 },
      { label: "1 kg", retailPrice: 24000, wholesalePrice: 20000, wholesaleMinQty: 2, stock: 21 },
    ],
  },
  {
    name: "Royal Oud Attar",
    nameUr: "رائل عود عطر",
    slug: "royal-oud-attar",
    description:
      "A traditional attar built on deep oud, rose and sandalwood. Alcohol-free and packed in classic roll-on bottles.",
    descriptionUr:
      "گہرے عود، گلاب اور چندن پر بنایا گیا روایتی عطر۔ الکحل فری اور کلاسک رول آن بوتل میں۔",
    category: "attar-oud",
    emoji: "🕌",
    isFeatured: true,
    variants: [
      { label: "3 ml", retailPrice: 450, wholesalePrice: 350, wholesaleMinQty: 12, stock: 300 },
      { label: "6 ml", retailPrice: 800, wholesalePrice: 650, wholesaleMinQty: 6, stock: 180 },
      { label: "12 ml", retailPrice: 1500, wholesalePrice: 1200, wholesaleMinQty: 3, stock: 90 },
    ],
  },
  {
    name: "Musk Al Tahara Attar",
    nameUr: "مسک الطہارہ عطر",
    slug: "musk-al-tahara-attar",
    description:
      "A soft, clean white musk attar that suits daily wear. A dependable everyday line for local retailers.",
    descriptionUr:
      "نرم اور صاف سفید مسک عطر جو روزانہ پہننے کے لیے موزوں ہے۔ مقامی ریٹیلرز کے لیے قابلِ بھروسہ روزمرہ عطر۔",
    category: "attar-oud",
    emoji: "🤍",
    variants: [
      { label: "3 ml", retailPrice: 250, wholesalePrice: 190, wholesaleMinQty: 12, stock: 400 },
      { label: "6 ml", retailPrice: 450, wholesalePrice: 350, wholesaleMinQty: 6, stock: 220 },
      { label: "12 ml", retailPrice: 850, wholesalePrice: 680, wholesaleMinQty: 3, stock: 110 },
    ],
  },
  {
    name: "Baccarat Crystal Bottle",
    nameUr: "بکاراٹ کرسٹل بوتل",
    slug: "baccarat-crystal-bottle",
    description:
      "A heavy, crystal-style perfume bottle with a decorative cap. The premium feel customers expect at a resale-friendly price.",
    descriptionUr:
      "سجاوٹی ڈھکن کے ساتھ بھاری کرسٹل طرز کی پرفیوم بوتل۔ پریمیم احساس، ری سیل کے لیے مناسب قیمت۔",
    category: "empty-bottles",
    emoji: "🧴",
    isFeatured: true,
    variants: [
      { label: "50 ml", retailPrice: 220, wholesalePrice: 170, wholesaleMinQty: 24, stock: 600 },
      { label: "100 ml", retailPrice: 320, wholesalePrice: 260, wholesaleMinQty: 12, stock: 320 },
    ],
  },
  {
    name: "Cubicle Perfume Bottle",
    nameUr: "کیوبیکل پرفیوم بوتل",
    slug: "cubicle-perfume-bottle",
    description:
      "A clean cubic bottle with a snug spray cap. Available in three sizes for testers, retail packs and gift boxes.",
    descriptionUr:
      "مضبوط اسپرے ڈھکن کے ساتھ صاف کیوبک بوتل۔ ٹیسٹر، ریٹیل پیک اور گفٹ باکس کے لیے تین سائز میں دستیاب۔",
    category: "empty-bottles",
    emoji: "🫙",
    variants: [
      { label: "30 ml", retailPrice: 180, wholesalePrice: 140, wholesaleMinQty: 24, stock: 500 },
      { label: "50 ml", retailPrice: 220, wholesalePrice: 175, wholesaleMinQty: 24, stock: 450 },
      { label: "100 ml", retailPrice: 300, wholesalePrice: 240, wholesaleMinQty: 12, stock: 260 },
    ],
  },
  {
    name: "Amber Glass Bottle",
    nameUr: "امبر گلاس بوتل",
    slug: "amber-glass-bottle",
    description:
      "UV-protective amber glass that keeps oils fresh for longer. A practical bulk pick for perfume makers.",
    descriptionUr:
      "یووی سے حفاظت کرنے والا امبر گلاس جو تیل کو زیادہ دیر تازہ رکھتا ہے۔ پرفیوم بنانے والوں کے لیے بہترین بلک آپشن۔",
    category: "empty-bottles",
    emoji: "🍶",
    variants: [
      { label: "50 ml", retailPrice: 260, wholesalePrice: 210, wholesaleMinQty: 24, stock: 380 },
      { label: "100 ml", retailPrice: 360, wholesalePrice: 290, wholesaleMinQty: 12, stock: 240 },
      { label: "250 ml", retailPrice: 600, wholesalePrice: 500, wholesaleMinQty: 6, stock: 120 },
    ],
  },
  {
    name: "Classic Attar Bottle (ES Series)",
    nameUr: "کلاسک عطر بوتل (ای ایس سیریز)",
    slug: "classic-attar-bottle-es-series",
    description:
      "The classic small attar bottle with a tight roll-on cap. Sold in bulk packs for local attar sellers.",
    descriptionUr:
      "مضبوط رول آن ڈھکن کے ساتھ کلاسک چھوٹی عطر بوتل۔ مقامی عطر فروشوں کے لیے بلک پیک میں دستیاب۔",
    category: "attar-bottles",
    emoji: "💎",
    variants: [
      { label: "3 ml", retailPrice: 100, wholesalePrice: 75, wholesaleMinQty: 50, stock: 900 },
      { label: "6 ml", retailPrice: 120, wholesalePrice: 90, wholesaleMinQty: 24, stock: 700 },
      { label: "12 ml", retailPrice: 150, wholesalePrice: 110, wholesaleMinQty: 12, stock: 400 },
    ],
  },
  {
    name: "Velvet Pouch Attar Bottle",
    nameUr: "ویلویٹ پاؤچ عطر بوتل",
    slug: "velvet-pouch-attar-bottle",
    description:
      "An attar bottle that comes with a soft velvet pouch — a ready gift at a wholesale price.",
    descriptionUr:
      "نرم ویلویٹ پاؤچ کے ساتھ عطر بوتل — ہول سیل قیمت پر تیار تحفہ۔",
    category: "attar-bottles",
    emoji: "👝",
    variants: [
      { label: "6 ml", retailPrice: 180, wholesalePrice: 140, wholesaleMinQty: 24, stock: 300 },
      { label: "12 ml", retailPrice: 240, wholesalePrice: 190, wholesaleMinQty: 12, stock: 180 },
    ],
  },
  {
    name: "Glass Beaker Set",
    nameUr: "گلاس بیکر سیٹ",
    slug: "glass-beaker-set",
    description:
      "Borosilicate beakers with clear markings for accurate mixing. A must-have for small perfume labs.",
    descriptionUr:
      "درست مکسنگ کے لیے واضح نشانات کے ساتھ بوروسیلیکیٹ بیکر۔ چھوٹی پرفیوم لیب کے لیے ضروری سامان۔",
    category: "accessories",
    emoji: "🧪",
    variants: [
      { label: "100 ml", retailPrice: 250, wholesalePrice: 200, wholesaleMinQty: 12, stock: 140 },
      { label: "250 ml", retailPrice: 400, wholesalePrice: 320, wholesaleMinQty: 6, stock: 90 },
      { label: "500 ml", retailPrice: 600, wholesalePrice: 480, wholesaleMinQty: 6, stock: 60 },
    ],
  },
  {
    name: "Measuring Cylinder",
    nameUr: "ماپنے کا سلنڈر",
    slug: "measuring-cylinder",
    description:
      "A sturdy measuring cylinder with easy-to-read graduations. Available in two lab-friendly sizes.",
    descriptionUr:
      "آسانی سے پڑھے جانے والے نشانات کے ساتھ مضبوط پیمائشی سلنڈر۔ لیب کے لیے دو سائز میں دستیاب۔",
    category: "accessories",
    emoji: "⚗️",
    variants: [
      { label: "50 ml", retailPrice: 350, wholesalePrice: 280, wholesaleMinQty: 6, stock: 80 },
      { label: "100 ml", retailPrice: 420, wholesalePrice: 340, wholesaleMinQty: 6, stock: 65 },
    ],
  },
  {
    name: "Signature Oil Gift Set",
    nameUr: "سگنیچر آئل گفٹ سیٹ",
    slug: "signature-oil-gift-set",
    description:
      "Three of our best-selling oils in 100 ml bottles, packed in a rigid gift box. Great for Eid and wedding gifting.",
    descriptionUr:
      "ہمارے تین سب سے زیادہ فروخت ہونے والے تیل 100ml بوتلوں میں، مضبوط گفٹ باکس میں۔ عید اور شادی کے تحائف کے لیے بہترین۔",
    category: "gift-sets",
    emoji: "🎁",
    isFeatured: true,
    variants: [
      { label: "3 × 100 ml set", retailPrice: 8500, wholesalePrice: 7200, wholesaleMinQty: 3, stock: 45 },
    ],
  },
  {
    name: "Attar Discovery Set",
    nameUr: "عطر ڈسکوری سیٹ",
    slug: "attar-discovery-set",
    description:
      "Six 3 ml attars in a display tray — an easy way for customers to try the full range before buying full sizes.",
    descriptionUr:
      "ڈسپلے ٹرے میں چھ 3ml عطر — گاہکوں کے لیے پوری رینج آزمانے کا آسان طریقہ۔",
    category: "gift-sets",
    emoji: "🎀",
    variants: [
      { label: "6 × 3 ml set", retailPrice: 1200, wholesalePrice: 950, wholesaleMinQty: 5, stock: 60 },
    ],
  },
];

const branches = [
  { name: "Bulkly Lahore — Gulberg", address: "42-C, Main Boulevard, Gulberg III", city: "Lahore", phone: "0300 111 2223", hours: "Mon–Sat, 10:00 am – 9:00 pm", sortOrder: 1 },
  { name: "Bulkly Karachi — Clifton", address: "Shop 12, Dolmen Mall, Clifton", city: "Karachi", phone: "0300 111 2224", hours: "Mon–Sun, 11:00 am – 10:00 pm", sortOrder: 2 },
  { name: "Bulkly Islamabad — Blue Area", address: "Office 8, Jinnah Avenue, Blue Area", city: "Islamabad", phone: "0300 111 2225", hours: "Mon–Sat, 10:00 am – 8:00 pm", sortOrder: 3 },
];

const reviews = [
  { product: "creed-aventus-inspired-oil", name: "Ahmed R.", rating: 5, comment: "Smell lasts all day and the projection is excellent. Exactly the profile my customers ask for." },
  { product: "blue-sea", name: "Sami K.", rating: 5, comment: "Best value in this price range. I ordered 24 pieces for my shop and sold out in a week." },
  { product: "baccarat-crystal-bottle", name: "Hira S.", rating: 4, comment: "Glass quality is premium and the caps fit perfectly. Packaging could be a little stronger." },
  { product: "white-oud", name: "Usman T.", rating: 5, comment: "The bulk rate is genuinely wholesale. This is my third repeat order." },
];

async function main() {
  if (process.env.SEED_IF_EMPTY === "1") {
    const existing = await prisma.product.count();
    if (existing > 0) {
      console.log(`Database already has ${existing} products — skipping seed.`);
      return;
    }
  }

  console.log("Cleaning old data...");
  await prisma.review.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.variant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.branch.deleteMany();
  await prisma.user.deleteMany();

  console.log("Seeding categories...");
  const categoryMap = new Map<string, string>();
  for (const category of categories) {
    const created = await prisma.category.create({ data: category });
    categoryMap.set(category.slug, created.id);
  }

  console.log("Seeding products...");
  for (const product of products) {
    const categoryId = categoryMap.get(product.category);
    if (!categoryId) throw new Error(`Missing category: ${product.category}`);
    await prisma.product.create({
      data: {
        name: product.name,
        nameUr: product.nameUr,
        slug: product.slug,
        description: product.description,
        descriptionUr: product.descriptionUr,
        emoji: product.emoji,
        isFeatured: product.isFeatured ?? false,
        categoryId,
        variants: {
          create: product.variants.map((variant, index) => ({
            label: variant.label,
            retailPrice: variant.retailPrice,
            wholesalePrice: variant.wholesalePrice,
            wholesaleMinQty: variant.wholesaleMinQty,
            stock: variant.stock ?? 100,
            sortOrder: index,
          })),
        },
      },
    });
  }

  console.log("Seeding branches...");
  await prisma.branch.createMany({ data: branches });

  console.log("Seeding reviews...");
  for (const review of reviews) {
    const product = await prisma.product.findUnique({ where: { slug: review.product } });
    if (product) {
      await prisma.review.create({
        data: { productId: product.id, name: review.name, rating: review.rating, comment: review.comment },
      });
    }
  }

  console.log("Seeding users...");
  const admin = await prisma.user.create({
    data: {
      name: "Ayesha Khan",
      email: "admin@bulkly.pk",
      phone: "0300 111 2223",
      passwordHash: hash("Admin@12345"),
      role: "ADMIN",
    },
  });

  const wholesaler = await prisma.user.create({
    data: {
      name: "Bilal Ahmed",
      email: "bilal@bulkly.pk",
      phone: "0321 445 8890",
      passwordHash: hash("Demo@12345"),
      wholesaleStatus: "APPROVED",
      businessName: "Bilal Traders",
      businessAddress: "Shop 4, Shah Alam Market, Lahore",
      ntn: "1234567-8",
    },
  });

  await prisma.user.create({
    data: {
      name: "Sana Iqbal",
      email: "sana@bulkly.pk",
      phone: "0333 221 7788",
      passwordHash: hash("Demo@12345"),
      wholesaleStatus: "PENDING",
      businessName: "Sana Perfumes",
      businessAddress: "Main Bazar, Rawalpindi",
      ntn: "7654321-2",
    },
  });

  console.log("Seeding demo orders...");
  const creed = await prisma.product.findUnique({ where: { slug: "creed-aventus-inspired-oil" }, include: { variants: true } });
  const blueSea = await prisma.product.findUnique({ where: { slug: "blue-sea" }, include: { variants: true } });
  const baccarat = await prisma.product.findUnique({ where: { slug: "baccarat-crystal-bottle" }, include: { variants: true } });
  const attarBottle = await prisma.product.findUnique({ where: { slug: "classic-attar-bottle-es-series" }, include: { variants: true } });

  if (creed && blueSea && baccarat && attarBottle) {
    const creed100 = creed.variants.find((v) => v.label === "100 ml")!;
    const blue100 = blueSea.variants.find((v) => v.label === "100 ml")!;
    const baccarat50 = baccarat.variants.find((v) => v.label === "50 ml")!;
    const attar3 = attarBottle.variants.find((v) => v.label === "3 ml")!;

    const order1Subtotal = creed100.wholesalePrice * 10 + blue100.wholesalePrice * 24;
    await prisma.order.create({
      data: {
        orderNo: "BLK-2026-1001",
        userId: wholesaler.id,
        customerName: "Bilal Ahmed",
        phone: "0321 445 8890",
        email: "bilal@bulkly.pk",
        pickupBranch: "Bulkly Lahore — Gulberg, 42-C, Main Boulevard, Gulberg III",
        note: "Please pack each bottle separately.",
        subtotal: order1Subtotal,
        total: order1Subtotal,
        status: "COMPLETED",
        createdAt: new Date("2026-11-18T11:30:00Z"),
        items: {
          create: [
            { productId: creed.id, variantId: creed100.id, name: creed.name, variantLabel: creed100.label, qty: 10, unitPrice: creed100.wholesalePrice, lineTotal: creed100.wholesalePrice * 10, priceType: "WHOLESALE" },
            { productId: blueSea.id, variantId: blue100.id, name: blueSea.name, variantLabel: blue100.label, qty: 24, unitPrice: blue100.wholesalePrice, lineTotal: blue100.wholesalePrice * 24, priceType: "WHOLESALE" },
          ],
        },
      },
    });

    const order2Subtotal = baccarat50.wholesalePrice * 24 + attar3.wholesalePrice * 50;
    await prisma.order.create({
      data: {
        orderNo: "BLK-2026-1002",
        userId: wholesaler.id,
        customerName: "Bilal Ahmed",
        phone: "0321 445 8890",
        email: "bilal@bulkly.pk",
        pickupBranch: "Bulkly Karachi — Clifton, Shop 12, Dolmen Mall, Clifton",
        subtotal: order2Subtotal,
        total: order2Subtotal,
        status: "PENDING",
        createdAt: new Date("2026-12-01T08:15:00Z"),
        items: {
          create: [
            { productId: baccarat.id, variantId: baccarat50.id, name: baccarat.name, variantLabel: baccarat50.label, qty: 24, unitPrice: baccarat50.wholesalePrice, lineTotal: baccarat50.wholesalePrice * 24, priceType: "WHOLESALE" },
            { productId: attarBottle.id, variantId: attar3.id, name: attarBottle.name, variantLabel: attar3.label, qty: 50, unitPrice: attar3.wholesalePrice, lineTotal: attar3.wholesalePrice * 50, priceType: "WHOLESALE" },
          ],
        },
      },
    });
  }

  console.log("Seed complete.");
  console.log("Admin login:      admin@bulkly.pk / Admin@12345");
  console.log("Wholesaler login: bilal@bulkly.pk / Demo@12345");
  console.log("Pending login:    sana@bulkly.pk / Demo@12345");
  void admin;
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
