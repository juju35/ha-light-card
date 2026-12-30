// An update of the house that is not the card's writes nothing on it (skipped without a browser).
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { after, test } from "node:test";

let harness;
let mock;
try {
  harness = await import("../scripts/screenshots/harness.mjs");
  mock = await import("../scripts/screenshots/mock.mjs");
} catch {}
const built = existsSync(new URL("../dist/ha-light-card.js", import.meta.url));
const browser = built ? await harness?.launch().catch(() => null) : null;
after(() => browser?.close());

for (const tag of ["light-card", "light-mini-card"])
  test(`${tag}: nothing written for another device`, { skip: !browser && "no Chromium" }, async () => {
    const { hass, config } = mock.setup({ scene: "floor", theme: "light", config: { animations: false } });
    const page = await harness.openPage(browser, { theme: "light", width: 380 });
    await harness.mountCard(page, { tag, hass, config });
    await page.waitForTimeout(300);
    const written = await page.evaluate(() => {
      const el = document.querySelector("#root").firstElementChild;
      const seen = new MutationObserver(() => {});
      seen.observe(el.shadowRoot, { subtree: true, childList: true, attributes: true, characterData: true });
      for (let n = 0; n < 20; n++) el.hass = { ...el._hass, states: { ...el._hass.states, "sensor.other": { state: `${n}`, attributes: {} } } };
      return seen.takeRecords().length;
    });
    assert.equal(written, 0);
    await page.close();
  });
