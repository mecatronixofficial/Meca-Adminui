# Mecatronix Project Audit Report

Audit started: **28 November 2026**. Final review: **30 November 2026, Asia/Kolkata**. Scope: the local admin, public website and API repositories identified below.

**Readiness: NOT approved for production sign-off.** Source fixes and local checks are complete to the extent recorded here; deployment configuration, a pending migration, large-upload hosting and isolated mutation testing remain necessary. This audit deployed no changes and executed no migration.

The original local proxy/catalog configuration errors were corrected. A later real backend outage returned Vercel `FUNCTION_INVOCATION_FAILED` even at `/health`; it subsequently recovered. The final read-only API checks show health/session/public endpoints responding again. The incident still needs its startup logs investigated. The admin now handles an unstructured hosting failure with a retryable unavailable screen.

The user explicitly authorized authenticated **read-only** checks. Browser POST/PUT/PATCH/DELETE requests were blocked; the approved login was used only to obtain temporary sessions. Database inspection used a read-only transaction. No records, emails, WhatsApp messages, paid chat requests or uploaded files were created for this audit. Public preview-by-id and newsletter unsubscribe GET handlers were deliberately excluded because they can mutate counters or subscription state.

## Issue totals and status

| Severity | Identified | Fixed in source | Partial | Open |
| --- | --- | --- | --- | --- |
| P0 | 2 | 1 | 0 | 1 |
| P1 | 15 | 12 | 2 | 1 |
| P2 | 25 | 19 | 0 | 6 |
| P3 | 7 | 5 | 0 | 2 |

49 issues: 37 fixed in source, 2 partly addressed and 10 open. A source fix is not a claim that the deployed service already contains it. P0 items are credential exposure in old notification code (fixed in source) and the observed hosting failure (recovered, cause unresolved).

## Architecture and source inventory

| Repository | Location | Stack | Source files / active |
| --- | --- | --- | --- |
| Admin | D:\Mecatronix Projects\Meca AdminUi\Meca-Adminui | React 19, TypeScript, Vite 7, Tailwind 4, React Router 7 | 72 / 72 |
| Public website | D:\Mecatronix Projects\Mecatronix Web\Meca-UI\Meca-UI | Next.js 16.4.6 App Router, React 19, TypeScript, Tailwind 4 | 222 / 189 |
| API | D:\Mecatronix Projects\Mecatronix Web\Meca Server\Meca-Server | NestJS 11, TypeORM, PostgreSQL, bcrypt/JWT, Cloudflare R2, Resend | 364 / 193 |

`audit/inventory.json` enumerates every discovered source file, line count, import/syntax diagnostic, endpoint and exact duplicate group. Generated/dependency folders, environment values and audit scratch files are excluded. The scanner found no syntax errors, no unresolved relative imports in active code, and 13 unresolved imports in the excluded website `_legacy` tree. The final scan has 131 exact duplicate groups; the original baseline had 149 before active files diverged. Archive trees were preserved.

The backend uses 18 domain tables plus its migrations table. Global guards enforce throttling, JWT authentication and roles; DTO validation, response/exception interceptors, bounded upload controllers and revalidation hooks are shared. The website reads published API content with curated fallbacks and a 60-second cache/revalidation mechanism. The admin uses its own-origin `/mec-api` proxy to keep the httpOnly SameSite Strict session cookie first party.

Inventory scanning is automated across every source file. Semantic review focused on active configurations, shared infrastructure, every listed module, DTO/entity/controller/service contracts and public integration paths. This is not a formal proof of every possible runtime branch.

## All discovered admin route patterns

- `/`
- `/login`
- `/forgot-password`
- `/reset-password/:token`
- `/mec-admin`
- `/mec-admin/enquiries`
- `/mec-admin/enquiries/:id`
- `/mec-admin/previews`
- `/mec-admin/reviews`
- `/mec-admin/subscribers`
- `/mec-admin/banners`
- `/mec-admin/team`
- `/mec-admin/blogs`
- `/mec-admin/work`
- `/mec-admin/project`
- `/mec-admin/project-media`
- `/mec-admin/meca-board`
- `/mec-admin/tech`
- `/mec-admin/clients`
- `/mec-admin/contact`
- `/mec-admin/invoice`
- `/mec-admin/invoice/:id`
- `/mec-admin/quotation`
- `/mec-admin/voucher`
- `/mec-admin/admin`
- `/mec-admin/account`

Both root and nested wildcard routes render 404 screens. `/login` redirects to the canonical root sign-in page. Enquiry ID URLs redirect into a query-backed detail dialog. Invalid reset/invoice IDs, real populated invoice printing and enquiry-detail mutation semantics require isolated fixtures; no valid reset token was consumed and no enquiry was marked read.

## All discovered public page patterns

- `/about`
- `/blogs`
- `/blogs/[slug]`
- `/careers`
- `/contact`
- `/industries`
- `/industries/[slug]`
- `/`
- `/preview`
- `/preview/[id]`
- `/privacy`
- `/process`
- `/services`
- `/services/[slug]`
- `/software-development-tamil-nadu`
- `/work`
- `/work/[slug]`

Additional handlers/assets: `/api/contact`, `/api/meca`, `/api/newsletter`, `/api/portfolio`, `/api/preview`, `/api/revalidate`, `/api/review`, `/og`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, plus Next not-found rendering. No Terms route was found. Services, industries and blogs expand dynamic patterns using their data modules; public preview IDs are intentionally not enumerated.

## Concrete public routes checked

| Path | HTTP | Page title | Canonical |
| --- | --- | --- | --- |
| / | 200 | Mecatronix \| Software Development Company in Coimbatore | https://www.mecatronix.one |
| /services | 200 | Software Development Services in Coimbatore \| Mecatronix | https://www.mecatronix.one/services |
| /software-development-tamil-nadu | 200 | Software Development Company in Tamil Nadu \| Mecatronix | https://www.mecatronix.one/software-development-tamil-nadu |
| /work | 200 | Our Work — Websites, E-commerce & Business Systems \| Mecatronix | https://www.mecatronix.one/work |
| /industries | 200 | Software for Manufacturing, Textiles, Retail & Education \| Mecatronix | https://www.mecatronix.one/industries |
| /about | 200 | About Mecatronix — Software Engineering Studio in Coimbatore \| Mecatronix | https://www.mecatronix.one/about |
| /process | 200 | Our Software Development Process \| Mecatronix | https://www.mecatronix.one/process |
| /blogs | 200 | Blogs — Software, ERP & Web Development Articles \| Mecatronix | https://www.mecatronix.one/blogs |
| /preview | 200 | Preview Your Own Website — Free, in 60 Seconds \| Mecatronix | https://www.mecatronix.one/preview |
| /careers | 200 | Careers at Mecatronix — Jobs in Coimbatore \| Mecatronix | https://www.mecatronix.one/careers |
| /contact | 200 | Contact Mecatronix — Start Your Software Project \| Mecatronix | https://www.mecatronix.one/contact |
| /privacy | 200 | Privacy Policy \| Mecatronix | https://www.mecatronix.one/privacy |
| /industries/textiles | 200 | Textile Manufacturing & Export Software Solutions \| Mecatronix | https://www.mecatronix.one/industries/textiles |
| /industries/manufacturing | 200 | Manufacturing & Engineering Software Solutions \| Mecatronix | https://www.mecatronix.one/industries/manufacturing |
| /industries/retail | 200 | Retail Software Solutions \| Mecatronix | https://www.mecatronix.one/industries/retail |
| /industries/ecommerce | 200 | E-commerce & D2C Brands Software Solutions \| Mecatronix | https://www.mecatronix.one/industries/ecommerce |
| /industries/education | 200 | Education Software Solutions \| Mecatronix | https://www.mecatronix.one/industries/education |
| /industries/logistics | 200 | Logistics & Distribution Software Solutions \| Mecatronix | https://www.mecatronix.one/industries/logistics |
| /industries/professional-services | 200 | Professional Services Software Solutions \| Mecatronix | https://www.mecatronix.one/industries/professional-services |
| /industries/startups | 200 | Startups & Growing Businesses Software Solutions \| Mecatronix | https://www.mecatronix.one/industries/startups |
| /services/web-development | 200 | Website Development Company in Coimbatore \| Mecatronix | https://www.mecatronix.one/services/web-development |
| /services/custom-software | 200 | Custom Software Development in Coimbatore \| Mecatronix | https://www.mecatronix.one/services/custom-software |
| /services/mobile-app-development | 200 | Mobile App Development Company in Coimbatore \| Mecatronix | https://www.mecatronix.one/services/mobile-app-development |
| /services/ecommerce-development | 200 | Ecommerce Website Development in Coimbatore \| Mecatronix | https://www.mecatronix.one/services/ecommerce-development |
| /services/erp-development | 200 | ERP Software Development in Coimbatore \| Mecatronix | https://www.mecatronix.one/services/erp-development |
| /services/ai-automation | 200 | AI Integration & Business Automation in Coimbatore \| Mecatronix | https://www.mecatronix.one/services/ai-automation |
| /blogs/custom-erp-software-business-operations | 200 | How custom ERP software improves business operations \| Mecatronix | https://www.mecatronix.one/blogs/custom-erp-software-business-operations |
| /blogs/nextjs-for-business-websites | 200 | Why Next.js is a strong choice for modern business websites \| Mecatronix | https://www.mecatronix.one/blogs/nextjs-for-business-websites |
| /blogs/choosing-technology-stack-business-application | 200 | How to choose the right technology stack for a business application \| Mecatronix | https://www.mecatronix.one/blogs/choosing-technology-stack-business-application |
| /work/premium-animated-wedding-invitation-website | 200 | Premium Animated Wedding Invitation Website — Client project Case Study \| Mecatronix | https://www.mecatronix.one/work/premium-animated-wedding-invitation-website |
| /work/wedding-marriage-website | 200 | Wedding Marriage Website — Client project Case Study \| Mecatronix | https://www.mecatronix.one/work/wedding-marriage-website |
| /work/thangavel-textile | 200 | Thangavel Textile — Textiles Case Study \| Mecatronix | https://www.mecatronix.one/work/thangavel-textile |
| /work/svn-enterprises | 200 | SVN Enterprises — Industrial machinery Case Study \| Mecatronix | https://www.mecatronix.one/work/svn-enterprises |
| /work/jai-export-enterprises | 200 | Jai Export Enterprises — Home textile exports Case Study \| Mecatronix | https://www.mecatronix.one/work/jai-export-enterprises |
| /work/little-mahilam-preschool | 200 | Little Mahilam Preschool — Education Case Study \| Mecatronix | https://www.mecatronix.one/work/little-mahilam-preschool |
| /work/rms-textile-mills | 200 | RMS Textile Mills — Textile manufacturing Case Study \| Mecatronix | https://www.mecatronix.one/work/rms-textile-mills |

All 36 concrete routes were checked against the local production build at widths 320, 375, 390, 768, 1024, 1440 and 1920. Each returned a page heading and nonempty title. The saved evidence includes canonical values and root overflow measurements. The earlier deployed-site run is kept separately; it observed a homepage React #418 hydration error.

## Modules and CRUD verification

| Module | Existing capabilities reviewed | Verification boundary |
| --- | --- | --- |
| Dashboard | Read totals, recent lists, chart and navigation | Real authenticated reads/layouts; no mutations |
| Enquiries | List/search/status filter/read status/detail/delete | List/empty state read; valid detail GET marks read, so not invoked |
| Website previews/leads | Search/filter/detail/contacted flag/notes/delete | Real list read; public ID view counters and follow-up mutations not exercised |
| Reviews/testimonials | Create/list/search/filter/verify/edit/delete | Real list/create dialog; anonymous moderation regression |
| Subscribers | Read/search/statistics/delete/CSV export | Real list; CSV injection/quoting unit tests |
| Banners | Create/list/edit/delete/active/order/background fields | Read/create dialog; publication source tests |
| Blogs | Create/list/search/edit/delete/publish | Read/create dialog; public pages checked |
| Works/case studies | Create/list/search/edit/delete/active/nested sections/project link | Read/create/dynamic section/detail dialog checks; no saved section changes |
| Projects | Create/list/search/edit/delete/active/client/work links | Real reads/create dialog; relation/publication code and generated SQL reviewed |
| Work details/media | Merged catalog, screenshots/video metadata/order/case study editing | Real merged catalog and detail dialog; uploads/deletes/persistence not exercised |
| MECA board | Read/edit visibility/message/highlight/link/repeat interval | Read/form layout; no save |
| Technology | Read/edit groups/items/order | Read/form layout; no save |
| Clients | Create/list/search/edit/delete/company names/contact fields | Read/create dialog; no live client fixture exists |
| Team/founders | Create/list/search/edit/delete/active/order | Read/create dialog; existing integration tests enforce roles/validation |
| Contact/settings | Read/edit details/hours/socials/location | Read/form layout; no save |
| Invoices | Create/list/search/filter/edit/bill generation/email/WhatsApp/delete/print detail | List/create dialog only; no live invoices; delivery and persistence not claimed |
| Quotations | Local editor/calculations/preview/print-oriented output | Page/form layout and source review; not described as a persisted CRUD module |
| Vouchers | Create/list/search/detail/delete/download | List/create dialog; no real voucher created/download delivery test |
| Admins | Superadmin list/create/edit/delete; self-or-superadmin access | Read/create dialog; isolated notification/session/role cases |
| My account/authentication | Profile/password/login/logout/recovery/session expiry | Approved login/session reads; profile/password writes, reset email and logout not executed live |

Shared list search/filter/page query state, confirmation, form validation, loading/error/empty states, upload coordination and modal behavior were reviewed. Server pagination is available through shared ListQueryDto; not every module exposes sorting, display order or bulk actions. Unsupported features are reported as absent, not silently added. No general bulk-action or user-configurable sorting implementation was invented.

**No live create/update/delete/publish/upload persistence cycle was performed.** Unit and isolated HTTP/SQL tests use explicit fixtures. They are regression evidence, not substitutes for real database end-to-end verification. The existing e2e suite requires a dedicated `TEST_DATABASE_URL` and was not pointed at production. Refresh consistency of actual writes, concurrent reset transactions, rollback, duplicate writes and failure cleanup remain staging sign-off work.

## Portfolio field capability matrix

| Requested field/capability | Existing implementation / limitation |
| --- | --- |
| Title, project name and summary | Work.title and Project.project_name/short_description are editable. |
| Section heading/details/image | Editable nested sections; add/remove/reorder controls exist and were checked without saving. |
| Client and project association | Project client relation; optional Work project relation; public safe projection reviewed. |
| Website URL | Project website URL and curated project data; generic HTTP(S) validation strengthened. |
| Cover and desktop/mobile screenshots | Media array supports multiple images, alt text and order; first image is cover. No separate device-specific screenshot taxonomy. |
| Video and uploads | Progress/type/size controls and ticketed API workflow exist; 100MB hosting limit remains unresolved. |
| Publication | Active switches and backend filters; hidden-slug metadata prevents fallback resurrection after coordinated deploy. |
| Display order | Media/section ordering exists. A general project ordering control is not consistently available. |
| Category, technology, features, featured flag | Some public curated data includes these; corresponding comprehensive editable CMS fields are absent. |
| Per-project SEO title/description | Generated metadata exists; a separate editable SEO override interface is absent. |

## Backend API endpoint inventory

The active API contains **102 decorated method/path combinations**. All paths below receive `/mec-api` except `/` and `/health`. The nested historical tree accounts for the additional endpoints in the raw inventory and is excluded from this active table.

| Method | Effective route | Access metadata | Source |
| --- | --- | --- | --- |
| POST | /mec-api/admin/add_admin | AdminRole.SUPERADMIN | src/admins/admins.controller.ts:20 |
| GET | /mec-api/admin/get_all_admins | AdminRole.SUPERADMIN | src/admins/admins.controller.ts:26 |
| GET | /mec-api/admin/get_admin/:id | Authenticated | src/admins/admins.controller.ts:32 |
| PUT | /mec-api/admin/update_admin/:id | Authenticated | src/admins/admins.controller.ts:37 |
| DELETE | /mec-api/admin/delete_admin/:id | AdminRole.SUPERADMIN | src/admins/admins.controller.ts:42 |
| POST | /mec-api/auth/login | Public* | src/auth/auth.controller.ts:23 |
| GET | /mec-api/auth/check_login | Authenticated | src/auth/auth.controller.ts:33 |
| POST | /mec-api/auth/change_password | Authenticated | src/auth/auth.controller.ts:38 |
| POST | /mec-api/auth/logout | Authenticated | src/auth/auth.controller.ts:45 |
| POST | /mec-api/auth/forgot_password | Public* | src/auth/auth.controller.ts:52 |
| POST | /mec-api/auth/verifyresettoken | Public* | src/auth/auth.controller.ts:61 |
| POST | /mec-api/auth/reset_password | Public* | src/auth/auth.controller.ts:69 |
| GET | /mec-api/auth/reset-password/:token | Public* | src/auth/reset-password-page.controller.ts:23 |
| POST | /mec-api/auth/reset-password/:token | Public* | src/auth/reset-password-page.controller.ts:29 |
| POST | /mec-api/banner/add | Authenticated | src/banners/banners.controller.ts:15 |
| GET | /mec-api/banner/get | Public* | src/banners/banners.controller.ts:20 |
| GET | /mec-api/banner/get/:id | Authenticated | src/banners/banners.controller.ts:26 |
| PUT | /mec-api/banner/edit/:id | Authenticated | src/banners/banners.controller.ts:31 |
| DELETE | /mec-api/banner/delete/:id | Authenticated | src/banners/banners.controller.ts:36 |
| POST | /mec-api/blogs/add | Authenticated | src/blogs/blogs.controller.ts:14 |
| GET | /mec-api/blogs/all | Authenticated | src/blogs/blogs.controller.ts:19 |
| GET | /mec-api/blogs/published | Public* | src/blogs/blogs.controller.ts:25 |
| PUT | /mec-api/blogs/edit/:id | Authenticated | src/blogs/blogs.controller.ts:31 |
| DELETE | /mec-api/blogs/delete/:id | Authenticated | src/blogs/blogs.controller.ts:36 |
| POST | /mec-api/clients/add_client | Authenticated | src/clients/clients.controller.ts:14 |
| GET | /mec-api/clients/get_all_clients | Authenticated | src/clients/clients.controller.ts:19 |
| GET | /mec-api/clients/get_all_clients_company | Public* | src/clients/clients.controller.ts:24 |
| GET | /mec-api/clients/get_client/:id | Authenticated | src/clients/clients.controller.ts:30 |
| PUT | /mec-api/clients/edit_client/:id | Authenticated | src/clients/clients.controller.ts:35 |
| DELETE | /mec-api/clients/delete_client/:id | Authenticated | src/clients/clients.controller.ts:40 |
| GET | /mec-api/dash/all | Authenticated | src/dashboard/dashboard.controller.ts:11 |
| POST | /mec-api/enquiry/add | Public* | src/enquiries/enquiries.controller.ts:15 |
| GET | /mec-api/enquiry/getall | Authenticated | src/enquiries/enquiries.controller.ts:22 |
| GET | /mec-api/enquiry/get/:id | Authenticated | src/enquiries/enquiries.controller.ts:27 |
| PUT | /mec-api/enquiry/edit/:id | Authenticated | src/enquiries/enquiries.controller.ts:32 |
| DELETE | /mec-api/enquiry/delete/:id | Authenticated | src/enquiries/enquiries.controller.ts:37 |
| GET | / | Public* | src/health/health.controller.ts:24 |
| GET | /health | Public* | src/health/health.controller.ts:36 |
| POST | /mec-api/invoice/add | Authenticated | src/invoices/invoices.controller.ts:12 |
| GET | /mec-api/invoice/all | Authenticated | src/invoices/invoices.controller.ts:17 |
| PUT | /mec-api/invoice/edit/:id | Authenticated | src/invoices/invoices.controller.ts:22 |
| PATCH | /mec-api/invoice/generate-bill/:id | Authenticated | src/invoices/invoices.controller.ts:27 |
| POST | /mec-api/invoice/send-email/:id | Authenticated | src/invoices/invoices.controller.ts:32 |
| PATCH | /mec-api/invoice/send-whatsapp/:id | Authenticated | src/invoices/invoices.controller.ts:37 |
| DELETE | /mec-api/invoice/delete/:id | Authenticated | src/invoices/invoices.controller.ts:42 |
| GET | /mec-api/invoice/:id | Authenticated | src/invoices/invoices.controller.ts:48 |
| GET | /mec-api/mail/preview | Public* | src/mail/mail-preview.controller.ts:19 |
| GET | /mec-api/mail/preview/:template | Public* | src/mail/mail-preview.controller.ts:32 |
| POST | /mec-api/news/add | Public* | src/newsletters/newsletters.controller.ts:16 |
| GET | /mec-api/news/get | Authenticated | src/newsletters/newsletters.controller.ts:24 |
| DELETE | /mec-api/news/delete | Authenticated | src/newsletters/newsletters.controller.ts:29 |
| GET | /mec-api/news/unsubscribe | Public* | src/newsletters/unsubscribe.controller.ts:19 |
| POST | /mec-api/news/unsubscribe | Public* | src/newsletters/unsubscribe.controller.ts:26 |
| POST | /mec-api/previews/add | Public* | src/previews/previews.controller.ts:16 |
| GET | /mec-api/previews/public/:id | Public* | src/previews/previews.controller.ts:45 |
| GET | /mec-api/previews/getall | Authenticated | src/previews/previews.controller.ts:52 |
| GET | /mec-api/previews/get/:id | Authenticated | src/previews/previews.controller.ts:57 |
| PUT | /mec-api/previews/edit/:id | Authenticated | src/previews/previews.controller.ts:62 |
| DELETE | /mec-api/previews/delete/:id | Authenticated | src/previews/previews.controller.ts:67 |
| GET | /mec-api/project/media | Public* | src/projects/project-media.controller.ts:28 |
| PUT | /mec-api/project/media/:slug | Authenticated | src/projects/project-media.controller.ts:37 |
| POST | /mec-api/project/media/upload-ticket | Authenticated | src/projects/project-media.controller.ts:45 |
| POST | /mec-api/project/media/upload | Public* | src/projects/project-media.controller.ts:52 |
| POST | /mec-api/project/add | Authenticated | src/projects/projects.controller.ts:15 |
| GET | /mec-api/project/all | Public* | src/projects/projects.controller.ts:20 |
| PUT | /mec-api/project/edit/:id | Authenticated | src/projects/projects.controller.ts:26 |
| DELETE | /mec-api/project/delete/:id | Authenticated | src/projects/projects.controller.ts:31 |
| GET | /mec-api/project/publication | Public* | src/projects/projects.controller.ts:37 |
| GET | /mec-api/project/:id | Public* | src/projects/projects.controller.ts:44 |
| POST | /mec-api/review/add | Public* | src/reviews/reviews.controller.ts:17 |
| GET | /mec-api/review/all | Public* | src/reviews/reviews.controller.ts:28 |
| PUT | /mec-api/review/edit/:id | Authenticated | src/reviews/reviews.controller.ts:38 |
| DELETE | /mec-api/review/delete/:id | Authenticated | src/reviews/reviews.controller.ts:43 |
| GET | /mec-api/settings/contact | Public* | src/settings/settings.controller.ts:21 |
| PUT | /mec-api/settings/contact | Authenticated | src/settings/settings.controller.ts:29 |
| GET | /mec-api/settings/tech | Public* | src/settings/settings.controller.ts:35 |
| PUT | /mec-api/settings/tech | Authenticated | src/settings/settings.controller.ts:43 |
| GET | /mec-api/settings/meca-board | Public* | src/settings/settings.controller.ts:49 |
| PUT | /mec-api/settings/meca-board | Authenticated | src/settings/settings.controller.ts:57 |
| POST | /mec-api/img/upload | Authenticated | src/storage/storage.controller.ts:31 |
| DELETE | /mec-api/img/delete | Authenticated | src/storage/storage.controller.ts:50 |
| POST | /mec-api/team/add | Authenticated | src/team/team.controller.ts:16 |
| GET | /mec-api/team/all | Authenticated | src/team/team.controller.ts:22 |
| GET | /mec-api/team/get | Public* | src/team/team.controller.ts:31 |
| GET | /mec-api/team/get/:id | Authenticated | src/team/team.controller.ts:40 |
| PUT | /mec-api/team/edit/:id | Authenticated | src/team/team.controller.ts:45 |
| DELETE | /mec-api/team/delete/:id | Authenticated | src/team/team.controller.ts:50 |
| GET | /mec-api/thirukkural/today | Public* | src/thirukkural/thirukkural.controller.ts:15 |
| GET | /mec-api/thirukkural/about | Public* | src/thirukkural/thirukkural.controller.ts:23 |
| GET | /mec-api/thirukkural/chapters/:number | Public* | src/thirukkural/thirukkural.controller.ts:30 |
| GET | /mec-api/thirukkural/kurals | Public* | src/thirukkural/thirukkural.controller.ts:37 |
| GET | /mec-api/thirukkural/kurals/:number | Public* | src/thirukkural/thirukkural.controller.ts:44 |
| PATCH | /mec-api/thirukkural/kurals/:number/highlight | Authenticated | src/thirukkural/thirukkural.controller.ts:51 |
| POST | /mec-api/voucher/add | Authenticated | src/vouchers/vouchers.controller.ts:13 |
| GET | /mec-api/voucher/all | Authenticated | src/vouchers/vouchers.controller.ts:23 |
| DELETE | /mec-api/voucher/delete/:id | Authenticated | src/vouchers/vouchers.controller.ts:28 |
| GET | /mec-api/voucher/:id | Authenticated | src/vouchers/vouchers.controller.ts:34 |
| POST | /mec-api/work/add | Authenticated | src/works/works.controller.ts:15 |
| GET | /mec-api/work/get | Public* | src/works/works.controller.ts:20 |
| GET | /mec-api/work/get/:id | Authenticated | src/works/works.controller.ts:26 |
| PUT | /mec-api/work/edit/:id | Authenticated | src/works/works.controller.ts:31 |
| DELETE | /mec-api/work/delete/:id | Authenticated | src/works/works.controller.ts:36 |

`Public*` means no ordinary JWT is required, not unconditional permission: upload bytes require a short-lived signed upload ticket, newsletter unsubscribe requires its signed token, email previews are environment-gated, and public handlers still validate input/throttle. Some GET handlers have effects (preview views, opening an enquiry, unsubscribe); these were not crawled with real identifiers. Regular admin versus superadmin access was exercised with isolated guard/HTTP tests, not by creating another live account. The new `/project/publication` route is source-complete but returned 400 on the old deployed API during final checks; coordinated deployment remains required.

## Website API endpoint inventory

| Method | Path | Purpose / boundary |
| --- | --- | --- |
| POST | /api/contact | Validated enquiry forwarding, honeypot/timing and per-instance quota |
| POST | /api/meca | Configured paid assistant, bounded body/quota/timeout; no paid call tested |
| POST | /api/newsletter | Newsletter forwarding and rate/body limits |
| GET | /api/portfolio | Merged published project catalog |
| POST | /api/preview | Website preview creation; no real preview created |
| POST | /api/revalidate | Shared-secret cache invalidation; secret never printed |
| POST | /api/review | Moderated review forwarding |

## Database audit results

The successful metadata snapshot used `BEGIN READ ONLY` and rolled back. It recorded 19 tables, columns/nullability, named constraints/indexes, applied migration names and counts without row contents or credentials. Certificate verification was disabled by the original configuration for that initial read; this limitation is explicitly preserved in `database.json`. After the TLS fix, a strict connection probe failed with `SELF_SIGNED_CERT_IN_CHAIN`, so a trusted provider CA is a deployment prerequisite.

| Table/area | Observed count/result |
| --- | --- |
| admins | 1 |
| clients | 0 |
| projects | 0 |
| works | 2 |
| enquiries | 0 |
| newsletters | 0 |
| reviews | 0 |
| invoices | 0 |
| project_media | 4 |
| site_previews | 1 |

Integrity samples: orphanProjects=0, orphanWorkLinks=0, adminsDuplicateKeys=0, newslettersDuplicateKeys=0, invoicesDuplicateKeys=0. Empty tables limit what these checks prove. The checks are not an exhaustive historical data-quality certification.

Applied migrations: `InitialSchema1700000000000`, `LookupIndexes1792900000000`, `SitePreviews1793000000000`, `SiteSettings1793100000000`, `Thirukkural1793200000000`, `BannerDetails1793300000000`, `TeamMembers1793400000000`, `ProjectMedia1793500000000`. New migration `EnquiryMessageLength1795840000000` is **unapplied**. Live `enquiries.message` remains varchar(1000); the new entity/DTO uses 5000. Its down migration checks for longer existing values before shortening the column. No synchronize/reset/seed or migration command was executed.

Primary/unique/foreign-key/index metadata and service reference checks were reviewed. Search uses bound parameters with escaped LIKE values. Query timing/EXPLAIN on a realistically populated staging dataset, transaction concurrency and restoration testing remain unverified.

## Security verification

Confirmed source fixes cover emailed credentials, credential-bound session revocation, atomic reset consumption, anonymous publication boundaries, review moderation, new-password byte limits, bounded request bodies/paid chat limits, dependency advisories and safer CSV export. All real credentials stayed in backend environment memory or ignored temporary session state.

Existing controls reviewed: bcrypt, httpOnly/Secure production cookies, SameSite Strict, role guard, fresh account/role lookup, DTO whitelist/validation, parameterized TypeORM queries, exact configured CORS origins, Helmet/security headers, upload magic-byte checks and scoped upload tickets. SameSite/CORS are relevant CSRF mitigations; a full browser exploit assessment and cross-subdomain threat model were not performed. Public preview contact fields are intentionally shareable through unguessable preview IDs; internal notes/follow-up status are excluded. No penetration-test certification is implied.

API statuses observed directly include 200/401/400 and platform 500; isolated tests cover validation, authorization, not-found/conflict and database unavailability mappings. Quota tests cover 429 behavior. This backend normally uses 400 for DTO validation rather than claiming every malformed input returns 422.

## Responsive, navigation and accessibility results

Final authenticated coverage: all 20 module pages plus 10 create dialogs after data loading completed, at **320, 375, 390, 768, 1024, 1440 and 1920 px**; no root horizontal overflow or runtime exceptions. Public coverage: all 36 concrete routes at those widths. Anonymous module redirects, sign-in/forgot-password and 404 rendering were checked while the backend was healthy. The real-outage retry screen was separately tested against the actual platform failure.

Additional read-only interactions cover search/back restoration, unsaved create cancellation, dynamic section layouts, mobile Escape/focus restoration, keyboard radio selection and the existing case-study editor. The loaded media page exposed 320px fieldset, upload-label and action-row overflow. Zero-minimum sizing and wrapping resolved it; the final interaction and loaded-data suite both pass.

Chrome and Microsoft Edge smoke checks at 390px found no runtime errors/root overflow on sign-in, home and work. Firefox, Safari, assistive-technology sessions, full zoom/contrast matrices, touch hardware and dark theme were not verified. The site declares a light color scheme; no dark-theme implementation was invented. Lighthouse accessibility 100 is an automated result, not a claim of complete WCAG 2.2 AA compliance.

## Build, dependency and automated test results

| Project | Lint/types/build | Automated tests | Dependency audit |
| --- | --- | --- | --- |
| Admin | Pass: bun run check | 44 tests across 2 unit files; read-only browser suites recorded separately | No known vulnerabilities (343 packages) |
| Public website | Pass: lint and Next production build/type checking; 49 generated outputs | 23 tests across 3 files; 36 routes x 7 widths | No known vulnerabilities (241 packages) |
| Backend | Pass: lint, tsc --noEmit and Nest build | 146 tests / 28 suites using native Node; dedicated database e2e not run | No known vulnerabilities (713 packages) |

Native Node 22 was needed for Jest on this Windows machine. Running the unchanged baseline under Bun produced runtime-compatibility failures in depd, while native Node passed 118 baseline tests. The final count includes the added security/storage/publication/TLS regressions. Expected test warnings deliberately simulate unavailable email/revalidation; no emails were sent. Vite reports non-failing annotation warnings inside Zod dependencies.

Browser runs are recorded separately rather than reporting the outage-interrupted run as green: initial deployed baseline, final public run, recovered final authenticated run, real-outage retry check, and interaction checks. Authenticated tests skip when no approved session state exists.

## Lighthouse and performance evidence

Lighthouse 13.6.0, installed Chrome, local production build, default mobile simulation. These are local lab runs, not deployed field Core Web Vitals. Different passes and cache/CPU load can vary; all measured passes are retained.

| Run | Performance | Accessibility | Best practices | SEO | Transfer | LCP | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| lighthouse-public | 41 | 91 | 73 | 100 | Total size was 11,714 KiB | 5.8 s | 1,650 ms |
| lighthouse-public-final | 75 | 100 | 77 | 100 | Total size was 951 KiB | 5.0 s | 200 ms |
| lighthouse-public-final-v2 | 68 | 100 | 100 | 100 | Total size was 1,068 KiB | 5.0 s | 230 ms |
| lighthouse-admin | 90 | 100 | 96 | 69 | Total size was 367 KiB | 3.7 s | 60 ms |

Final public source corresponds to `lighthouse-public-final-v2`: performance **68**, accessibility **100**, best practices **100**, SEO **100**. Transfer fell from 11,995,532 to 1,094,114 bytes (about 91%); blocking time fell from 1,649ms to 233ms. An intermediate pass scored 75 performance; it is not represented as the final score. Remaining render-blocking CSS, initial render work and animation/JavaScript cost keep performance below the requested above-90 aim. Layout shift was essentially zero.

The private admin deliberately sends noindex, so its lower SEO score is expected and should not be fixed by making private pages indexable. Its anonymous sign-in Lighthouse result was performance 90/accessibility 100/best practices 96/SEO 69.

## Detailed issue ledger

### A01 - P1 - fixed

- **Affected:** admin: .env (ignored), .env.production, README.md; route /mec-api/auth/check_login.
- **Cause:** Local proxy targeted an absent localhost:5000 backend.
- **Change / next action:** Configure the existing deployed API for local dev/preview; document same-origin cookie proxy.
- **Verification:** Original localhost:5174 work URL returns 200; anonymous session check returns expected 401; authenticated Works opens without runtime errors/alerts after restarting the stopped dev server on final review. Final module suite passes.

### A02 - P1 - fixed

- **Affected:** admin: .env (ignored), README.md; route /mec-admin/project-media.
- **Cause:** Website catalog URL targeted absent localhost:3000.
- **Change / next action:** Point local catalog reads to https://www.mecatronix.one.
- **Verification:** Real website catalog, backend projects and saved media load; final module has no alert.

### A03 - P2 - fixed

- **Affected:** admin: src/api/api.ts; route All API requests.
- **Cause:** Malformed success envelopes and HTTP 200 success:false could be accepted.
- **Change / next action:** Require a boolean success envelope and throw for success:false.
- **Verification:** Unit regression tests cover invalid JSON shapes, false success and valid responses.

### A04 - P2 - fixed

- **Affected:** admin: src/api/api.ts; route All API requests/uploads.
- **Cause:** Fetches could remain pending indefinitely.
- **Change / next action:** 30-second request and 120-second upload deadlines; preserve caller cancellation.
- **Verification:** Timeout and cancellation regressions pass.

### A05 - P1 - fixed

- **Affected:** admin: src/components/ui/fields.ts; route Admin create/edit.
- **Cause:** Generic payload trimming changed password bytes.
- **Change / next action:** Preserve password whitespace; trim ordinary text.
- **Verification:** Exact credential regression passes.

### A06 - P2 - fixed

- **Affected:** admin: src/components/ui/fields.ts, FormFields.tsx, pages/admins/Admins.tsx; route Resource forms.
- **Cause:** Required whitespace, length, URL, numeric and nested constraints were not consistently checked.
- **Change / next action:** Validate scalar and nested fields, safe HTTP(S) URLs, selections and numeric ranges/steps before sending.
- **Verification:** Unit validation matrix and real create-dialog layouts pass.

### A07 - P1 - fixed

- **Affected:** admin: fields.ts, Account.tsx, ResetPassword.tsx; API: auth/admin DTOs; route Password creation/replacement.
- **Cause:** bcrypt silently truncates inputs exceeding 72 UTF-8 bytes.
- **Change / next action:** Reject oversized new passwords in both clients and DTOs; preserve legacy sign-in behavior.
- **Verification:** Byte-boundary unit cases; backend DTO types/lint/build pass.

### A08 - P2 - fixed

- **Affected:** admin: FormFields.tsx, ResourcePage.tsx, Account.tsx, WorkDetails.tsx; route Image-bearing forms.
- **Cause:** Saving or closing could race an unfinished upload; repeated upload triggers were possible.
- **Change / next action:** Propagate upload counts, prevent reentry and disable conflicting controls; reject empty files.
- **Verification:** Source/control review, lint/types/build, responsive form checks. No live uploads attempted.

### A09 - P2 - fixed

- **Affected:** admin: ResourcePage.tsx, Account.tsx, ContactSettings.tsx; route Editing/navigation.
- **Cause:** Unsaved changes were not consistently protected on internal navigation or submission.
- **Change / next action:** Use the existing navigation blocker for dirty, saving and uploading states; update saved baselines.
- **Verification:** Read-only unsaved create/cancel and navigation interaction checks; no saves performed.

### A10 - P2 - fixed

- **Affected:** admin: src/components/ui/ResourcePage.tsx; route Resource lists.
- **Cause:** A failed refresh with retained rows silently looked successful.
- **Change / next action:** Show a refresh error, retained-data notice and Retry action.
- **Verification:** Source review and final build; API failure regressions pass.

### A11 - P2 - fixed

- **Affected:** admin: ResourcePage.tsx, ui.tsx, Enquiries.tsx, Previews.tsx; route Search/filter/page/detail navigation.
- **Cause:** List state was lost on navigation and search draft did not follow browser history.
- **Change / next action:** Keep page/search/filter in URL; preserve unrelated detail parameters and synchronize the search draft.
- **Verification:** Browser search/back and keyboard filter checks; final list pages load.

### A12 - P2 - fixed

- **Affected:** admin: src/pages/invoice/useInvoiceActions.ts; route Invoice WhatsApp action.
- **Cause:** Opening a WhatsApp compose link was treated as evidence that a message was sent.
- **Change / next action:** Ask whether it was sent before recording sent status.
- **Verification:** Source review and build. No external message or status mutation attempted.

### A13 - P2 - fixed

- **Affected:** admin: src/lib/csv.ts, pages/subscribers/Subscribers.tsx; route Subscriber CSV export.
- **Cause:** Spreadsheet formula-like values were exported without neutralization; quoting was incomplete.
- **Change / next action:** Escape formula prefixes and quote delimiters, quotes and line endings.
- **Verification:** Seven export regression cases pass.

### A14 - P3 - fixed

- **Affected:** admin: src/components/ui/Modal.tsx; route Dialogs.
- **Cause:** Description was not associated and focus cycling could include disabled/hidden controls.
- **Change / next action:** Wire aria-describedby and filter the focus list using actual visibility/disabled state.
- **Verification:** Source review, dialog checks and production build.

### A15 - P2 - fixed

- **Affected:** admin: src/components/layout/AdminShell.tsx; route Mobile sidebar.
- **Cause:** Mobile navigation did not trap focus, lock scrolling or consistently restore focus on Escape.
- **Change / next action:** Use a modal navigation region with keyboard trap and cleanup.
- **Verification:** Read-only mobile keyboard interaction test.

### A16 - P3 - fixed

- **Affected:** admin: src/components/ui/ui.tsx; route Status segmented filters.
- **Cause:** Radio semantics lacked expected arrow/Home/End behavior and roving tab order.
- **Change / next action:** Implement keyboard selection and a single tab stop.
- **Verification:** Read-only review filter keyboard interaction test.

### A17 - P2 - fixed

- **Affected:** admin: Account.tsx, FormFields.tsx, project-media/WorkDetails.tsx, ProjectMedia.tsx; route /mec-admin/account, loaded media page and work-details dialog at 320px.
- **Cause:** Native fieldset/grid minimum sizing, upload-label width and nonwrapping image/media actions forced horizontal overflow; a timer-based check initially measured the media loading state.
- **Change / next action:** Use zero-minimum single-column grid/fieldset sizing, wrap action rows/upload label and wait for loaded data before measuring.
- **Verification:** Final loaded-data module and interaction checks pass at all seven widths, including the existing work-detail dialog and loaded media controls.

### A18 - P2 - fixed

- **Affected:** admin: src/lib/auth.ts; route Sign-in return path.
- **Cause:** Prefix matching admitted paths such as /mec-admin-evil.
- **Change / next action:** Require the exact admin path boundary.
- **Verification:** Seven return-path regression cases pass.

### B01 - P0 - fixed

- **Affected:** API: admins/admins.service.ts, views/emails/newAdmin.ejs, passwordUpdated.ejs; route Admin credential notifications.
- **Cause:** New/replacement plaintext passwords were included in email payloads.
- **Change / next action:** Send notification and recovery instructions without credentials; keep stored bcrypt hashes.
- **Verification:** Isolated create/update notification tests confirm hashing and no plaintext password in mail data.

### B02 - P1 - fixed

- **Affected:** API: common/passwords.ts, guards/jwt-auth.guard.ts, auth/auth.service.ts; route All authenticated endpoints.
- **Cause:** Changing a password did not invalidate previously signed JWTs.
- **Change / next action:** Bind sessions to an HMAC fingerprint of the current stored hash; re-read account and role; exclude password material from request.user.
- **Verification:** Seven credential/session cases pass; source deployment intentionally invalidates old sessions once.

### B03 - P1 - fixed

- **Affected:** API: auth/auth.service.ts; route Password reset.
- **Cause:** Token lookup and consumption were not atomic, allowing concurrent replay.
- **Change / next action:** Consume the token with DELETE RETURNING and update credentials within one transaction; notify after commit.
- **Verification:** Consumed-token test and existing auth tests pass. Concurrent real-database test remains a staging requirement.

### B04 - P1 - fixed

- **Affected:** API: projects, works, banners controllers/services, project-media.controller.ts, common/content-slug.ts; website: content.ts, project-content.ts; route Anonymous portfolio/publication endpoints.
- **Cause:** Public listing/detail/media responses could expose inactive content; curated fallbacks could resurrect an unpublished work.
- **Change / next action:** Apply publication filters, hide inactive linked-work fields, return hidden-slug metadata and suppress matching fallback content.
- **Verification:** Publication/controller/media and merge regressions pass; backend build passes. New endpoint still undeployed (live GET returns 400).

### B05 - P1 - fixed

- **Affected:** API: reviews/reviews.controller.ts, reviews.service.ts; website: ReviewModal.tsx; route POST /mec-api/review/add.
- **Cause:** A public caller could claim a known client email/company to bypass review moderation.
- **Change / next action:** Keep anonymous reviews pending; retain trusted-admin behavior.
- **Verification:** Two moderation regression cases and backend suite pass.

### B06 - P1 - partial

- **Affected:** API: enquiry DTO/entity, database/migrations/1795840000000-EnquiryMessageLength.ts; route Contact enquiries.
- **Cause:** Public form permits 4,000 characters plus context; API/DB allowed 1,000.
- **Change / next action:** Raise validated/stored capacity to 5,000 and provide a guarded additive migration.
- **Verification:** Types/build pass; live metadata confirms varchar(1000). Migration NOT run; persistence verification pending.

### B07 - P2 - fixed

- **Affected:** API: storage/storage.service.ts; route DELETE /mec-api/img/delete.
- **Cause:** S3 DeleteObjects can return per-object Errors with an otherwise successful response.
- **Change / next action:** Raise a retryable gateway error instead of claiming all keys were deleted.
- **Verification:** Three isolated storage integrity tests pass; no real storage deletion performed.

### B08 - P2 - fixed

- **Affected:** API: common/filters/api-exception.filter.ts; route Missing required values.
- **Cause:** PostgreSQL 23502 was translated into an internal-server error.
- **Change / next action:** Return a validation failure (400) with no SQL details.
- **Verification:** Exception-filter regression and backend suite pass.

### B09 - P1 - partial

- **Affected:** API: database/postgres-connection.ts, .env.example, README.md; route Database TLS.
- **Cause:** DB_SSL=true without a configured CA disabled server certificate verification.
- **Change / next action:** Default to verified system trust; support explicit provider PEM/file and strip conflicting connection-string ssl parameters.
- **Verification:** Five TLS regressions pass. Strict live probe fails SELF_SIGNED_CERT_IN_CHAIN; trusted provider CA still required.

### B10 - P1 - fixed

- **Affected:** API/public: package.json, bun.lock; admin: test dependency and lockfiles; route Dependency supply chain.
- **Cause:** Baseline dependency advisories included framework/parser/upload and transitive packages.
- **Change / next action:** Upgrade Next/Nest/multer and affected transitive dependencies with scoped overrides; synchronize lockfiles.
- **Verification:** Final dependency audits report no known vulnerabilities in all three repositories; builds/tests pass.

### W01 - P1 - fixed

- **Affected:** website: src/app/api/contact/route.ts; route POST /api/contact.
- **Cause:** A legitimate submission under three seconds returned success without delivery.
- **Change / next action:** Return a clear retry response (429) instead of silently discarding a fast valid submission.
- **Verification:** Source review and public tests/build pass; no live enquiry submitted.

### W02 - P1 - fixed

- **Affected:** website: lib/backend.ts; contact/newsletter/review/preview handlers; route Public form forwarding.
- **Cause:** An upstream HTTP 200 with success:false could produce misleading local success.
- **Change / next action:** Require the backend success contract before acknowledging delivery.
- **Verification:** Source review, types/build and request/contract regressions. Live form writes deliberately untested.

### W03 - P1 - fixed

- **Affected:** website: src/app/api/meca/route.ts, lib/rate-limit.ts; route POST /api/meca.
- **Cause:** Paid chat lacked a local quota/body bound and an explicit short upstream timeout.
- **Change / next action:** Limit each IP to 10 requests/10 minutes per instance, cap JSON at 64KiB, initialize client after configuration check and use 20-second timeout with one retry.
- **Verification:** Rate/body tests pass; no paid model requests made. Distributed enforcement remains pending.

### W04 - P2 - fixed

- **Affected:** website: lib/rate-limit.ts and public form handlers; route Public submission APIs.
- **Cause:** Clearing a full limiter map reset active quotas.
- **Change / next action:** Keep active buckets and refuse new keys at capacity; expire only elapsed windows.
- **Verification:** Capacity-bypass and reset-window regressions pass.

### W05 - P3 - fixed

- **Affected:** website: src/components/seo/LeadAnalytics.tsx; route Analytics opt-in.
- **Cause:** Existing prefer-rest-params lint violation failed lint.
- **Change / next action:** Use a rest-argument gtag shim.
- **Verification:** Lint and both consent/privacy analytics tests pass.

### W06 - P2 - fixed

- **Affected:** website: next.config.ts, home/HeroWall.tsx; route Homepage hero.
- **Cause:** Original full-resolution remote PNG screenshots contributed about 11MB to a small decorative wall.
- **Change / next action:** Optimize images from the exact trusted R2 hostname with responsive Next image variants.
- **Verification:** Lighthouse transfer reduction recorded; public routes/layouts pass.

### W07 - P2 - fixed

- **Affected:** website: assistant/MecaAssistant.tsx; route Homepage/mobile assistant.
- **Cause:** WebGL/3D downloaded and initialized during initial mobile loading.
- **Change / next action:** Keep the existing flat mascot and defer mobile 3D until pointer/keyboard interaction; preserve desktop idle loading and cleanup.
- **Verification:** Lighthouse blocking time drops from 1,649ms to about 200-230ms; public/compatibility tests pass.

### W08 - P3 - fixed

- **Affected:** website: TechSection.tsx, Footer.tsx, PreviewPrompt.tsx; route Homepage accessibility.
- **Cause:** Invalid definition-list structure, mismatched visible/accessibility name and a scaled tiny Close target.
- **Change / next action:** Correct semantic nesting/name and enlarge the scaled control target.
- **Verification:** Lighthouse accessibility increases from 91 to 100; no AA certification claimed.

### W09 - P3 - fixed

- **Affected:** website: Footer.tsx, ContactCTA.tsx; route Brand logo images.
- **Cause:** Some intrinsic dimensions disagreed with the shared 292x352 logo metadata.
- **Change / next action:** Use site.logoWidth/site.logoHeight.
- **Verification:** Lighthouse image-aspect-ratio audit now passes.

### W10 - P2 - fixed

- **Affected:** website: preview/SiteTemplate.tsx; route Template stock photos.
- **Cause:** Cross-origin stock photos accepted a third-party _cfuvid cookie.
- **Change / next action:** Request provider-supported anonymous CORS images without referrers.
- **Verification:** Provider CORS checked; final Lighthouse third-party-cookie check passes and best practices reaches 100.

### O01 - P0 - pending

- **Affected:** Deployed mecaserver.vercel.app Vercel function (logs unavailable); route /health and /mec-api/*.
- **Cause:** Observed FUNCTION_INVOCATION_FAILED across public/authenticated routes; startup cause not observable from client.
- **Change / next action:** Recorded platform response and requested startup logs. Service later recovered; no deployment or infrastructure change performed.
- **Verification:** Earlier full run failed during outage; later health/auth/API checks and authenticated suite pass. Root-cause follow-up remains open.

### O02 - P2 - fixed

- **Affected:** admin: src/api/api.ts; route /mec-admin/work during a hosting failure.
- **Cause:** Unstructured hosting 500s produced the generic unexpected-page screen.
- **Change / next action:** Classify plain-text/JSON platform failures as service unavailability while preserving structured application errors.
- **Verification:** Three failure-contract tests and a real-outage browser retry check pass.

### O03 - P1 - pending

- **Affected:** API upload routes; admin ProjectMedia.tsx; deployment host; route Project images/video uploads.
- **Cause:** UI permits 10MB images/100MB videos while serverless request limits are lower.
- **Change / next action:** Choose direct-to-R2 signed uploads or a dedicated upload host; document limits. This architecture change is not implemented.
- **Verification:** Source and provider limit review only. Default Vercel limit 4.5MB; optional beta 20MiB still does not support 100MB.

### O04 - P2 - pending

- **Affected:** Deployed public homepage; framework upgrade in local website; route /.
- **Cause:** React hydration error #418 was observed on the deployed homepage. Exact cause was not proven.
- **Change / next action:** Upgraded framework and verified current local production routes; deploy/retest is required before closing the live incident.
- **Verification:** Old deployed error captured in hydration-results.json; current production browser run has no page errors.

### O05 - P2 - pending

- **Affected:** website homepage CSS/JS/rendering; route /.
- **Cause:** Mobile Lighthouse performance remains below the above-90 target after major transfer/CPU reductions.
- **Change / next action:** Retain branding and functional animations; continue profiling render-blocking CSS, animation work and below-fold JavaScript.
- **Verification:** All Lighthouse runs retained in summary; no passing score fabricated or noisy run hidden.

### O06 - P3 - pending

- **Affected:** website: _legacy/; API: nested Meca-Server/; route Archived sources.
- **Cause:** Duplicate historical trees complicate maintenance; 13 unresolved imports are confined to _legacy.
- **Change / next action:** Leave historical content intact; decide archive ownership and exclude it from the active production root.
- **Verification:** 131 exact duplicate source groups in final scan; active source types/builds pass.

### O07 - P2 - pending

- **Affected:** Admin Work/Projects/Media and public data modules; route Portfolio and content CMS.
- **Cause:** Requested category/technology/features/featured/per-project SEO controls and dedicated Services/About/SEO editors are not all present.
- **Change / next action:** Report existing fields and product gaps; do not create unrequested modules or invent fields.
- **Verification:** Source/module inventory; field capability matrix below.

### O08 - P2 - pending

- **Affected:** All database-backed mutation flows; route Create/update/delete/publish/upload/send.
- **Cause:** No isolated staging database/environment was provided; authentication authorization was explicitly read-only.
- **Change / next action:** Run persistence, concurrency, rollback, upload and external delivery tests on isolated data before sign-off.
- **Verification:** Live reads and isolated tests pass; live CRUD/email/message/upload success is NOT claimed.

### O09 - P2 - pending

- **Affected:** Public rate limiter and backend deployment/WAF; route Public submission/chat quotas.
- **Cause:** In-memory quotas are per instance and reset on restart; not a global financial/abuse limit.
- **Change / next action:** Configure a shared edge/WAF or durable limiter before relying on production-wide quotas.
- **Verification:** Local quota/body tests pass; distributed enforcement not verified.

### O10 - P2 - pending

- **Affected:** Hosting/DB/R2/Resend/monitoring configuration; route Deployment operations.
- **Cause:** Backup restoration, alerts, retention and provider permission policies cannot be verified from source alone.
- **Change / next action:** Verify backup/restore and monitoring with hosting owners; verify secret rotation, storage CORS and verified email configuration.
- **Verification:** Read-only schema and health evidence only; operational checks remain open.

### O11 - P3 - pending

- **Affected:** Public app routes/navigation; route /terms (absent).
- **Cause:** A Terms and Conditions route requested for inspection does not exist.
- **Change / next action:** Require approved business content before adding a page; existing Privacy page is present.
- **Verification:** 17 discovered public page patterns and browser route inventory.

## Deployment sequence and open sign-off requirements

1. Investigate the observed Vercel startup failure using the actual function logs; verify the correct active repository root and environment. Do not attribute the incident to the TLS change without logs: no deployment was performed here.
2. Obtain the trusted database provider CA, configure DB_SSL_CA and verify the certificate chain. Do not deploy stricter TLS with an unconfigured custom CA. Back up the database and verify restoration before schema work.
3. Review/apply the additive enquiry-length migration and verify schema. Keep DB_SYNCHRONIZE=false in production. Do not run test e2e reset/setup against production.
4. Install with frozen lockfiles (Bun 1.4+ supports the scoped override lockfile), build and deploy the API first; verify anonymous publication/media and the new metadata endpoint. Existing sessions will require signing in again.
5. Deploy the public website, then the admin; configure matching revalidation URL/secret and exact website/admin/API origins. Confirm proxy/cookie behavior, cache invalidation, canonicals and no localhost production URLs.
6. Resolve the function-body limit using a suitable direct-storage or upload-host architecture before promising 10MB/100MB uploads. Configure shared abuse/paid-chat budgets, provider storage permissions and verified email.
7. Run isolated end-to-end create/read/update/delete/publish/reorder/refresh tests for every persisted module, upload cleanup and partial failures, invoice send status and password reset concurrency. Test external delivery only with approved test recipients.
8. Recheck deployed hydration, live publication/tombstones, responsive flows and Lighthouse. Establish error alerting and backup/restore evidence. Document ownership of missing CMS fields/Terms content before adding modules.

These are concrete remaining requirements; source builds and read-only browser passes alone do not certify production readiness.

## Files modified or added

### Admin

- `M .env.production`
- `M .gitignore`
- `M README.md`
- `M bun.lock`
- `M eslint.config.js`
- `M package-lock.json`
- `M package.json`
- `M src/api/api.ts`
- `M src/components/auth/ResetPassword.tsx`
- `M src/components/layout/AdminShell.tsx`
- `M src/components/ui/FormFields.tsx`
- `M src/components/ui/Modal.tsx`
- `M src/components/ui/ResourcePage.tsx`
- `M src/components/ui/fields.ts`
- `M src/components/ui/ui.tsx`
- `M src/lib/auth.ts`
- `M src/pages/account/Account.tsx`
- `M src/pages/admins/Admins.tsx`
- `M src/pages/contact/ContactSettings.tsx`
- `M src/pages/enquiries/Enquiries.tsx`
- `M src/pages/invoice/useInvoiceActions.ts`
- `M src/pages/previews/Previews.tsx`
- `M src/pages/project-media/ProjectMedia.tsx`
- `M src/pages/project-media/WorkDetails.tsx`
- `M src/pages/subscribers/Subscribers.tsx`
- `?? AUDIT_CHECKLIST.md`
- `?? PROJECT_AUDIT_REPORT.md`
- `?? playwright.config.mjs`
- `?? scripts/audit-inventory.mjs`
- `?? src/lib/csv.ts`
- `?? tests/browser/audit.spec.mjs`
- `?? tests/browser/interactions.spec.mjs`
- `?? tests/browser/outage.spec.mjs`
- `?? tests/unit/export-and-password.test.mjs`
- `?? tests/unit/regressions.test.mjs`

### Public website

- `M AGENTS.md`
- `M bun.lock`
- `M next.config.ts`
- `M package.json`
- `M src/app/api/contact/route.ts`
- `M src/app/api/meca/route.ts`
- `M src/app/api/newsletter/route.ts`
- `M src/app/api/preview/route.ts`
- `M src/app/api/review/route.ts`
- `M src/components/assistant/MecaAssistant.tsx`
- `M src/components/home/HeroWall.tsx`
- `M src/components/home/TechSection.tsx`
- `M src/components/layout/Footer.tsx`
- `M src/components/preview/PreviewPrompt.tsx`
- `M src/components/preview/SiteTemplate.tsx`
- `M src/components/reviews/ReviewModal.tsx`
- `M src/components/sections/ContactCTA.tsx`
- `M src/components/seo/LeadAnalytics.tsx`
- `M src/lib/backend.ts`
- `M src/lib/content.ts`
- `M src/lib/project-content.ts`
- `M tests/project-content.test.mjs`
- `?? src/lib/rate-limit.ts`
- `?? tests/rate-limit.test.mjs`

### API

- `M .env.example`
- `M README.md`
- `M bun.lock`
- `M package.json`
- `M src/admins/admins.service.ts`
- `M src/admins/dto/admin.dto.ts`
- `M src/auth/auth.service.ts`
- `M src/auth/dto/auth.dto.ts`
- `M src/banners/banners.controller.ts`
- `M src/banners/banners.service.ts`
- `M src/common/filters/api-exception.filter.spec.ts`
- `M src/common/filters/api-exception.filter.ts`
- `M src/common/guards/jwt-auth.guard.ts`
- `M src/common/passwords.ts`
- `M src/database/postgres-connection.ts`
- `M src/enquiries/dto/enquiry.dto.ts`
- `M src/enquiries/entities/enquiry.entity.ts`
- `M src/projects/project-media.controller.ts`
- `M src/projects/projects.controller.ts`
- `M src/projects/projects.service.ts`
- `M src/reviews/reviews.controller.ts`
- `M src/reviews/reviews.service.ts`
- `M src/storage/storage.service.ts`
- `M src/team/team.routes.spec.ts`
- `M src/works/works.controller.ts`
- `M src/works/works.service.ts`
- `M views/emails/newAdmin.ejs`
- `M views/emails/passwordUpdated.ejs`
- `?? src/admins/credential-notifications.spec.ts`
- `?? src/auth/auth-security.spec.ts`
- `?? src/common/content-slug.ts`
- `?? src/database/migrations/1795840000000-EnquiryMessageLength.ts`
- `?? src/database/postgres-connection.spec.ts`
- `?? src/projects/publication-query.spec.ts`
- `?? src/projects/publication.spec.ts`
- `?? src/reviews/review-moderation.spec.ts`
- `?? src/storage/storage-integrity.spec.ts`

The website AGENTS.md heading was regenerated by Next tooling and preserved. Ignored local admin .env was adjusted for working development URLs; no secret was added to a VITE variable. Audit evidence and the checklist/report are new local artifacts. Historical nested repositories and archived source files were not edited.

## Evidence and repeatable checks

- `audit/inventory.json`: complete source/endpoint/page/duplicate inventory.
- `audit/issues.json`: machine-readable 49-item ledger.
- `audit/database.json`, `database-verified.json`: read-only metadata and strict TLS failure.
- `audit/api-readonly.json`, `backend-outage.json`: recovered API status matrix and earlier platform failure.
- `audit/browser-coverage-admin.json`, `browser-coverage-public.json`, browser result snapshots and `admin-interactions.json`: route, viewport and interaction evidence.
- `audit/browser-compatibility.json`, `outage-ui.json`: Chrome/Edge smoke checks and actual failure-state behavior.
- `audit/lighthouse-summary.json`: all scores/metrics/failing audits. Full raw Lighthouse files remain local and ignored to avoid committing large traces.
- `tests/unit`, `tests/browser`, backend `*.spec.ts`, website `tests`: executable regressions.

See each README for commands. The temporary approved session file and authentication scratch data are removed after verification. Browser tests block all HTTP mutation methods; source review also excludes mutating GETs with valid identifiers. No real CRUD data was manufactured to make tests appear complete.

## Primary references for dependency and hosting findings

- [Next.js SSRF advisory](https://github.com/advisories/GHSA-cjq9-62q9-8jv4).
- [body-parser advisory](https://github.com/advisories/GHSA-27r3-jxmh-p828).
- [multer advisory](https://github.com/advisories/GHSA-q7qp-rjg7-q26m).
- [Bun scoped overrides and lockfiles](https://bun.sh/docs/pm/overrides).
- [Vercel function limits, including optional 20MiB beta](https://vercel.com/docs/functions/limitations).

Provider limits and advisory versions were checked during this audit; recheck before deployment because they can change.

## Final review record

Final combined browser result: 4 passed, 0 failed and 1 skipped. The conditional real-outage test skips when the backend is healthy; its earlier actual-outage pass is preserved in outage-ui.json.

Console and failed-request diagnostics are saved in each browser-coverage file with query parameters removed from URLs. Anonymous 401 responses and requests cancelled by navigation are expected and retained rather than suppressed. No unexpected console or network diagnostics remained.

Dependency advisory checks were refreshed on final review and returned no known advisories for all three lockfiles. All git diff whitespace checks passed. Temporary authentication files removed: true.

The stopped local development server was restarted during final review. The original http://localhost:5174/mec-admin/work URL returns 200, its anonymous session check returns the expected 401, and the authenticated page opens as Works with no runtime errors or alerts. Port 5174 remains running for review.

Final artifact checks found no duplicate public page titles or canonical-path mismatches. A selected-secret comparison against 78 generated admin bundle/report files found no matches; no secret values were written to that check's output. Scratch helpers and temporary authentication files have been removed. Frozen final results are in audit/browser-results-final.json and audit/verification-summary.json.
