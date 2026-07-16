import { Invoice } from '@/hooks/useInvoiceGenerator';

export const generateInvoiceHtml = (invoice: Invoice) => `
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
    margin-bottom: 24px;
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
  .footer {
    text-align: center;
    margin-top: 32px;
    font-size: 11px;
    color: #888888;
    line-height: 1.6;
  }
  .footer-thanks {
    font-size: 13px;
    font-weight: 700;
    color: #e63946;
    margin-bottom: 8px;
    letter-spacing: 0.5px;
  }
</style>
</head>

<body>

<div class="brand-header">
  <h1 class="brand-name">HUNGRILLA</h1>
  <p class="brand-subtitle">Order Invoice</p>
</div>

<hr/>

<div class="metadata-row">
  <span class="metadata-label">Date</span>
  <span class="metadata-value">${invoice.date}</span>
</div>

<div class="metadata-row">
  <span class="metadata-label">Order No</span>
  <span class="metadata-value">${invoice.orderNumber}</span>
</div>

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

<div class="summary-row summary-total">
  <span>TOTAL PAID</span>
  <span>₹${invoice.total}</span>
</div>

<hr/>

<div class="footer">
  <div class="footer-thanks">THANK YOU FOR ORDERING WITH US!</div>
  <div>FSSAI License No: ${invoice.fssai}</div>
  <div>GSTIN: ${invoice.gstin}</div>
</div>

</body>
</html>
`;
