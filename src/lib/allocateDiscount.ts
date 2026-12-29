/** Allocate integer piastres, rounding cumulative shares so no pennies are lost. */
export function allocateDiscount(amounts: number[], discount: number): number[] {
  const total = amounts.reduce((sum, amount) => sum + amount, 0);
  if (!total || !discount) return amounts.map(() => 0);
  let cumulative = 0;
  let allocated = 0;
  return amounts.map(amount => {
    cumulative += amount;
    const target = Math.round((cumulative / total) * discount);
    const share = target - allocated;
    allocated = target;
    return share;
  });
}
