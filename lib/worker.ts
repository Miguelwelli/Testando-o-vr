import { getStore } from "./store";
import { runDiscovery } from "./discovery";

const globalWorker = globalThis as typeof globalThis & { __nexusDiscoveryStarted?: boolean };

export function startDiscoveryWorker() {
  if (globalWorker.__nexusDiscoveryStarted) return;
  globalWorker.__nexusDiscoveryStarted = true;

  const check = async () => {
    try {
      const store = await getStore();
      if (!store.settings.discoveryEnabled) return;
      const intervalMs = store.settings.discoveryIntervalHours * 60 * 60 * 1000;
      const last = store.settings.lastDiscoveryAt ? new Date(store.settings.lastDiscoveryAt).getTime() : 0;
      if (Date.now() - last < intervalMs) return;
      await runDiscovery("automatic");
    } catch (error) {
      console.error("[Nexus PS4] Falha na descoberta automática:", error);
    }
  };

  const startup = setTimeout(check, 15_000);
  const interval = setInterval(check, 15 * 60 * 1000);
  startup.unref();
  interval.unref();
}
