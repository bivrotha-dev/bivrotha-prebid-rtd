import { afterEach, expect, it, vi } from "vitest";
import { allowed, bivrothaSubmodule as m } from "../src/rtd";

const ok = {
  gdpr: { gdprApplies: true, vendorData: { purpose: { consents: { 3: true, 4: true } } } },
};
const no = { gdpr: { gdprApplies: true, vendorData: { purpose: { consents: { 3: true } } } } };
afterEach(() => vi.unstubAllGlobals());

it("consent", () => {
  expect(allowed(ok)).toBe(true);
  expect(allowed(no)).toBe(false);
  expect(allowed({ usp: "1YYN" })).toBe(false);
  expect(allowed({ usp: "1YNN" })).toBe(true);
});

it("attaches signals only with consent, and does not fetch without it", async () => {
  const f = vi.fn(async () => ({ ok: true, json: async () => ({ signals: [{ key: "sports" }] }) }));
  vi.stubGlobal("fetch", f);
  const p = { endpoint: "https://e.example/v1/publisher/signals?k=1" };
  const req: { ortb2Fragments?: { global?: { user?: { data?: unknown[] } } } } = {};
  await new Promise<void>((d) => m.getBidRequestData(req, d, p, no));
  expect(f).not.toHaveBeenCalled();
  expect(req.ortb2Fragments).toBeUndefined();
  await new Promise<void>((d) => m.getBidRequestData(req, d, p, ok));
  expect(req.ortb2Fragments?.global?.user?.data).toEqual([
    { name: "bivrotha.com", segment: [{ id: "sports" }] },
  ]);
  expect(m.getTargetingData(["u1"], p, ok)).toEqual({ u1: { bv_aud: ["sports"] } });
  expect(m.getTargetingData(["u1"], p, no)).toEqual({});
});
