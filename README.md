Build
npm i

cp .env.example .env

Add CHAIN_RPC as L2 chain RPC.

Add L1_BRIDGE_CONTRACT_ADDRESS and NATIVE_ERC20_CONTRACT_ADDRESS deployed on L1 chain.

Bridge L1 to L2
Run:
node bridge-l1-l2-custom-gas-token.js <AMOUNT_TO_BRIDGE>
Example:
node bridge-l1-l2-custom-gas-token.js 0.02

---

Bridge L2 to L1

Run:

1. Initiate transaction
   node bridge-l2-l1-initiate.js <AMOUNT_TO_BRIDGE> <RECEIVER_ADDRESS>

   Example:
   node bridge-l2-l1-initiate.js 0.01 0x1b70570763827D92832a1e785D861726e9d9690d

2. Check status
   node bridge-l2-l1-check-status.js <TX_HASH_FROM_INITIATE_TRANSACTION>

   Example:
   node bridge-l2-l1-check-status.js 0x241d756c0406cfd9d515441a25af30d9fe179f7cbfbd75a7a4da3ef42ba88ecd

Note:
Status: 0 (Not confirmed)
It will take 1 hr and the txn block of L2 needs to be confirmed on L1 for transaction to be ready for execution
Status: 1 (Confirmed and ready to bridge)
Status: 2 (Executed / Bridged)

3. Execute Transaction
   node bridge-l2-l1-execute.js <TX_HASH_FROM_INITIATE_TRANSACTION>

   Example:
   node bridge-l2-l1-execute.js 0x241d756c0406cfd9d515441a25af30d9fe179f7cbfbd75a7a4da3ef42ba88ecd
