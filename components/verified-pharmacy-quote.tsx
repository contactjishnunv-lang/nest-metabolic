import { LockKeyhole, ShieldCheck } from "lucide-react";
import { calculateVerifiedDiscount, formatPaise, type VerifiedPharmacyQuote } from "@/lib/medicine-costs";

export function VerifiedPharmacyQuoteCard({ authorized, quote }: { authorized: boolean; quote: VerifiedPharmacyQuote | null }) {
  if (!authorized || !quote) return <section className="quote-access-locked"><LockKeyhole/><div><h2>Pharmacy quotation unavailable</h2><p>An exact product quote appears only after prescription verification, licensed-pharmacy review and authorized access.</p></div></section>;
  const discount = calculateVerifiedDiscount({ exactSkuMatch: true, mrpPaise: quote.verifiedMrpPaise, sellingPricePaise: quote.verifiedSellingPricePaise, priceStatus: "verified_quote" });
  return <section className="verified-quote-card">
    <div><small>Verified pharmacy quotation</small><h2>{quote.exactProductName}</h2><p>{quote.genericName}, {quote.prescribedStrength}, {quote.formulation}</p></div>
    <dl><div><dt>Manufacturer</dt><dd>{quote.manufacturer}</dd></div><div><dt>Pack</dt><dd>{quote.packSize}</dd></div><div><dt>MRP</dt><dd>{formatPaise(quote.verifiedMrpPaise)}</dd></div><div><dt>Pharmacy price</dt><dd>{formatPaise(quote.verifiedSellingPricePaise)}</dd></div><div><dt>Delivery</dt><dd>{formatPaise(quote.deliveryChargePaise)}</dd></div><div><dt>Total payable</dt><dd>{formatPaise(quote.totalPayablePaise)}</dd></div></dl>
    {discount && <p>Verified same-SKU difference: {formatPaise(discount.amountPaise)}. Display remains subject to legal approval.</p>}
    <footer><ShieldCheck/><span><b>{quote.licensedPharmacyIdentity}</b><small>Verified {quote.verifiedAt}. Quote expires {quote.expiresAt}.</small></span></footer>
  </section>;
}
