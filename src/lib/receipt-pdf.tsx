import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from "@react-pdf/renderer";
import { FORM_10AC, SITE, TAX_NOTE, formatINR } from "@/lib/site";
import { numberToIndianWords } from "@/lib/number-words";

export interface ReceiptPdfLineItem {
  itemName: string;
  quantity: number;
  unitAmount: number;
  lineTotal: number;
}

export interface ReceiptPdfData {
  publicId: string;
  receiptNo: string | null;
  status: string;
  amount: number;
  currency: string;
  mode: string;
  donorName: string;
  donorEmail: string;
  donorPan?: string | null;
  paymentRef?: string | null;
  issuedAt: Date;
  lines: ReceiptPdfLineItem[];
  qrDataUrl?: string | null;
  occasion?: string | null;
  dedicationName?: string | null;
}

export function getIndianFinancialYear(date: Date): string {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth(); // 0 = Jan, 3 = Apr
  const startYear = month >= 3 ? year : year - 1;
  const endYearShort = String((startYear + 1) % 100).padStart(2, "0");
  return `${startYear}-${endYearShort}`;
}

export function formatStatutoryInvoiceNumber(
  receiptNo: string | null | undefined,
  publicId: string,
  issuedAt: Date
): string {
  if (receiptNo && /^JA\/80G\//.test(receiptNo.trim())) {
    return receiptNo.trim();
  }
  const fy = getIndianFinancialYear(issuedAt);
  const rawSuffix = (receiptNo || publicId || "PENDING").replace(/[^A-Za-z0-9-]/g, "").slice(-10).toUpperCase();
  return `JA/80G/${fy}/${rawSuffix}`;
}

export function maskDonorEmail(email: string): string {
  if (!email || !email.includes("@")) return "•••@•••";
  const [user, domain] = email.split("@");
  return `${user.slice(0, 2)}${"•".repeat(Math.max(2, user.length - 2))}@${domain}`;
}

export function maskDonorPan(pan: string | null | undefined): string {
  if (!pan || pan.trim().length < 4) return "Not Provided";
  const clean = pan.trim().toUpperCase();
  return `••••••${clean.slice(-4)}`;
}

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontFamily: "Helvetica",
    fontSize: 9.5,
    color: "#1c2b2a",
    backgroundColor: "#ffffff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 2,
    borderBottomColor: "#052f2c",
    paddingBottom: 14,
    marginBottom: 16,
  },
  brandTitle: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: "#052f2c",
    letterSpacing: 0.4,
  },
  legalSub: {
    fontSize: 7.8,
    color: "#5a706e",
    marginTop: 2,
    maxWidth: 310,
  },
  docBadge: {
    backgroundColor: "#052f2c",
    color: "#ffffff",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    textAlign: "right",
  },
  docMeta: {
    fontSize: 8.2,
    color: "#334e4c",
    textAlign: "right",
    marginTop: 4,
  },
  watermarkBanner: {
    backgroundColor: "#fef3c7",
    borderWidth: 1,
    borderColor: "#d97706",
    borderRadius: 4,
    padding: 7,
    marginBottom: 14,
  },
  watermarkText: {
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: "#92400e",
    textAlign: "center",
    textTransform: "uppercase",
  },
  twoCol: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
    marginBottom: 14,
  },
  infoCard: {
    flex: 1,
    backgroundColor: "#fcf8f1",
    borderWidth: 1,
    borderColor: "#e5dccb",
    borderRadius: 6,
    padding: 10,
  },
  sectionLabel: {
    fontSize: 7.2,
    fontFamily: "Helvetica-Bold",
    color: "#5a706e",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  boldValue: {
    fontSize: 9.8,
    fontFamily: "Helvetica-Bold",
    color: "#052f2c",
    marginBottom: 2,
  },
  smallText: {
    fontSize: 8,
    color: "#3a514f",
    lineHeight: 1.35,
  },
  amountBox: {
    backgroundColor: "#052f2c",
    borderRadius: 6,
    padding: 12,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  amountLabel: {
    fontSize: 7.5,
    color: "#e8b34a",
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  amountValue: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: "#ffffff",
    marginTop: 2,
  },
  amountWords: {
    fontSize: 8.2,
    color: "#d6ebe8",
    marginTop: 2,
    maxWidth: 320,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f4ead8",
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    borderWidth: 1,
    borderColor: "#e5dccb",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#e5dccb",
  },
  colDesc: { flex: 3, fontSize: 8.5 },
  colQty: { flex: 0.8, fontSize: 8.5, textAlign: "right" },
  colUnit: { flex: 1.2, fontSize: 8.5, textAlign: "right" },
  colTotal: { flex: 1.2, fontSize: 8.5, textAlign: "right", fontFamily: "Helvetica-Bold" },
  th: { fontSize: 7.5, fontFamily: "Helvetica-Bold", color: "#052f2c", textTransform: "uppercase" },
  statutoryBox: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#d6ebe8",
    backgroundColor: "#f4faf9",
    borderRadius: 6,
    padding: 10,
  },
  statutoryText: {
    fontSize: 7.6,
    color: "#1a4a46",
    lineHeight: 1.4,
  },
  footerRow: {
    marginTop: 18,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#d9dfd9",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  qrBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  qrImg: {
    width: 60,
    height: 60,
  },
  signBox: {
    textAlign: "right",
    minWidth: 170,
  },
  signLine: {
    borderTopWidth: 1,
    borderTopColor: "#052f2c",
    marginTop: 26,
    paddingTop: 4,
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#052f2c",
  },
});

export function ReceiptPdfDocument({ data }: { data: ReceiptPdfData }) {
  const isVerifiedPaid = data.status === "paid";
  const invoiceNo = formatStatutoryInvoiceNumber(data.receiptNo, data.publicId, data.issuedAt);
  const formattedDate = data.issuedAt.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const words = numberToIndianWords(data.amount);
  const lineItems: ReceiptPdfLineItem[] =
    data.lines.length > 0
      ? data.lines
      : [
          {
            itemName: data.occasion || "Direct Ashrama Care & Annadana Support",
            quantity: 1,
            unitAmount: data.amount,
            lineTotal: data.amount,
          },
        ];

  return (
    <Document
      title={`Janaseva Ashrama Receipt ${invoiceNo}`}
      author={FORM_10AC.legalName}
      subject="Section 80G Donation Receipt / Tax Invoice"
    >
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brandTitle}>JANASEVA ASHRAMA</Text>
            <Text style={styles.legalSub}>{FORM_10AC.legalName}</Text>
            <Text style={styles.legalSub}>
              Regd: {FORM_10AC.registeredAddress.full}
            </Text>
            <Text style={styles.legalSub}>
              Ashrama: {SITE.address} · +91 {SITE.phone}
            </Text>
          </View>
          <View>
            <Text style={styles.docBadge}>
              {isVerifiedPaid ? "80G Donation Receipt" : "Preview Receipt"}
            </Text>
            <Text style={styles.docMeta}>Receipt No: {invoiceNo}</Text>
            <Text style={styles.docMeta}>Date: {formattedDate}</Text>
            <Text style={styles.docMeta}>FY: {getIndianFinancialYear(data.issuedAt)}</Text>
          </View>
        </View>

        {!isVerifiedPaid && (
          <View style={styles.watermarkBanner}>
            <Text style={styles.watermarkText}>
              UNVERIFIED / {data.status.toUpperCase()} — NOT VALID FOR SECTION 80G TAX CLAIM
            </Text>
          </View>
        )}

        {/* Two-column Donor & Institution details */}
        <View style={styles.twoCol}>
          <View style={styles.infoCard}>
            <Text style={styles.sectionLabel}>Received With Gratitude From</Text>
            <Text style={styles.boldValue}>{data.donorName}</Text>
            <Text style={styles.smallText}>Email: {maskDonorEmail(data.donorEmail)}</Text>
            <Text style={styles.smallText}>Donor PAN: {maskDonorPan(data.donorPan)}</Text>
            <Text style={styles.smallText}>Mode: {(data.mode || "Online / UPI").toUpperCase()}</Text>
            {data.paymentRef ? (
              <Text style={styles.smallText}>Payment Ref: {data.paymentRef}</Text>
            ) : null}
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.sectionLabel}>Statutory Registrations</Text>
            <Text style={styles.smallText}>Society PAN: {FORM_10AC.pan}</Text>
            <Text style={styles.smallText}>Section 80G URN: {FORM_10AC.urn}</Text>
            <Text style={styles.smallText}>12AA: {SITE.section12aaNumber}</Text>
            <Text style={styles.smallText}>JJ Act Form 28: {SITE.jjActNumber}</Text>
            <Text style={styles.smallText}>MCA CSR-1: {SITE.csrNumber}</Text>
          </View>
        </View>

        {/* Highlighted Amount Box */}
        <View style={styles.amountBox}>
          <View>
            <Text style={styles.amountLabel}>Total Contribution Received</Text>
            <Text style={styles.amountValue}>{formatINR(data.amount)}</Text>
            <Text style={styles.amountWords}>{words}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.amountLabel}>80G Eligible (50%)</Text>
            <Text style={{ fontSize: 13, fontFamily: "Helvetica-Bold", color: "#ffffff", marginTop: 2 }}>
              {formatINR(Math.round(data.amount * 0.5))}
            </Text>
            <Text style={{ fontSize: 7.2, color: "#d6ebe8", marginTop: 2 }}>
              Subject to Old Regime &amp; IT rules
            </Text>
          </View>
        </View>

        {/* Line Items Table */}
        <View style={styles.tableHeader}>
          <Text style={[styles.colDesc, styles.th]}>Purpose / Sponsorship Item</Text>
          <Text style={[styles.colQty, styles.th]}>Qty</Text>
          <Text style={[styles.colUnit, styles.th]}>Unit (INR)</Text>
          <Text style={[styles.colTotal, styles.th]}>Total (INR)</Text>
        </View>
        {lineItems.map((line, i) => (
          <View key={i} style={styles.tableRow}>
            <Text style={styles.colDesc}>{line.itemName}</Text>
            <Text style={styles.colQty}>{line.quantity}</Text>
            <Text style={styles.colUnit}>{formatINR(line.unitAmount)}</Text>
            <Text style={styles.colTotal}>{formatINR(line.lineTotal)}</Text>
          </View>
        ))}

        {data.occasion || data.dedicationName ? (
          <View style={[styles.infoCard, { marginTop: 10, flex: 0 }]}>
            <Text style={styles.sectionLabel}>Occasion &amp; Dedication</Text>
            <Text style={styles.smallText}>
              {data.occasion || "Special Occasion"}
              {data.dedicationName ? ` — In honor of ${data.dedicationName}` : ""}
            </Text>
          </View>
        ) : null}

        {/* Statutory Tax Note */}
        <View style={styles.statutoryBox}>
          <Text style={styles.sectionLabel}>Tax Exemption &amp; Compliance Note</Text>
          <Text style={styles.statutoryText}>{TAX_NOTE}</Text>
          <Text style={[styles.statutoryText, { marginTop: 4 }]}>
            Form 10AC DIN: {FORM_10AC.din} · Order Date: {FORM_10AC.approvalDate}. This is a
            computer-generated receipt verifiable online via the QR code below. Form 10BE certificate
            is issued annually following Form 10BD filing.
          </Text>
        </View>

        {/* Footer with Verification QR + Signatory */}
        <View style={styles.footerRow}>
          <View style={styles.qrBox}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            {data.qrDataUrl ? <Image src={data.qrDataUrl} style={styles.qrImg} /> : null}
            <View>
              <Text style={styles.sectionLabel}>Verify Authenticity Online</Text>
              <Text style={styles.smallText}>{`${SITE.url}/receipt/${data.publicId}`}</Text>
              <Text style={[styles.smallText, { color: "#5a706e" }]}>
                Scan QR code to confirm live ledger status
              </Text>
            </View>
          </View>
          <View style={styles.signBox}>
            <Text style={styles.smallText}>For {FORM_10AC.legalName}</Text>
            <Text style={styles.signLine}>Authorized Signatory</Text>
            <Text style={[styles.smallText, { color: "#5a706e" }]}>
              Digitally issued · No signature required
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
