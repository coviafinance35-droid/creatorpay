# BagsFM Integration Guide

This document describes the BagsFM integration added to CreatorPay, including TikTok creator fee claims, trending token display, and bot token distribution.

## Features

### 1. Top 5 Trending Tokens
- Fetches top 5 trending tokens from BagsFM API
- Displays trending score, 24h volume, and USD price
- Shows default tokens if API is unavailable

### 2. TikTok Creator Fee Claim Flow
- Creators can claim TikTok platform fees
- Specify TikTok handle and claim amount
- System returns unique claim ID for tracking
- Claim status: PENDING → APPROVED → CLAIMED

### 3. Bot Token Distributor
- Distribute tokens to multiple recipients
- Specify number of tokens and recipient count
- Tracks distribution status
- Supports bulk distribution to community members

## Setup

### Environment Variables

Add the following to your `.env` file:

```env
# BagsFM API Configuration
BAGSFM_API_KEY=your_bagsfm_api_key_here
BAGSFM_API_BASE=https://api.bagsfm.com

# Rust Network Configuration (Optional)
RUST_PORT=3002
RUST_LOG=info
```

### Rust Network Layer

The minimal Rust network component runs independently as a microservice:

```bash
cd rust
cargo build --release
cargo run
```

The Rust server will start on port 3002 (configurable via `RUST_PORT`).

### Database Migration

New tables are automatically created:
- `tiktokFeeClaims` - Stores TikTok creator fee claims
- `botTokenDistributions` - Tracks token distributions

Run migrations:
```bash
pnpm db:push
```

## API Endpoints

### TRPC Routes

All endpoints available through the standard TRPC client at `/trpc/bagsfm/*`

#### Get Top 5 Trending Tokens
```typescript
trpc.bagsfm.getTop5TrendingTokens.useQuery()
```

Response:
```json
{
  "success": true,
  "tokens": [
    {
      "id": "token_usdt",
      "symbol": "USDT",
      "name": "Tether USD",
      "contractAddress": "0x...",
      "chainId": 1,
      "trendingScore": 100,
      "volume24h": "50000000000",
      "priceUsd": "1.00"
    }
  ]
}
```

#### Create TikTok Fee Claim
```typescript
trpc.bagsfm.claimTikTokFee.useMutation({
  creatorId: 1,
  tiktokHandle: "@creator_handle",
  amount: "100.00"
})
```

Response:
```json
{
  "success": true,
  "claimId": "uuid",
  "status": "PENDING"
}
```

#### Get Claim Status
```typescript
trpc.bagsfm.getFeeClaimStatus.useQuery({
  claimId: "uuid"
})
```

#### Distribute Bot Tokens
```typescript
trpc.bagsfm.distributeBotTokens.useMutation({
  creatorId: 1,
  tokensToDistribute: "1000",
  recipientCount: 100
})
```

Response:
```json
{
  "success": true,
  "distributionId": "uuid",
  "status": "PENDING"
}
```

#### Get Distribution Status
```typescript
trpc.bagsfm.getDistributionStatus.useQuery({
  distributionId: "uuid"
})
```

## Rust Network Layer

### Architecture

The minimal Rust component provides:
- In-memory claim and distribution storage
- Network message broadcasting capabilities
- Health check endpoint
- Distributed processing coordination

### Endpoints

- `GET /health` - Health check
- `POST /claims` - Create TikTok fee claim
- `GET /claims/:claim_id` - Get claim status
- `POST /distribute` - Initiate token distribution
- `GET /distribute/:distribution_id` - Get distribution status

### Node Communication

The Rust layer implements a simple peer-to-peer network for claim and distribution processing:

```rust
// Example: Broadcasting a claim
let message = network.broadcast_claim("claim_id_123");
// Message includes: claim_id, node_id, timestamp
```

## Integration Flow

### TikTok Creator Fee Claim Flow

1. Creator navigates to `/bagsfm/:username`
2. Enters TikTok handle and fee amount
3. System creates claim via BagsFM API
4. Claim stored in database and Rust network
5. Network broadcasts claim to peers
6. Status updates: PENDING → APPROVED → CLAIMED

### Bot Token Distribution Flow

1. Creator specifies tokens to distribute and recipient count
2. System initiates distribution via BagsFM API
3. Rust network coordinates with peer nodes
4. Tokens distributed to recipients
5. Distribution tracked in database
6. Status updates: PENDING → IN_PROGRESS → COMPLETED

## Error Handling

The integration gracefully handles:
- API unavailability (returns default tokens)
- Network timeouts (returns error response)
- Invalid inputs (validation on client and server)
- Database errors (logged and returned to client)

## Testing

### Client Testing
```bash
# Navigate to creator dashboard
/bagsfm/demo

# Test trending tokens display
# Test claim creation with valid TikTok handle
# Test distribution with valid recipient count
```

### Rust Network Testing
```bash
# Start Rust server
cd rust && cargo run

# Test health check
curl http://localhost:3002/health

# Test claim creation
curl -X POST http://localhost:3002/claims \
  -H "Content-Type: application/json" \
  -d '{
    "creator_id": 1,
    "tiktok_handle": "@test",
    "amount": "100"
  }'
```

## Monitoring

Monitor the integration through:
- Database queries for claim and distribution records
- BagsFM API response times
- Rust network node status and heartbeats
- Error logs for failed operations

## Troubleshooting

### Claims Not Creating
- Verify `BAGSFM_API_KEY` is set correctly
- Check BagsFM API endpoint is accessible
- Review server logs for API errors

### Distribution Failures
- Ensure recipient count is reasonable
- Verify token amounts are valid
- Check Rust network is running (if enabled)
- Review database for transaction records

### Rust Network Issues
- Verify `RUST_PORT` is accessible
- Check Rust binary compiled successfully
- Review network connectivity between nodes
- Inspect logs for peer communication errors
