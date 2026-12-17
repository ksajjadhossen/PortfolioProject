This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Local portfolio admin

Run these commands from the project root in PowerShell.

```powershell
pnpm.cmd install
pnpm.cmd dev
```

Open [the portfolio](http://localhost:3000) or [the admin dashboard](http://localhost:3000/admin). In development, sign in with `admin123` when `ADMIN_SECRET` is unset. The development command listens on loopback by default.

The public site includes a filterable project gallery at `/projects`, individual project pages, and engineering notes at `/notes`. Submissions from the contact form are saved to the **Contact inbox** in `/admin`. Use the inbox reply link to respond from your mail app. Inbox records are stored in the Git-ignored `data/inquiries.json` file.

Use **Website settings** in `/admin` to edit the logo, bio, skills, navigation, contact links, and theme. **Portfolio photo** updates the portrait. **Homepage layout** controls section visibility and order, plus the highlights below the introduction. Use **Projects** to add, edit, or delete projects and choose which ones appear in Selected Work. Services, experience, and notes have dedicated editors. The default main button opens the contact form. Set its destination to a scheduling URL to link it to a calendar.

Image fields preview the current image, a typed URL or a selected file. Uploaded PNG, JPEG, and WebP images up to 2 MB are saved under `data/media`. Include that directory when backing up the portfolio data.

The app serves default content until the first write creates `data/portfolio.json`. Admin edits, encrypted goals, salted PIN hashes, and authentication attempt counts are saved there. The vault starts with PIN `1234`. Change it in **Future goals vault → Change unlock PIN** before adding private goals.

In development, the first encrypted goal save creates a random key in `data/.vault-key` if `VAULT_ENCRYPTION_KEY` is unset. Keep that file with your portfolio data so the goals remain readable after a restart. Both files are ignored by Git. An explicit key must be 64 hexadecimal characters. If you later set it for an existing vault, use the same key that originally encrypted the goals.

For production, set `ADMIN_SECRET` and use a persistent, writable directory on the Next.js host. The default is `data/` in the project. Set `PORTFOLIO_DATA_DIR` to an absolute path to use a mounted volume. Set `VAULT_ENCRYPTION_KEY` to enable the private goals editor. The [Prisma schema](prisma/schema.prisma) remains available for a future switch to PostgreSQL.

The public site self-hosts DM Sans, Syne, and Instrument Serif with [`next/font/local`](https://nextjs.org/docs/app/api-reference/components/font#local-fonts).

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

Persistent admin edits require a long-running Node.js host with a writable volume or a shared storage adapter. A Vercel serverless deployment cannot persist edits and uploads through this filesystem store.
