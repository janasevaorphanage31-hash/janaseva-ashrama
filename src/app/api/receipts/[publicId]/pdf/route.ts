import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";
import { z } from "zod";
import { db } from "@/db";
import { donationLines, donations } from "@/db/schema";
import { SITE } from "@/lib/site";
import { ReceiptPdfDocument, formatStatutoryInvoiceNumber } from "@/lib/receipt-pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PublicIdSchema = z.string().trim().min(4).max(120).regex(/^[A-Za-z0-9_-]+$/);

export async function GET(
  _req: Request,
  context: { params: Promise<{ publicId: string }> }
) {
  const { publicId } = await context.params;
  const parsed = PublicIdSchema.safeParse(publicId);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid receipt reference." }, { status: 400 });
  }

  const [donation] = await db
    .select()
    .from(donations)
    .where(eq(donations.publicId, parsed.data))
    .limit(1);

  if (!donation) {
    return NextResponse.json({ error: "Receipt not found." }, { status: 404 });
  }

  const lines = await db
    .select()
    .from(donationLines)
    .where(eq(donationLines.donationId, donation.id))
    .orderBy(asc(donationLines.id));

  const meta = (donation.meta ?? {}) as Record<string, unknown>;
  const verifyUrl = `${SITE.url}/receipt/${donation.publicId}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    width: 180,
    margin: 1,
    color: { dark: "#052f2c", light: "#ffffff" },
  }).catch(() => null);

  const issuedAt = donation.paidAt ?? donation.createdAt;
  const invoiceNo = formatStatutoryInvoiceNumber(donation.receiptNo, donation.publicId, issuedAt);

  const pdfBuffer = await renderToBuffer(
    ReceiptPdfDocument({
      data: {
        publicId: donation.publicId,
        receiptNo: donation.receiptNo,
        status: donation.status,
        amount: donation.amount,
        currency: "INR",
        mode: donation.mode,
        donorName: donation.donorName,
        donorEmail: donation.donorEmail,
        donorPan: typeof meta.donorPan === "string" ? meta.donorPan : typeof meta.pan === "string" ? meta.pan : null,
        paymentRef: donation.razorpayPaymentId || null,
        issuedAt,
        lines: lines.map((l) => ({
          itemName: l.label,
          quantity: l.qty,
          unitAmount: l.unitPrice,
          lineTotal: l.unitPrice * l.qty,
        })),
        qrDataUrl,
        occasion: typeof meta.occasion === "string" ? meta.occasion : null,
        dedicationName: typeof meta.dedicationName === "string" ? meta.dedicationName : null,
      },
    })
  );

  const safeFilename = invoiceNo.replace(/[^A-Za-z0-9_-]/g, "_");
  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safeFilename}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
