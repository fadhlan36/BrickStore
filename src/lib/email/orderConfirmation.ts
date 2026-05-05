export function orderConfirmationHTML({
    customerName,
    orderId,
    items,
    totalAmount,
    shippingAddress,
}: {
    customerName: string;
    orderId: string;
    items: { name: string; quantity: number; price: number }[];
    totalAmount: number;
    shippingAddress: string;
}) {
    const formatIDR = (amount: number) =>
        new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount);

    const itemRows = items
        .map(
            (item) => `
      <tr>
        <td style="padding:12px 16px;border-bottom:1px solid #f1f5f9;font-size:14px;color:#334155">${item.name}</td>
        <td style="padding:12px 16px;border-bottom:1px solid #f1f5f9;font-size:14px;color:#64748b;text-align:center">${item.quantity}</td>
        <td style="padding:12px 16px;border-bottom:1px solid #f1f5f9;font-size:14px;color:#334155;text-align:right">${formatIDR(item.price * item.quantity)}</td>
      </tr>
    `
        )
        .join("");

    return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:'Segoe UI',Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 0">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08)">
          
          <!-- HEADER -->
          <tr>
            <td style="background:#D11013;padding:32px 40px;text-align:center">
              <div style="display:inline-block;background:rgba(255,255,255,0.15);padding:8px 16px;border-radius:8px;margin-bottom:12px">
                <span style="color:#FFD500;font-size:11px;font-weight:900;letter-spacing:3px;text-transform:uppercase">Order Confirmed</span>
              </div>
              <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:900;letter-spacing:-0.5px">Payment Successful! ✅</h1>
              <p style="margin:8px 0 0;color:rgba(255,255,255,0.8);font-size:14px">Pesanan kamu sedang kami proses</p>
            </td>
          </tr>

          <!-- GREETING -->
          <tr>
            <td style="padding:32px 40px 0">
              <p style="margin:0;font-size:16px;color:#334155">Halo, <strong>${customerName}</strong>! 👋</p>
              <p style="margin:8px 0 0;font-size:14px;color:#64748b;line-height:1.6">
                Terima kasih telah berbelanja. Pembayaran kamu telah kami terima dan pesanan sedang diproses oleh tim kami.
              </p>
            </td>
          </tr>

          <!-- ORDER ID BADGE -->
          <tr>
            <td style="padding:20px 40px 0">
              <div style="background:#f8fafc;border:2px dashed #e2e8f0;border-radius:12px;padding:16px 20px;display:flex;justify-content:space-between">
                <span style="font-size:11px;font-weight:900;color:#94a3b8;text-transform:uppercase;letter-spacing:2px">Order ID</span>
                <span style="font-size:13px;font-weight:900;color:#0055AB;font-family:monospace">${orderId}</span>
              </div>
            </td>
          </tr>

          <!-- ITEMS TABLE -->
          <tr>
            <td style="padding:24px 40px 0">
              <p style="margin:0 0 12px;font-size:11px;font-weight:900;color:#94a3b8;text-transform:uppercase;letter-spacing:2px">Detail Pesanan</p>
              <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f1f5f9;border-radius:12px;overflow:hidden">
                <thead>
                  <tr style="background:#f8fafc">
                    <th style="padding:10px 16px;font-size:10px;font-weight:900;color:#94a3b8;text-transform:uppercase;text-align:left">Produk</th>
                    <th style="padding:10px 16px;font-size:10px;font-weight:900;color:#94a3b8;text-transform:uppercase;text-align:center">Qty</th>
                    <th style="padding:10px 16px;font-size:10px;font-weight:900;color:#94a3b8;text-transform:uppercase;text-align:right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>${itemRows}</tbody>
              </table>
            </td>
          </tr>

          <!-- TOTAL -->
          <tr>
            <td style="padding:0 40px">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:16px 0;border-top:2px solid #f1f5f9;text-align:right">
                    <span style="font-size:13px;color:#64748b">Total Pembayaran: </span>
                    <span style="font-size:20px;font-weight:900;color:#D11013">${formatIDR(totalAmount)}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- SHIPPING -->
          <tr>
            <td style="padding:0 40px 24px">
              <div style="background:#eff6ff;border-radius:12px;padding:16px 20px">
                <p style="margin:0 0 4px;font-size:10px;font-weight:900;color:#3b82f6;text-transform:uppercase;letter-spacing:2px">📦 Dikirim ke</p>
                <p style="margin:0;font-size:14px;color:#1e40af;font-weight:600">${shippingAddress}</p>
              </div>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="background:#f8fafc;padding:24px 40px;text-align:center;border-top:1px solid #f1f5f9">
              <p style="margin:0;font-size:12px;color:#94a3b8">Ada pertanyaan? Hubungi kami di <a href="mailto:support@yourdomain.com" style="color:#D11013;text-decoration:none;font-weight:700">support@yourdomain.com</a></p>
              <p style="margin:8px 0 0;font-size:11px;color:#cbd5e1">© 2025 Your Store. All rights reserved.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}