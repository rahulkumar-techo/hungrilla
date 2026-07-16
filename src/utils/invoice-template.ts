import { Invoice } from '@/hooks/useInvoiceGenerator';

export const generateInvoiceHtml = (invoice: Invoice) => {
  const isPaid = (invoice.paymentStatus ?? 'Paid').toLowerCase() === 'paid';
  const qrData = encodeURIComponent(`https://hungrilla.app/invoice/${invoice.id}`);
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${qrData}`;

  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>
  * {
    box-sizing: border-box;
  }
  body {
    font-family: 'Helvetica Neue', Arial, sans-serif;
    padding: 32px;
    color: #1a1a1a;
    max-width: 600px;
    margin: 0 auto;
    background-color: #ffffff;
  }
  .brand-header {
    text-align: center;
    margin-bottom: 4px;
  }
  .brand-name {
    font-size: 28px;
    font-weight: 800;
    letter-spacing: 2px;
    margin: 0 0 4px 0;
    color: #e63946;
  }
  .brand-subtitle {
    font-size: 13px;
    font-weight: 600;
    text-transform: uppercase;
    color: #666666;
    letter-spacing: 1px;
    margin: 0;
  }
  hr {
    border: none;
    border-top: 1px dashed #cccccc;
    margin: 16px 0;
  }
  .header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .invoice-no {
    font-size: 16px;
    font-weight: 700;
    color: #1a1a1a;
  }
  .badge {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    background-color: ${isPaid ? '#fdeceb' : '#f1f1f1'};
    color: ${isPaid ? '#e63946' : '#666666'};
  }
  .date-time {
    margin-top: 6px;
    font-size: 13px;
    color: #666666;
  }
  .metadata-row {
    display: flex;
    justify-content: space-between;
    margin: 8px 0;
    font-size: 14px;
  }
  .metadata-label {
    color: #666666;
  }
  .metadata-value {
    font-weight: 600;
  }
  .section-title {
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    color: #888888;
    margin: 16px 0 8px 0;
    letter-spacing: 0.5px;
  }
  .customer-card {
    background-color: #f8f9fa;
    border-radius: 8px;
    padding: 12px 16px;
    font-size: 14px;
    line-height: 1.5;
  }
  .customer-name {
    font-weight: 700;
    color: #1a1a1a;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 16px 0;
  }
  th {
    text-align: left;
    font-size: 12px;
    text-transform: uppercase;
    color: #888888;
    padding-bottom: 8px;
    border-bottom: 1px solid #eaeaea;
  }
  td {
    padding: 12px 0;
    border-bottom: 1px solid #f5f5f5;
    vertical-align: middle;
  }
  .item-cell {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .item-img {
    width: 44px;
    height: 44px;
    border-radius: 6px;
    object-fit: cover;
    background-color: #f0f0f0;
  }
  .item-info {
    display: flex;
    flex-direction: column;
  }
  .item-name {
    font-weight: 600;
    font-size: 14px;
  }
  .item-qty {
    font-size: 12px;
    color: #666666;
    margin-top: 2px;
  }
  .amount {
    text-align: right;
    font-weight: 600;
    font-size: 14px;
  }
  .summary-row {
    display: flex;
    justify-content: space-between;
    margin: 6px 0;
    font-size: 14px;
  }
  .summary-total {
    font-size: 20px;
    font-weight: 800;
    color: #1a1a1a;
    margin-top: 12px;
  }
  .qr-section {
    text-align: center;
    margin: 8px 0;
  }
  .qr-section img {
    width: 110px;
    height: 110px;
  }
  .qr-caption {
    margin-top: 8px;
    font-size: 12px;
    font-weight: 600;
    color: #666666;
  }
  .footer {
    text-align: center;
    margin-top: 8px;
    font-size: 11px;
    color: #888888;
    line-height: 1.8;
  }
  .footer-thanks {
    font-size: 13px;
    font-weight: 700;
    color: #1a1a1a;
    margin-top: 24px;
    letter-spacing: 0.5px;
  }
</style>
</head>

<body>

<div class="brand-header">
  <h1 class="brand-name">HUNGRILLA</h1>
  <p class="brand-subtitle">Tax Invoice / Payment Receipt</p>
</div>

<hr/>

<div class="header-row">
  <span class="invoice-no">#${invoice.orderNumber}</span>
  <span class="badge">${invoice.paymentStatus ?? 'Paid'} ${isPaid ? '✓' : ''}</span>
</div>
<div class="date-time">${invoice.date}${invoice.time ? `  •  ${invoice.time}` : ''}</div>

<hr/>

<div class="metadata-row">
  <span class="metadata-label">Payment Mode</span>
  <span class="metadata-value">${invoice.paymentMethod}</span>
</div>

<hr/>

<div class="section-title">Delivery To</div>
<div class="customer-card">
  <div class="customer-name">${invoice.customer.name}</div>
  <div>Phone: ${invoice.customer.phone}</div>
  <div>${invoice.customer.address}</div>
</div>

<hr/>

<table>
  <thead>
    <tr>
      <th>Item Details</th>
      <th class="amount">Amount</th>
    </tr>
  </thead>
  <tbody>
    ${invoice.items
      .map(
        item => `
    <tr>
      <td>
        <div class="item-cell">
          <!-- Fallback placeholder applied if image target evaluates to undefined -->
          <img 
            class="item-img" 
            src="${(item as any).image || 'https://unsplash.com'}" 
            alt="${item.name}" 
          />
          <div class="item-info">
            <span class="item-name">${item.name}</span>
            <span class="item-qty">${item.quantity} × ₹${(item.amount / item.quantity).toFixed(2)}</span>
          </div>
        </div>
      </td>
      <td class="amount">₹${item.amount}</td>
    </tr>
    `,
      )
      .join('')}
  </tbody>
</table>

<hr/>

<div class="summary-row">
  <span class="metadata-label">Subtotal</span>
  <span class="metadata-value">₹${invoice.subtotal}</span>
</div>

<div class="summary-row">
  <span class="metadata-label">Delivery Charge</span>
  <span class="metadata-value">₹${invoice.deliveryCharge}</span>
</div>

<div class="summary-row">
  <span class="metadata-label">Taxes & Fees</span>
  <span class="metadata-value">₹${invoice.tax}</span>
</div>

<hr/>

<div class="summary-row summary-total">
  <span>TOTAL</span>
  <span>₹${invoice.total}</span>
</div>

<hr/>

<div class="qr-section">
  <img src="${qrSrc}" alt="Invoice QR code" />
  <div class="qr-caption">Scan to verify this invoice</div>
</div>

<hr/>

<div class="footer">
  <div>GSTIN: ${invoice.gstin}</div>
  <div>FSSAI License No: ${invoice.fssai}</div>
  <div class="footer-thanks">Powered by Hungrilla</div>
</div>

</body>
</html>
`;
};