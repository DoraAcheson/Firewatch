//////////////////////////////////////////////////////////////////////////
// 动态导入，避免生产打包
//////////////////////////////////////////////////////////////////////////
import { JsonRpcProvider } from "ethers";
import { MockFhevmInstance } from "@fhevm/mock-utils";

export async function createMockInstance(rpcUrl: string, chainId: number, metadata: {
  ACLAddress: `0x${string}`;
  InputVerifierAddress: `0x${string}`;
  KMSVerifierAddress: `0x${string}`;
}) {
  const provider = new JsonRpcProvider(rpcUrl);
  // 动态查询 InputVerifier 的 EIP712 domain，获取 verifyingContract 地址
  const inputVerifier = new (await import("ethers")).Contract(
    metadata.InputVerifierAddress,
    ["function eip712Domain() external view returns (bytes1, string, string, uint256, address, bytes32, uint256[])"],
    provider
  );
  const domain = await inputVerifier.eip712Domain();
  const verifyingContractAddressInputVerification = domain[4] as `0x${string}`;

  const instance = await MockFhevmInstance.create(
    provider,
    provider,
    {
      aclContractAddress: metadata.ACLAddress,
      chainId,
      gatewayChainId: chainId,
      inputVerifierContractAddress: metadata.InputVerifierAddress,
      kmsContractAddress: metadata.KMSVerifierAddress,
      verifyingContractAddressDecryption: metadata.KMSVerifierAddress,
      verifyingContractAddressInputVerification,
    },
    {
      inputVerifierProperties: {},
      kmsVerifierProperties: {},
    }
  );
  return instance;
}


