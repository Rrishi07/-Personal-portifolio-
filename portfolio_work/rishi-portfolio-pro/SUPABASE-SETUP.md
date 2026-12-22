# Private owner dashboard setup (Supabase)

The portfolio remains publicly viewable. Project creation, editing, deletion and image uploads are restricted by Supabase Row Level Security to the owner account. The browser anon key is intended to be public; **never use a Supabase service-role key in the website**.

## 1. Create the Supabase project

1. Create a project at https://supabase.com/dashboard.
2. In Authentication -> Users, create the owner user with your private email and a strong password. Disable public sign-ups in Authentication settings so visitors cannot create accounts.
3. In Project Settings -> API, copy the Project URL and anon/public key.
4. Paste both into `js/supabase-config.js`.

## 2. Create the table and private write policies

Open SQL Editor in Supabase and run `supabase/schema.sql`.

## 3. Create image storage

The SQL creates a public-read bucket named `portfolio-media`. Anyone can view published image URLs; only the authenticated owner can upload, replace or delete files in their own UID folder. This is appropriate for public portfolio screenshots. Do not upload private documents or personal information.

## 4. Deploy

Commit and deploy the complete `rishi-portfolio-pro` folder (including `js/supabase-config.js`, `js/admin.js`, and `supabase/schema.sql`) to your static host. Open the site, choose **Owner sign in**, and use the owner account created in step 1. Once signed in, the Add project button appears. Visitors do not see project management controls.

## Add or edit projects

In owner mode, use **Add project**. Complete the title, subtitle and description; list technologies separated by commas; optionally add a GitHub URL; choose a cover image and multiple evidence images. Use Edit or Delete on an owner-managed project to maintain it. New projects and their image URLs are stored in Supabase, not in the source files.

## Security notes

- Supabase Row Level Security is the actual authorization boundary. Hiding controls in JavaScript is not treated as security.
- Public visitors can read project records and public image assets. Only the authenticated owner can insert, update or delete project rows.
- The website uses the Supabase anon key. Never paste a service-role key into frontend code or commit it to GitHub.
- Use a unique, strong password and enable multi-factor authentication on the Supabase owner account where available.


## Add profile settings (email, phone and photo)
If you are updating an existing Supabase project, run the additional SQL at the bottom of `supabase/schema.sql` (the section titled “Public profile settings”) in SQL Editor. This creates the owner-controlled settings row. After deploying the updated portfolio, sign in and choose **Profile settings** in Owner mode to change the public email, phone/WhatsApp number and RK brand-mark photo.

## Full-page content editor (v15)
After replacing the website files with v15, open Supabase SQL Editor and run `supabase/page-editor-migration.sql` once. This creates the `portfolio_content` table with public read access and authenticated owner-only writes. Sign in to the portfolio and use **Edit all page content** in the owner dashboard. You can click text to edit it directly, click an image to upload a replacement, then choose **Save page changes**. The editor persists page text, image URLs and link destinations. Cancel restores the last saved version. Existing project cards still use the dedicated Add/Edit/Delete project workflow.


## Certificate upload portal (v16)
1. In Supabase SQL Editor, run `supabase/certificate-portal-migration.sql`.
2. Sign in to the portfolio as the owner.
3. Open **Manage certificates** in the owner toolbar.
4. Enter the certificate name, issuer and date, then choose a PDF or image file and save.
5. Uploaded certificates appear in the public Certificates area. Only the authenticated owner can add, edit or delete them.

The existing Profile Settings portal also lets the owner upload a profile photo (JPG, PNG or WebP).
