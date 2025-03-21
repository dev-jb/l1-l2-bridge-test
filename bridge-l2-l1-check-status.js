const { providers, Wallet } = require('ethers');
const { ChildTransactionReceipt } = require('@arbitrum/sdk');
const { requireEnvVariables } = require('arb-shared-dependencies');
require('dotenv').config();
requireEnvVariables(['PRIVATE_KEY', 'CHAIN_RPC', 'PARENT_CHAIN_RPC']);
const { registerCustomArbitrumNetwork } = require('@arbitrum/sdk');
const fs = require('fs');
const path = require('path');

/**
 * Set up: instantiate wallets connected to providers
 */
const walletPrivateKey = process.env.PRIVATE_KEY;

const parentChainProvider = new providers.JsonRpcProvider(
  process.env.PARENT_CHAIN_RPC
);
const childChainProvider = new providers.JsonRpcProvider(process.env.CHAIN_RPC);

const parentChainWallet = new Wallet(walletPrivateKey, parentChainProvider);

const main = async (transactionHash) => {
  /**
   * Add the custom network configuration to the SDK if present
   */

  const pathToCustomNetworkFile = path.join(__dirname, 'customNetwork.json');
  if (!fs.existsSync(pathToCustomNetworkFile)) {
    return;
  }

  const customNetworkFileContents = fs.readFileSync(
    pathToCustomNetworkFile,
    'utf8'
  );
  const customNetworkInformation = JSON.parse(customNetworkFileContents);
  if (customNetworkInformation instanceof Array) {
    customNetworkInformation.map((customNetwork) =>
      registerCustomArbitrumNetwork(customNetwork)
    );
  } else {
    registerCustomArbitrumNetwork(customNetworkInformation);
  }

  /**
   * We start with a transaction hash;
   * we assume this is a transaction that triggered a child-to-parent message on the child chain (i.e., ArbSys.sendTxToL1)
   */
  if (!transactionHash) {
    throw new Error(
      'Provide a transaction hash of a transaction that sent a child-to-parent message'
    );
  }
  if (
    !transactionHash.startsWith('0x') ||
    transactionHash.trim().length != 66
  ) {
    throw new Error(`Hmm, ${transactionHash} doesn't look like a txn hash...`);
  }

  /**
   * First, let's find the transaction from the transaction hash provided
   */
  const receipt = await childChainProvider.getTransactionReceipt(
    transactionHash
  );
  const transactionReceipt = new ChildTransactionReceipt(receipt);

  /**
   * Note that in principle, a single transaction could trigger any number of outgoing messages; the common case will be there's only one.
   * For the sake of this script, we assume there's only one, so we just grab the first one.
   */
  const messages = await transactionReceipt.getChildToParentMessages(
    parentChainWallet
  );
  const childToParentMessage = messages[0];

  const status = await childToParentMessage.status(childChainProvider);
  console.log('Status: ', status);
  return status;
};

// Getting the transaction hash from the command arguments
if (process.argv.length < 3) {
  console.log(
    `Missing transaction hash of the child chain that sent a child-to-parent message`
  );
  console.log(`Usage: yarn run outbox-exec <transaction hash>`);
  process.exit(1);
}

const transactionHash = process.argv[2];

// Calling main
main(transactionHash)
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
