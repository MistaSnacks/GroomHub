import assert from "node:assert/strict";
import { test } from "node:test";
import { unstable_getResponseFromNextConfig } from "next/experimental/testing/server";
import nextConfig from "../next.config";

const origin = "https://groomlocal.com";

test("vertical hubs redirect directly to their service page with 301", async () => {
  for (const vertical of ["cat-grooming", "mobile-grooming"]) {
    for (const suffix of ["", "/wa", "/or"]) {
      const response = await unstable_getResponseFromNextConfig({
        nextConfig,
        url: `${origin}/${vertical}${suffix}`,
      });
      assert.equal(response.status, 301);
      assert.equal(response.headers.get("location"), `${origin}/services/${vertical}`);
    }
    for (const path of [`/${vertical}/wa/seattle`, `/${vertical}/ca`, `/services/${vertical}`]) {
      const response = await unstable_getResponseFromNextConfig({ nextConfig, url: `${origin}${path}` });
      assert.equal(response.headers.get("location"), null, path);
    }
  }
});
