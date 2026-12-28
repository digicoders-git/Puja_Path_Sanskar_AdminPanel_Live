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
