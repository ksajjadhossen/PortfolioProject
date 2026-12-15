This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Local portfolio admin

Run these commands from the project root in PowerShell.

```powershell
pnpm.cmd install
pnpm.cmd dev
```

Open [the portfolio](http://localhost:3000) or [the admin dashboard](http://localhost:3000/admin). In development, sign in with `admin123` when `ADMIN_SECRET` is unset. The development command listens on loopback by default.

The public site includes a filterable project gallery at `/projects`, individual project pages, and engineering notes at `/notes`. Submissions from the contact form are saved to the **Contact inbox** in `/admin`. Use the inbox reply link to respond from your mail app. Inbox records are stored in the Git-ignored `data/inquiries.json` file.

Use **Website settings** in `/admin` to edit the brand, portrait, navigation, page text, contact details, and theme. **Homepage layout** controls section visibility and order, plus the highlights below the introduction. Services, notes, project covers and case study highlights have dedicated editors. For an actual meeting scheduler, set the homepage's main button destination to your scheduling URL. The default button opens the contact form.

Uploaded PNG, JPEG, and WebP images up to 2 MB are saved under `data/media`. Include that directory when backing up the portfolio data.

The app creates `data/portfolio.json` from the existing portfolio content on first use. Admin edits, encrypted goals, salted PIN hashes, and authentication attempt counts are saved there. The vault starts with PIN `1234`. Change it in **Future goals vault → Change unlock PIN** before adding private goals.

In development, the first encrypted goal save creates a random key in `data/.vault-key` if `VAULT_ENCRYPTION_KEY` is unset. Keep that file with your portfolio data so the goals remain readable after a restart. Both files are ignored by Git. An explicit key must be 64 hexadecimal characters. If you later set it for an existing vault, use the same key that originally encrypted the goals.

For a production build, set `ADMIN_SECRET` and `VAULT_ENCRYPTION_KEY` in the environment or `.env` and use a persistent writable `data` directory. The [Prisma schema](prisma/schema.prisma) remains available for a future switch to PostgreSQL.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
