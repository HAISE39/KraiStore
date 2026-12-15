import type { Category, Product, StoreData, StoreSettings } from "./types";

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "KraiStore",
  description:
    "KraiStore adalah toko digital gaming pilihan yang menghadirkan item, akun, dan kebutuhan game berkualitas dengan kurasi yang rapi.",
  logoUrl: "",
  heroDescription:
    "Kami menyediakan beberapa pilihan item untuk kebutuhan game Anda. Temukan berbagai item digital pilihan dengan mudah melalui katalog KraiStore.",
  themeColor: "#8B5CF6",
};

export const STORAGE_KEY = "kraistore:store:v1";
export const DATA_VERSION = 1;

const now = Date.parse("2026-12-10T09:00:00.000Z");

export const SEED_CATEGORIES: Category[] = [
  {
    id: "cat-game-items",
    name: "Game Items",
    slug: "game-items",
    description:
      "Bundle, skin, dan item kosmetik pilihan untuk memperkaya koleksi game Anda.",
    icon: "gamepad",
    createdAt: now,
  },
  {
    id: "cat-account",
    name: "Account",
    slug: "account",
    description:
      "Akun siap pakai dengan progres, rank, dan koleksi yang sudah tertata.",
    icon: "account",
    createdAt: now + 1,
  },
  {
    id: "cat-currency",
    name: "Currency",
    slug: "currency",
    description:
      "Crystal, koin, dan mata uang in-game untuk kebutuhan upgrade Anda.",
    icon: "coins",
    createdAt: now + 2,
  },
  {
    id: "cat-equipment",
    name: "Equipment",
    slug: "equipment",
    description:
      "Weapon, armor, dan gear langka dengan tampilan serta stat unggulan.",
    icon: "sword",
    createdAt: now + 3,
  },
  {
    id: "cat-others",
    name: "Others",
    slug: "others",
    description:
      "Voucher, relic, dan item digital lain di luar kategori utama.",
    icon: "package",
    createdAt: now + 4,
  },
];

function gallery(slug: string, count = 3): string[] {
  return Array.from(
    { length: count },
    (_, index) => `/images/products/gallery/${slug}-${index + 1}.jpg`,
  );
}

function image(slug: string): string {
  return `/images/products/${slug}.jpg`;
}

export const SEED_PRODUCTS: Product[] = [
  {
    id: "prd-obsidian-aetherblade",
    productId: "KRS-0001",
    name: "Obsidian Aetherblade",
    slug: "obsidian-aetherblade",
    categoryId: "cat-equipment",
    price: 249000,
    shortDescription:
      "Greatsword legendaris dengan bilah kristal obsidian dan efek rune violet.",
    description:
      "Tempa dari obsidian murni di jantung Gunung Aether, Obsidian Aetherblade adalah greatsword legendaris dengan bilah kristal tajam dan ukiran rune yang menyala halus saat digunakan.\n\nSetiap tarikan serangan menghasilkan jejak partikel violet yang tidak mengganggu performa. Item ini cocok untuk pemain yang ingin tampil dominan tanpa efek yang terlalu ramai.\n\nYang Anda dapatkan:\n- 1x Obsidian Aetherblade (skin permanen)\n- Efek rune violet dan animasi tarikan khusus\n- Bonus emote \"Aether Draw\"\n\nCatatan: item bersifat digital dan dikirim setelah detail pesanan dikonfirmasi.",
    mainImage: image("obsidian-aetherblade"),
    previewImages: gallery("obsidian-aetherblade"),
    status: "active",
    createdAt: now + 10,
    updatedAt: now + 10,
  },
  {
    id: "prd-nightveil-mythic-account",
    productId: "KRS-0002",
    name: "Nightveil Mythic Account",
    slug: "nightveil-mythic-account",
    categoryId: "cat-account",
    price: 1850000,
    shortDescription:
      "Akun Mythic dengan 42 skin legendaris, rank Immortal, dan koleksi musim lengkap.",
    description:
      "Nightveil Mythic Account adalah akun yang sudah matang dengan koleksi lengkap dari lima musim terakhir. Rank tertinggi Immortal sudah terbuka, lengkap dengan border profil animasi dan 42 skin legendaris pilihan.\n\nSemua hero utama sudah terbuka. Akun juga memiliki lebih dari 18.000 currency tersisa dan battle pass aktif hingga akhir musim.\n\nYang Anda dapatkan:\n- Rank Immortal dengan MMR stabil\n- 42 skin legendaris dan 6 skin Mythic\n- 18.500 currency tersisa\n- Email awal tidak terikat dan dapat diganti\n\nCatatan: verifikasi akun dilakukan sebelum serah terima. Detail login diberikan melalui admin.",
    mainImage: image("nightveil-mythic-account"),
    previewImages: gallery("nightveil-mythic-account"),
    status: "active",
    createdAt: now + 11,
    updatedAt: now + 12,
  },
  {
    id: "prd-crown-of-the-abyss-set",
    productId: "KRS-0003",
    name: "Crown of the Abyss Set",
    slug: "crown-of-the-abyss-set",
    categoryId: "cat-equipment",
    price: 389000,
    shortDescription:
      "Set armor legendaris dengan mahkota obsidian dan enam permata ungu.",
    description:
      "Crown of the Abyss Set menggabungkan pelat obsidian gelap dengan aksen mahkota yang tegas. Setiap bagian armor memiliki enam permata ungu yang berpendar lembut mengikuti gerakan karakter.\n\nSet ini terdiri dari chestplate, gauntlet, greaves, dan mahkota. Terdapat efek set \"Abyssal Aura\" ketika seluruh bagian dipakai bersamaan.\n\nYang Anda dapatkan:\n- 4 bagian armor set lengkap\n- Efek set Abyssal Aura\n- Bonus banner profil \"Deep Crown\"\n\nCatatan: item bersifat digital dan dapat dipasang di semua karakter pada server utama.",
    mainImage: image("crown-of-the-abyss-set"),
    previewImages: gallery("crown-of-the-abyss-set"),
    status: "active",
    createdAt: now + 12,
    updatedAt: now + 12,
  },
  {
    id: "prd-voidshard-crystals",
    productId: "KRS-0004",
    name: "Voidshard 10.000 Crystals",
    slug: "voidshard-10000-crystals",
    categoryId: "cat-currency",
    price: 179000,
    shortDescription:
      "Paket 10.000 Voidshard Crystals untuk upgrade senjata dan karakter.",
    description:
      "Voidshard Crystals adalah mata uang utama untuk upgrade senjata, membuka slot rune, dan mempercepat riset karakter. Paket ini berisi 10.000 crystal dengan bonus 500 crystal untuk pembelian pertama.\n\nPengisian dilakukan langsung ke ID karakter yang Anda berikan. Tidak perlu login ke akun Anda.\n\nYang Anda dapatkan:\n- 10.000 Voidshard Crystals\n- Bonus 500 crystals (pembelian pertama)\n- Proses pengisian 5-15 menit setelah konfirmasi\n\nCatatan: pastikan ID karakter dan server sudah benar sebelum konfirmasi.",
    mainImage: image("voidshard-10000-crystals"),
    previewImages: gallery("voidshard-10000-crystals"),
    status: "active",
    createdAt: now + 13,
    updatedAt: now + 13,
  },
  {
    id: "prd-sakura-ronin-bundle",
    productId: "KRS-0005",
    name: "Sakura Ronin Bundle",
    slug: "sakura-ronin-bundle",
    categoryId: "cat-game-items",
    price: 215000,
    shortDescription:
      "Bundle katana, kostum ronin, dan emote kelopak sakura bernuansa ungu gelap.",
    description:
      "Sakura Ronin Bundle membawa suasana tenang namun mematikan. Bundle ini berisi katana kelopak sakura, kostum ronin berwarna hitam-ungu, serta emote \"Falling Petals\" yang elegan.\n\nEfek kelopak mengikuti ayunan senjata tanpa menutupi layar, sehingga tetap nyaman digunakan saat pertandingan kompetitif.\n\nYang Anda dapatkan:\n- Skin katana \"Sakura Edge\"\n- Kostum \"Ronin of Dusk\"\n- Emote \"Falling Petals\"\n- Spray grafis bunga sakura\n\nCatatan: bundle hanya tersedia untuk kelas Samurai dan Assassin.",
    mainImage: image("sakura-ronin-bundle"),
    previewImages: gallery("sakura-ronin-bundle"),
    status: "active",
    createdAt: now + 14,
    updatedAt: now + 14,
  },
  {
    id: "prd-astral-fox-companion",
    productId: "KRS-0006",
    name: "Astral Fox Companion",
    slug: "astral-fox-companion",
    categoryId: "cat-game-items",
    price: 149000,
    shortDescription:
      "Companion rubah astral dengan bulu berpendar dan animasi mengambang.",
    description:
      "Astral Fox Companion adalah teman perjalanan yang terinspirasi dari rasi bintang. Rubah kecil ini memiliki bulu lavender berpendar dengan pola bintang yang bergerak perlahan di tubuhnya.\n\nCompanion ini tidak memberikan bonus stat, tetapi memiliki animasi reaksi unik saat pemain membuka inventori atau memasuki dungeon.\n\nYang Anda dapatkan:\n- 1x Astral Fox Companion\n- Animasi idle, lari, dan reaksi khusus\n- Nama panggilan yang dapat diubah\n\nCatatan: dapat dipakai bersamaan dengan companion lain.",
    mainImage: image("astral-fox-companion"),
    previewImages: gallery("astral-fox-companion"),
    status: "active",
    createdAt: now + 15,
    updatedAt: now + 15,
  },
  {
    id: "prd-ascension-starter-account",
    productId: "KRS-0007",
    name: "Ascension Starter Account",
    slug: "ascension-starter-account",
    categoryId: "cat-account",
    price: 425000,
    shortDescription:
      "Akun awal dengan 3 karakter level 60, set armor ungu, dan modal naik cepat.",
    description:
      "Ascension Starter Account cocok untuk pemain yang ingin langsung masuk ke konten mid-game tanpa grinding dari awal. Tiga karakter sudah berada di level 60 dengan gear set ungu yang siap dipakai.\n\nAkun masih memiliki banyak misi cerita yang belum diselesaikan, sehingga Anda tetap bisa menikmati progres awal dengan modal yang kuat.\n\nYang Anda dapatkan:\n- 3 karakter level 60\n- Set armor ungu lengkap untuk karakter utama\n- 2.500 currency tersisa\n- Misi cerita bab 1-4 masih tersedia\n\nCatatan: email awal tidak terikat dan dapat diganti saat serah terima.",
    mainImage: image("ascension-starter-account"),
    previewImages: gallery("ascension-starter-account"),
    status: "active",
    createdAt: now + 16,
    updatedAt: now + 16,
  },
  {
    id: "prd-emberforge-relic-chest",
    productId: "KRS-0008",
    name: "Emberforge Relic Chest",
    slug: "emberforge-relic-chest",
    categoryId: "cat-others",
    price: 129000,
    shortDescription:
      "Peti relic berisi lima item acak dengan peluang mendapatkan gear langka.",
    description:
      "Emberforge Relic Chest adalah peti relic yang ditempa di bengkel bawah tanah. Setiap peti berisi lima item acak dengan peluang mendapatkan gear langka atau bahan upgrade berkualitas tinggi.\n\nIsi peti ditentukan saat dibuka dan tercatat di riwayat inventori Anda.\n\nYang Anda dapatkan:\n- 1x Emberforge Relic Chest\n- 5 item acak (minimal rarity Rare)\n- Peluang 12% untuk item Epic\n\nCatatan: hadiah peti tidak dapat ditukar atau dikembalikan setelah dibuka.",
    mainImage: image("emberforge-relic-chest"),
    previewImages: gallery("emberforge-relic-chest"),
    status: "active",
    createdAt: now + 17,
    updatedAt: now + 17,
  },
  {
    id: "prd-raid-prestige-voucher",
    productId: "KRS-0009",
    name: "Raid Prestige Voucher",
    slug: "raid-prestige-voucher",
    categoryId: "cat-others",
    price: 99000,
    shortDescription:
      "Voucher 500 Prestige Points untuk ditukar dengan hadiah raid eksklusif.",
    description:
      "Raid Prestige Voucher berisi 500 Prestige Points yang dapat ditukar di toko raid dengan hadiah eksklusif, termasuk mount dan judul profil.\n\nVoucher dapat ditumpuk hingga 10 kali dalam satu periode event.\n\nYang Anda dapatkan:\n- Kode voucher 500 Prestige Points\n- Masa berlaku 30 hari sejak diterima\n\nCatatan: voucher akan tersedia setelah event raid berikutnya dibuka.",
    mainImage: image("raid-prestige-voucher"),
    previewImages: gallery("raid-prestige-voucher"),
    status: "draft",
    createdAt: now + 18,
    updatedAt: now + 18,
  },
];

export function createSeedData(): StoreData {
  return {
    categories: SEED_CATEGORIES.map((category) => ({ ...category })),
    products: SEED_PRODUCTS.map((product) => ({
      ...product,
      previewImages: [...product.previewImages],
    })),
    settings: { ...DEFAULT_SETTINGS },
    nextProductSequence: SEED_PRODUCTS.length + 1,
  };
}
