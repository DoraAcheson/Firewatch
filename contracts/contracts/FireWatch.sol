// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import {FHE, euint32, externalEuint32} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title FireWatch — 森林火灾风险观察链
/// @notice 参考需求文档的最小可用实现，演示 FHEVM 加密字段（riskScore）端到端流程
contract FireWatch is ZamaEthereumConfig {
    enum ReportStatus {
        Pending,
        Confirmed,
        Rejected
    }

    struct Report {
        address reporter;
        string reportCID; // JSON 包含 mediaCID/描述等
        int256 lat; // 缩放后的整数经纬度（前端统一处理）
        int256 lon;
        uint256 timestamp;
        uint8 rtype; // 报告类型
        ReportStatus status;
        uint256 stakeAmount; // 可选质押
        euint32 riskScore; // 加密风险分（0-100 或更大范围由前端决定）
        uint32 confirmCount;
    }

    struct Verification {
        address verifier;
        bool verdict;
        string evidenceCID;
        uint256 timestamp;
    }

    event ReportSubmitted(
        uint256 indexed reportId,
        address indexed reporter,
        string reportCID,
        int256 lat,
        int256 lon,
        uint256 timestamp,
        uint8 rtype
    );

    event ReportVerified(
        uint256 indexed reportId,
        address indexed verifier,
        bool verdict,
        string evidenceCID
    );

    event ReportStatusChanged(
        uint256 indexed reportId,
        uint8 oldStatus,
        uint8 newStatus
    );

    event FireAlert(
        uint256[] reportIds,
        int256 centerLat,
        int256 centerLon,
        uint256 riskScore,
        string alertCID
    );

    uint256 public nextReportId = 1;
    mapping(uint256 => Report) public reports;
    mapping(uint256 => Verification[]) public verifications;

    /// @notice 仅示例用途：简化的阈值与权重
    uint32 public confirmThreshold = 3;

    /// @notice 上报（含 FHE riskScore 加密输入版本）
    function submitReportFHE(
        externalEuint32 riskScoreExt,
        bytes calldata inputProof,
        string calldata reportCID,
        int256 lat,
        int256 lon,
        uint256 timestamp,
        uint8 rtype
    ) external payable returns (uint256 reportId) {
        euint32 risk = FHE.fromExternal(riskScoreExt, inputProof);

        reportId = nextReportId++;
        reports[reportId] = Report({
            reporter: msg.sender,
            reportCID: reportCID,
            lat: lat,
            lon: lon,
            timestamp: timestamp,
            rtype: rtype,
            status: ReportStatus.Pending,
            stakeAmount: msg.value,
            riskScore: risk,
            confirmCount: 0
        });

        // 允许合约自己与上报者对 riskScore 进行解密/使用
        FHE.allowThis(risk);
        FHE.allow(risk, msg.sender);

        emit ReportSubmitted(reportId, msg.sender, reportCID, lat, lon, timestamp, rtype);
    }

    /// @notice 纯明文版本（无 riskScore），便于对比/兼容
    function submitReport(
        string calldata reportCID,
        int256 lat,
        int256 lon,
        uint256 timestamp,
        uint8 rtype
    ) external payable returns (uint256 reportId) {
        reportId = nextReportId++;
        reports[reportId] = Report({
            reporter: msg.sender,
            reportCID: reportCID,
            lat: lat,
            lon: lon,
            timestamp: timestamp,
            rtype: rtype,
            status: ReportStatus.Pending,
            stakeAmount: msg.value,
            riskScore: FHE.asEuint32(0),
            confirmCount: 0
        });

        emit ReportSubmitted(reportId, msg.sender, reportCID, lat, lon, timestamp, rtype);
    }

    /// @notice 提交验证
    function verifyReport(
        uint256 reportId,
        bool verdict,
        string calldata evidenceCID
    ) external returns (bool) {
        Report storage r = reports[reportId];
        require(r.reporter != address(0), "Report not found");
        require(r.status == ReportStatus.Pending, "Report closed");

        verifications[reportId].push(Verification({
            verifier: msg.sender,
            verdict: verdict,
            evidenceCID: evidenceCID,
            timestamp: block.timestamp
        }));

        if (verdict) {
            r.confirmCount += 1;
        }

        emit ReportVerified(reportId, msg.sender, verdict, evidenceCID);
        return true;
    }

    /// @notice 汇总并更新状态（阈值示例），达到阈值标记 Confirmed
    function tallyReport(uint256 reportId) external returns (uint8 status) {
        Report storage r = reports[reportId];
        require(r.reporter != address(0), "Report not found");
        if (r.status != ReportStatus.Pending) {
            return uint8(r.status);
        }

        uint8 oldStatus = uint8(r.status);
        if (r.confirmCount >= confirmThreshold) {
            r.status = ReportStatus.Confirmed;
        } else {
            r.status = ReportStatus.Pending; // 未达到阈值保持待验证
        }
        emit ReportStatusChanged(reportId, oldStatus, uint8(r.status));
        return uint8(r.status);
    }

    /// @notice 返回加密的 riskScore，供前端调用 userDecrypt 解密
    function getEncryptedRiskScore(uint256 reportId) external view returns (euint32) {
        Report storage r = reports[reportId];
        require(r.reporter != address(0), "Report not found");
        return r.riskScore;
    }
}


