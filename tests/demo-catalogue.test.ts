import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import catalogue from "../docs/demo-catalogue-import-review.json";

describe("read-only demo catalogue source", () => {
  it("contains exactly 30 draft-only illustrative examples", () => {
    expect(catalogue.products).toHaveLength(30);
    expect(catalogue.datasetStatus).toBe("REVIEW_ONLY_NOT_FOR_IMPORT");
    expect(catalogue.safeguards.productionImportAuthorized).toBe(false);
    expect(catalogue.products.every((product) => product.listingStatus === "DRAFT")).toBe(true);
    expect(catalogue.products.every((product) => product.priceBasis === "ILLUSTRATIVE_NOT_QUOTED")).toBe(true);
  });

  it("has a matching local public image for every example", () => {
    for (const product of catalogue.products) {
      expect(product.imageUrl).toMatch(/^\/demo-products\/[a-z0-9-]+\.jpg$/i);
      expect(existsSync(join(process.cwd(), "public", product.imageUrl))).toBe(true);
    }
  });

  it("keeps the accepted construction adhesive replacement in the source", () => {
    const adhesive = catalogue.products.find((product) => product.demoSku === "DEMO-014");
    expect(adhesive?.imageUrl).toBe("/demo-products/14-construction-adhesive.jpg");
    expect(adhesive?.imageReview).toBe("USER_ACCEPTED_REPLACEMENT");
  });
});
