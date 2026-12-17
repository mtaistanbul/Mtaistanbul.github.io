/* Turk Oriental Gifts shipping settings
   Shipping prices are starter estimates in USD and must be confirmed against
   the parcel's actual weight/dimensions before payment.
   Delivery windows are indicative business days after dispatch; customs delays excluded.
*/
window.MTA_SHIPPING = {
  currency: 'USD',
  defaultRate: 25,
  expressExtra: 15,
  rates: {
    'TR': 0,
    'US': 25,
    'CA': 25,
    'GB': 20,
    'DE': 20,
    'FR': 20,
    'NL': 20,
    'IT': 20,
    'ES': 22,
    'AU': 30
  },
  carriers: {
    standard: 'PTT',
    express: 'DHL Express'
  },
  deliveryDays: {
    'TR': { standard: '2–4', express: '1–2' },
    'US': { standard: '10–20', express: '2–5' },
    'CA': { standard: '10–20', express: '2–5' },
    'GB': { standard: '7–15', express: '2–4' },
    'DE': { standard: '7–15', express: '2–4' },
    'FR': { standard: '7–15', express: '2–4' },
    'NL': { standard: '7–15', express: '2–4' },
    'IT': { standard: '7–15', express: '2–4' },
    'ES': { standard: '7–15', express: '2–4' },
    'AU': { standard: '10–20', express: '3–6' },
    'OTHER': { standard: '10–25', express: '3–7' }
  },
  freeShippingFrom: null
};
