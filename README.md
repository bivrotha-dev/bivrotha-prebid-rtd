# @bivrotha/prebid-rtd

> **Status: maintained, not developed.** It keeps working and gets fixes; no new features are planned.

Prebid.js real-time data submodule (`bivrotha`) that adds the visitor's consented, k-anonymous Bivrotha audience keys to bid requests (`ortb2.user.data`, name `bivrotha.com`) and to ad-server targeting (`bv_aud`).

## Install

Not on npm yet. Build from the mirror (`npm run build`); the bundle registers itself on `pbjs` when loaded.

```js
pbjs.setConfig({
  realTimeData: {
    auctionDelay: 100,
    dataProviders: [
      {
        name: "bivrotha",
        waitForIt: true,
        params: { endpoint: "<signals URL for your property>", sid: "<optional site id>" },
      },
    ],
  },
});
```

`endpoint` returns `{"signals":[{"key":"..."}]}` for the current visitor; the module adds `purposes=ads` and sends no credentials.

## Consent

No request is made without consent. Under GDPR, TCF purposes 3 and 4 are required; in the US the visitor must not have opted out (USP string). Signals are dropped again at bid time if consent changed.

## Documentation

- [Purposes and consent](https://bivrotha.com/docs/concepts/purposes)
- [The network](https://bivrotha.com/docs/concepts/network)
- [Known issues](https://bivrotha.com/docs/known-issues)
- Changelog: https://bivrotha.com/docs/changelog

## License

Apache-2.0.

This repository is a read-only mirror of the package in the Bivrotha monorepo. Open issues [here](https://github.com/bivrotha-dev/bivrotha-prebid-rtd/issues/new?template=sdk.yml); changes land upstream and sync automatically.
