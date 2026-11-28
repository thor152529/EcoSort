import { describe, it, expect } from "vitest";
import {
  WASTE_CATALOG,
  classifyWasteByMetadata,
  createDemoWasteAnalysis,
} from "../firebase/ai";

describe("EcoSort waste classification & catalog", () => {
  it("contains valid bin mappings and positive Eco Points for every catalog item", () => {
    expect(WASTE_CATALOG.length).toBe(8);
    for (const entry of WASTE_CATALOG) {
      expect(entry.points).toBeGreaterThan(0);
      expect(entry.confidence).toBeGreaterThan(90);
      if (entry.category === "wet") {
        expect(entry.bin).toBe("Green Bin");
      } else if (entry.category === "e-waste") {
        expect(entry.bin).toBe("E-waste Collection");
      } else {
        expect(entry.bin).toBe("Blue Bin");
      }
    }
  });

  it("routes filename keywords accurately to the expected waste stream", () => {
    expect(classifyWasteByMetadata("pet_bottle_scan.jpg").category).toBe("plastic");
    expect(classifyWasteByMetadata("banana_peel_01.png").category).toBe("wet");
    expect(classifyWasteByMetadata("old_smartphone.webp").bin).toBe("E-waste Collection");
    expect(classifyWasteByMetadata("amazon_cardboard_box.jpg").category).toBe("dry");
    expect(classifyWasteByMetadata("usb_c_charger.png").item).toBe("USB Charger");
  });

  it("honors explicit demo scenario when filename has no keyword match", () => {
    const res = classifyWasteByMetadata("IMG_20261128_001.jpg", 204800, "Glass Jar");
    expect(res.item).toBe("Glass Jar");
    expect(res.bin).toBe("Blue Bin");
  });

  it("produces deterministic fallback output for identical seeds", () => {
    const a = createDemoWasteAnalysis("sample-image.png:1024");
    const b = createDemoWasteAnalysis("sample-image.png:1024");
    expect(a).toEqual(b);
  });
});
