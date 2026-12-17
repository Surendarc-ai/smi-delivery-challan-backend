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

Lambda runs in a VPC and exits through a fixed NAT IP. In Atlas → **Network Access**, allow only:

| IP | Comment |
|----|---------|
| `13.207.211.59/32` | Lambda NAT (from stack output `NatEip`) |
| Your laptop public IP `/32` | Local `npm run dev` (current example: `183.82.31.156/32`) |

Then **delete** `0.0.0.0/0`. After deploy, confirm NAT IP with:

```bash
aws cloudformation describe-stacks --stack-name smi-delivery-challan --region ap-south-1 \
  --query 'Stacks[0].Outputs[?OutputKey==`NatEip`].OutputValue' --output text
```

## API

- `POST /api/auth/register|login`
- `GET/POST/PUT/DELETE /api/customers`
- `GET/POST/PUT/DELETE /api/items`
- `GET/POST/PUT/DELETE /api/challans`
- `GET /api/challans/:id/pdf`
