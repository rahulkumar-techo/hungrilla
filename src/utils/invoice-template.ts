import { Invoice } from '@/hooks/useInvoiceGenerator';

// ============================================================================
// MAP & GEOGRAPHIC UTILITIES
// ============================================================================

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface MapRouteDetails {
  distanceKm: number;
  formattedDistance: string;
  estimatedMinutes: number;
  formattedDuration: string;
  restaurantCoords: Coordinates;
  customerCoords: Coordinates;
  centerCoords: Coordinates;
  zoom: number;
  staticMapUrl: string;
}

export interface StaticMapOptions {
  width?: number;
  height?: number;
  zoom?: number;
  mapType?: 'mapnik' | 'osmarender';
}

/**
 * Converts degrees to radians.
 */
export const toRad = (deg: number): number => (deg * Math.PI) / 180;

/**
 * Computes the geodesic distance in kilometers between two points using the Haversine formula.
 */
export const getDistanceKm = (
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

/**
 * Calculates estimated delivery transit time in minutes based on distance.
 */
export const getEstimatedDurationMin = (distanceKm: number): number => {
  // Average urban delivery speed ~ 20 km/h with 5 mins handling buffer
  return Math.max(5, Math.round(5 + (distanceKm / 20) * 60));
};

/**
 * Calculates the optimal map zoom level for bounding the restaurant and customer coordinates.
 */
export const getOptimalZoom = (distanceKm: number): number => {
  if (distanceKm <= 1) return 15;
  if (distanceKm <= 3) return 14;
  if (distanceKm <= 7) return 13;
  if (distanceKm <= 15) return 12;
  if (distanceKm <= 30) return 11;
  return 10;
};

/**
 * Builds an OpenStreetMap static map image URL with markers for restaurant and customer.
 */
export const buildStaticMapUrl = (
  restLat: number,
  restLon: number,
  custLat: number,
  custLon: number,
  options: StaticMapOptions = {},
): string => {
  const {
    width = 580,
    height = 260,
    zoom,
    mapType = 'mapnik',
  } = options;

  const distanceKm = getDistanceKm(restLat, restLon, custLat, custLon);
  const calculatedZoom = zoom ?? getOptimalZoom(distanceKm);
  const centerLat = ((restLat + custLat) / 2).toFixed(6);
  const centerLon = ((restLon + custLon) / 2).toFixed(6);

  const params = new URLSearchParams();
  params.set('center', `${centerLat},${centerLon}`);
  params.set('zoom', String(calculatedZoom));
  params.set('size', `${width}x${height}`);
  params.set('maptype', mapType);
  // Restaurant pin (lightblue) and Customer destination pin (red)
  params.append('markers', `${restLat.toFixed(6)},${restLon.toFixed(6)},lightblue1`);
  params.append('markers', `${custLat.toFixed(6)},${custLon.toFixed(6)},red1`);

  return `https://staticmap.openstreetmap.de/staticmap.php?${params.toString()}`;
};

/**
 * Extracts and calculates all map route details from an Invoice object.
 */
export const extractRouteDetails = (invoice: Invoice): MapRouteDetails | null => {
  const restaurant = invoice.restaurant;
  const customer = invoice.customer;

  const restLat = Number(restaurant?.latitude ?? (restaurant as any)?.lat);
  const restLon = Number(restaurant?.longitude ?? (restaurant as any)?.lng);
  const custLat = Number(customer?.latitude ?? (customer as any)?.lat);
  const custLon = Number(customer?.longitude ?? (customer as any)?.lng);

  const isValidCoord = (lat: number, lon: number) =>
    !isNaN(lat) &&
    !isNaN(lon) &&
    lat !== 0 &&
    lon !== 0 &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180;

  if (!isValidCoord(restLat, restLon) || !isValidCoord(custLat, custLon)) {
    return null;
  }

  const distanceKm = getDistanceKm(restLat, restLon, custLat, custLon);
  const estimatedMinutes = getEstimatedDurationMin(distanceKm);
  const zoom = getOptimalZoom(distanceKm);
  const staticMapUrl = buildStaticMapUrl(restLat, restLon, custLat, custLon, { zoom });

  return {
    distanceKm,
    formattedDistance: `${distanceKm.toFixed(2)} km`,
    estimatedMinutes,
    formattedDuration: `~${estimatedMinutes} mins`,
    restaurantCoords: { latitude: restLat, longitude: restLon },
    customerCoords: { latitude: custLat, longitude: custLon },
    centerCoords: {
      latitude: Number(((restLat + custLat) / 2).toFixed(6)),
      longitude: Number(((restLon + custLon) / 2).toFixed(6)),
    },
    zoom,
    staticMapUrl,
  };
};

// ============================================================================
// HTML INVOICE GENERATOR
// ============================================================================

export const generateInvoiceHtml = (invoice: Invoice): string => {
  const isPaid = (invoice.paymentStatus ?? 'Paid').toLowerCase() === 'paid';
  const qrData = encodeURIComponent(`https://hungrilla.app/invoice/${invoice.id}`);
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${qrData}`;

  const restaurant = invoice.restaurant;
  const customer = invoice.customer;
  const route = extractRouteDetails(invoice);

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
    padding: 32px 28px;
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
    margin: 18px 0;
  }

  /* ---------- Parties ---------- */
  .parties-row {
    display: flex;
    justify-content: space-between;
    gap: 20px;
    margin: 16px 0;
  }
  .party-block { flex: 1; font-size: 13px; line-height: 1.5; }
  .party-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: #999999;
    letter-spacing: 0.5px;
    margin-bottom: 4px;
  }
  .party-name { font-weight: 700; color: #1a1a1a; }

  .meta-block {
    text-align: right;
    font-size: 13px;
    line-height: 1.7;
  }
  .meta-row { display: flex; justify-content: flex-end; gap: 10px; }
  .meta-key { color: #888888; }
  .meta-val { font-weight: 700; min-width: 90px; text-align: right; }

  /* ---------- Items table ---------- */
  table { width: 100%; border-collapse: collapse; margin: 8px 0 4px 0; }
  thead tr { background-color: #fbe4dc; }
  th {
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: #7a4a3a;
    padding: 9px 12px;
    letter-spacing: 0.4px;
  }
  th.num, td.num { text-align: right; }
  td {
    padding: 9px 12px;
    border-bottom: 1px solid #f5f5f5;
    font-size: 13px;
    vertical-align: middle;
  }
  .item-name { font-weight: 600; }

  .totals-block { margin-top: 4px; }
  .totals-row {
    display: flex;
    justify-content: space-between;
    padding: 5px 12px;
    font-size: 13px;
  }
  .totals-row.subtle { color: #666666; }
  .totals-row.grand {
    border-top: 1px solid #eaeaea;
    margin-top: 4px;
    padding-top: 10px;
    font-size: 18px;
    font-weight: 800;
    color: #1a1a1a;
  }

  /* ---------- Map / Delivery Route Section ---------- */
  .map-section { margin-top: 22px; }
  .map-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }
  .map-title {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: #888888;
    letter-spacing: 0.6px;
  }
  .route-pills {
    display: flex;
    gap: 6px;
  }
  .distance-pill {
    font-size: 11px;
    font-weight: 700;
    color: #1a1a1a;
    background-color: #fbe4dc;
    padding: 3px 10px;
    border-radius: 999px;
  }
  .duration-pill {
    font-size: 11px;
    font-weight: 600;
    color: #666666;
    background-color: #f1f1f1;
    padding: 3px 8px;
    border-radius: 999px;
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
    max-height: 240px;
    object-fit: cover;
  }
  .map-legend {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 14px;
    font-size: 12px;
    color: #555555;
    border-top: 1px solid #eeeeee;
    background-color: #ffffff;
  }
  .legend-item { display: flex; align-items: center; gap: 6px; }
  .dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; }
  .dot.rest { background-color: #6ba9c9; }
  .dot.cust { background-color: #e63946; }

  .no-map-note {
    font-size: 12px;
    color: #999999;
    font-style: italic;
    padding: 12px;
    border: 1px dashed #dddddd;
    border-radius: 10px;
    text-align: center;
  }

  /* ---------- QR + Footer ---------- */
  .qr-section { text-align: center; margin: 22px 0 6px 0; }
  .qr-section img { width: 90px; height: 90px; }
  .qr-caption { margin-top: 6px; font-size: 11px; font-weight: 600; color: #666666; }

  .footer {
    text-align: center;
    margin-top: 6px;
    font-size: 11px;
    color: #888888;
    line-height: 1.7;
  }
  .footer-thanks {
    font-size: 12px;
    font-weight: 700;
    color: #1a1a1a;
    margin-top: 16px;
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
  <div class="map-header">
    <div class="map-title">Delivery Route & Distance</div>
    ${
      route
        ? `
    <div class="route-pills">
      <span class="distance-pill">${route.formattedDistance}</span>
      <span class="duration-pill">${route.formattedDuration}</span>
    </div>
    `
        : ''
    }
  </div>
  ${
    route
      ? `
  <div class="map-frame">
    <img src="${route.staticMapUrl}" alt="Delivery Route Map" onerror="this.style.display='none'" />
    <div class="map-legend">
      <div class="legend-item"><span class="dot rest"></span><strong>Restaurant:</strong> ${restaurant?.name ?? 'Branch'}</div>
      <div class="legend-item"><span class="dot cust"></span><strong>Customer:</strong> ${customer.name}</div>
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