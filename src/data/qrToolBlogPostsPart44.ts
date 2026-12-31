import { BlogPost } from '../types/qr';
import blogSepaInvoiceDeskImg from '../assets/images/blog_sepa_invoice_desk_1798756895333.jpg';
import blogSepaStudioEnvelopeImg from '../assets/images/blog_sepa_studio_envelope_1798756896588.jpg';

export const QR_TOOL_BLOG_POSTS_PART44: BlogPost[] = [
  // POST 245 — SEPA EPC069-12 QR Code Guide: Formatting IBAN, Amount & Remittance Lines for European Invoices
  {
    id: 'post-245',
    slug: 'sepa-epc069-12-qr-code-iban-amount-remittance-invoice-guide',
    title: 'SEPA EPC069-12 QR Code Guide: Formatting IBAN, Amount & Remittance Lines for European Invoices',
    seoTitle: 'SEPA EPC069-12 QR Code Formatting Guide | 2qrcode.com',
    metaDescription:
      'Format EPC069-12 SEPA bank transfer QR codes cleanly for EUR invoices: 12-line structure, IBAN/BIC cleanup, EU decimal amounts, remittance limits, and print checks.',
    primaryKeyword: 'sepa epc069-12 qr code invoice formatting guide',
    secondaryKeywords: [
      'epc qr code 12 line format iban bic amount',
      'girocode invoice remittance text character limit',
      'sepa qr code european decimal comma formatting',
      'free static sepa bank transfer qr code generator',
    ],
    category: 'QR Tutorials & Guides',
    excerpt:
      'A stray line break, an unstripped euro symbol, or a European thousands dot can quietly break a SEPA bank transfer QR code inside mobile banking apps. Learn the exact 12-line EPC069-12 payload layout, how we normalized amount and character cleanup in our free static generator, and how to test printed EUR invoices before mailing.',
    featuredImage: blogSepaInvoiceDeskImg,
    featuredImageAlt:
      'Illustrative photo of a sunlit Parisian studio oak desk with a cream printed invoice mockup featuring a crisp square monochrome QR code graphic inside a thin border box in the bottom corner beside a brass fountain pen and espresso cup',
    readTime: '9 min read',
    date: 'December 31, 2026',
    author: 'Naveed Afzal',
    authorRole: 'Founder',
    tags: [
      'SEPA QR',
      'EPC069-12',
      'GiroCode',
      'EUR Invoices',
      'Freelancers & B2B',
    ],
    relatedToolIds: ['sepa', 'stripe', 'pdf', 'converter'],
    keyTakeaways: [
      'EPC069-12 SEPA QR codes rely on a strict 12-line newline-delimited text block—any accidental line break inside a payee name or invoice note shifts every field below it.',
      'Amounts must use the EUR prefix with a period decimal separator (for example EUR149.50) and stay between EUR0.01 and EUR999999999.99, or be left blank so the payer enters the sum.',
      'Our upgraded static SEPA QR generator strips control characters, cleans IBAN/BIC punctuation, parses European comma/dot formats like 1.250,00 safely, and enforces the 70-character name and 140-character unstructured remittance limits.',
      'Print invoice payment QR codes in high-contrast dark ink on white paper with a wide quiet zone and test the exact PDF or printed proof in a banking app before sending invoices.',
    ],
    content: `### Why a Valid-Looking SEPA QR Code Still Gets Rejected by Banking Apps

When a customer in Germany, Austria, Belgium, Finland, or the Netherlands scans a printed **SEPA EPC069-12 QR code** (often called a GiroCode or EPC QR), the banking app does not open a web page. It reads a rigid plain-text record straight out of the QR modules and maps each line by its exact position.

Because the format has no field names—only line numbers separated by newline characters—a single formatting slip can make a code fail silently or trigger an "invalid payment code" prompt. Common real-world culprits include:

- **Stray line breaks** copied from a spreadsheet or email signature into the beneficiary name or invoice note.
- **Formatted numbers** pasted straight from accounting tools, such as \`1 250,00\`, \`1.250,00\`, or \`€149.50\`.
- **Spaces or hyphens** left inside an IBAN (\`FR76 3000 6000...\`) or lowercase characters in a BIC.
- **Overlong payee or purpose strings** that exceed the specification's character caps.

To build one directly in your browser without creating an account or touching a redirect server, launch our free [SEPA EPC Bank Transfer QR Generator](tool:sepa). Everything is encoded locally inside your browser session so client IBANs and invoice numbers are never uploaded.

### Exact 12-Line Structure of an EPC069-12 Payload

The European Payments Council specification expects twelve lines in a fixed order. Knowing which line carries each field makes troubleshooting much faster:

| Line # | Field | Rules & Typical Value |
| :--- | :--- | :--- |
| **1** | Service Tag | Always \`BCD\` |
| **2** | Version | \`002\` (UTF-8 supported across modern European banks) |
| **3** | Character Set | \`1\` (UTF-8) |
| **4** | Identification | Always \`SCT\` (SEPA Credit Transfer) |
| **5** | BIC (SWIFT) | Optional in version \`002\` for EEA transfers; 8 or 11 uppercase alphanumeric characters when supplied |
| **6** | Beneficiary Name | Required; max **70 characters** |
| **7** | Beneficiary IBAN | Required; uppercase letters and digits only, no spaces (up to 34 characters) |
| **8** | Amount | Optional; format \`EUR149.50\` using a dot decimal, between \`EUR0.01\` and \`EUR999999999.99\` |
| **9** | Purpose Code | Optional 4-letter ISO purpose code (left blank on most standard invoices) |
| **10** | Structured Reference | Optional ISO 11649 \`RF...\` creditor reference (mutually exclusive with line 11) |
| **11** | Unstructured Remittance | Optional invoice label or payment note; max **140 characters** |
| **12** | Beneficiary Information | Optional hint line (typically left empty) |

If you compare payment QR options across Europe and North America—such as pairing SEPA bank transfers with card checkout links—see our broader overview in [SEPA, Stripe, PayPal & PIX Invoice Payment QR Codes Compared](post:post-218) and our introductory [SEPA EPC Bank Transfer Invoice Guide](post:post-75).

### What We Hardened in Our Static SEPA Generator

While auditing real European copy-paste workflows for this guide, we updated our [SEPA EPC Bank Transfer QR Generator](tool:sepa) to catch four subtle input edge cases automatically before generating the QR matrix:

1. **Newline & Control-Character Stripping:** Pasting multi-line text into Beneficiary Name, IBAN, BIC, or Remittance Purpose now collapses \`\\r\`, \`\\n\`, and tab characters into single spaces so the output strictly remains a 12-line EPC block.
2. **IBAN & BIC Cleanup:** Non-alphanumeric characters (spaces, hyphens, or stray punctuation) are stripped and letters are uppercased, capped at 34 characters for IBAN and 11 for BIC.
3. **European & US Amount Parsing:** Currency words and symbols (\`EUR\`, \`€\`), spaces, and thousands separators are normalized before formatting. For example, \`1.250,00\`, \`1 250,00\`, and \`€1,250.00\` all produce \`EUR1250.00\`, while out-of-range values (\`0\`, negatives, or amounts above \`999999999.99\`) are left blank instead of emitting an invalid line.
4. **Length Caps:** Beneficiary names truncate cleanly at **70 characters** and unstructured remittance text at **140 characters**.

Remember: banking apps still validate the IBAN check digits (ISO 7064 mod 97-10) and confirm the recipient details with the payer before authorizing a transfer. Always double-check your IBAN digit by digit before finalizing invoice templates.

![Illustrative studio photograph of a thick cream cotton envelope beside a folded heavy matte invoice card featuring a clean monochrome square QR code graphic in the lower corner with wide white quiet-zone padding, accompanied by a dark smartphone, tortoiseshell eyeglasses, and an olive sprig](${blogSepaStudioEnvelopeImg})

*Illustrative mockup: clean white quiet-zone padding around a monochrome payment QR code helps mobile banking cameras frame the symbol reliably on cream or textured stationery.*

### French, German & Cross-Border Practical Tips

Bank app adoption of EPC069-12 varies by country and bank—some apps scan EPC QR codes directly inside their transfer screen, while others rely on dedicated GiroCode or European QR scanners. A few habits keep invoices clear for every client:

- **Print the Plain-Text Fallback Beside the QR Code:** Always keep the human-readable IBAN, BIC, beneficiary name, amount, and invoice number visibly printed next to the square. Payers whose banking app does not support EPC QR scanning still need to copy or type those details manually.
- **Avoid Adding Both Structured and Unstructured References:** Standard EPC069-12 rules do not allow populating both line 10 (ISO 11649 \`RF\` creditor reference) and line 11 (free-text invoice note) simultaneously. Leaving line 10 empty and placing \`INV-2026-8841\` on line 11 works smoothly for general freelancer and SMB invoices.
- **Keep Payee Names Concise:** Legal entity names longer than 70 characters get truncated automatically. Put the exact registered name first and drop extra branch notes from the payee line.
- **Consider Card Options for Non-SEPA Clients:** If you bill clients in the UK, US, or outside the SEPA zone, pair your euro invoice with a checkout link from our [Stripe Payment Link QR Generator](tool:stripe) on international invoices—or keep both clearly labeled on your billing footer.

### Preparing PDF & Printed Invoices for Reliable Scanning

When embedding a SEPA QR code into an invoice PDF or paper mailer:

- **Use Crisp Monochrome Ink & Pure White Padding:** Dark charcoal or black modules on a solid white rectangle scan far more reliably than colored ink on tinted paper. Even when printing on cream letterhead, place a solid white square behind the QR code so the four-module quiet zone stays bright.
- **Export Vector SVG Whenever Possible:** Vector artwork scales cleanly inside invoicing software and PDF layout editors without blurry pixels. Verify minimum physical width for typical desk-distance scanning using our [Print Size & 300 DPI Calculator](view:converter).
- **Check Your PDF Invoice Before Mailing:** If your invoice PDF becomes oversized after embedding high-resolution artwork or needs a clean check before sending to clients or attaching behind a [Permanent PDF QR Code](tool:pdf), you can optimize and prepare PDF files with [FixPDF](https://fixpdf.org/). And if you publish a public billing, pricing, or payment-instructions page for European clients, you can run a technical SEO check with [NAVISEO](https://naviseo.org/) to keep metadata, mobile readability, and crawlability in shape.

### Pre-Send Verification Checklist

Before saving a reusable invoice template or printing a batch of paper bills:

1. **Decode the Generated Code Locally:** Open our [QR Scanner & Payload Decoder](view:scanner), upload your exported image or screenshot, and confirm the decoded text contains exactly **12 lines** starting with \`BCD\`, \`002\`, \`1\`, \`SCT\`.
2. **Verify Line Positions:** Confirm line 6 holds your beneficiary name, line 7 holds your compact uppercase IBAN with no spaces, line 8 holds \`EUR\` plus your exact two-decimal amount (or blank), and line 11 holds your clean invoice number.
3. **Test on a Real Banking App:** Print one draft copy on standard office paper (or display the finished PDF at 100% scale on a laptop monitor) and open it inside a SEPA-compatible banking app's QR transfer scanner to verify every pre-filled field before issuing the invoice.
4. **Never Paywall Static Invoice Codes:** Because a static SEPA QR code stores your transfer instructions directly in the image modules, it does not depend on any redirect server or monthly QR subscription. Keep archiving your original exported SVG alongside the invoice template.

### Quick FAQ

**Does a SEPA EPC069-12 QR code charge payment processing fees?**
No gateway fee is added by the QR format itself. Transfers run over standard SEPA credit transfer rails directly to your IBAN under your normal business bank terms.

**Can I leave the EUR amount blank for open donations or variable retainers?**
Yes. When line 8 is empty, banking apps pre-fill your name, IBAN, and optional remittance label and prompt the sender to type their own euro amount.

**Can I edit the IBAN inside a printed invoice QR code later?**
No. Static QR codes lock their text permanently into the printed squares. If your bank account changes, generate a fresh SVG/PNG and update your invoice template before printing new copies.

Ready to format your next European invoice cleanly? Open our free [SEPA EPC Bank Transfer QR Generator](tool:sepa) to build a verified 12-line EPC069-12 code straight in your browser.`,
    faqs: [
      {
        question: 'What is the exact line order for a SEPA EPC069-12 QR code?',
        answer: 'It uses 12 newline-delimited lines: BCD, 002, 1, SCT, BIC, Beneficiary Name (max 70 chars), IBAN (no spaces), Amount (EUR + two decimals, optional), Purpose Code, Structured Reference, Unstructured Remittance (max 140 chars), and optional Beneficiary Information.',
      },
      {
        question: 'Why did my European comma amount like 1.250,00 break a SEPA QR code?',
        answer: 'EPC069-12 requires a period decimal separator and no thousands separators or currency symbols—for example EUR1250.00. Our updated SEPA tool now normalizes common EU and US formats automatically.',
      },
      {
        question: 'Can I leave the BIC field blank on an EPC069-12 code?',
        answer: 'Yes. In EPC version 002, BIC is optional for EEA SEPA credit transfers, though including it can help older banking apps.',
      },
      {
        question: 'Should I still print my plain-text IBAN next to the QR code?',
        answer: 'Yes. Some banking apps and desktop-only payers do not scan EPC QR codes, so keeping the human-readable IBAN, beneficiary name, amount, and invoice reference beside the symbol avoids payment friction.',
      },
    ],
  },
];
