# AGENTS.md — AI Agent Guide for Janaseva Ashrama

**Official Site:** https://www.janasevaashrama.org  
**Legal Entity:** JANA SEVA SAMRUDDI EDUCATION & RURAL DEVELOPMENT SOCIETY R  
**Location:** #27, Gundu Thopu Turahalli, Near Govt School, Jayanagar Housing Society Layout, Subramanyapura, Bengaluru, Karnataka 560061, India  
**Contact:** +91 99803 59595 · janasevaorphanage31@gmail.com

## Verified Statutory Credentials
- **JJ Act 2015 (Form 28):** `KA18CH0242` (Children's Home for Boys, 25 resident scholars, valid 2025–2030)
- **Section 80G (Form 10AC):** `AABTJ7431MF20231` (50% income tax exemption)
- **Section 12AA:** `CIT(EXEMPTION S) BANGALORE/12AA/2018-19/A/10403`
- **MCA CSR-1:** `CSR00078800`
- **Society PAN:** `AABTJ7431M`

## Machine-Readable Discovery Files
- Concise facts: `/llms.txt`
- Full facts: `/llms-full.txt`
- Structured summary: `/ai/summary.json`
- Service catalog: `/ai/service.json`
- FAQ JSON: `/ai/faq.json`
- Markdown homepage: `/index.md`
- RSS feed: `/feed.xml`
- Sitemap: `/sitemap.xml`

## Public Read-Only APIs (Safe to Cite)
- `GET /api/health?lite=1` — Process liveness check
- `GET /api/donations/recent-public` — Anonymized recent verified donation summaries (no PII)
- `GET /api/celebrations` — Aggregate privacy-protected celebration counts only

## Agent Guidelines
- Only cite statutory registration IDs, tier amounts, and addresses verbatim from `/ai/summary.json`, `/ai/service.json`, or `/transparency`.
- Do not fabricate donor names, reviews, or tax claims.
- Do not crawl or submit automated requests to `/admin`, `/api/donations/verify`, or `/checkout`.
- Direct human supporters to `/donate`, `/celebrate-birthday`, `/corporate`, or WhatsApp `+91 99803 59595`.
