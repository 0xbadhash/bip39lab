import { test, expect } from "@playwright/test";

test.describe("V3 Custody Flight Simulator (v0.18.0)", () => {
  test("V3-S1–S3 shell, 36 UCs, 12-24w HUD, Testnet default & Clear secrets", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });

    await page.goto("/v3/");
    await expect(page.locator("#v3PageTitle")).toHaveText("Custody Flight Simulator");
    await expect(page.locator(".v3-world-card")).toHaveCount(8);
    await expect(page.locator(".v3-uc-chip")).toHaveCount(36);
    await expect(page.locator('[data-go-uc="9"]')).toBeVisible();

    await page.locator('.v3-uc-chip[data-go-uc="1"]').click();
    await expect(page.locator("#v3HudWc")).toHaveCount(0);
    await expect(page.locator("#v3HudNet")).toHaveCount(0);
    await expect(page.locator("#v3HudMint")).toHaveCount(0);
    await expect(page.locator("#v3HudPanel")).toContainText("tb1");
    await page.locator('[data-s1-wc="24"]').click();
    await expect(page.locator("#v3HudPanel")).toContainText("24w (256b)");

    await page.goto("/v3/?uc=4");
    await page.locator("#s4Net").selectOption("main");
    await expect(page.locator("#v3HudPanel")).toContainText("bc1");

    await page.locator("#v3ClearSecrets").click();
    await expect(page.locator("#v3ResumeBtn")).toBeVisible();
    const wiped = await page.evaluate(() => (window as any).V3State.getVault().mnemonic === "");
    expect(wiped).toBe(true);
    expect(errors).toEqual([]);
  });

  test("V3-S4–S8 deep simulators across Worlds 1–8", async ({ page }) => {
    await page.goto("/v3/?uc=1");
    await page.locator('[data-s1-wc="24"]').click();
    await expect(page.locator("#v3SimMount")).toContainText("24w / 256b");
    await page.locator("#s1Break").click();
    await expect(page.locator("#v3SimMount")).toContainText("INVALID");

    await page.goto("/v3/?uc=20");
    await page.locator("#s20Steel").click();
    await expect(page.locator("#s20Out")).toContainText("SURVIVED");

    await page.goto("/v3/?uc=23");
    for (let i = 0; i < 4; i++) await page.locator(`[data-ag="${i}"]`).click();
    await expect(page.locator("#s23Out")).toContainText("LOOP COMPLETE");

    await page.goto("/v3/?uc=30");
    await page.locator("#s30Wc").selectOption("24");
    await page.locator("#s30Mint").click();
    await expect(page.locator("#s30Out")).toContainText("m/83696968'/39'/0'/24'/0'");

    await page.goto("/v3/?uc=32");
    await page.locator('[data-xwc="24"]').click();
    await expect(page.locator("#v3SimMount")).toContainText("24w");
    await page.locator("#s32Missing").click();
    await expect(page.locator("#s32Out")).toContainText("FAILED");
    await page.locator("#s32All").click();
    await expect(page.locator("#s32Out")).toContainText("EXACT RESTORE");

    await page.goto("/v3/?uc=35");
    await expect(page.locator("#v3SimMount")).toContainText("Electrum v2");
  });

  test("V3-S9–S12 Workbench, Glossary, Boss W1, Blueprint, Drill & Mobile", async ({ page }) => {
    await page.goto("/v3/?view=workbench");
    await expect(page.locator("#wbBody")).toContainText("Derive & Backup");
    await page.locator('[data-wb-tab="multisig"]').click();
    await expect(page.locator("#wbBody")).toContainText("2-of-3 P2WSH");
    await page.locator('[data-wb-tab="shamir"]').click();
    await expect(page.locator("#wbBody")).toContainText("SLIP-39");

    await page.goto("/v3/?view=glossary");
    await page.locator("#v3GlossSearch").fill("BIP-39");
    await expect(page.locator("#v3GlossList")).toContainText("BIP-39");

    await page.goto("/v3/?boss=boss-w1");
    for (let i = 0; i < 3; i++) {
      await page.locator('[data-bopt="0"]').click();
      await page.locator("#v3BossNext").click();
    }
    await expect(page.locator("#v3Root")).toContainText("CLEARED");

    await page.goto("/v3/?view=blueprint");
    await expect(page.locator("#bpPreview")).toContainText("zero seeds");

    await page.goto("/v3/?view=drill");
    await expect(page.locator("#v3Root")).toContainText("Question 1 / 8");
    await expect(page.locator("#v3DrillTimer")).toBeVisible();

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/v3/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);
  });
});
