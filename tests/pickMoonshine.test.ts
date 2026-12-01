import { test } from "node:test";
import assert from "node:assert/strict";
import { pickMoonshine } from "../src/lib/speech/models.ts";

test("the Android app always uses Moonshine Base", () => {
  assert.equal(pickMoonshine({ nativeApp: true, rememberedTiny: true, deviceMemoryGb: 2 }), "moonshine-base");
});

test("browsers keep the slow-device switch and the low-memory start", () => {
  assert.equal(pickMoonshine({ nativeApp: false, rememberedTiny: true }), "moonshine-tiny");
  assert.equal(pickMoonshine({ nativeApp: false, rememberedTiny: false, deviceMemoryGb: 2 }), "moonshine-tiny");
  assert.equal(pickMoonshine({ nativeApp: false, rememberedTiny: false, deviceMemoryGb: 8 }), "moonshine-base");
  assert.equal(pickMoonshine({ nativeApp: false, rememberedTiny: false }), "moonshine-base");
});
