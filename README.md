This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Supabase database design

The unapplied migration is [supabase/migrations/20261209190029_init.sql](./supabase/migrations/20261209190029_init.sql).
It targets Supabase Postgres with its existing `auth.users`, `auth.uid()`, `anon`, and
`authenticated` roles. It does not seed the prototype's personal or expense data,
connect the frontend, or send invitation emails.

- `weddings` stores the profile and a single immutable owner identity. Creation
  automatically adds the owner's family-member record (initially named `Owner`),
  six function plans, and seven optional-category tier choices. Rates, labels,
  area multipliers, and benchmark ranges remain application reference data.
- `wedding_members` links family names and relations to authenticated users.
  Derive the UI role by comparing `user_id` to `weddings.owner_user_id`; only active
  contributors have access. All seven tables have RLS, and anonymous users have
  no access. Column grants prevent changing ownership, wedding IDs, or membership
  state through ordinary client updates.
- Only owners insert/read/delete `wedding_invitations`. Store email addresses
  lowercase and trimmed, deliver the generated invitation ID through a trusted
  email flow, and have the recipient call `accept_wedding_invitation` with
  `p_invitation_id`. Acceptance requires a matching, verified email from
  `auth.users`; unused invitations expire after seven days by default.
  Delete pending invitations to cancel; delete/recreate to resend or re-invite.
  `revoke_wedding_contributor(p_wedding_id, p_member_id)` removes access without
  deleting payer history. A fresh accepted invitation can reactivate that member.
- Owners and accepted contributors can edit draft plans and expenses. Only owners
  can insert a `wedding_budgets` approval snapshot or delete it to unlock. Approval
  requires at least one selected function with positive guest counts, freezes
  function/tier/area edits, and records the authenticated approver and timestamp.
  Submit all nine category amounts from `computeEstimate`; the database computes
  their total. Expense entry remains available while approved.
- `expenses` stores exact INR amounts, cumulative paid amounts, an optional date,
  and a same-wedding member as payer. Map frontend `date` to `wedding_date`,
  `category` to `category_id`, `functionId` to `function_id`, and `paidBy` to
  `paid_by`; map empty payment dates to SQL `NULL`. UUIDs replace dummy IDs.
  `general` represents Overall. Balances, category totals, and insights remain
  derived rather than duplicated. Receipts are not implemented in the prototype
  and are intentionally outside this migration.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
