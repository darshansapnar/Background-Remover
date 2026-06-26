// Credit packages configuration (shared constant safe for both client and server imports)
export const CREDIT_PACKS: Record<string, { credits: number; priceINR: number; name: string }> = {
  pack_10: {
    name: 'Starter Pack',
    credits: 10,
    priceINR: 99,
  },
  pack_50: {
    name: 'Pro Pack',
    credits: 50,
    priceINR: 299,
  },
  pack_150: {
    name: 'Enterprise Pack',
    credits: 150,
    priceINR: 799,
  },
};
