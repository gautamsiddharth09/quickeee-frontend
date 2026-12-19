/**
 * Centralized price calculation engine (frontend).
 * This is the SINGLE source of truth for all totals shown in bag, coupons,
 * and checkout. It mirrors the backend logic so server validation matches.
 *
 * Money is handled in paise (integers) to avoid floating point drift.
 */
export const DELIVERY_FEE = 49;
export const FREE_DELIVERY_THRESHOLD = 999;
export const COD_LIMIT = 5000;

const toPaise = (rupees) => Math.round(Number(rupees || 0) * 100);
const toRupees = (paise) => paise / 100;
const roundRupees = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

/**
 * Compute the discount amount (in rupees) a coupon gives on an item subtotal.
 * Shipping-type coupons are handled separately as delivery waiver.
 */
export function computeCouponDiscount(coupon, itemTotal) {
  if (!coupon) return 0;
  if (itemTotal < Number(coupon.minOrder || 0)) return 0;
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) return 0;

  if (coupon.type === 'flat') {
    return Math.min(Number(coupon.value || 0), itemTotal);
  }
  if (coupon.type === 'percent') {
    const raw = (itemTotal * Number(coupon.value || 0)) / 100;
    const capped = coupon.maxDiscount ? Math.min(raw, Number(coupon.maxDiscount)) : raw;
    return Math.min(capped, itemTotal);
  }
  return 0; // shipping handled in calculatePricing
}

/**
 * Check whether a coupon is currently valid for the given item total.
 * Returns { valid, reason, amountNeeded }.
 */
export function getCouponStatus(coupon, itemTotal) {
  if (!coupon) return { valid: false, reason: 'No coupon provided.' };
  const now = new Date();
  if (coupon.expiresAt && new Date(coupon.expiresAt) < now) {
    return { valid: false, reason: 'This coupon has expired.' };
  }
  if (itemTotal < Number(coupon.minOrder || 0)) {
    const amountNeeded = roundRupees(Number(coupon.minOrder) - itemTotal);
    return { valid: false, reason: 'Add ₹' + (amountNeeded) + ' more to unlock this offer.', amountNeeded };
  }
  return { valid: true, reason: 'Eligible for this order.' };
}

/**
 * Calculates the full price breakdown for the current bag.
 * @param {Array} items - Cart items with { price, mrp, quantity }.
 * @param {Object|null} coupon - Applied coupon object.
 * @returns {Object} Complete price breakdown in rupees.
 */
export function calculatePricing(items, coupon) {
  const safeItems = Array.isArray(items) ? items : [];

  let totalMrpPaise = 0;
  let itemTotalPaise = 0;

  for (const item of safeItems) {
    const qty = Math.max(0, Number(item.quantity) || 0);
    totalMrpPaise += toPaise(item.mrp ?? item.price ?? 0) * qty;
    itemTotalPaise += toPaise(item.price ?? 0) * qty;
  }

  const itemTotal = toRupees(itemTotalPaise);
  const totalMrp = toRupees(totalMrpPaise);
  const productDiscount = roundRupees(Math.max(0, totalMrp - itemTotal));

  // Base delivery rule: free at/above threshold, else flat fee. Empty cart = 0.
  let deliveryFee = 0;
  if (itemTotal > 0) {
    deliveryFee = itemTotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  }

  let couponDiscount = 0;
  let deliveryWaivedByCoupon = false;

  // Apply coupon only when eligible.
  if (coupon && itemTotal > 0) {
    const status = getCouponStatus(coupon, itemTotal);
    if (status.valid) {
      if (coupon.type === 'shipping') {
        // Shipping coupon waives the delivery fee (savings counted separately).
        if (deliveryFee > 0) {
          deliveryWaivedByCoupon = true;
          deliveryFee = 0;
        }
      } else {
        couponDiscount = roundRupees(computeCouponDiscount(coupon, itemTotal));
      }
    }
  }

  const totalAmount = roundRupees(Math.max(0, itemTotal - couponDiscount + deliveryFee));
  const deliverySaved = deliveryWaivedByCoupon ? DELIVERY_FEE : 0;
  const totalSavings = roundRupees(Math.max(0, productDiscount + couponDiscount + deliverySaved));

  return {
    totalMrp: roundRupees(totalMrp),
    itemTotal: roundRupees(itemTotal),
    productDiscount,
    couponDiscount,
    deliveryFee: roundRupees(deliveryFee),
    totalAmount,
    totalSavings,
    itemCount: safeItems.reduce((n, it) => n + Math.max(0, Number(it.quantity) || 0), 0),
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    amountToFreeDelivery:
      itemTotal > 0 && itemTotal < FREE_DELIVERY_THRESHOLD
        ? roundRupees(FREE_DELIVERY_THRESHOLD - itemTotal)
        : 0,
    deliveryWaivedByCoupon,
  };
}
