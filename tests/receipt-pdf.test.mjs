import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

test("80G PDF invoice route & helper exist with statutory Form 10AC fields and Zod validation", () => {
  const helper = fs.readFileSync(path.join(root, "src/lib/receipt-pdf.tsx"), "utf8");
  const route = fs.readFileSync(path.join(root, "src/app/api/receipts/[publicId]/pdf/route.ts"), "utf8");
  const actions = fs.readFileSync(path.join(root, "src/components/ReceiptActions.tsx"), "utf8");

  assert.match(helper, /JA\/80G\//);
  assert.match(helper, /numberToIndianWords/);
  assert.match(helper, /NOT VALID FOR SECTION 80G TAX CLAIM/);
  assert.match(helper, /FORM_10AC\.urn/);
  assert.match(helper, /maskDonorEmail/);
  assert.match(helper, /maskDonorPan/);

  assert.match(route, /PublicIdSchema/);
  assert.match(route, /renderToBuffer/);
  assert.match(route, /QRCode\.toDataURL/);
  assert.match(route, /application\/pdf/);
  assert.match(route, /X-Robots-Tag.*noindex, nofollow/);

  assert.match(actions, /\/api\/receipts\/.*\/pdf/);
  assert.match(actions, /Download PDF/);
});
