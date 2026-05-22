# CreatorPay Integrations Guide

This document describes the three major integrations implemented in CreatorPay: Privy Wallet, NOWPayments, and Cloudinary.

## 1. Privy Wallet Integration

**Location**: `client/src/lib/privy-utils.ts` and `client/src/pages/CreatorWallet.tsx`

### Setup

1. Sign up at https://privy.io and create an application
2. Get your `REACT_APP_PRIVY_APP_ID` from the Privy dashboard
3. Add to your `.env.local` file:
   ```
   REACT_APP_PRIVY_APP_ID=your_privy_app_id_here
   ```

### Features

- **Wallet Connection**: Users can connect their Web3 wallets (MetaMask, WalletConnect, etc.) via the CreatorWallet page
- **Live Balance Display**: Real-time blockchain balance fetching from Privy's wallet infrastructure
- **Multi-Chain Support**: BNB (BSC), Solana, and Ethereum networks
- **Embedded Wallets**: Users without wallets can create embedded wallets on login

### How It Works

The `usePrivyWallet()` hook in `privy-utils.ts`:
- Initializes Privy SDK and manages wallet connection state
- Fetches live balances from connected wallets
- Provides `connectWallet()` and `refreshBalance()` methods
- Returns wallet info including address, balance, and chain type

On the CreatorWallet page:
- Users see a "Connect Your Wallet" button when not connected
- Once connected, the wallet info displays live USDT, BNB, and SOL balances
- A "Refresh Balance" button allows manual balance updates

## 2. NOWPayments Integration

**Location**: `server/_core/nowpayments.ts` and `server/routers.ts`

### Setup

1. Create an account at https://nowpayments.io
2. Get your API keys from the NOWPayments dashboard
3. Add to your `.env` file:
   ```
   NOWPAYMENTS_API_KEY=your_nowpayments_api_key_here
   NOWPAYMENTS_IPN_SECRET=your_nowpayments_ipn_secret_here
   ```

### Features

- **USDT Deposit Processing**: Users can initiate USDT deposits
- **Instant Payment Requests**: Creates payment requests via NOWPayments API
- **Webhook Integration**: Handles payment confirmations and updates user balances
- **Multi-Network Support**: BNB, Ethereum, and other supported networks

### How It Works

The `createNOWPayment()` function in `nowpayments.ts`:
- Accepts creatorId, amount, currency, and wallet address
- Calls NOWPayments API to create a payment invoice
- Returns payment details (payment_id, pay_address, pay_amount)

Via the router's `deposits.createPaymentRequest` mutation:
- Creators call this endpoint to create a deposit request
- Returns a payment link that users can use to send USDT
- NOWPayments webhooks automatically update balances when payments are received

**Webhook Handling**: The `handleNOWPaymentsWebhook()` function processes:
- Payment confirmations
- Failed transactions
- Updates user account balances in the database

## 3. Cloudinary Integration

**Location**: `client/src/pages/MediaInfra.tsx` and `server/_core/cloudinary.ts`

### Setup

1. Create an account at https://cloudinary.com
2. Get your credentials from the Cloudinary dashboard:
   - Cloud Name
   - Upload Preset (create an unsigned preset for client-side uploads)
   - API Key (for server-side operations)
3. Add to your `.env` file:
   ```
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_UPLOAD_PRESET=your_cloudinary_upload_preset
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   ```

### Features

- **Automatic Image Optimization**: All uploads are automatically optimized by Cloudinary
- **Auto-Resizing**: Images are resized based on their type:
  - Profile images: 200x200 (circular crop)
  - Banners: 1200x400 (responsive)
  - Campaign assets: 1000x auto
- **CDN Delivery**: Images served via Cloudinary's global CDN for fast loading
- **Responsive URLs**: URLs include transformation parameters for different screen sizes

### How It Works

**Client-Side (MediaInfra page)**:
1. User clicks upload button for profile image, banner, or campaign asset
2. File picker opens with image filters
3. Selected file is read and converted to base64
4. Data is sent to `/api/upload` endpoint

**Server-Side (upload.ts)**:
1. Receives base64-encoded image data
2. Uploads to Cloudinary using `uploadImageToCloudinary()` function
3. Applies transformations based on image type:
   - Profit images: `c_fill,g_face,h_200,w_200,q_auto` (face-aware crop)
   - Banners: `c_fill,h_400,w_1200,q_auto` (wide aspect ratio)
   - Campaign assets: `c_fit,h_1000,q_auto` (maintain aspect)
4. Returns optimized Cloudinary URL

**Database Storage**:
- URLs are saved in the media table
- Media records reference the Cloudinary URL
- Future requests fetch the optimized, cached image from CDN

### Transformation Examples

All images are delivered with automatic quality optimization (`q_auto`) and WebP format conversion:
- Profile: `https://res.cloudinary.com/{cloud}/image/upload/c_fill,g_face,h_200,w_200,q_auto/{public_id}.jpg`
- Banner: `https://res.cloudinary.com/{cloud}/image/upload/c_fill,h_400,w_1200,q_auto/{public_id}.jpg`
- Campaign: `https://res.cloudinary.com/{cloud}/image/upload/c_fit,h_1000,q_auto/{public_id}.jpg`

## Webhook Handling

### NOWPayments Webhooks

The app listens for webhook events at `/api/nowpayments-webhook`:
- **Payment confirmed**: Updates user balance, creates transaction record
- **Payment failed**: Records failed transaction
- **Payment expired**: Notifies creator

Webhook signature verification is performed using `NOWPAYMENTS_IPN_SECRET`.

## Testing

### Privy Wallet
- Visit Creator Wallet page
- Click "Connect Wallet" button
- Complete wallet connection flow
- Wallet address and balances should display

### NOWPayments
- On Creator Wallet page (with connected wallet), look for deposit button
- Click to initiate deposit
- Copy payment address or use payment link
- Send USDT to the payment address
- Balance updates automatically when confirmed

### Cloudinary
- Visit Media Infrastructure page
- Click upload buttons for different image types
- Select an image file
- Image is uploaded, optimized, and displayed in media list

## Environment Variables Summary

| Variable | Service | Required | Description |
|----------|---------|----------|-------------|
| `REACT_APP_PRIVY_APP_ID` | Privy | Yes | App ID from Privy dashboard |
| `NOWPAYMENTS_API_KEY` | NOWPayments | Yes | API key for payment creation |
| `NOWPAYMENTS_IPN_SECRET` | NOWPayments | Yes | Secret for webhook verification |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary | Yes | Cloud name for image uploads |
| `CLOUDINARY_UPLOAD_PRESET` | Cloudinary | Yes | Unsigned upload preset |
| `CLOUDINARY_API_KEY` | Cloudinary | No | Only needed for server uploads |

## Error Handling

All three integrations include comprehensive error handling:

- **Privy**: Network errors, connection failures, and unsupported chains are caught and displayed to users
- **NOWPayments**: API errors, invalid requests, and webhook failures are logged and don't crash the app
- **Cloudinary**: Upload failures, invalid file types, and size limit violations show user-friendly error messages

## Security Considerations

1. **Privy**: Private keys are never exposed to your backend; Privy handles key management
2. **NOWPayments**: IPN secrets are validated on every webhook; never expose API keys in client code
3. **Cloudinary**: Upload presets should be unsigned for client-side uploads; API keys stored securely in server environment only

## Support & Documentation

- **Privy**: https://docs.privy.io
- **NOWPayments**: https://nowpayments.io/blog/nowpayments-api-documentation
- **Cloudinary**: https://cloudinary.com/documentation

