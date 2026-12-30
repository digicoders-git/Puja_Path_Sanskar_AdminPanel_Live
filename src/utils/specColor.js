const PRESET_COLORS = [
  { match: ["devi"], color: "#dc2626" },        // Red (Devi Anushthan)
  { match: ["dosh", "nivaran"], color: "#16a34a" }, // Green (Dosh Nivaran)
  { match: ["anushthan", "anusthan"], color: "#ea580c" }, // Orange (Anushthan)
  { match: ["griha", "grih"], color: "#2563eb" }, // Blue (Griha Pravesh)
  { match: ["sanskar"], color: "#9333ea" },       // Purple (Sanskar)
  { match: ["wedding", "vivah"], color: "#db2777" }, // Pink (Wedding / Vivah)
  { match: ["rudra"], color: "#0d9488" },         // Teal (Rudrabhishek)
  { match: ["katha", "bhagwat"], color: "#d97706" }, // Amber (Katha)
];

const FALLBACK_PALETTE = [
  "#ea580c", "#dc2626", "#16a34a", "#2563eb",
  "#9333ea", "#db2777", "#0d9488", "#4f46e5",
  "#d97706", "#0284c7", "#059669", "#7c3aed",
  "#be123c", "#b45309", "#15803d", "#1d4ed8",
  "#a21caf", "#0f766e", "#4338ca", "#c2410c",
];

export function getSpecColor(label = "") {
  const lower = String(label).toLowerCase().trim();
  if (!lower) return "#6b7280";

  for (const entry of PRESET_COLORS) {
    if (entry.match.some((kw) => lower.includes(kw))) {
      return entry.color;
    }
  }

  let hash = 0;
  for (let i = 0; i < lower.length; i++) {
    hash = lower.charCodeAt(i) + ((hash << 5) - hash);
  }
  return FALLBACK_PALETTE[Math.abs(hash) % FALLBACK_PALETTE.length];
}

export function buildUniqueColorMap(labels = []) {
  const unique = [];
  const seen = new Set();
  for (const raw of labels) {
    const key = String(raw || "").toLowerCase().trim();
    if (key && !seen.has(key)) {
      seen.add(key);
      unique.push(key);
    }
  }

  const map = {};
  const usedColors = new Set();
  const remaining = [];

  for (const key of unique) {
    const preset = PRESET_COLORS.find((e) => e.match.some((kw) => key.includes(kw)));
    if (preset && !usedColors.has(preset.color)) {
      map[key] = preset.color;
      usedColors.add(preset.color);
    } else {
      remaining.push(key);
    }
  }

  let extraIdx = 0;
  for (const key of remaining) {
    const available = FALLBACK_PALETTE.find((c) => !usedColors.has(c));
    if (available) {
      map[key] = available;
      usedColors.add(available);
    } else {
      const hue = Math.round((extraIdx * 137.508 + 25) % 360);
      extraIdx += 1;
      map[key] = `hsl(${hue}, 72%, 42%)`;
    }
  }

  return map;
}
