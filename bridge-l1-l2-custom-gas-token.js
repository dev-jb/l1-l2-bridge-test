const { ethers } = require('ethers');
require('dotenv').config();

const bridgeContractAddress = process.env.L1_BRIDGE_CONTRACT_ADDRESS;
const bridgeContractABI = [
  {
    inputs: [
      {
        internalType: 'uint256',
        name: 'amount',
        type: 'uint256',
      },
    ],
    name: 'depositERC20',
    outputs: [
      {
        internalType: 'uint256',
        name: '',
        type: 'uint256',
      },
    ],
    stateMutability: 'nonpayable',
    type: 'function',
  },
];

const tokenContractAddress = process.env.NATIVE_ERC20_CONTRACT_ADDRESS;
const tokenApproveABi = [
  'function approve(address spender, uint256 amount) public returns (bool)',
];

const provider = new ethers.providers.JsonRpcProvider(
  process.env.PARENT_CHAIN_RPC
);

// Replace with your wallet private key
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

// Create contract instance
const bridgeContract = new ethers.Contract(
  bridgeContractAddress,
  bridgeContractABI,
  wallet
);

async function triggerDeposit(bridgeAmount) {
  const ethAmount = ethers.utils.parseEther(bridgeAmount); // Replace with the ETH amount you want to send

  try {
    const approveTokenContract = new ethers.Contract(
      tokenContractAddress,
      tokenApproveABi,
      wallet
    );

    const approveTx = await approveTokenContract.approve(
      bridgeContractAddress,
      ethAmount
    );
    await approveTx.wait();

    const tx = await bridgeContract.depositERC20(ethAmount);

    // Wait for transaction to be mined
    const receipt = await tx.wait();
    console.log(
      `Transaction confirmed: https://evm.hyperstats.xyz/tx/${receipt.transactionHash}`
    );
  } catch (error) {
    console.error('Error triggering depositEth:', error);
  }
}

const bridgeAmount = process.argv[2];

// Call the function
triggerDeposit(bridgeAmount);
