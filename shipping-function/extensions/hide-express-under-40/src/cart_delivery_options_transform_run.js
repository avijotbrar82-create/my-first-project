// Hides any delivery option whose title contains "Express" when the cart
// subtotal is under the threshold. Orders at or above it keep Express.
const MIN_SUBTOTAL_FOR_EXPRESS = 40.0;

/**
 * @param {import("../generated/api").CartDeliveryOptionsTransformRunInput} input
 * @returns {import("../generated/api").CartDeliveryOptionsTransformRunResult}
 */
export function cartDeliveryOptionsTransformRun(input) {
  const subtotal = parseFloat(input.cart.cost.subtotalAmount.amount);
  if (subtotal >= MIN_SUBTOTAL_FOR_EXPRESS) {
    return { operations: [] };
  }

  const operations = [];
  for (const group of input.cart.deliveryGroups) {
    for (const option of group.deliveryOptions) {
      if (option.title && option.title.toLowerCase().includes("express")) {
        operations.push({ hide: { deliveryOptionHandle: option.handle } });
      }
    }
  }
  return { operations };
}
