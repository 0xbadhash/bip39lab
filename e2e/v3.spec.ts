import { test, expect } from "@playwright/test";

test.describe("V3 Custody Flight Simulator", () => {
  test("V3-S1–S3 shell, 36 UCs, HUD & Clear secrets", async ({ page }) => {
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
    await expect(page.locator("#v3HudPanel")).toContainText("RAM Active");
    await page.locator("#v3ClearSecrets").click();
    await expect(page.locator("#v3ResumeBtn")).toBeVisible();
    const wiped = await page.evaluate(() => (window as any).V3State.getVault().mnemonic === "");
    expect(wiped).toBe(true);
    expect(errors).toEqual([]);
  });

  test("V3-S4–S8 simulators across Worlds 1–8", async ({ page }) => {
    await page.goto("/v3/?uc=1");
    await page.locator("#s1Break").click();
    await expect(page.locator("#v3SimMount")).toContainText("INVALID");

    await page.goto("/v3/?uc=6");
    await page.locator("#s6Break").click();
    await expect(page.locator("#s6Out")).toContainText("FAILED");
    await page.locator("#s6Rebuild").click();
    await expect(page.locator("#s6Out")).toContainText("REBUILT!");

    await page.goto("/v3/?uc=10");
    await page.locator("#s10Outage").click();
    await expect(page.locator("#s10Out")).toContainText("Unknown");

    await page.goto("/v3/?uc=30");
    await expect(page.locator("#s30Out")).toContainText("m/83696968'/39'/0'/12'/0'");

    await page.goto("/v3/?uc=32");
    await page.locator("#s32Missing").click();
    await expect(page.locator("#s32Out")).toContainText("FAILED");
    await page.locator("#s32All").click();
    await expect(page.locator("#s32Out")).toContainText("EXACT RESTORE");

    await page.goto("/v3/?uc=33");
    await page.locator("#s33Heir").click();
    await expect(page.locator("#s33Out")).toContainText("REJECTED");
  });

  test("V3-S9–S12 Boss W1, Cmd+K, Tree, Blueprint, Drill & Mobile", async ({ page }) => {
    await page.goto("/v3/?boss=boss-w1");
    for (let i = 0; i < 3; i++) {
      await page.locator('[data-bopt="0"]').click();
      await page.locator("#v3BossNext").click();
    }
    await expect(page.locator("#v3Root")).toContainText("CLEARED");

    await page.locator("#v3CmdBtn").click();
    await page.locator("#v3CmdInput").fill("UC9");
    await expect(page.locator("#v3CmdResults")).toContainText("UC9");
    await page.locator("#v3CmdClose").click();

    await page.goto("/v3/?view=tree");
    await expect(page.locator(".v3-world-card")).toHaveCount(8);

    await page.goto("/v3/?view=blueprint");
    await expect(page.locator("#bpPreview")).toContainText("zero seeds");

    await page.goto("/v3/?view=drill");
    await expect(page.locator("#v3Root")).toContainText("Question 1 / 6");

    const lsRaw = await page.evaluate(() => localStorage.getItem("bip39lab.v3.progress.v1") || "");
    expect(lsRaw).not.toContain("abandon");

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/v3/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);
  });
});
