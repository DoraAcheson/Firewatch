"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadRelayerSDK } from "./internal/RelayerSDKLoader";
import { ethers } from "ethers";

export type FhevmInstance = any;
export type FhevmGoState = "idle" | "loading" | "ready" | "error";

async function tryFetchMockMetadata(rpcUrl: string) {
  try {
    const rpc = new ethers.JsonRpcProvider(rpcUrl);
    const meta = await rpc.send("fhevm_relayer_metadata", []);
    rpc.destroy();
    return meta ?? null;
  } catch {
    return null;
  }
}

async function createInstance(parameters: { provider: ethers.Eip1193Provider | string; signal: AbortSignal; }) {
  const { provider, signal } = parameters;
  const throwIfAborted = () => { if (signal.aborted) throw new Error("aborted"); };

  let rpcUrl = "";
  let chainId = 0;
  if (typeof provider === "string") {
    rpcUrl = provider;
    chainId = 31337;
  } else {
    const web3 = new ethers.BrowserProvider(provider);
    const net = await web3.getNetwork();
    chainId = Number(net.chainId);
    rpcUrl = (provider as any).host || "";
  }

  const isMock = process.env.NEXT_PUBLIC_USE_MOCK === "1" || chainId === 31337;
  if (isMock) {
    const mockRpc = rpcUrl || process.env.NEXT_PUBLIC_MOCK_RPC || "http://127.0.0.1:8545";
    const meta = await tryFetchMockMetadata(mockRpc);
    if (!meta) throw new Error("FHEVM Hardhat node metadata not available");
    const mod = await import("./internal/mock/fhevmMock");
    throwIfAborted();
    return mod.createMockInstance(mockRpc, chainId || 31337, meta);
  }

  await loadRelayerSDK();
  throwIfAborted();
  const relayer = (window as any).relayerSDK;
  if (!relayer) throw new Error("Relayer SDK not loaded");
  // 初始化 SDK（指定本地 WASM 路径，避免跨域与 COEP 影响）
  try {
    await relayer.initSDK({
      tfheParams: { module_or_path: "/tfhe_bg.wasm" },
      kmsParams: { module_or_path: "/kms_lib_bg.wasm" },
    });
  } catch {}
  const baseConfig =
    (relayer as any).ZamaEthereumConfig ||
    (relayer as any).SepoliaConfig ||
    {};
  const relayerUrl = (baseConfig as any).relayerUrl || "https://relayer.testnet.zama.org";
  // 显式提供 relayerUrl，避免 UMD 变体缺省该字段导致取公钥失败
  const config = { ...baseConfig, relayerUrl, network: provider };
  return relayer.createInstance(config);
}

export function useFhevm(parameters: {
  provider: string | ethers.Eip1193Provider | undefined;
  chainId: number | undefined;
  enabled?: boolean;
}) {
  const { provider, enabled = true } = parameters;
  const [instance, setInstance] = useState<FhevmInstance | undefined>(undefined);
  const [status, setStatus] = useState<FhevmGoState>("idle");
  const [error, setError] = useState<Error | undefined>(undefined);
  const abortRef = useRef<AbortController | null>(null);

  const refresh = useCallback(() => {
    if (!enabled || provider === undefined) return;
    if (abortRef.current) abortRef.current.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setError(undefined);
    setStatus("loading");
    setInstance(undefined);
    createInstance({ provider, signal: ac.signal })
      .then((i) => { setInstance(i); setStatus("ready"); })
      .catch((e) => { setError(e); setStatus("error"); });
  }, [provider, enabled]);

  useEffect(() => { refresh(); }, [refresh]);

  return { instance, status, error, refresh } as const;
}


