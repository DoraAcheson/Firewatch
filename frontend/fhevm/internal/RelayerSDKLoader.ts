export function isRelayerLoaded(): boolean {
  return typeof window !== "undefined" && (window as any).relayerSDK && (window as any).relayerSDK.initSDK;
}

const SDK_CDN_URL = "https://cdn.zama.org/relayer-sdk-js/0.3.0-5/relayer-sdk-js.umd.cjs";
const SDK_LOCAL_URL = "/relayer-sdk-js.umd.cjs";

export async function loadRelayerSDK(): Promise<void> {
  if (typeof window === "undefined") throw new Error("RelayerSDK: only in browser");
  if (isRelayerLoaded()) return;
  const load = (src: string) =>
    new Promise<void>((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) return resolve();
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error(`RelayerSDK load failed: ${src}`));
      document.head.appendChild(s);
    });
  try {
    await load(SDK_CDN_URL);
  } catch {
    await load(SDK_LOCAL_URL);
  }
}


