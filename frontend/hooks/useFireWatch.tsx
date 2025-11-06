"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ethers } from "ethers";
import { FireWatchABI } from "../abi/FireWatchABI";
import { FireWatchAddresses } from "../abi/FireWatchAddresses";

export function useFireWatch(parameters: {
  instance: any | undefined;
  chainId: number | undefined;
  signer: ethers.JsonRpcSigner | undefined;
}) {
  const { instance, chainId, signer } = parameters;

  const [message, setMessage] = useState<string>("");
  const [reports, setReports] = useState<Array<{
    reportId: number;
    reporter: string;
    reportCID: string;
    lat: bigint;
    lon: bigint;
    timestamp: bigint;
    rtype: number;
    status: string;
    stakeAmount: bigint;
    confirmCount: number;
  }>>([]);
  const [decryptedRisk, setDecryptedRisk] = useState<Record<number, number>>({});

  const address = useMemo(() => {
    if (!chainId) return undefined;
    const entry = (FireWatchAddresses as any)[String(chainId)];
    if (!entry || !entry.address || entry.address === ethers.ZeroAddress) return undefined;
    return entry.address as `0x${string}`;
  }, [chainId]);

  const contract = useMemo(() => {
    if (!address) return undefined;
    const provider = signer ? signer : undefined;
    if (!provider) return undefined;
    return new ethers.Contract(address, FireWatchABI.abi, signer);
  }, [address, signer]);

  const canSubmit = Boolean(instance && contract && signer);

  const submitFHE = useCallback(async (p: {
    reportCID: string;
    lat: bigint;
    lon: bigint;
    timestamp: bigint;
    rtype: number;
    riskScore: number;
    stakeWei?: bigint;
  }) => {
    if (!instance || !contract || !signer) return;
    setMessage("加密中...");
    const userAddr = await signer.getAddress();
    const input = instance.createEncryptedInput(address, userAddr);
    input.add32(p.riskScore);
    const enc = await input.encrypt();
    setMessage("上链中...");
    const tx = await contract.submitReportFHE(
      enc.handles[0],
      enc.inputProof,
      p.reportCID,
      p.lat,
      p.lon,
      p.timestamp,
      p.rtype,
      { value: p.stakeWei ?? 0n }
    );
    await tx.wait();
    setMessage("提交完成");
  }, [instance, contract, signer, address]);

  const verify = useCallback(async (reportId: number, verdict: boolean, evidenceCID: string) => {
    if (!contract) return;
    try {
      // 预检查：报告存在且为 Pending 状态
      const r = await (contract as any).reports(reportId);
      if (!r || r.reporter === ethers.ZeroAddress) {
        setMessage("验证失败: Report not found");
        return;
      }
      // ReportStatus.Pending = 0
      if (Number(r.status) !== 0) {
        setMessage("验证失败: Report closed");
        return;
      }
      setMessage("提交验证中...");
      // 某些本地区块链/插件在估算 gas 时会误判报错，这里显式给一个安全的 gasLimit
      const tx = await contract.verifyReport(reportId, verdict, evidenceCID, { gasLimit: 1000000n });
      await tx.wait();
      try {
        const rr = await (contract as any).reports(reportId);
        setReports((prev) => {
          const list = Array.isArray(prev) ? [...prev] : [];
          const idx = list.findIndex((x: any) => x.reportId === reportId);
          const updated = {
            reportId,
            reporter: rr.reporter,
            reportCID: rr.reportCID,
            lat: rr.lat,
            lon: rr.lon,
            timestamp: rr.timestamp,
            rtype: Number(rr.rtype),
            status: ["Pending","Confirmed","Rejected"][Number(rr.status)] ?? String(rr.status),
            stakeAmount: rr.stakeAmount,
            confirmCount: Number(rr.confirmCount),
          } as any;
          if (idx >= 0) {
            list[idx] = updated;
          } else {
            list.push(updated);
          }
          return list as any;
        });
      } catch {}
      setMessage("验证完成");
    } catch (e: any) {
      const rpcMsg = e?.error?.message || e?.data?.message || e?.info?.error?.message;
      setMessage(`验证失败: ${e?.reason || e?.shortMessage || rpcMsg || e?.message || "unknown"}`);
      // 不再向上抛出，避免 Uncaught (in promise)
    }
  }, [contract]);

  const tally = useCallback(async (reportId: number) => {
    if (!contract) return;
    try {
      setMessage("汇总中...");
      const tx = await contract.tallyReport(reportId, { gasLimit: 1000000n });
      await tx.wait();
      try {
        const rr = await (contract as any).reports(reportId);
        setReports((prev) => {
          const list = Array.isArray(prev) ? [...prev] : [];
          const idx = list.findIndex((x: any) => x.reportId === reportId);
          const updated = {
            reportId,
            reporter: rr.reporter,
            reportCID: rr.reportCID,
            lat: rr.lat,
            lon: rr.lon,
            timestamp: rr.timestamp,
            rtype: Number(rr.rtype),
            status: ["Pending","Confirmed","Rejected"][Number(rr.status)] ?? String(rr.status),
            stakeAmount: rr.stakeAmount,
            confirmCount: Number(rr.confirmCount),
          } as any;
          if (idx >= 0) {
            list[idx] = updated;
          } else {
            list.push(updated);
          }
          return list as any;
        });
      } catch {}
      setMessage("汇总完成");
    } catch (e: any) {
      const rpcMsg = e?.error?.message || e?.data?.message || e?.info?.error?.message;
      setMessage(`汇总失败: ${e?.reason || e?.shortMessage || rpcMsg || e?.message || "unknown"}`);
      // 不再向上抛出，避免 Uncaught (in promise)
    }
  }, [contract]);

  const decryptRisk = useCallback(async (reportId: number) => {
    if (!instance || !contract || !signer || !address) return;
    setMessage("解密准备...");
    const handle = await contract.getEncryptedRiskScore(reportId);

    // 通用签名流程：适配 Mock 与 Relayer 实例（均实现 generateKeypair + createEIP712 + userDecrypt）
    const { publicKey, privateKey } = instance.generateKeypair();
    const userAddress = await signer.getAddress();
    const startTimestamp = Math.floor(Date.now() / 1000);
    const durationDays = 365;
    const eip712 = instance.createEIP712(publicKey, [address], startTimestamp, durationDays);
    const signature = await (signer as any).signTypedData(
      eip712.domain,
      { UserDecryptRequestVerification: eip712.types.UserDecryptRequestVerification },
      eip712.message
    );

    const res = await instance.userDecrypt(
      [{ handle, contractAddress: address }],
      privateKey,
      publicKey,
      signature,
      [address],
      userAddress,
      startTimestamp,
      durationDays
    );
    setDecryptedRisk((prev) => ({ ...prev, [reportId]: Number(res[handle]) }));
    setMessage("解密完成");
  }, [instance, contract, signer, address]);

  const refreshReports = useCallback(async () => {
    // 简化：读取最近事件或通过合约公开 mapping 需要额外索引；这里演示用 id 遍历尝试读取
    if (!contract) return;
    const list: any[] = [];
    // 仅示例：尝试读取前 20 个 id
    for (let id = 1; id <= 20; id++) {
      try {
        const r = await (contract as any).reports(id);
        if (r && r.reporter !== ethers.ZeroAddress) {
          list.push({
            reportId: id,
            reporter: r.reporter,
            reportCID: r.reportCID,
            lat: r.lat,
            lon: r.lon,
            timestamp: r.timestamp,
            rtype: Number(r.rtype),
            status: ["Pending","Confirmed","Rejected"][Number(r.status)] ?? String(r.status),
            stakeAmount: r.stakeAmount,
            confirmCount: Number(r.confirmCount),
          });
        }
      } catch {
        // ignore holes
      }
    }
    setReports(list);
  }, [contract]);

  useEffect(() => {
    refreshReports();
  }, [refreshReports]);

  return {
    address,
    message,
    canSubmit,
    submitFHE,
    verify,
    tally,
    decryptRisk,
    decryptedRisk,
    refreshReports,
    reports,
  } as const;
}


