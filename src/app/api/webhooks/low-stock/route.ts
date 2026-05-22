import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
    try {
        const secret = req.headers.get("x-webhook-secret");
        if (secret !== process.env.WEBHOOK_SECRET) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const record = body.record;

        if (!record || record.stock > 5) {
            return NextResponse.json({ skipped: true });
        }

        const { error } = await resend.emails.send({
            from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
            to: process.env.ADMIN_EMAIL || process.env.RESEND_TEST_EMAIL || "fadhlanfaidh@gmail.com",
            subject: `${record.stock === 0 ? "🚨 OUT OF STOCK" : "⚠️ Low Stock Alert"}: ${record.name}`,
            html: `
        <!DOCTYPE html>
        <html>
        <body style="margin:0;padding:0;background:#f8fafc;font-family:'Segoe UI',Arial,sans-serif">
          <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0">
            <tr>
              <td align="center">
                <table width="520" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08)">

                  <tr>
                    <td style="background:#D11013;padding:28px 40px;text-align:center">
                      <h1 style="margin:0;color:#fff;font-size:22px;font-weight:900;letter-spacing:-0.5px">
                        ${record.stock === 0 ? "🚨 Out of Stock" : "⚠️ Low Stock Alert"}
                      </h1>
                      <p style="margin:6px 0 0;color:rgba(255,255,255,0.8);font-size:13px">
                        Immediate restocking recommended
                      </p>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:32px 40px">
                      <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border-radius:12px;overflow:hidden;margin-bottom:24px">
                        <tr>
                          <td style="padding:20px 24px 12px">
                            <p style="margin:0 0 4px;font-size:10px;font-weight:900;color:#94a3b8;text-transform:uppercase;letter-spacing:2px">Product</p>
                            <p style="margin:0;font-size:16px;font-weight:900;color:#1e293b;text-transform:uppercase">${record.name}</p>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding:0 24px 20px">
                            <table width="100%" cellpadding="0" cellspacing="0">
                              <tr>
                                <td style="width:33%">
                                  <p style="margin:0 0 4px;font-size:10px;font-weight:900;color:#94a3b8;text-transform:uppercase;letter-spacing:2px">Set Number</p>
                                  <p style="margin:0;font-size:13px;font-weight:700;color:#334155">#${record.set_num || "-"}</p>
                                </td>
                                <td style="width:33%">
                                  <p style="margin:0 0 4px;font-size:10px;font-weight:900;color:#94a3b8;text-transform:uppercase;letter-spacing:2px">Category</p>
                                  <p style="margin:0;font-size:13px;font-weight:700;color:#334155">${record.category || "-"}</p>
                                </td>
                                <td style="width:33%">
                                  <p style="margin:0 0 4px;font-size:10px;font-weight:900;color:#94a3b8;text-transform:uppercase;letter-spacing:2px">Price</p>
                                  <p style="margin:0;font-size:13px;font-weight:700;color:#0055AB">
                                    ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(record.price || 0)}
                                  </p>
                                </td>
                              </tr>
                            </table>
                          </td>
                        </tr>
                      </table>

                      <div style="text-align:center;margin-bottom:24px">
                        <div style="display:inline-block;background:${record.stock === 0 ? "#fee2e2" : "#fff7ed"};border:2px solid ${record.stock === 0 ? "#fca5a5" : "#fed7aa"};border-radius:999px;padding:14px 36px">
                          <p style="margin:0;font-size:13px;font-weight:900;color:${record.stock === 0 ? "#dc2626" : "#ea580c"};text-transform:uppercase;letter-spacing:2px">
                            ${record.stock === 0 ? "🚨 OUT OF STOCK" : `⚡ ONLY ${record.stock} LEFT`}
                          </p>
                        </div>
                      </div>

                      <p style="margin:0;font-size:13px;color:#64748b;text-align:center;line-height:1.7">
                        Stock untuk produk ini telah mencapai batas kritis.<br/>
                        Segera lakukan restocking untuk menghindari kehabisan.
                      </p>
                    </td>
                  </tr>

                  <tr>
                    <td style="background:#f8fafc;padding:20px 40px;text-align:center;border-top:1px solid #f1f5f9">
                      <p style="margin:0;font-size:11px;color:#94a3b8">
                        BrickShop Admin Notification · Auto-generated alert
                      </p>
                    </td>
                  </tr>

                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
        });

        if (error) {
            console.error("[Low Stock Alert] Resend error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        console.log(`[Low Stock Alert] ✅ Email sent: ${record.name} (stock: ${record.stock})`);
        return NextResponse.json({ success: true });
    } catch (err: any) {
        console.error("[Low Stock Alert] Fatal:", err.message);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}