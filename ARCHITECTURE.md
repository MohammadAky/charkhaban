# ARCHITECTURE.md

## 1. Purpose

This document defines the architecture for a bilingual, content-managed corporate and product website.

The application must be:

- SEO-first
- Fast on mobile connections
- Easy for non-technical administrators to update
- Maintainable by a JavaScript and React developer
- Ready for products, articles, projects, inquiries, and future expansion
- Deployable without WordPress

The project uses the current official Payload Website Template as its starting point rather than recreating CMS, preview, drafts, redirects, and SEO infrastructure from scratch.

## 2. Architecture summary

The system is a modular monolith.

Next.js and Payload CMS run in one repository and one application deployment. PostgreSQL stores structured content. Uploaded media may initially use persistent local storage and later move to an S3-compatible object store.

The public website and CMS are separated at the source-code level:

- Payload owns content modeling, permissions, drafts, media, admin UI, and publishing hooks.
- Next.js owns public routes, server rendering, metadata, structured data, and presentation.
- The query layer is the only public-frontend gateway to Payload data.
- PostgreSQL is never accessed directly by frontend code.

This approach avoids the operational cost of two independent applications while keeping clear engineering boundaries.

## 3. Official references

Primary implementation reference:

    https://github.com/payloadcms/payload/tree/main/templates/website

Framework documentation:

    https://payloadcms.com/docs
    https://nextjs.org/docs

Rules:

- Inspect the installed template before implementing a feature.
- Follow patterns already used in the official template.
- Adapt the patterns to the product domain.
- Do not copy version-specific code from old tutorials.
- package.json and the lockfile define the project's actual versions.

## 4. Repository structure

    project/
    ├── AGENTS.md
    ├── ARCHITECTURE.md
    ├── ROADMAP-7-DAYS.md
    ├── docs/
    │   ├── domain.md
    │   ├── routes.md
    │   └── decisions/
    ├── public/
    │   └── fonts/
    ├── src/
    │   ├── app/
    │   │   ├── (payload)/
    │   │   └── (frontend)/
    │   │       ├── [locale]/
    │   │       ├── sitemap.ts
    │   │       └── robots.ts
    │   ├── cms/
    │   │   ├── access/
    │   │   ├── admin/
    │   │   ├── blocks/
    │   │   ├── collections/
    │   │   ├── fields/
    │   │   ├── globals/
    │   │   ├── hooks/
    │   │   ├── plugins/
    │   │   └── seed/
    │   ├── components/
    │   │   ├── blocks/
    │   │   ├── blog/
    │   │   ├── layout/
    │   │   ├── product/
    │   │   ├── seo/
    │   │   └── ui/
    │   ├── lib/
    │   │   ├── i18n/
    │   │   ├── queries/
    │   │   ├── seo/
    │   │   └── utils/
    │   ├── payload.config.ts
    │   └── payload-types.ts
    ├── tests/
    │   ├── e2e/
    │   └── int/
    ├── Dockerfile
    └── docker-compose.yml

The exact Payload-generated route-group names may vary with the current official template. Preserve generated conventions when they differ from this diagram.

## 5. Application layers

### 5.1 CMS layer

Location:

    src/cms/

Responsibilities:

- Collection definitions
- Global definitions
- Field definitions
- Blocks
- Access control
- Publishing hooks
- Revalidation hooks
- CMS plugin configuration
- Admin-only UI extensions
- Seed operations

The CMS layer does not import the public component library.

### 5.2 Query layer

Location:

    src/lib/queries/

Responsibilities:

- Initialize or obtain Payload's Local API
- Query products, posts, pages, projects, categories, and globals
- Apply publication and locale rules
- Select only required fields
- Centralize depth and pagination behavior
- Provide typed return values
- Define cache tags where appropriate
- Keep route components independent of Payload query details

Example responsibilities:

    getProductBySlug
    getProductStaticParams
    getProductsByCategory
    getPostBySlug
    getPostStaticParams
    getPageBySlug
    getHeader
    getFooter
    getSiteSettings
    getSitemapEntries

The query layer must distinguish public requests from draft-preview requests.

### 5.3 Presentation layer

Locations:

    src/app/(frontend)/
    src/components/

Responsibilities:

- Route composition
- HTML structure
- Responsive UI
- Metadata
- Structured data
- Navigation
- Rendering typed CMS blocks
- Interactive leaf components

The presentation layer may not query the database or Payload directly.

## 6. Content model

### Users

Fields:

- name
- email
- role: admin, editor, author
- authentication fields
- optional profile fields

Rules:

- Only admins manage users and roles.
- Authors cannot publish.
- Public access is denied.

### Media

Fields:

- uploaded file
- localized alt
- localized caption
- focal point when supported
- generated dimensions and metadata

Rules:

- Alt is required.
- SVG upload must be restricted or sanitized.
- Public images are rendered through next/image where supported.

### Pages

Purpose:

Flexible managed pages such as home, about, customers, and services.

Fields:

- localized title
- slug
- localized layout blocks
- SEO fields
- publication status
- publication date

Supported initial blocks:

- Hero
- Rich Content
- Media
- Call to Action
- Product Category Grid
- Product Archive
- Post Archive
- FAQ
- Logo Cloud
- Organizational Units
- Contact Details

Do not build a completely unrestricted page builder in week one.

### Products

Fields:

- localized title
- slug
- product category relationship
- localized excerpt
- hero image
- localized rich content
- image gallery
- specifications array
- applications array
- related products
- related posts
- inquiry call to action
- SEO fields
- publication status
- publication date

Specifications contain:

- localized label
- localized value
- optional unit
- optional order

Avoid storing a specification table as HTML.

### Product Categories

Fields:

- localized title
- slug
- optional parent relationship
- localized description
- image
- SEO fields
- display order

The category tree should remain shallow during the initial release.

Recommended maximum depth: two category levels beneath the products index.

### Posts

Fields:

- localized title
- slug
- author
- post categories
- hero image
- localized excerpt
- localized rich content
- related posts
- related products
- visible FAQ array
- SEO fields
- publication status
- publication date

The table of contents is derived from visible article headings instead of being entered twice.

### Post Categories

Fields:

- localized title
- slug
- localized description
- optional parent
- SEO fields

### Projects

Fields:

- localized title
- slug
- optional customer relationship
- localized location
- year
- capacity or scope
- hero image
- gallery
- localized rich content
- related products
- SEO fields
- publication status

### Customers

Fields:

- name
- logo
- public website, optional
- display order
- publication control if required

Customer records must not imply endorsement beyond supplied facts.

### Form Submissions

Fields:

- form reference
- name
- phone
- email, optional
- product relationship, optional
- message
- locale
- submission time
- processing status
- server-captured technical metadata where legally appropriate

Form submissions are private and excluded from public APIs.

### Globals

Header:

- logo
- navigation entries
- product-menu configuration
- primary action

Footer:

- navigation groups
- contact summary
- legal links
- social links

Site Settings:

- localized organization name
- phone numbers
- email addresses
- physical address
- business hours
- organization logo
- default social image
- canonical site URL
- inquiry recipients

## 7. Public route model

Persian is the primary locale.

Recommended routes:

    /fa
    /fa/products
    /fa/products/[category]
    /fa/products/[category]/[slug]
    /fa/blog
    /fa/blog/category/[slug]
    /fa/blog/[slug]
    /fa/projects
    /fa/projects/[slug]
    /fa/contact
    /fa/[slug]

English equivalents:

    /en
    /en/products
    /en/products/[category]
    /en/products/[category]/[slug]
    /en/blog
    /en/blog/[slug]
    /en/projects
    /en/projects/[slug]
    /en/contact
    /en/[slug]

Locale strategy must be finalized before content entry.

Do not generate empty English pages merely to create route parity. A page should be indexable in a locale only when meaningful translated content exists.

## 8. Rendering strategy

### Static generation

Use static generation for:

- Published pages
- Product detail pages
- Product categories
- Blog posts
- Blog categories
- Project detail pages
- Project indexes

Use generateStaticParams to prebuild known published routes.

### Incremental revalidation

CMS hooks revalidate affected routes after content changes.

A product update may affect:

- Product detail route
- Product category route
- Products index
- Home-page product section
- Related-content pages
- Sitemap cache

A slug or category change requires invalidating both old and new URLs.

### Dynamic rendering

Use dynamic rendering only where request-specific data requires it, such as:

- Draft preview
- Authenticated admin
- Truly request-specific operations

Do not make the entire public website dynamic for convenience.

### Client rendering

Use browser-side rendering only for interaction.

Initial content must be present in server-rendered HTML.

## 9. Draft preview

Editors require a secure preview flow.

The preview flow must:

1. Verify a signed preview request.
2. Enable Next.js draft mode.
3. Resolve the requested document.
4. Render unpublished content only for the authorized preview session.
5. Avoid exposing draft content to anonymous users.
6. Provide an exit-preview action.

Use the current official Payload template's preview mechanism.

Do not create a second preview implementation.

## 10. Revalidation model

Each public collection receives dedicated revalidation hooks.

Hooks must account for:

- Create
- Update
- Publish
- Unpublish
- Slug change
- Category change
- Delete
- Localization changes

Suggested cache tags:

- products
- product-categories
- posts
- post-categories
- projects
- navigation
- site-settings
- sitemap

Prefer specific path invalidation for document routes and tags for shared lists.

Avoid revalidating the entire site after every edit.

## 11. SEO architecture

### Metadata

Each public route generates metadata on the server.

Priority order:

1. Explicit CMS SEO title and description
2. Document title and excerpt
3. Site-level defaults

Canonical URLs use the configured site origin and canonical route.

### Alternate languages

When both translations exist, generate reciprocal language alternates:

- fa-IR
- en
- x-default, if a deliberate default route exists

Do not link an alternate to an untranslated fallback page.

### Structured data

Global layout:

- Organization
- WebSite

Product detail:

- Product without fabricated offers, ratings, or reviews
- BreadcrumbList

Article detail:

- Article
- BreadcrumbList
- FAQPage only when visible FAQ content exists

Project detail:

- BreadcrumbList
- Article or CreativeWork only when semantically appropriate

### Sitemap

The sitemap includes:

- Published pages
- Published products
- Published posts
- Published projects
- Category indexes intended for search

The sitemap excludes:

- Admin routes
- API routes
- Drafts
- Private records
- Search result pages
- Preview URLs
- Non-canonical duplicates
- Empty untranslated routes

## 12. Frontend design rules

The initial visual system must remain simple.

Use:

- One display type scale
- One body type scale
- One primary color
- Neutral background and text colors
- Consistent spacing tokens
- Consistent border radius
- One button system
- One card system

Avoid:

- Heavy page transitions
- Background video
- Autoplay sliders
- Multiple UI kits
- Large animation libraries
- Client-side page builders
- Different visual systems for each route

Persian typography must use a locally hosted Persian-compatible font through next/font/local.

## 13. Form architecture

Public inquiry forms submit to a server-controlled endpoint or Payload form workflow.

Processing sequence:

1. Parse request.
2. Validate schema.
3. Reject excessive input.
4. Apply rate limit.
5. Check honeypot or spam control.
6. Store submission.
7. Attempt notification.
8. Return a safe success response.

Notification failure must not silently delete a successfully stored lead.

Do not expose SMTP or database errors to users.

## 14. Security

Required controls:

- Payload secret supplied through environment variables
- Strong database credentials
- HTTPS in production
- Secure cookies
- Admin brute-force protection
- Role-based access control
- Private form submissions
- Input validation
- Restricted media uploads
- Dependency auditing
- Database backups
- Media backups
- No secrets in client bundles
- No secrets in repository history

Consider an IP or VPN restriction for the admin route when operationally practical.

## 15. Testing architecture

### Integration tests

Run against a dedicated test database.

Test:

- Anonymous access to published documents
- Anonymous denial for drafts
- Role permissions
- Query results
- Locale selection
- Slug uniqueness
- Form validation
- Revalidation hook decisions where testable

### End-to-end tests

Test public behavior in the browser:

- Home page
- Product index
- Product detail
- Article detail
- Project detail
- Contact form
- Mobile navigation
- Locale switch
- Redirect
- 404 page
- Draft preview

Use deterministic seed data for tests.

## 16. Deployment architecture

Initial production topology:

    Reverse proxy
        |
        v
    Next.js + Payload application
        |
        +---- PostgreSQL
        |
        +---- Persistent media storage

Preferred deployment characteristics:

- Docker-based build
- Multi-stage image
- Non-root runtime user
- Health check
- Persistent database
- Persistent media or object storage
- Migrations before application start
- Central logs
- Automated nightly backup
- Restore procedure tested before launch

Do not use a container's temporary filesystem as the only media store.

## 17. Environment variables

Expected categories:

- Application origin
- Payload secret
- PostgreSQL connection string
- Preview secret
- SMTP configuration
- Object-storage configuration, if used
- Analytics identifier, if used

Only explicitly public values may use a NEXT_PUBLIC prefix.

Provide .env.example with names and safe descriptions, never real values.

## 18. Architectural decisions

### ADR-001: Next.js instead of a client-only React SPA

Decision:

Use Next.js App Router with server-rendered public routes.

Reason:

The website depends on search visibility, metadata, fast first rendering, and content pages. A client-only SPA adds avoidable SEO and performance risk.

### ADR-002: Payload CMS instead of a custom admin panel

Decision:

Use Payload's generated admin UI and CMS capabilities.

Reason:

A custom dashboard would consume the one-week schedule while duplicating authentication, CRUD, media, roles, drafts, and publishing.

### ADR-003: Modular monolith instead of separate frontend and backend deployments

Decision:

Keep Next.js and Payload in one repository and deployment initially.

Reason:

This minimizes operations while source boundaries preserve maintainability.

### ADR-004: PostgreSQL as the primary database

Decision:

Use PostgreSQL through the official Payload adapter.

Reason:

It provides durable relational storage, migration support, strong hosting options, and predictable backup tooling.

### ADR-005: Local API for server-side queries

Decision:

Use Payload Local API through the dedicated query layer.

Reason:

The CMS and frontend run in the same application. Internal REST calls would add latency and duplicate authentication concerns.

### ADR-006: Limited block system

Decision:

Support a small set of typed layout blocks.

Reason:

A fully unrestricted visual page builder would increase complexity and weaken visual consistency.

### ADR-007: No WordPress compatibility

Decision:

Do not include WordPress, PHP themes, plugins, Gutenberg blocks, or WordPress migration assumptions in the initial architecture.

Reason:

The implementation team is working in JavaScript, React, Next.js, and Payload.

## 19. Initial launch scope

The seven-day release targets:

- Persian home page
- Products index
- Product category pages
- At least six product pages
- Blog index
- At least two article pages
- Projects index and one project
- About page
- Contact page
- Inquiry form
- Payload admin
- Roles and permissions
- Draft preview
- SEO metadata
- Sitemap and robots
- Production deployment
- Backups

English content is included only if translations are ready and core Persian acceptance criteria are already complete.

## 20. Out of scope for week one

- E-commerce checkout
- Online payment
- Customer accounts
- ERP integration
- Advanced full-text search
- Visual drag-and-drop design editor
- AI content generation
- Complex CRM automation
- Native mobile application
- Extensive animation
- More than two locales
- Recreating another website's copyrighted content or design
