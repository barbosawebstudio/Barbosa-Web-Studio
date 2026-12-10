export const plans = Object.freeze({
  starter: { upfront: 499, monthly: 49 },
  business: { upfront: 999, monthly: 79 },
  premium: { upfront: 1999, monthly: 99 }
});

export function calculateQuote({ plan = 'starter', pages = 0, ordering = false, commerce = false, logo = false } = {}) {
  if (!Object.hasOwn(plans, plan)) throw new RangeError('Unknown package');
  const count = Number(pages);
  if (!Number.isInteger(count) || count < 0 || count > 20) throw new RangeError('Additional pages must be a whole number from 0 to 20');
  const base = plans[plan];
  return {
    upfront: base.upfront + count * 100 + (ordering ? 250 : 0) + (commerce ? 500 : 0) + (logo ? 150 : 0),
    monthly: base.monthly
  };
}
