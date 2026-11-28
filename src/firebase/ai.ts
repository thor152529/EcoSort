export type WasteAnalysis = {
  item: string;
  category: "wet" | "dry" | "plastic" | "e-waste" | "other";
  bin: "Green Bin" | "Blue Bin" | "E-waste Collection" | "Other";
  confidence: number;
  points: number;
  tip: string;
  evidence: string;
  source: "demo";
};

export const WASTE_CATALOG: WasteAnalysis[] = [
  { item: "Plastic Bottle", category: "plastic", bin: "Blue Bin", confidence: 98.4, points: 15, tip: "Rinse the bottle and follow your local collection rules.", evidence: "Keyword/hash match: bottle-shaped recyclable packaging.", source: "demo" },
  { item: "Banana Peel", category: "wet", bin: "Green Bin", confidence: 96.8, points: 12, tip: "Place organic waste in the wet stream.", evidence: "Keyword/hash match: organic food-waste item.", source: "demo" },
  { item: "Cardboard Box", category: "dry", bin: "Blue Bin", confidence: 94.2, points: 10, tip: "Flatten the box and keep cardboard dry.", evidence: "Keyword/hash match: rigid paper/cardboard packaging.", source: "demo" },
  { item: "Old Smartphone", category: "e-waste", bin: "E-waste Collection", confidence: 99.1, points: 25, tip: "Use an authorised e-waste collection point.", evidence: "Keyword/hash match: handheld electronic device.", source: "demo" },
  { item: "Aluminium Can", category: "dry", bin: "Blue Bin", confidence: 97.3, points: 14, tip: "Empty and rinse the can before recycling where accepted.", evidence: "Keyword/hash match: lightweight beverage-can shape.", source: "demo" },
  { item: "Glass Jar", category: "dry", bin: "Blue Bin", confidence: 95.6, points: 13, tip: "Check local glass collection rules before disposal.", evidence: "Keyword/hash match: rigid transparent container shape.", source: "demo" },
  { item: "Food Scraps", category: "wet", bin: "Green Bin", confidence: 97.1, points: 11, tip: "Keep food waste separate from dry recyclables.", evidence: "Keyword/hash match: organic kitchen waste.", source: "demo" },
  { item: "USB Charger", category: "e-waste", bin: "E-waste Collection", confidence: 98.7, points: 22, tip: "Take chargers to an authorised e-waste collection point.", evidence: "Keyword/hash match: electronic charger form factor.", source: "demo" },
];

const KEYWORD_MAP: Array<{ pattern: RegExp; item: string }> = [
  { pattern: /bottle|pet|plastic|wrapper|polythene/i, item: "Plastic Bottle" },
  { pattern: /banana|peel|fruit|veg/i, item: "Banana Peel" },
  { pattern: /food|scrap|kitchen|organic|compost|leftover/i, item: "Food Scraps" },
  { pattern: /cardboard|box|paper|carton|newspaper/i, item: "Cardboard Box" },
  { pattern: /phone|mobile|smartphone|tablet|laptop|battery/i, item: "Old Smartphone" },
  { pattern: /charger|usb|cable|wire|adapter|ewaste|e-waste/i, item: "USB Charger" },
  { pattern: /can|tin|aluminium|aluminum|soda/i, item: "Aluminium Can" },
  { pattern: /glass|jar|wine|beaker/i, item: "Glass Jar" },
];

export function createDemoWasteAnalysis(seed = ""): WasteAnalysis {
  const hash = Array.from(seed).reduce(
    (acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0,
    7
  );
  return { ...WASTE_CATALOG[hash % WASTE_CATALOG.length] };
}

/**
 * Deterministic metadata + scenario waste classifier for prototype evaluation.
 * Matches explicit filename cues first, then honors an explicit user-selected scenario,
 * and falls back to deterministic seed hashing.
 */
export function classifyWasteByMetadata(
  fileName: string,
  fileSize = 0,
  preferredScenario?: string
): WasteAnalysis {
  const matchedRule = KEYWORD_MAP.find((rule) => rule.pattern.test(fileName));
  if (matchedRule) {
    const found = WASTE_CATALOG.find((entry) => entry.item === matchedRule.item);
    if (found) return { ...found };
  }

  if (preferredScenario && preferredScenario !== "Auto") {
    const selected = WASTE_CATALOG.find((entry) => entry.item === preferredScenario);
    if (selected) return { ...selected };
  }

  return createDemoWasteAnalysis(`${fileName}:${fileSize}`);
}

/**
 * Demo-only presentation classifier.
 *
 * It intentionally does not claim that Gemini classified the uploaded image.
 * The selected photo metadata and scenario select a transparent demo classification.
 */
export async function analyzeWasteImage(
  file: File,
  preferredScenario?: string
): Promise<WasteAnalysis> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image.");
  }
  await new Promise((resolve) => setTimeout(resolve, 350));
  return classifyWasteByMetadata(file.name, file.size, preferredScenario);
}
