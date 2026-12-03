// Prebid.js Real-Time Data submodule: attaches consented, k-gated Bivrotha audience keys to bid requests.
// params: { endpoint: string (signals URL incl. property key), sid?: string }
interface Params {
  endpoint?: string;
  sid?: string;
}
interface Signal {
  key: string;
  pair?: string;
}
interface Consent {
  gdpr?: {
    gdprApplies?: boolean;
    vendorData?: { purpose?: { consents?: Record<number, boolean> } };
  };
  usp?: string;
}
interface Ortb2 {
  global?: { user?: { data?: unknown[] } };
}

let signals: Signal[] = [];

/** Advertising signals need TCF purposes 3 (profile) and 4 (select personalised ads) when GDPR applies; US: not opted out. */
export function allowed(c: Consent = {}): boolean {
  if (c.gdpr?.gdprApplies) {
    const p = c.gdpr.vendorData?.purpose?.consents;
    return !!(p?.[3] && p[4]);
  }
  return c.usp?.[2] !== "Y";
}

async function load(p: Params, c: Consent): Promise<void> {
  signals = [];
  if (!p.endpoint || !allowed(c)) return; // no request at all without consent
  const u = new URL(p.endpoint, location.href);
  u.searchParams.set("purposes", "ads");
  if (p.sid) u.searchParams.set("sid", p.sid);
  const r = await fetch(u, { credentials: "omit" });
  if (r.ok) signals = ((await r.json()) as { signals?: Signal[] }).signals ?? [];
}

export const bivrothaSubmodule = {
  name: "bivrotha",
  init(p: Params, c: Consent) {
    void load(p, c).catch(() => {});
    return true;
  },
  getBidRequestData(
    req: { ortb2Fragments?: Ortb2; adUnits?: { ortb2Imp?: object }[] },
    done: () => void,
    p: Params,
    c: Consent,
  ) {
    const finish = () => {
      if (allowed(c) && signals.length) {
        const frag = req.ortb2Fragments ?? {};
        const user = frag.global?.user ?? {};
        user.data = [
          ...(user.data ?? []),
          { name: "bivrotha.com", segment: signals.map((s) => ({ id: s.key })) },
        ];
        req.ortb2Fragments = { ...frag, global: { ...frag.global, user } };
      }
      done();
    };
    load(p, c).then(finish, finish);
  },
  getTargetingData(units: string[], _p: Params, c: Consent) {
    const out: Record<string, Record<string, string[]>> = {};
    if (allowed(c) && signals.length)
      for (const u of units) out[u] = { bv_aud: signals.map((s) => s.key) };
    return out;
  },
};

(
  globalThis as { pbjs?: { que?: { push(f: () => void): void }; registerRtdSubmodule?: unknown } }
).pbjs?.que?.push?.(() => {
  (
    window as unknown as { pbjs: { registerSubmodule?: (n: string, m: unknown) => void } }
  ).pbjs.registerSubmodule?.("realTimeData", bivrothaSubmodule);
});
