import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const popupUrl = pathToFileURL(
  resolve("src/pages/popup/popup.html"),
).toString();

test("the rendered popup has one element for every DOM identity", async ({ page }) => {
  await page.goto(popupUrl);

  const duplicateIds = await page.locator("[id]").evaluateAll((elements) => {
    const counts = new Map();
    for (const element of elements) {
      counts.set(element.id, (counts.get(element.id) || 0) + 1);
    }
    return [...counts.entries()]
      .filter(([, count]) => count > 1)
      .map(([id]) => id)
      .sort();
  });

  expect(duplicateIds).toEqual([]);
});
