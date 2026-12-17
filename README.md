# SMI Delivery Challan — Backend

Express + MongoDB API for SRI MEENAKSHI INDUSTRIES delivery challans.

## Setup

```bash
cp .env.example .env
# edit MONGODB_URI and JWT_SECRET
npm install
npm run dev
```

API runs on http://localhost:4000

## MongoDB Atlas network access

For now Atlas may use `0.0.0.0/0` (allow from anywhere) so Lambda can connect without a paid NAT Gateway.
Later, re-add VPC + NAT for a fixed allowlist IP if you want to tighten this.

## API

- `POST /api/auth/register|login`
- `GET/POST/PUT/DELETE /api/customers`
- `GET/POST/PUT/DELETE /api/items`
- `GET/POST/PUT/DELETE /api/challans`
- `GET /api/challans/:id/pdf`
