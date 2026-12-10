import { bindings, defineConfig, defineWorker } from "cf/config";
import { createWorkersCacheConfig } from "@vinext/cloudflare/cache/config";

const cache = await createWorkersCacheConfig();

export default defineConfig({
  worker: defineWorker({
    ...cache,
    name: "smk-adventure",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-10",
    compatibilityFlags: ["nodejs_compat"],
    observability: {
      enabled: true,
      logs: {
        enabled: true,
        invocationLogs: true,
      },
      traces: {
        enabled: true,
      },
    },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ...cache.env,
      ASSETS: bindings.assets(),
      // Aktifkan binding D1 & R2 di bawah ini saat masuk tahap Backend Database:
      // DB: bindings.d1({ id: "<ISI_DATABASE_ID_DARI_CF_D1_CREATE>", name: "smk-adventure-db" }),
      // ASSETS_BUCKET: bindings.r2({ name: "smk-adventure-assets" }),
      APP_SESSION_SECRET: bindings.text(
        "dev-smk-adventure-session-secret-change-in-prod"
      ),
    },
  }),
});
