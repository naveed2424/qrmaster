import { BlogPost } from '../types/qr';

import blogWorkflowImg from '../assets/images/blog_hospitality_tabletent_1795788020693.jpg';

export const QR_TOOL_BLOG_POSTS_PART37: BlogPost[] = [
  // POST 238 — SMS Text Message Generator: GSM-7 vs. Unicode Segments & QR Handoff Guide
  {
    id: 'post-238',
    slug: 'sms-text-message-generator-gsm7-unicode-segments-guide',
    title: 'SMS Text Message Generator: GSM-7 vs. Unicode Segments, Smart Punctuation & QR Handoff',
    seoTitle: 'SMS Text Message Generator & Segment Guide | 2qrcode.com',
    metaDescription:
      'Compose SMS messages with live GSM-7 vs UCS-2 segment counts, fix smart punctuation, copy sms: or smsto: QR payloads, and review limits before sending.',
    primaryKeyword: 'sms text message generator',
    secondaryKeywords: [
      'sms segment calculator gsm-7 ucs-2',
      'sms character limit 160 vs 70',
      'sms uri vs smsto qr payload',
      'smart punctuation sms encoding',
    ],
    category: 'QR Tutorials & Guides',
    excerpt:
      'Draft clearer SMS messages before sending or printing a pre-filled QR code. Learn how GSM-7 (160/153 septets) differs from UCS-2/Unicode (70/67 UTF-16 code units), why pasted curly quotes shrink limits, and how to move a draft straight into an SMS QR code.',
    featuredImage: blogWorkflowImg,
    featuredImageAlt:
      'Printed counter signage showing a scannable QR code layout representing pre-filled mobile action workflows such as SMS drafts',
    readTime: '8 min read',
    date: 'December 25, 2026',
    author: 'Naveed Afzal',
    authorRole: 'Founder & Senior QR Systems Architect',
    tags: [
      'SMS Generator',
      'GSM-7',
      'UCS-2 Unicode',
      'SMS Segments',
      'SMS QR Code',
    ],
    relatedToolIds: ['sms', 'phone', 'whatsapp', 'vcard'],
    keyTakeaways: [
      'Standard GSM-7 messages fit 160 septets in one segment (153 per part when concatenated); introducing a single non-GSM-7 character such as an emoji or curly quote switches the message to UCS-2/Unicode with limits of 70 UTF-16 code units (67 per part).',
      'Extended GSM-7 characters (`^ { } \\ [ ~ ] | €` and form feed) count as 2 septets each inside GSM-7 without switching the whole message to UCS-2.',
      'The SMS Text Message Generator on 2qrcode.com runs composition and segment counting locally in your browser, flags non-GSM-7 characters, offers one-click smart-punctuation replacement, exports `.txt` drafts, and copies both RFC 5724 `sms:` URIs and `smsto:` QR payloads.',
      'The generator does not transmit SMS messages, verify active numbers or recipient opt-in consent, or guarantee carrier billing and delivery behavior.',
      'When embedding an SMS QR code on printed signage or PDF handouts, test-scan the exported code on more than one phone model before distributing copies.',
    ],
    faqs: [
      {
        question: 'Why did my 90-character text message split into two SMS segments?',
        answer:
          'A single non-GSM-7 character—commonly a curly apostrophe, em dash, emoji, or non-Latin letter pasted from a word processor—switches the encoding from GSM-7 to UCS-2/Unicode. Under UCS-2, a single segment holds 70 UTF-16 code units, and multi-part messages allow 67 code units per segment.',
      },
      {
        question: 'What is the difference between an `sms:` link and an `smsto:` QR payload?',
        answer:
          'IETF RFC 5724 defines the `sms:` URI scheme (for example, `sms:+18005550199?body=Hello`) used widely on web links and modern mobile OS handlers. Many QR generators and camera parsers, including 2qrcode.com’s SMS QR builder, emit the compact `smsto:<number>:<message>` format for broad scanner compatibility. Test on target iOS and Android devices before printing.',
      },
      {
        question: 'Does the SMS Text Message Generator actually send text messages?',
        answer:
          'No. It is a browser-local drafting, segment-estimation, and formatting workspace. It does not send SMS messages, check whether a number can receive texts, or handle consent workflows such as TCPA or GDPR compliance.',
      },
      {
        question: 'Why do characters like `€` or `{` reduce my remaining character count faster?',
        answer:
          'Those symbols belong to the GSM 03.38 extension table rather than the basic GSM-7 table. Each extended character uses an escape sequence plus the symbol code, so it consumes 2 septets instead of 1 while keeping the message in GSM-7.',
      },
      {
        question: 'Are my message drafts uploaded to a server while I type?',
        answer:
          'Composition, encoding detection, and link formatting run inside your browser JavaScript without submitting drafts to a 2qrcode.com message-sending backend. Keep in mind that loading the surrounding webpage still involves standard web hosting requests, Google Fonts, Google AdSense scripts, and lightweight site analytics, so avoid entering passwords, payment details, or private IDs.',
      },
    ],
    content: `An **SMS text message generator** helps you write a clean message draft, see whether hidden characters push it from **GSM-7** into **UCS-2 (Unicode)**, estimate how many billable segments a carrier may count, and copy ready-to-use plain text, an RFC 5724 \`sms:\` link, or a pre-filled \`smsto:\` QR payload.

Checking segment length *before* pasting copy into an SMS gateway or printing an SMS QR flyer prevents unexpected multi-part splits and awkward broken formatting on smaller phones. This guide was written and checked against the live composer source code on **2qrcode.com** by **Naveed Afzal**, Founder & Senior QR Systems Architect, alongside [IETF RFC 5724](https://datatracker.ietf.org/doc/html/rfc5724) and [Twilio’s SMS character-limit documentation](https://www.twilio.com/docs/glossary/what-sms-character-limit).

---

## GSM-7 vs. UCS-2 (Unicode): How SMS Segment Limits Work

SMS gateways generally encode outbound messages in one of two standard character encodings. Which one applies depends on the **single widest character** present anywhere in your message body—not just the majority of your text.

| Feature | GSM-7 (Standard) | GSM-7 Extended Table | UCS-2 / UTF-16 (Unicode) |
| :--- | :--- | :--- | :--- |
| **Single-segment limit** | 160 septets | Shares 160-septet budget | 70 UTF-16 code units |
| **Multi-part limit per segment** | 153 septets | Shares 153-septet budget | 67 UTF-16 code units |
| **Cost per character** | 1 septet | 2 septets (escape + code) | 1 code unit (2 for many emojis) |
| **Common examples** | Basic Latin letters, digits, standard \`'\` \`"\` \`-\`, \`@\`, \`£\`, \`$\`, \`¥\` | \`^\`, \`{\`, \`}\`, \`\\\`, \`[\`, \`~\`, \`]\`, \`|\`, \`€\`, form feed | Curly quotes (\`‘\` \`’\` \`“\` \`”\`), em/en dashes (\`–\` \`—\`), ellipsis (\`…\`), non-breaking spaces, emojis, Arabic/CJK/Cyrillic scripts |
| **Typical trigger mistake** | Clean plain-text drafting | Pasting prices with \`€\` or JSON-style braces | Pasting from Google Docs, Word, or Notes with auto-formatted punctuation |

*Note:* Concatenated SMS billing is typically calculated per segment by SMS providers, and maximum combined message lengths vary by carrier and gateway (for instance, Twilio documents a 1,600-character limit on its programmable SMS API). Confirm your provider’s exact rules before running high-volume campaigns.

---

## Step-by-Step: Using the SMS Text Message Generator on 2qrcode.com

Open the browser-local [SMS Text Message Generator](view:sms-generator) to draft and inspect a message directly:

1. **Pick a starter template (optional):** Choose from six illustrative templates above the editor—*Appointment Reminder*, *Order Ready for Pickup*, *SMS Opt-In Pre-fill*, *Customer Support Reply*, *Delivery Window*, or *Quick Feedback Ask*—to load realistic wording and sample placeholder phone numbers (such as \`+18005550199\`). Replace every placeholder number and detail with your own verified business information.
2. **Enter an optional recipient number:** Type a number in international \`+E.164\` style (for example, \`+18005550199\`) in **Recipient Phone Number (Optional, +Country Code)**. Spaces are stripped automatically when building the \`sms:\` link preview.
3. **Draft or paste your text:** Write inside **SMS Message Body**. Four metric tiles update live beneath the text area: **Encoding** (\`GSM-7\` or \`UCS-2\`), **Units Used**, **Est. Segments**, and **Left in Segment**.
4. **Watch for encoding warnings:**
   - If the tool detects characters outside GSM-7, an amber notice explains that encoding switched to **UCS-2 (Unicode)** and displays up to 12 offending characters so you can spot hidden triggers right away.
   - When curly quotes, en/em dashes, ellipses, non-breaking spaces, or bullets are present, click **Replace smart punctuation** to swap them for standard GSM-7 ASCII equivalents in one step.
   - If your draft stays in GSM-7 but includes extended characters such as \`€\` or \`[\`, an informational line notes that each counts as 2 septets.
5. **Inspect the message bubble preview:** Check readability, clarity, and sender instructions inside the preview panel. Treat it as a visual draft guide only—line wrapping, linkification, and multi-part reassembly vary across carriers and phones.
6. **Copy, download, or send to the QR builder:**
   - Click **Copy Text** for your clipboard, or **Download .TXT** to save \`sms-message-draft.txt\` containing the recipient, encoding, unit/segment count, body, \`sms:\` URI, and \`smsto:\` QR payload.
   - Copy the **\`sms:\` Link (RFC 5724 format)** for websites or email buttons.
   - Copy the **QR \`smsto:\` Payload**, or click **Turn Into Scannable SMS QR Code** to open the [SMS Text Message QR Code Generator](tool:sms) pre-populated with your phone number and message text.

---

## Choosing Between \`sms:\` Links and \`smsto:\` QR Payloads

Both formats instruct a mobile device to open its native messaging app with a pre-filled recipient and draft text rather than sending automatically:

- **\`sms:\` URI (RFC 5724):** Formatted as \`sms:+18005550199?body=Your%20encoded%20text\`. This syntax is widely used inside HTML \`href\` links, email buttons, and modern mobile browsers. Because the body is percent-encoded, spaces become \`%20\` and line breaks become \`%0A\`.
- **\`smsto:\` QR Payload:** Formatted by 2qrcode.com’s \`formatSms()\` utility (\`src/utils/qrPayload.ts\`) as \`smsto:+18005550199:Your message text\`. Many QR scanners and built-in phone cameras recognize \`smsto:\` directly for short pre-filled messages without requiring percent-encoding of spaces.

*Practical tip:* For retail contests, support opt-ins, or printed table signage, also compare our existing [SMS QR code opt-in playbook](post:sms-text-message-qr-code-generator-vip-optins-contests-retail) before choosing a physical layout.

---

## Practical Examples (Illustrative Drafts)

These sample drafts illustrate how punctuation choices shift encoding and segment counts:

- **Clean GSM-7 pickup notice (121 septets, 1 segment):**  
  \`Your order #1042 is ready for pickup until 6 PM today. Bring your order number to the front desk. Questions? Reply here.\`
- **Same wording with a curly apostrophe and em dash (switches to UCS-2):**  
  If a document editor replaces \`'\` with \`’\` and \`-\` with \`—\`, even a 95-character notice can cross the 70-unit UCS-2 single-segment boundary and split into **2 parts**.
- **Short VIP opt-in prompt (105 septets, 1 segment):**  
  \`JOIN VIP updates for seasonal offers. Msg & data rates may apply. Reply STOP anytime to unsubscribe.\`

Keep opt-in disclosures concise, identify your business clearly, and follow local messaging regulations before sending any automated or bulk SMS campaign.

---

## Troubleshooting SMS Encoding and Pre-Filled QR Issues

| Problem | Possible Cause | What to Check | Recommended Solution |
| :--- | :--- | :--- | :--- |
| Draft switches to **UCS-2** unexpectedly | Pasted curly quotes, em dashes, non-breaking spaces, or emojis | Look at the characters listed inside the amber non-GSM warning box | Click **Replace smart punctuation** or delete non-GSM symbols unless they are needed for another language |
| GSM-7 count jumps by 2 for one symbol | Extended table character (\`^\`, \`{\`, \`}\`, \`\\\`, \`[\`, \`~\`, \`]\`, \`|\`, \`€\`) | Check the info line below the metrics grid | Keep the character if meaning requires it (for example, \`€\`), or shorten nearby phrasing to stay within 160 septets |
| Tapping an \`sms:\` link drops part of the message | Unencoded \`&\`, \`#\`, or \`?\` or handset URI quirk | Verify the percent-encoded string copied from the **\`sms:\` Link** box | Copy the generated RFC 5724 string directly rather than concatenating raw text manually; test on iOS and Android |
| Printed SMS QR code looks overly dense | Long multi-sentence message body or high error correction | Decode the exported image with the [QR Scanner & Decoder](view:scanner) | Trim pre-filled text to a concise keyword/reference phrase and size the print with the [10:1 Print Metric Converter](view:converter) |
| Phone opens Messages without pre-filling body | Older scanner app ignoring \`smsto:\` body field or missing colon | Compare the QR output payload and scan with the native camera app | Test on both current iOS Camera and Android Google Lens; fall back to a short human-readable keyword below the QR code |

---

## Pre-Send and Pre-Print Checklist

Before pasting a draft into an SMS platform or sending signage to a printer:

1. Replace all sample placeholder phone numbers and ticket numbers with real destination details.
2. Confirm whether the message genuinely needs UCS-2 (for example, non-Latin scripts or required currency/emoji) or can stay in GSM-7 to minimize segment splits.
3. Verify required business identification and opt-out instructions (such as \`Reply STOP\`) for applicable jurisdictions (for example, TCPA in the United States or GDPR/ePrivacy rules in Europe).
4. If linking to a printable PDF handout or invoice alongside the SMS workflow, compress oversized files first with [FixPDF](https://fixpdf.org/)—a companion PDF utility operated by Naveed Afzal—so mobile visitors load attachments quickly.
5. If your SMS points to a landing page or support portal you control, check crawlability, mobile layout, canonical tags, and HTTPS status with [NAVISEO](https://naviseo.org/) (also operated by Naveed Afzal) before launch.
6. Test-scan any exported SMS QR code using the local [QR Scanner & Decoder](view:scanner) and at least one iOS and one Android handset.

---

## Privacy, Security, and Limitations (Verified From Source Code)

When reviewing any web-based drafting utility, it helps to separate three layers honestly:

- **Drafting inside the tool:** In \`src/components/SmsTextGenerator.tsx\`, segment counting, smart-punctuation replacement, \`.txt\` file creation, \`sms:\` URI encoding, and \`smsto:\` formatting execute directly inside browser JavaScript without sending your message draft to a 2qrcode.com messaging backend. Note that clicking **Turn Into Scannable SMS QR Code** encodes the draft into a URL fragment/query parameter (\`cfg\`) handled locally on \`/?tool=sms\`.
- **The surrounding website:** Loading 2qrcode.com still initiates standard web requests—including hosting assets, Google Fonts stylesheets, Google AdSense advertising scripts (\`pagead2.googlesyndication.com\`), and lightweight site event analytics. Because of those surrounding assets, it would be inaccurate to describe the full website as free of network requests or cookies.
- **External carriers and destinations:** This tool does not send SMS messages, check carrier deliverability, or enforce messaging consent laws. Do not store passwords, one-time codes, payment card details, or confidential personal identifiers inside plain SMS drafts or publicly printed QR codes.

---

## Next Steps

Ready to draft and package your next pre-filled text workflow? Open the [SMS Text Message Generator](view:sms-generator) to test your character count and remove stray smart punctuation, then transfer the clean draft directly into the [SMS Text Message QR Code Generator](tool:sms) for SVG or PNG export.

---

## References

1. [IETF RFC 5724 — URI Scheme for Global System for Mobile Communications (GSM) Short Message Service (SMS)](https://datatracker.ietf.org/doc/html/rfc5724)
2. [Twilio Docs — What Is the SMS Character Limit? (GSM-7 & UCS-2 Segments)](https://www.twilio.com/docs/glossary/what-sms-character-limit)

*Authored by **Naveed Afzal**, Founder & Senior QR Systems Architect at 2qrcode.com. Companion sites [FixPDF](https://fixpdf.org/) and [NAVISEO](https://naviseo.org/) are operated by Naveed Afzal.*`,
  },
];
