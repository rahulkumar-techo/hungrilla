import { Invoice } from '@/hooks/useInvoiceGenerator';

/**
 * Extend your Invoice type (in useInvoiceGenerator) with these fields:
 *
 * restaurant: {
 *   name: string;
 *   address: string;
 *   latitude: number;
 *   longitude: number;
 * };
 * customer: {
 *   name: string;
 *   phone: string;
 *   address: string;
 *   latitude: number;
 *   longitude: number;
 * };
 *
 * Everything below reads these optionally via `(invoice as any)` so this
 * file drops in even before you've updated the type definition — but you
 * should add the fields above to `Invoice` for real type safety.
 */

// ---------- Distance calculation (Haversine formula) ----------
const toRad = (deg: number) => (deg * Math.PI) / 180;

const getDistanceKm = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number => {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// ---------- Static map builder (OpenStreetMap, no API key required) ----------
// Uses staticmap.openstreetmap.de — a free public static-map renderer.
// For production reliability at scale, swap this for Mapbox Static Images
// API or Google Maps Static API (both need an API key but offer SLAs).
const buildStaticMapUrl = (
  restLat: number,
  restLon: number,
  custLat: number,
  custLon: number,
): string => {
  const params = new URLSearchParams();
  params.set('size', '580x320');
  params.set('maptype', 'mapnik');
  // Restaurant marker (orange) and customer marker (red)
  params.append('markers', `${restLat},${restLon},lightblue1`);
  params.append('markers', `${custLat},${custLon},red1`);
  return `https://staticmap.openstreetmap.de/staticmap.php?${params.toString()}`;
};

export const generateInvoiceHtml = (invoice: Invoice) => {
  const isPaid = (invoice.paymentStatus ?? 'Paid').toLowerCase() === 'paid';
  const qrData = encodeURIComponent(`https://hungrilla.app/invoice/${invoice.id}`);
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${qrData}`;

  const restaurant = (invoice as any).restaurant as
    | { name?: string; address?: string; latitude?: number; longitude?: number }
    | undefined;
  const customer = invoice.customer as any as {
    name: string;
    phone: string;
    address: string;
    latitude?: number;
    longitude?: number;
  };

  const hasCoords =
    !!restaurant?.latitude &&
    !!restaurant?.longitude &&
    !!customer?.latitude &&
    !!customer?.longitude;

  const distanceKm = hasCoords
    ? getDistanceKm(
        restaurant!.latitude!,
        restaurant!.longitude!,
        customer!.latitude!,
        customer!.longitude!,
      )
    : null;

  const mapSrc = hasCoords
    ? buildStaticMapUrl(
        restaurant!.latitude!,
        restaurant!.longitude!,
        customer!.latitude!,
        customer!.longitude!,
      )
    : null;

  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>
  * { box-sizing: border-box; }
  body {
    font-family: 'Helvetica Neue', Arial, sans-serif;
    padding: 36px;
    color: #1a1a1a;
    max-width: 640px;
    margin: 0 auto;
    background-color: #ffffff;
  }

  /* ---------- Header ---------- */
  .invoice-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 8px;
  }
  .brand-block .brand-name {
    font-size: 22px;
    font-weight: 800;
    letter-spacing: 1px;
    margin: 0;
    color: #e63946;
  }
  .brand-block .brand-subtitle {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    color: #888888;
    letter-spacing: 1px;
    margin-top: 2px;
  }
  .doc-title-block { text-align: right; }
  .doc-title {
    font-size: 26px;
    font-weight: 800;
    letter-spacing: 1px;
    color: #1a1a1a;
    margin: 0 0 6px 0;
  }
  .badge {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    background-color: ${isPaid ? '#fdeceb' : '#f1f1f1'};
    color: ${isPaid ? '#e63946' : '#666666'};
  }

  hr.divider {
    border: none;
    border-top: 1px solid #eeeeee;
    margin: 20px 0;
  }

  /* ---------- Parties ---------- */
  .parties-row {
    display: flex;
    justify-content: space-between;
    gap: 24px;
    margin: 20px 0;
  }
  .party-block { flex: 1; font-size: 13px; line-height: 1.55; }
  .party-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: #999999;
    letter-spacing: 0.5px;
    margin-bottom: 6px;
  }
  .party-name { font-weight: 700; color: #1a1a1a; }

  .meta-block {
    text-align: right;
    font-size: 13px;
    line-height: 1.8;
  }
  .meta-row { display: flex; justify-content: flex-end; gap: 10px; }
  .meta-key { color: #888888; }
  .meta-val { font-weight: 700; min-width: 100px; text-align: right; }

  /* ---------- Items table ---------- */
  table { width: 100%; border-collapse: collapse; margin: 8px 0 4px 0; }
  thead tr { background-color: #fbe4dc; }
  th {
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: #7a4a3a;
    padding: 10px 12px;
    letter-spacing: 0.4px;
  }
  th.num, td.num { text-align: right; }
  td {
    padding: 10px 12px;
    border-bottom: 1px solid #f5f5f5;
    font-size: 13px;
    vertical-align: middle;
  }
  .item-name { font-weight: 600; }

  .totals-block { margin-top: 4px; }
  .totals-row {
    display: flex;
    justify-content: space-between;
    padding: 6px 12px;
    font-size: 13px;
  }
  .totals-row.subtle { color: #666666; }
  .totals-row.grand {
    border-top: 1px solid #eaeaea;
    margin-top: 4px;
    padding-top: 12px;
    font-size: 19px;
    font-weight: 800;
    color: #1a1a1a;
  }

  /* ---------- Map / delivery route section ---------- */
  .map-section { margin-top: 28px; }
  .map-title {
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    color: #888888;
    letter-spacing: 0.6px;
    margin-bottom: 10px;
  }
  .map-frame {
    border: 1px solid #e5e5e5;
    border-radius: 10px;
    overflow: hidden;
    background-color: #f6f6f6;
  }
  .map-frame img {
    display: block;
    width: 100%;
    height: auto;
  }
  .map-legend {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 14px;
    font-size: 12px;
    color: #555555;
    border-top: 1px solid #eeeeee;
    background-color: #ffffff;
  }
  .legend-item { display: flex; align-items: center; gap: 6px; }
  .dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; }
  .dot.rest { background-color: #6ba9c9; }
  .dot.cust { background-color: #e63946; }
  .distance-pill {
    font-weight: 700;
    color: #1a1a1a;
    background-color: #fbe4dc;
    padding: 3px 10px;
    border-radius: 999px;
  }
  .no-map-note {
    font-size: 12px;
    color: #999999;
    font-style: italic;
    padding: 14px;
    border: 1px dashed #dddddd;
    border-radius: 10px;
    text-align: center;
  }

  /* ---------- QR + footer ---------- */
  .qr-section { text-align: center; margin: 28px 0 8px 0; }
  .qr-section img { width: 100px; height: 100px; }
  .qr-caption { margin-top: 8px; font-size: 11px; font-weight: 600; color: #666666; }

  .footer {
    text-align: center;
    margin-top: 8px;
    font-size: 11px;
    color: #888888;
    line-height: 1.8;
  }
  .footer-thanks {
    font-size: 12px;
    font-weight: 700;
    color: #1a1a1a;
    margin-top: 20px;
    letter-spacing: 0.5px;
  }
</style>
</head>

<body>

<div class="invoice-header">
  <div class="brand-block">
    <p class="brand-name">HUNGRILLA</p>
    <p class="brand-subtitle">Tax Invoice / Payment Receipt</p>
  </div>
  <div class="doc-title-block">
    <p class="doc-title">INVOICE</p>
    <span class="badge">${invoice.paymentStatus ?? 'Paid'} ${isPaid ? '✓' : ''}</span>
  </div>
</div>

<hr class="divider" />

<div class="parties-row">
  <div class="party-block">
    <div class="party-label">From</div>
    <div class="party-name">${restaurant?.name ?? 'Restaurant'}</div>
    <div>${restaurant?.address ?? ''}</div>
  </div>
  <div class="party-block">
    <div class="party-label">Deliver To</div>
    <div class="party-name">${customer.name}</div>
    <div>Phone: ${customer.phone}</div>
    <div>${customer.address}</div>
  </div>
  <div class="meta-block">
    <div class="meta-row"><span class="meta-key">Order No.:</span><span class="meta-val">#${invoice.orderNumber}</span></div>
    <div class="meta-row"><span class="meta-key">Date:</span><span class="meta-val">${invoice.date}</span></div>
    ${invoice.time ? `<div class="meta-row"><span class="meta-key">Time:</span><span class="meta-val">${invoice.time}</span></div>` : ''}
    <div class="meta-row"><span class="meta-key">Payment:</span><span class="meta-val">${invoice.paymentMethod}</span></div>
  </div>
</div>

<table>
  <thead>
    <tr>
      <th>Item Details</th>
      <th class="num">Amount</th>
    </tr>
  </thead>
  <tbody>
    ${invoice.items
      .map(
        item => `
    <tr>
      <td>
        <div class="item-name">${item.name}</div>
        <div style="font-size:12px;color:#888888;margin-top:2px;">${item.quantity} × ₹${(item.amount / item.quantity).toFixed(2)}</div>
      </td>
      <td class="num">₹${item.amount}</td>
    </tr>
    `,
      )
      .join('')}
  </tbody>
</table>

<div class="totals-block">
  <div class="totals-row subtle"><span>Subtotal</span><span>₹${invoice.subtotal}</span></div>
  <div class="totals-row subtle"><span>Delivery Charge</span><span>₹${invoice.deliveryCharge}</span></div>
  <div class="totals-row subtle"><span>Taxes & Fees</span><span>₹${invoice.tax}</span></div>
  <div class="totals-row grand"><span>TOTAL DUE</span><span>₹${invoice.total}</span></div>
</div>

<div class="map-section">
  <div class="map-title">Delivery Route</div>
  ${
    hasCoords
      ? `
  <div class="map-frame">
    <img src="${mapSrc}" alt="Map showing route from restaurant to customer" />
    <div class="map-legend">
      <div class="legend-item"><span class="dot rest"></span>Restaurant</div>
      <div class="distance-pill">${distanceKm!.toFixed(2)} km</div>
      <div class="legend-item"><span class="dot cust"></span>Customer</div>
    </div>
  </div>
  `
      : `
  <div class="no-map-note">Location coordinates not available for this order.</div>
  `
  }
</div>

<div class="qr-section">
  <img src="${qrSrc}" alt="Invoice QR code" />
  <div class="qr-caption">Scan to verify this invoice</div>
</div>

<hr class="divider" />

<div class="footer">
  <div>GSTIN: ${invoice.gstin}</div>
  <div>FSSAI License No: ${invoice.fssai}</div>
  <div class="footer-thanks">Powered by Hungrilla</div>
</div>

</body>
</html>
`;
};