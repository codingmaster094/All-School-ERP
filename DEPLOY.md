# Deployment Guide (Vercel + MongoDB Atlas)

## 1. Environment Variables
Set all variables from `.env.example` in Vercel Project Settings -> Environment Variables:
- `MONGODB_URI` (MongoDB Atlas connection string)
- `JWT_SECRET` (strong random 32+ char secret)
- `SEED_ADMIN_PASSWORD` (for initial production seed only)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- `BLOB_READ_WRITE_TOKEN` (Vercel Blob private store)

## 2. Initial Production Seed
Run once from a secure machine against the production database:
```bash
npm run seed:prod
```
This creates only 1 School and 1 Admin (`ADM-1001`) with `mustChangePassword: true`.

## 3. Deploy to Vercel
1. Push repository to GitHub/GitLab.
2. Import project in Vercel (Framework: Next.js).
3. Configure Razorpay Webhook URL to `https://<your-domain>/api/payments/webhook` with event `payment.captured`.
4. Deploy.

## 4. Backup & Restore (MongoDB Atlas)
- **Automated**: Enable Atlas Continuous Cloud Backups / Scheduled Snapshots.
- **Manual Backup**:
  ```bash
  mongodump --uri="$MONGODB_URI" --out=./backup-$(date +%F)
  ```
- **Restore**:
  ```bash
  mongorestore --uri="$MONGODB_URI" --drop ./backup-YYYY-MM-DD
  ```

## 5. Rollback
- In Vercel Dashboard -> **Deployments**, select the previous stable deployment and click **Promote to Production**.
- If a schema/data change occurred, restore the corresponding MongoDB Atlas snapshot.
