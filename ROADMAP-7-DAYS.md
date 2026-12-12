# ROADMAP-7-DAYS.md

## Objective

Deliver a production-ready Persian corporate and product website in seven focused development days using the current official Payload Website Template, Next.js App Router, TypeScript, PostgreSQL, and Tailwind CSS.

This schedule assumes:

- One developer familiar with JavaScript and React
- Full-time work for seven days
- Product text and images are at least partially available
- The initial launch contains approximately fifteen important pages
- Visual design is intentionally simple
- English is secondary and may move to the next iteration
- Every task is given to the coding agent separately
- Every completed task produces one focused commit

## Global acceptance criteria

The release is not ready unless:

- Public pages return server-rendered HTML.
- Payload admin works in production.
- Admin, editor, and author permissions are enforced.
- Draft content is not public.
- A content update revalidates the correct route.
- Product and article metadata are present in initial HTML.
- Persian pages use lang fa and dir rtl.
- Images use next/image correctly.
- Public forms are validated and protected against basic spam.
- Database and media backups exist.
- Lint, typecheck, integration tests, and core end-to-end tests pass.
- No WordPress code or dependency exists.

## Scope priority

P0, mandatory:

- Application foundation
- PostgreSQL
- Payload admin
- Products
- Product categories
- Pages
- Posts
- Media
- Header and footer
- Persian frontend
- Contact or inquiry form
- SEO metadata
- Sitemap
- Deployment
- Backups

P1, implement after P0:

- Projects
- Customers
- Draft preview polish
- Related content
- Structured data
- Redirect management

P2, only if time remains:

- Complete English frontend
- Advanced mega menu
- Additional block types
- Search
- Extra visual effects

## Agent execution protocol

For every task:

1. Ask the agent to read AGENTS.md and the relevant section of ARCHITECTURE.md.
2. Give one task only.
3. Name reference files from the official template.
4. Define allowed files or directories.
5. Define acceptance criteria.
6. Require tests and command output.
7. Review git diff before accepting.
8. Commit before starting the next task.

Do not give the agent an entire day's work in one prompt.

## Day 1: Foundation and working vertical slice

### Goal

Start from the official template, connect PostgreSQL, establish boundaries, and render one CMS-managed Persian page.

### Task 1.1: Create the project from the official website template

Actions:

- Generate the application from the current official Payload Website Template.
- Use pnpm.
- Confirm the versions in package.json.
- Start the development application without unnecessary modifications.
- Create the initial admin user.
- Record relevant commands in docs/decisions.

Acceptance:

- Development server starts.
- Public template page loads.
- Admin route loads.
- The initial administrator can sign in.
- The repository is committed before restructuring.

### Task 1.2: Configure PostgreSQL

Actions:

- Use the official Payload PostgreSQL adapter.
- Add a local PostgreSQL service through Docker Compose.
- Add safe variables to .env.example.
- Keep real credentials out of the repository.
- Verify Payload can create and read a document.

Acceptance:

- PostgreSQL starts with Docker Compose.
- The application connects successfully.
- Admin login persists after restart.
- No MongoDB adapter or unused MongoDB dependency remains.
- Typecheck and lint pass.

### Task 1.3: Establish source boundaries

Actions:

- Create src/cms, src/lib/queries, and frontend component directories.
- Move Payload configuration files only when the current template allows it cleanly.
- Preserve generated Payload route groups.
- Update imports.
- Add AGENTS.md and ARCHITECTURE.md to the repository.

Acceptance:

- Public site and admin still work.
- No circular import is introduced.
- CMS code does not import public UI.
- Routes do not query Payload directly after the query layer is introduced.
- Typecheck passes.

### Task 1.4: Configure Persian localization and layout

Actions:

- Configure fa as the primary locale.
- Configure en only if localization is in the approved launch scope.
- Add a local Persian font with next/font/local.
- Set lang and dir from the route locale.
- Add small dictionary files for static UI labels.
- Use logical layout properties.

Acceptance:

- Persian route renders with lang fa and dir rtl.
- No external font request occurs.
- A 360px viewport has no horizontal overflow.
- Static labels come from the dictionary.

### Task 1.5: First vertical slice

Actions:

- Query one Payload-managed page through src/lib/queries.
- Render it as a Server Component.
- Add generateMetadata.
- Confirm published versus draft behavior.

Acceptance:

- A published page is visible anonymously.
- A draft is not visible anonymously.
- The page's title and description appear in initial HTML.
- No useEffect is used to fetch page content.
- An integration test verifies visibility.

### End-of-day gate

Run:

    pnpm lint
    pnpm tsc --noEmit
    pnpm generate:types
    pnpm test:int

Manual checks:

- Public page
- Admin login
- PostgreSQL persistence
- Persian typography
- Mobile width

Tag the repository:

    day-1

## Day 2: Domain model, roles, and admin workflow

### Goal

Create the product-focused data model and enforce permissions.

### Task 2.1: Product categories

Actions:

- Add Product Categories based on the official category patterns.
- Include localized title, slug, description, image, optional parent, SEO fields, and order.
- Keep hierarchy shallow.
- Add access control.

Acceptance:

- Admin can create parent and child categories.
- Public users can read published categories only.
- Generated types are current.
- Query integration test passes.

### Task 2.2: Products

Actions:

- Add the Products collection using the official Posts collection as the structural reference.
- Include content, specifications, gallery, relationships, SEO, drafts, and publication data.
- Add default population rules.
- Add revalidation hooks.
- Add access rules.

Acceptance:

- Editor can create and publish a product.
- Author can create a draft but cannot publish.
- Anonymous user can read a published product.
- Anonymous user cannot read a draft.
- Specifications are structured fields, not raw HTML.
- Generated types and integration tests pass.

### Task 2.3: Projects and customers

Actions:

- Create lightweight Projects and Customers collections.
- Add only launch-required fields.
- Relate projects to customers and products where useful.
- Add publication controls to public projects.

Acceptance:

- Admin can create a customer and project.
- A public project query returns only published records.
- Customer data does not fabricate endorsement claims.

### Task 2.4: Users and role enforcement

Actions:

- Add admin, editor, and author roles.
- Implement reusable access functions in src/cms/access.
- Enforce permissions at collection level.
- Protect users, globals, and form submissions.

Acceptance:

- Author publication attempt fails.
- Editor cannot grant admin role.
- Anonymous access to users and submissions fails.
- Access-control integration tests pass.

### Task 2.5: Site Settings global

Actions:

- Add organization name, contact details, address, logo, default social image, canonical origin, and inquiry recipients.
- Limit updates to admins.
- Create a typed query helper.

Acceptance:

- Admin can update settings.
- Public frontend can read approved public settings.
- Private notification settings are not serialized to client components.

### End-of-day gate

- All CMS collections load in admin.
- No permission depends only on hidden admin controls.
- Types regenerate without manual edits.
- Integration tests for products and roles pass.

Tag:

    day-2

## Day 3: Product frontend and shared layout

### Goal

Finish the primary product journey from navigation to detail page.

### Task 3.1: Product queries

Implement:

- getProductBySlug
- getProductStaticParams
- getProductsByCategory
- getProductCategories
- getProductsIndexData

Requirements:

- Typed responses
- Explicit locale
- Public and preview modes separated
- Minimal field selection where practical
- Predictable depth

Acceptance:

- Query tests cover published and draft records.
- Missing products return null.
- Incorrect locale does not leak unintended draft data.

### Task 3.2: Product detail route

Actions:

- Build localized category and product route.
- Use Server Components.
- Add static parameters.
- Add metadata.
- Render notFound correctly.
- Support draft preview using the official pattern.

Visible sections:

- Breadcrumbs
- Product title and excerpt
- Hero image
- Main content
- Specifications
- Gallery
- Applications
- Related products or articles
- Inquiry action

Acceptance:

- Initial HTML contains H1 and product copy.
- Draft preview works for authorized editors.
- Anonymous draft URL returns not found.
- Mobile layout has no horizontal overflow.
- End-to-end smoke test passes.

### Task 3.3: Product indexes

Actions:

- Build products index.
- Build product category page.
- Add a simple responsive card grid.
- Add empty-state handling.
- Add pagination only if the launch data requires it.

Acceptance:

- Category route has a unique H1 and metadata.
- Product cards use server-rendered links and optimized images.
- Empty category does not crash.
- End-to-end smoke test passes.

### Task 3.4: Header and footer

Actions:

- Query Header, Footer, and Site Settings globals.
- Build desktop and mobile navigation.
- Keep MobileNav as a small Client Component.
- Use accessible controls.
- Avoid a heavy menu dependency.

Acceptance:

- Keyboard can open and close mobile navigation.
- Escape closes the menu.
- Focus behavior is usable.
- Public contact information comes from Site Settings.
- Header and footer work at 360px.

### Task 3.5: Product revalidation

Actions:

- Revalidate product detail, category, index, sitemap tag, and affected old routes.
- Handle slug and category changes.
- Handle unpublish and delete.

Acceptance:

- Editing a product updates its page without a full rebuild.
- Changing a slug invalidates the previous path.
- Unpublishing removes the public page.
- Hook logic has integration coverage where practical.

### End-of-day gate

Run all checks and manually verify:

- Products index
- Category page
- Product detail
- Mobile navigation
- Product update
- Product unpublish

Tag:

    day-3

## Day 4: Articles, pages, and home page

### Goal

Complete the content engine and CMS-driven home page.

### Task 4.1: Posts and article detail

Actions:

- Adapt the official Posts implementation.
- Add related products and visible FAQ fields.
- Build localized article detail.
- Derive a table of contents from rendered headings.
- Add Article metadata and structured data.

Acceptance:

- Published article renders on the server.
- Table-of-contents links match heading IDs.
- FAQ structured data exists only when FAQ is visible.
- Related products link to canonical product routes.
- End-to-end test passes.

### Task 4.2: Blog index and categories

Actions:

- Build the blog index.
- Add category filtering through canonical category routes.
- Add pagination if needed.
- Do not build a client-only filtering application.

Acceptance:

- Index and category pages contain server-rendered article cards.
- Metadata is unique.
- Pagination links are crawlable.
- Empty results are handled.

### Task 4.3: Typed page blocks

Initial blocks:

- Hero
- Rich Content
- Media
- Call to Action
- Product Category Grid
- Post Archive
- FAQ
- Logo Cloud
- Organizational Units

Actions:

- Define Payload block schemas under src/cms/blocks.
- Build corresponding render components under src/components/blocks.
- Use an exhaustive RenderBlocks dispatcher.
- Keep block-specific queries in the query layer.

Acceptance:

- Unknown blocks fail safely during development.
- Every block is typed.
- No arbitrary raw JSON layout field is used.
- No block fetches data in a client-side effect.

### Task 4.4: Home page

Build the home page from managed blocks:

- Hero
- Product categories
- Organization or service units
- Selected products
- Supporting content
- Customer logos, only when supplied
- Recent articles
- Final inquiry action

Acceptance:

- Editors can change content without code.
- LCP image is configured intentionally.
- No autoplay slider exists.
- Home page initial HTML contains essential copy.
- Mobile smoke test passes.

### Task 4.5: Static managed pages

Actions:

- Add the localized catch-all or slug route for pages.
- Support about, customers, and service content.
- Avoid collisions with reserved application routes.

Acceptance:

- Reserved routes resolve before generic page slugs.
- Missing page returns 404.
- Metadata comes from the page.
- A page can be previewed before publication.

### End-of-day gate

Verify:

- Home page
- Article
- Blog index
- Managed about page
- Draft preview
- Block editing in admin

Tag:

    day-4

## Day 5: Projects, forms, redirects, and content workflow

### Goal

Complete conversion paths and operational content features.

### Task 5.1: Projects frontend

Actions:

- Build projects index.
- Build project detail route.
- Include customer, year, location, gallery, scope, and related products only when populated.
- Add metadata and breadcrumbs.

Acceptance:

- Published projects are visible.
- Draft projects remain private.
- Missing optional fields do not leave empty labels.
- Smoke test passes.

### Task 5.2: Inquiry form

Fields:

- Name
- Phone
- Email, optional
- Product, optional
- Message
- Locale
- Honeypot

Actions:

- Validate on server.
- Add input-length limits.
- Store valid submissions.
- Send a notification if SMTP is configured.
- Handle notification failure without losing the stored lead.
- Add rate limiting using an approved project-compatible approach.

Acceptance:

- Valid submission is stored.
- Invalid phone or oversized message is rejected.
- Honeypot submission is rejected or ignored.
- Duplicate rapid submissions are limited.
- No private error or credential reaches the browser.
- End-to-end test covers success and validation failure.

### Task 5.3: Contact page

Actions:

- Render contact data from Site Settings.
- Embed no heavy map by default.
- Use an external map link.
- Include the inquiry form.
- Add Organization and ContactPoint data only from real supplied facts.

Acceptance:

- Contact values are editable from admin.
- Phone and email links work.
- Page is usable without JavaScript except form enhancement.

### Task 5.4: Redirect management

Actions:

- Keep the official template's redirect pattern or plugin.
- Resolve redirects before returning 404.
- Support permanent and temporary redirects only if the selected implementation does so safely.
- Prevent redirect loops.

Acceptance:

- Admin can create a permanent redirect.
- Old path returns the expected redirect status.
- Redirect target is validated.
- End-to-end test passes.

### Task 5.5: Content workflow check

Test as each role:

- Admin
- Editor
- Author
- Anonymous visitor

Acceptance:

- Permissions match AGENTS.md.
- Preview is protected.
- Form submissions are private.
- User records are private.
- Author cannot publish.

### End-of-day gate

Run full integration and end-to-end suites.

Tag:

    day-5

## Day 6: SEO, performance, accessibility, and optional English

### Goal

Harden the site for indexing and real mobile usage.

### Task 6.1: Metadata and canonical URLs

Actions:

- Centralize metadata helpers.
- Generate title, description, canonical, social image, and locale data.
- Add language alternates only where real translations exist.
- Confirm metadata is in initial HTML.

Acceptance:

- Each core route has a unique title.
- Canonical URLs are absolute and correct.
- No draft or preview URL is canonical.
- No false alternate-language page is advertised.

### Task 6.2: Structured data

Implement:

- Organization
- WebSite
- BreadcrumbList
- Product
- Article
- FAQPage when visible

Acceptance:

- JSON is valid.
- Values come from CMS data.
- No fabricated rating, review, offer, award, or certification exists.
- Structured data matches visible content.

### Task 6.3: Sitemap and robots

Actions:

- Generate sitemap entries through the query layer.
- Include only published canonical content.
- Add last-modified values when reliable.
- Block private routes in robots.
- Reference the sitemap.

Acceptance:

- Sitemap XML is valid.
- Drafts and admin routes are absent.
- URLs use the production origin.
- Empty untranslated pages are absent.

### Task 6.4: Performance pass

Review:

- Client Components
- JavaScript bundle
- Image sizes
- LCP image
- Fonts
- Third-party scripts
- Layout shifts
- Unnecessary dependencies
- Query depth and over-fetching

Targets:

- LCP under 2.5 seconds in a representative mobile test
- CLS under 0.1
- INP under 200 milliseconds when measurable
- Lighthouse Performance at least 90 on key pages under controlled testing
- Lighthouse SEO 100 where technically appropriate

Acceptance:

- All images have correct sizes.
- Only the actual LCP image uses priority.
- No full page is converted to a Client Component.
- No unused carousel or animation package remains.

### Task 6.5: Accessibility pass

Check:

- Keyboard navigation
- Focus visibility
- Menu controls
- Form labels
- Error announcements
- Heading hierarchy
- Color contrast
- Image alternatives
- RTL behavior
- Reduced motion

Acceptance:

- Core flows are keyboard usable.
- Automated accessibility checks report no serious violation.
- Form errors are associated with inputs.
- Interactive elements have accessible names.

### Task 6.6: English, only if P0 is complete

Actions:

- Translate interface dictionaries.
- Verify LTR layout.
- Enter meaningful English content for selected pages.
- Add alternates for translated pairs only.

Acceptance:

- English pages do not display accidental Persian UI strings.
- Direction is LTR.
- Untranslated fallback pages are not indexed as English originals.
- P0 Persian quality remains unchanged.

### End-of-day gate

Save performance results and unresolved exceptions in documentation.

Tag:

    day-6

## Day 7: Seed content, production deployment, backup, and launch

### Goal

Deploy safely and prove the website can be operated after launch.

### Task 7.1: Production-safe seed

Create idempotent seed support for development and test environments.

Initial content target:

- Four product categories
- Six products
- Two articles
- One project
- Customer records only when real assets exist
- Home page
- About page
- Contact page
- Header
- Footer
- Site Settings

Rules:

- Never seed fabricated public claims.
- Production seed must not overwrite editor changes.
- Test seed must be deterministic.

Acceptance:

- Seed can run twice without uncontrolled duplicates.
- Required pages exist.
- Relationships resolve.
- Test suite can use deterministic records.

### Task 7.2: Production Docker build

Actions:

- Create or verify a multi-stage Dockerfile.
- Use the required Node runtime from the official template.
- Build with pnpm and lockfile integrity.
- Run as a non-root user when compatible.
- Add a health check.
- Persist media or configure object storage.

Acceptance:

- Clean production build succeeds.
- Container starts without development dependencies.
- Health check reports healthy.
- Restart does not lose database or media.

### Task 7.3: Migrations

Actions:

- Disable unsafe production schema pushing.
- Create and commit migrations.
- Test migrations against a clean database.
- Document deployment order.

Recommended order:

1. Back up.
2. Run migrations.
3. Start new application version.
4. Perform health check.
5. Smoke-test core pages.
6. Roll back application if health checks fail.

Acceptance:

- Fresh database migrates successfully.
- Existing test database upgrades successfully.
- Migration failure stops deployment.

### Task 7.4: Reverse proxy and HTTPS

Actions:

- Configure the selected reverse proxy.
- Enable HTTPS.
- Forward trusted headers correctly.
- Set upload limits intentionally.
- Add compression.
- Rate-limit sensitive public and admin routes where appropriate.

Acceptance:

- HTTP redirects to HTTPS.
- Canonical origin matches production.
- Secure cookies function.
- Client IP handling is documented.
- Admin and form routes are not left without basic protection.

### Task 7.5: Backups and restore

Database:

- Nightly PostgreSQL backup
- Retention policy
- Off-server or separate-volume copy

Media:

- Backup local media or use versioned object storage

Acceptance:

- At least one backup is created.
- A restore is tested in a non-production environment.
- The procedure and required commands are documented.
- Backup failure can be detected.

### Task 7.6: Final test suite

Run:

    pnpm lint
    pnpm tsc --noEmit
    pnpm generate:types
    pnpm test:int
    pnpm test:e2e
    pnpm build

Confirm:

- No unexpected generated-type diff
- No high-severity unresolved production dependency issue
- No secret in repository
- No broken internal navigation
- No draft indexed
- No temporary test content visible

### Task 7.7: Launch checklist

Before DNS or release:

- Production origin configured
- HTTPS valid
- Admin user secured
- Canonicals verified
- Sitemap valid
- robots valid
- Form recipient verified
- Backups running
- Restore tested
- 404 page verified
- Redirects verified
- Home page checked at 360px
- Product page checked at 360px
- Inquiry form tested from production
- Database migration recorded
- Rollback procedure available

After release:

- Submit sitemap to the configured search console.
- Inspect core URLs.
- Monitor application logs.
- Monitor form submissions.
- Check 404 and server-error rates.
- Avoid large feature changes during the initial monitoring window.

Tag:

    v0.1.0

## Per-task prompt template

Use the following structure for every coding-agent task:

    Task: [short task name]

    Read:
    - AGENTS.md
    - Relevant section of ARCHITECTURE.md
    - Relevant official-template files

    Goal:
    [One concrete outcome]

    Implement:
    1. [Specific change]
    2. [Specific change]
    3. [Specific change]

    Allowed scope:
    - [Directories or files the agent may change]

    Do not:
    - Add unrelated dependencies
    - Refactor unrelated code
    - Edit generated types manually
    - Move page rendering to the client

    Acceptance criteria:
    - [Observable behavior]
    - [Security or access behavior]
    - [Test requirement]

    Validation:
    - Run lint
    - Run typecheck
    - Regenerate Payload types if needed
    - Run relevant integration tests
    - Run relevant end-to-end tests

    Report:
    - Changed files
    - Commands and results
    - Dependencies
    - Remaining issues

## Example first task prompt

    Task: Create the project from the official Payload Website Template

    Read:
    - AGENTS.md
    - ARCHITECTURE.md sections 2 through 4
    - The current official Payload Website Template documentation

    Goal:
    Create a clean working repository before domain customization.

    Implement:
    1. Generate the current official website template with pnpm.
    2. Confirm public and admin routes work.
    3. Record exact installed versions and start commands.
    4. Add the three documentation files to the repository.

    Allowed scope:
    - Generated project files
    - Root documentation
    - docs/decisions

    Do not:
    - Add product collections yet
    - Restyle the template
    - Add WordPress code
    - Upgrade packages beyond template defaults
    - Restructure generated Payload route groups

    Acceptance criteria:
    - Development server starts.
    - Public route responds.
    - Admin route allows creation of the first user.
    - Lint and typecheck pass.
    - Initial repository commit exists.

    Report:
    - Template command used
    - Installed versions
    - Changed files
    - Validation results
    - Known issues

## Schedule risk rules

If the project is behind schedule:

1. Keep Persian and postpone English.
2. Keep six products and postpone bulk content.
3. Keep a static accessible grid and postpone sliders.
4. Keep simple header navigation and postpone mega-menu polish.
5. Keep core structured data and postpone optional schema types.
6. Keep local persistent media with backup and postpone object-storage migration.
7. Never remove access control, backups, migrations, form validation, or canonical metadata to save time.

## Final delivery contents

The week-one delivery must include:

- Source repository
- AGENTS.md
- ARCHITECTURE.md
- ROADMAP-7-DAYS.md
- .env.example
- Database migrations
- Seed support
- Docker configuration
- Test suite
- Backup and restore instructions
- Deployment instructions
- Admin credentials transferred securely
- List of deferred P1 and P2 items

The delivery must not include:

- Production secrets
- WordPress files
- Copied copyrighted content from the reference website
- Fabricated testimonials or credentials
- Unused experimental dependencies
