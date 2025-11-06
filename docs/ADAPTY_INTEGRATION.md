# In-app Purchases with Adapty

This document provides a comprehensive guide to implementing in-app purchases using Adapty in the CricClubs mobile application.

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Installation](#installation)
4. [Initialization](#initialization)
5. [Implementation Details](#implementation-details)
6. [Purchase Flow](#purchase-flow)

## Overview

Adapty is used in the CricClubs app to handle in-app purchases for live streaming features.

## Prerequisites

- React Native project setup
- Adapty account and SDK key
- iOS and/or Android developer accounts
- In-app products configured in App Store Connect and Google Play Console

## Installation

Adapty is already installed in the project. The package is included in `package.json`:

```json
"react-native-adapty": "^x.x.x"
```

## Initialization

Adapty is initialized in `App.tsx`:

```typescript
import { adapty } from "react-native-adapty";

// Initialize early in your app's lifecycle
adapty.activate(ADAPTY_KEY);
```

## Implementation Details

### Key Files

1. **LiveStreamingBalanceController.ts** - Core logic for handling purchases
2. **LiveStreamingBalanceScreen.tsx** - UI components for the purchase flow
3. **App.tsx** - Initialization and configuration

### Paywall Customization

Adapty provides a web-based interface for customizing paywalls:

1. **Access Adapty Dashboard**: Log in to your Adapty account
2. **Navigate to Paywalls**: Find the paywall you want to customize
3. **Visual Editor**: Use the drag-and-drop editor to customize:
   - Layout and design
   - Product display
   - Colors and typography
   - Buttons and call-to-action elements
4. **Preview**: Test different device layouts
5. **Publish**: Deploy changes to your app

No code changes are needed for UI updates - changes are reflected automatically after publishing.

### Payment Initialization

Payment initialization starts when a user clicks the purchase button. Here's the complete flow:

1. **Paywall Initialization**:

   ```typescript
   const onClickBuy = async () => {
     try {
       const id = "cricclubs_placement_1";
       const paywall = await adapty.getPaywall(id);

       if (paywall.hasViewConfiguration) {
         setBgLoading(true);
         const view = await createPaywallView(paywall);
         view.present();

         // Handle paywall events
         const unsubscribe = view.registerEventHandlers({
           onCloseButtonPress() {
             view.dismiss();
             setBgLoading(false);
           },
           // Other event handlers...
         });
       }
     } catch (error) {
       console.error("Paywall error:", error);
       setBgLoading(false);
     }
   };
   ```

2. **Product Selection**:

   - The paywall displays products configured in Adapty Dashboard
   - Each product has its own ID, price, and display information

3. **Purchase Initialization**:

   - When a user selects a product, the purchase flow begins
   - The platform's native payment sheet is displayed

4. **Payment Flow with Event Handlers**:

   The purchase flow is handled through two main event callbacks:

   ```typescript
   // 1. When purchase starts
   onPurchaseStarted: (product) => {
     productData = product;
     // Call your API to initiate payment
     initiatePaymentForStreaming(product);
   },
   
   // 2. When purchase completes
   onPurchaseCompleted: (profile) => {
     if (profile?.type === "success") {
       // Track successful purchase
       customEvent({
         event: "streaming_balance_recharge_successful",
         payload: { ...streamingBalanceRechargeSuccessful },
       });
       
       // Complete the payment process with backend
       liveStreamingBalanceController?.successCallbackGooglePlay({
         profileData: profile?.profile,
         productData,
         view,
         transactionData: transactionData.current,
       });
     } else if (profile?.type === "pending") {
       // Handle pending payment
       ShowToast({
         title: "Payment Pending",
         toast,
         variant: "Warning",
       });
     } else if (profile?.type === "user_cancelled") {
       // Handle user cancellation
       ShowToast({
         title: "Payment Cancelled",
         toast,
         variant: "Error",
       });
     }
     
     // Dismiss the paywall view
     view.dismiss();
   }
   ```

### Payment Processing Flow

1. **Payment Initiation**:
   - `onPurchaseStarted` is triggered when user selects a product
   - Calls `initiatePaymentForStreaming` API with product details
   - This prepares the backend for an incoming payment

2. **Payment Completion**:
   - `onPurchaseCompleted` is called by Adapty with the payment result
   - For successful payments (`profile.type === "success"`):
     - Tracks the successful purchase event
     - Calls `successCallbackGooglePlay` to finalize the transaction
     - Updates the user's balance on the backend
   - For pending/cancelled payments:
     - Shows appropriate toast messages
     - Dismisses the paywall view

### Backend Integration

1. **Payment Initialization**:
   - `initiatePaymentForStreaming` API is called when a purchase starts
   - Backend prepares for the transaction and returns necessary data

2. **Payment Completion**:
   - `completePaymentForStreaming` API is called with payment details
   - Backend verifies the payment with Adapty
   - Updates user's balance/status
   - Returns success/failure response

3. **Error Handling**:
   - Handles various payment states (success, pending, cancelled)
   - Shows appropriate user feedback
   - Logs all transactions for auditing

### Payment Method

The app supports Consumables payment method through Adapty:

1. **Google Play Billing** (Android)

   - Consumables

2. **App Store In-App Purchases** (iOS)
   - Consumables

## Additional Resources

- [Adapty Documentation](https://docs.adapty.io/)
- [React Native Adapty SDK](https://github.com/adaptyteam/AdaptySDK-React-Native)
- [Apple In-App Purchase Guide](https://developer.apple.com/in-app-purchase/)
- [Google Play Billing](https://developer.android.com/google/play/billing)
