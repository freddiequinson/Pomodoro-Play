import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const popupUrl = pathToFileURL(
  resolve("src/pages/popup/popup.html"),
).toString();

async function installChromeBoundary(page) {
  await page.addInitScript(() => {
    const storageWrites = [];
    const runtimeMessages = [];
    const alerts = [];

    window.__pomodoroTest = { alerts, runtimeMessages, storageWrites };
    window.alert = (message) => alerts.push(message);
    window.chrome = {
      runtime: {
        getURL: (path) => path,
        lastError: null,
        onMessage: { addListener() {} },
        sendMessage(message, callback) {
          runtimeMessages.push(message);
          callback?.({});
          return Promise.resolve({});
        },
      },
      storage: {
        local: {
          clear(callback) {
            callback?.();
          },
          get(_keys, callback) {
            callback?.({});
            return Promise.resolve({});
          },
          set(value, callback) {
            storageWrites.push(value);
            callback?.();
            return Promise.resolve();
          },
        },
        sync: {
          get(_keys, callback) {
            callback?.({});
          },
        },
      },
      tabs: { create(_options, callback) { callback?.({}); } },
    };
  });
}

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

test("an invalid repeat count cannot start a timer", async ({ page }) => {
  await installChromeBoundary(page);
  await page.goto(popupUrl);

  await page.locator("#workMinutes").fill("1");
  await page.locator("#breakMinutes").fill("1");

  for (const value of ["", "0", "-1", "1.5"]) {
    await page.evaluate(() => {
      window.__pomodoroTest.alerts.length = 0;
      window.__pomodoroTest.runtimeMessages.length = 0;
      window.__pomodoroTest.storageWrites.length = 0;
    });
    await page.locator("#repeatCycles").fill(value);
    await page.locator("#startTimer").click();

    const result = await page.evaluate(() => window.__pomodoroTest);
    expect(result.alerts).toEqual(["Repeat cycles must be a positive whole number."]);
    expect(result.storageWrites).toEqual([]);
    expect(result.runtimeMessages).not.toContainEqual(
      expect.objectContaining({ type: "START_TIMER" }),
    );
  }
});

test("a positive whole repeat count starts a timer", async ({ page }) => {
  await installChromeBoundary(page);
  await page.goto(popupUrl);

  await page.locator("#workMinutes").fill("1");
  await page.locator("#breakMinutes").fill("1");
  await page.locator("#repeatCycles").fill("2");
  await page.locator("#startTimer").click();

  const result = await page.evaluate(() => window.__pomodoroTest);
  expect(result.alerts).toEqual([]);
  expect(result.storageWrites).toContainEqual(
    expect.objectContaining({ totalCycles: 2 }),
  );
  expect(result.runtimeMessages).toContainEqual({
    type: "START_TIMER",
    minutes: 1,
    seconds: 0,
    timerType: "work",
    cycles: 2,
  });
});
