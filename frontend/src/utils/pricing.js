// What one product costs with each way to pay, and how much the shopper saves
// against the MRP. Uses the same maths as checkout (backend/config/store.js →
// priceOrder): discount = round(price × percent / 100), so the price on the card
// is exactly what a single item costs at checkout.

const afterPercent = (price, percent) => price - Math.round((price * (percent || 0)) / 100);

const saving = (mrp, price) => {
  const amount = Math.max(0, mrp - price);
  return { amount, percent: mrp > 0 ? Math.round((amount / mrp) * 100) : 0 };
};

/**
 * product: from useCatalogue (price, oldPrice = MRP or 0)
 * config:  from useStoreConfig (null while loading)
 */
export function priceOptions(product, config) {
  const price = Number(product.price) || 0;
  const mrp = product.oldPrice > price ? product.oldPrice : price;
  const upiSettings = config?.payment?.upi;
  const codSettings = config?.payment?.cod;

  const upi =
    upiSettings?.enabled && upiSettings.discountPercent > 0
      ? {
          price: afterPercent(price, upiSettings.discountPercent),
          extraPercent: upiSettings.discountPercent,
          delivery: upiSettings.delivery,
        }
      : null;

  const cod = codSettings?.enabled
    ? {
        price: afterPercent(price, codSettings.discountPercent),
        advance: codSettings.advance || 0,
        delivery: codSettings.delivery,
      }
    : null;

  if (upi) Object.assign(upi, { save: saving(mrp, upi.price) });
  if (cod) Object.assign(cod, { save: saving(mrp, cod.price) });

  const best = upi ? upi.price : cod ? cod.price : price;
  return { mrp, price, upi, cod, best, bestSave: saving(mrp, best) };
}

export const dayText = (delivery) => {
  if (!delivery?.maxDays) return "";
  return delivery.minDays && delivery.minDays !== delivery.maxDays
    ? `${delivery.minDays}–${delivery.maxDays} days`
    : `${delivery.maxDays} days`;
};
