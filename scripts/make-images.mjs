import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public/images/products");
const GAL = path.join(OUT, "gallery");
const ICONS = path.join(ROOT, "node_modules/lucide-static/icons");
const W = 1200;
const H = 900;

const PRODUCTS = [
  { slug: "obsidian-aetherblade", icon: "sword", a1: "#B69CFF", a2: "#6D28D9", seed: 11 },
  { slug: "nightveil-mythic-account", icon: "venetian-mask", a1: "#C4B5FD", a2: "#5B21B6", seed: 23 },
  { slug: "crown-of-the-abyss-set", icon: "crown", a1: "#D8B4FE", a2: "#7C3AED", seed: 37 },
  { slug: "voidshard-10000-crystals", icon: "gem", a1: "#93C5FD", a2: "#7C3AED", seed: 41 },
  { slug: "sakura-ronin-bundle", icon: "flower-2", a1: "#F0ABFC", a2: "#A855F7", seed: 53 },
  { slug: "astral-fox-companion", icon: "paw-print", a1: "#C4B5FD", a2: "#8B5CF6", seed: 67 },
  { slug: "ascension-starter-account", icon: "shield", a1: "#A5B4FC", a2: "#6D28D9", seed: 71 },
  { slug: "raid-prestige-voucher", icon: "ticket", a1: "#FDE68A", a2: "#8B5CF6", seed: 83 },
];

const GENERATED = [
  {
    slug: "emberforge-relic-chest",
    source: path.join(ROOT, "public/images/generated/relic-chest.jpg"),
  },
];

const VARIANTS = [
  { zoom: 1, iconRot: 0, ringRot: 0, beamRot: -24, shiftX: 0, shiftY: 0 },
  { zoom: 1.3, iconRot: -8, ringRot: 28, beamRot: 20, shiftX: 0, shiftY: -6 },
  { zoom: 0.9, iconRot: 7, ringRot: -36, beamRot: 62, shiftX: 0, shiftY: 4 },
  { zoom: 1.08, iconRot: -3, ringRot: 64, beamRot: -68, shiftX: 0, shiftY: 0 },
];

function rng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

async function readIcon(name) {
  const raw = await fs.readFile(path.join(ICONS, `${name}.svg`), "utf8");
  return raw.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>[\s\S]*$/, "");
}

function particles(seed, a1) {
  const rand = rng(seed);
  let out = "";
  for (let i = 0; i < 34; i += 1) {
    const x = 70 + rand() * (W - 140);
    const y = 70 + rand() * (H - 170);
    const r = 1 + rand() * 2.6;
    const o = 0.15 + rand() * 0.55;
    const kind = rand();
    if (kind > 0.82) {
      const s = 4 + rand() * 7;
      out += `<path d="M${x} ${y - s}L${x + s * 0.28} ${y - s * 0.28}L${x + s} ${y}L${x + s * 0.28} ${y + s * 0.28}L${x} ${y + s}L${x - s * 0.28} ${y + s * 0.28}L${x - s} ${y}L${x - s * 0.28} ${y - s * 0.28}Z" fill="${a1}" opacity="${(0.35 + o * 0.5).toFixed(2)}"/>`;
    } else {
      out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="${kind > 0.5 ? a1 : "#ffffff"}" opacity="${o.toFixed(2)}"/>`;
    }
  }
  return out;
}

function buildSvg({ icon, a1, a2, seed, variantIndex }) {
  const v = VARIANTS[variantIndex % VARIANTS.length];
  const cx = 600 + v.shiftX;
  const cy = 436 + v.shiftY;
  const scale = 13.6 * v.zoom;
  const iconSize = 24 * scale;
  const iconX = cx - iconSize / 2;
  const iconY = cy - iconSize / 2 + 2;
  const ringRot = v.ringRot;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="bg" cx="${50 + variantIndex * 2.5}%" cy="${40 + variantIndex * 2}%" r="78%">
      <stop offset="0" stop-color="#1d1138"/>
      <stop offset="0.48" stop-color="#0d0819"/>
      <stop offset="1" stop-color="#05030a"/>
    </radialGradient>
    <radialGradient id="orb" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${a1}" stop-opacity="0.62"/>
      <stop offset="0.36" stop-color="${a2}" stop-opacity="0.34"/>
      <stop offset="0.72" stop-color="${a2}" stop-opacity="0.1"/>
      <stop offset="1" stop-color="${a2}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="floor" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${a1}" stop-opacity="0.42"/>
      <stop offset="1" stop-color="${a1}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${a1}" stop-opacity="0"/>
      <stop offset="0.5" stop-color="${a1}" stop-opacity="0.5"/>
      <stop offset="1" stop-color="${a1}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="iconPaint" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.55" stop-color="#f4efff"/>
      <stop offset="1" stop-color="${a1}"/>
    </linearGradient>
    <linearGradient id="ringPaint" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${a1}" stop-opacity="0.9"/>
      <stop offset="0.55" stop-color="${a2}" stop-opacity="0.35"/>
      <stop offset="1" stop-color="${a1}" stop-opacity="0.05"/>
    </linearGradient>
    <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M60 0H0V60" fill="none" stroke="#ffffff" stroke-opacity="0.055" stroke-width="1"/>
    </pattern>
    <radialGradient id="vignette" cx="50%" cy="46%" r="72%">
      <stop offset="0.55" stop-color="#000000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.78"/>
    </radialGradient>
    <filter id="softGlow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="26"/>
    </filter>
    <filter id="iconGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx="0" dy="10" stdDeviation="16" flood-color="${a2}" flood-opacity="0.9"/>
      <feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#000000" flood-opacity="0.55"/>
    </filter>
    <filter id="tinyGlow" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="5"/>
    </filter>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <rect width="${W}" height="${H}" fill="url(#vignette)" opacity="0.5"/>

  <g transform="rotate(${v.beamRot} ${cx} ${cy})" opacity="0.62">
    <polygon points="${cx - 720},${cy - 150} ${cx + 720},${cy - 300} ${cx + 720},${cy + 280} ${cx - 720},${cy + 110}" fill="url(#beam)" opacity="0.16"/>
    <polygon points="${cx - 760},${cy - 40} ${cx + 760},${cy - 90} ${cx + 760},${cy + 50} ${cx - 760},${cy + 80}" fill="url(#beam)" opacity="0.1"/>
  </g>

  <circle cx="${cx}" cy="${cy}" r="430" fill="url(#orb)"/>
  <circle cx="${cx}" cy="${cy}" r="300" fill="${a1}" opacity="0.2" filter="url(#softGlow)"/>

  <g transform="rotate(${ringRot} ${cx} ${cy})" fill="none">
    <circle cx="${cx}" cy="${cy}" r="322" stroke="url(#ringPaint)" stroke-width="1.6" opacity="0.85"/>
    <circle cx="${cx}" cy="${cy}" r="286" stroke="${a1}" stroke-width="2" stroke-opacity="0.55" stroke-dasharray="2 16" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="372" stroke="url(#ringPaint)" stroke-width="1.2" stroke-dasharray="140 42 26 42" opacity="0.55"/>
    <rect x="${cx - 268}" y="${cy - 268}" width="536" height="536" rx="74" stroke="${a1}" stroke-opacity="0.17" stroke-width="1.4"/>
    <rect x="${cx - 268}" y="${cy - 268}" width="536" height="536" rx="74" stroke="${a1}" stroke-opacity="0.15" stroke-width="1.4" transform="rotate(45 ${cx} ${cy})"/>
    ${[0, 90, 180, 270]
      .map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const px = cx + Math.cos(rad) * 322;
        const py = cy + Math.sin(rad) * 322;
        return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" fill="${a1}" opacity="0.9"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="13" stroke="${a1}" stroke-opacity="0.35" stroke-width="1"/>`;
      })
      .join("")}
  </g>

  <ellipse cx="${cx}" cy="762" rx="350" ry="58" fill="#000000" opacity="0.72" filter="url(#softGlow)"/>
  <ellipse cx="${cx}" cy="748" rx="286" ry="46" fill="url(#floor)"/>
  <ellipse cx="${cx}" cy="740" rx="228" ry="26" fill="${a2}" opacity="0.38" filter="url(#softGlow)"/>

  <g opacity="0.14" transform="translate(${cx - 270} ${cy - 290}) scale(52)" fill="none" stroke="${a1}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" transform-origin="${cx} ${cy}">
    <!-- ghost emblem -->
  </g>

  ${particles(seed, a1)}

  <g filter="url(#iconGlow)" transform="rotate(${v.iconRot} ${cx} ${cy})">
    <g transform="translate(${iconX.toFixed(2)} ${iconY.toFixed(2)}) scale(${scale.toFixed(3)})" fill="none" stroke="url(#iconPaint)" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" color="#f5f0ff">
      ${icon}
    </g>
  </g>

  <g fill="none" stroke="${a1}" stroke-linecap="round" opacity="0.8">
    <path d="M64 96V64H96" stroke-width="2.2"/>
    <path d="M1136 96V64H1104" stroke-width="2.2"/>
    <path d="M64 804V836H96" stroke-width="2.2"/>
    <path d="M1136 804V836H1104" stroke-width="2.2"/>
    <path d="M64 448H84" stroke-width="1.6" opacity="0.6"/>
    <path d="M1116 448H1136" stroke-width="1.6" opacity="0.6"/>
  </g>
  <g fill="${a1}" opacity="0.7">
    <circle cx="600" cy="70" r="3"/>
    <circle cx="600" cy="830" r="3"/>
    <rect x="64" y="428" width="14" height="2" rx="1"/>
    <rect x="1122" y="428" width="14" height="2" rx="1"/>
  </g>

  <rect width="${W}" height="${H}" fill="url(#vignette)"/>
</svg>`;
}

async function renderSvg(svg, target) {
  await sharp(Buffer.from(svg)).jpeg({ quality: 86, mozjpeg: true }).toFile(target);
}

async function makeGenerated({ slug, source }) {
  const original = await fs.readFile(source);
  await sharp(original)
    .resize(W, H, { fit: "cover", position: "centre" })
    .modulate({ brightness: 1.04, saturation: 1.06 })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(OUT, `${slug}.jpg`));

  const meta = await sharp(original).metadata();
  const sw = meta.width ?? 1184;
  const sh = meta.height ?? 880;

  // Crop 1: fokus ke bagian atas peti dan cahaya ungu.
  const c1w = Math.round(sw * 0.62);
  const c1h = Math.round(c1w * 0.75);
  await sharp(original)
    .extract({ left: Math.round(sw * 0.2), top: 0, width: c1w, height: Math.min(c1h, sh) })
    .resize(W, H, { fit: "cover" })
    .modulate({ brightness: 1.08, saturation: 1.14 })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(GAL, `${slug}-1.jpg`));

  // Crop 2: fokus ke detail permata dan ukiran.
  const c2w = Math.round(sw * 0.5);
  const c2h = Math.round(c2w * 0.75);
  await sharp(original)
    .extract({
      left: Math.round(sw * 0.36),
      top: Math.max(0, Math.round(sh * 0.26)),
      width: c2w,
      height: Math.min(c2h, sh - Math.round(sh * 0.26)),
    })
    .resize(W, H, { fit: "cover" })
    .modulate({ brightness: 0.94, saturation: 1.18 })
    .sharpen({ sigma: 0.8 })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(GAL, `${slug}-2.jpg`));

  // Crop 3: komposisi lebar dengan lapisan cahaya tambahan.
  const glow = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><radialGradient id="g" cx="78%" cy="22%" r="65%"><stop offset="0" stop-color="#b58cff" stop-opacity="0.42"/><stop offset="1" stop-color="#6d28d9" stop-opacity="0"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
  );
  const cropped = await sharp(original)
    .extract({ left: 0, top: 24, width: 1100, height: 825 })
    .resize(W, H, { fit: "cover" })
    .modulate({ brightness: 1.02, saturation: 1.2 })
    .toBuffer();
  await sharp(cropped)
    .composite([{ input: glow, blend: "screen" }])
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(GAL, `${slug}-3.jpg`));
}

async function main() {
  await fs.mkdir(GAL, { recursive: true });

  for (const product of PRODUCTS) {
    const icon = await readIcon(product.icon);
    for (let variantIndex = 0; variantIndex < VARIANTS.length; variantIndex += 1) {
      const svg = buildSvg({
        icon,
        a1: product.a1,
        a2: product.a2,
        seed: product.seed + variantIndex * 101,
        variantIndex,
      });
      const target =
        variantIndex === 0
          ? path.join(OUT, `${product.slug}.jpg`)
          : path.join(GAL, `${product.slug}-${variantIndex}.jpg`);
      await renderSvg(svg, target);
    }
    console.log(`created ${product.slug} (main + 3 gallery)`);
  }

  for (const generated of GENERATED) {
    await makeGenerated(generated);
    console.log(`created ${generated.slug} (main + 3 gallery)`);
  }

  // Optimalkan artwork hero menjadi WebP dan hapus file sumber yang besar.
  const heroSource = path.join(ROOT, "public/images/hero-art.jpg");
  await sharp(heroSource)
    .resize(1000, 1000, { fit: "cover" })
    .webp({ quality: 88 })
    .toFile(path.join(ROOT, "public/images/hero-art.webp"));

  console.log("created hero-art.webp");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
