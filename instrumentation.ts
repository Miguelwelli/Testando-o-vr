export async function register() {
  if (process.env.VERCEL) return;
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.NEXT_PHASE !== "phase-production-build") {
    const { startDiscoveryWorker } = await import("./lib/worker");
    startDiscoveryWorker();
  }
}
