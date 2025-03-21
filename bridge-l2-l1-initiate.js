const { ethers } = require('ethers');
require('dotenv').config();

const arbSysContractAddress = '0x0000000000000000000000000000000000000064';
const arbSysContractABI = [
  {
    inputs: [
      {
        internalType: 'address',
        name: 'destination',
        type: 'address',
      },
      {
        internalType: 'bytes',
        name: 'data',
        type: 'bytes',
      },
    ],
    name: 'sendTxToL1',
    outputs: [
      {
        internalType: 'uint256',
        name: '',
        type: 'uint256',
      },
    ],
    stateMutability: 'payable',
    type: 'function',
  },
];

const provider = new ethers.providers.JsonRpcProvider(process.env.CHAIN_RPC);

// Replace with your wallet private key
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

// Create contract instance
const arbSysContract = new ethers.Contract(
  arbSysContractAddress,
  arbSysContractABI,
  wallet
);

async function initiateBridge(amountToBridge, receiver) {
  const amountInWei = ethers.utils.parseEther(amountToBridge); // Replace with the ETH amount you want to send

  try {
    const tx = await arbSysContract.sendTxToL1(receiver, '0x', {
      value: amountInWei,
    });

    // Wait for transaction to be mined
    const receipt = await tx.wait();
    console.log(`Transaction confirmed: ${receipt.transactionHash}`);
  } catch (error) {
    console.error('Error triggering depositEth:', error);
  }
}

// Call the function
const amountToBridge = process.argv[2];
const receiver = process.argv[3];

initiateBridge(amountToBridge, receiver);
