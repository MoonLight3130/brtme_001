# BR Technology Website

React + TypeScript + Vite conversion of the exact BR Technology website build. The design, copy, section order, CSS and animations are preserved from the exported static site; the markup is split into components and the original interaction script is ported to a TypeScript hook.

The contact form sends enquiries directly from the browser with **EmailJS** to **info@brtme.com**. No backend server is required.

## EmailJS setup

1. Create/sign in to an EmailJS account at <https://www.emailjs.com/>.
2. In **Email Services**, connect the mailbox/service that should deliver enquiries to `info@brtme.com` (for example the client's Google Workspace or Microsoft 365 mailbox, or another supported email service). Copy the **Service ID**.
3. In **Email Templates**, create a template and copy the **Template ID**. Configure it as:
   - **To Email:** `{{to_email}}` (the form always sends `info@brtme.com`), or fix it to `info@brtme.com` in the template.
   - **Reply To:** `{{reply_to}}`
   - **From Name:** `{{from_name}}` (optional)
   - **Subject:** `{{subject}}`
   - **Body:** include the variables below, for example:

     ```text
     New project enquiry from the BR Technology website

     Name: {{from_name}}
     Business email: {{from_email}}
     Company: {{company}}
     Service needed: {{service}}

     About the project:
     {{message}}

     Submitted: {{time}}
     ```

4. In **Account → General** (or the account/API keys area), copy the **Public Key**.
5. Copy `.env.example` to `.env` and fill in:

   ```bash
   VITE_EMAILJS_SERVICE_ID=your_emailjs_service_id
   VITE_EMAILJS_TEMPLATE_ID=your_emailjs_template_id
   VITE_EMAILJS_PUBLIC_KEY=your_emailjs_public_key
   ```

6. In EmailJS security settings, restrict usage to the production domain (and `localhost` while testing) if your plan/settings allow allowed domains/origins. Review EmailJS quota and spam-protection options for your plan; the form also includes a hidden honeypot field.

Template variables sent by the form: `to_email`, `reply_to`, `from_name`, `from_email`, `company`, `service`, `message`, `subject`, plus aliases `name`, `email`, `title` and `time`.

If the EmailJS environment variables are missing or sending fails, the form does **not** pretend the enquiry was sent. It shows a copyable summary and a `mailto:info@brtme.com` fallback button.

> Note: Vite `VITE_*` values are embedded in the frontend bundle. The EmailJS Public Key is designed for browser use, but you should still use EmailJS domain/security restrictions and monitor quota/abuse.

## Run locally

```bash
npm install
cp .env.example .env   # then fill in the EmailJS values
npm run dev
```

Then open the local URL shown by Vite (usually `http://localhost:5173`). Restart Vite after changing `.env`.

## Production build

```bash
npm run build
npm run preview
```

Set the same `VITE_EMAILJS_*` variables in your hosting provider before building/deploying.

## Structure

```text
index.html
.env.example
public/
  favicon.svg
src/
  main.tsx
  App.tsx
  index.css
  components/
    Header.tsx
    Hero.tsx
    Marquee.tsx
    About.tsx
    Services.tsx
    Process.tsx
    Projects.tsx
    Sectors.tsx
    Partners.tsx
    SplitCta.tsx
    Contact.tsx
    Footer.tsx
  hooks/
    useSiteInteractions.ts
  assets/
    images/
      image-01.ts … image-16.ts
      index.ts
```

## Notes

- `src/index.css` is the exact stylesheet from the exported website. Tailwind is intentionally not used, so no CSS preflight changes the approved design.
- Images are TypeScript data-URI modules under `src/assets/images/`. This keeps the exact exported images versionable as text files without binary assets.
- Interactions — split-headline animation, header morph, hero parallax, full-screen menu, scroll reveals, active navigation, expanding service panels, count-up stats, tilt, service preselection and the EmailJS enquiry form — live in `src/hooks/useSiteInteractions.ts`.
- Contact: info@brtme.com · +971 50 550 3091 · www.brtme.com
