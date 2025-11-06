// import { createPaywallView } from "@adapty/react-native-ui";
import { unwrapResult } from "@reduxjs/toolkit";
import {
  adapty,
  AdaptyPaywallProduct,
  AdaptyProfile,
} from "react-native-adapty";
import { ViewController } from "react-native-adapty/dist/ui/view-controller";
import InAppBrowser from "react-native-inappbrowser-reborn";
import Razorpay from "react-native-razorpay";
import { useDispatch } from "react-redux";
import {
  completePaymentForStreaming,
  initiatePaymentForStreaming,
  streamingBalanceThunk,
} from "../api/thunks/streamingBalanceThunk";
import { StreamingPriceInfo } from "../interfaces/StreamingInterface";
import { setError, setIsErrorModalOpen } from "../store/slices/errorSlice";
import {
  setModalMessage,
  setShowLoader,
  setShowModal,
} from "../store/slices/streamingBalanceSlice";
import store, { AppDispatch } from "../store/store";
import { STRIPE } from "../utils/constants";
import { getGlReduxState } from "../utils/perf-improvement/gl-redux/gl-redux";
import {
  TRANSACTION_FAILED,
  TRANSACTION_FAILED_CANCELLED,
} from "../utils/strings";

export enum GLASSFY_STORE {
  AppStore = 1,
  PlayStore = 2,
  Paddle = 3,
  Stripe = 4,
  Glassfy = 5,
}

export interface GlassfySkuBase {
  skuId: string;
  productId: string;
  store: GLASSFY_STORE;
}

export enum GLASSFY_ELEGIBILITY {
  ELEGIBLE = 1,
  NON_ELEGIBLE = -1,
  UNKNOWN = 0,
}

export interface GlassfyProductDiscount {
  identifier: string;
  price: number;
  currencyCode: string;
  period: string;
  numberOfPeriods: number;
  type: string;
}

export interface GlassfyProduct {
  title: string;
  identifier: string;
  description: string;
  price: number;
  currencyCode: string;
  period: string;
  introductoryPrice: GlassfyProductDiscount;
  discounts: GlassfyProductDiscount[];
  basePlanId: string;
}

export interface GlassfySku extends GlassfySkuBase {
  introductoryEligibility: GLASSFY_ELEGIBILITY;
  promotionalEligibility: GLASSFY_ELEGIBILITY;
  extravars: {
    [key: string]: string;
  };
  product: GlassfyProduct;
  basePlanId: string;
  offerId: string;
  discount: GlassfyProductDiscount;
}

export interface GlassfyOffering {
  offeringId: string;
  skus: GlassfySku[];
}

export interface PaymentDetails {
  name: string;
  email: string;
  phone: string;
  txnToken: string;
  returnUrl: string;
  amount: number;
  currencyCode: string;
  paymentGateway: string;
  pgPublishkey: string | null;
  pgSecretekey: string | null;
  withdrawSuccessMessage: string | null;
  orderId: string | null;
  clubId: number;
}

export class LiveStreamingBalanceController {
  // glassfyController = new GlassfyController();

  // offerings = this.glassfyController.getOfferings(); // removeForCustomApps
  glassfySKUs: GlassfyOffering[]; // removeForCustomApps
  selectedPlan: StreamingPriceInfo;
  initiatedTransactionData;

  constructor(selectedPlan) {
    this.selectedPlan = selectedPlan;

    // offeringsStart
    // this.offerings.subscribe((glassfySKUs) => {
    //   console.log("glassfySKUs: ", glassfySKUs);
    //   this.glassfySKUs = glassfySKUs;
    // });

    // offeringsEnd
  }

  dispatch = useDispatch<AppDispatch>();

  getReduxData() {
    const totalState = store.getState();
    const glReduxState = getGlReduxState();

    const clubsList = glReduxState.liveScoring.clubsList;
    const isConnected = totalState.netInfo.isConnected;
    const authToken = totalState.login.user;

    return {
      clubsList,
      isConnected,
      authToken,
    };
  }

  async successCallbackGooglePlay({
    profileData,
    productData,
    view,
    transactionData,
  }: {
    profileData: AdaptyProfile;
    productData: AdaptyPaywallProduct;
    view: ViewController;
    transactionData: PaymentDetails;
  }) {
    const productId = productData?.vendorProductId;
    const productSubscriptions = profileData?.nonSubscriptions?.[productId];
    const transaction =
      productSubscriptions?.[
        productSubscriptions?.length > 0 ? productSubscriptions?.length - 1 : 0
      ];

    let paymentObject;
    let subscriberId, orderId;
    if (this.selectedPlan && this.selectedPlan.noOfMatches == 1000) {
      paymentObject = {
        txnToken: transactionData?.txnToken,
        txnStatus: "success",
        paymentVia: "",
        txnId: transaction?.vendorTransactionId,
        authToken: this.getReduxData().authToken,
        clubId: this.getReduxData().clubsList?.[0]?.clubId,
      };
    } else {
      paymentObject = {
        txnToken: transactionData?.txnToken,
        txnStatus: "success",
        paymentVia: "",
        txnId: transaction?.vendorTransactionId,
        authToken: this.getReduxData().authToken,
      };
    }

    if (transaction?.purchaseId) {
      orderId = transaction.purchaseId;
    }
    if (profileData?.profileId) {
      subscriberId = profileData?.profileId;
    }
    paymentObject.paymentGateway = "GOOGLE_PLAY_STORE";
    paymentObject.productId = transaction?.vendorProductId;
    paymentObject.orderId = orderId;
    paymentObject.subscriberId = subscriberId;

    // Send payment id to server
    await this.successCallbackFunction(paymentObject);
    view.dismiss();
  }

  async successCallbackFunction(paymentObject) {
    this.dispatch(setShowLoader(true));

    const response = unwrapResult(
      await this.dispatch(
        completePaymentForStreaming({ paymentInfo: paymentObject })
      )
    );

    this.dispatch(setShowLoader(false));

    if (response?.responseState) {
      // TODO Toast
      // this.successModalPayment(this.ccUtil.translateObj.PaymentSuccessful);

      await this.dispatch(streamingBalanceThunk({}));
    } else {
      // show toast to display error message
      this.dispatch(setError(response?.errorMessage));
      this.dispatch(setIsErrorModalOpen(true));
    }
  }

  // To comply with AppStore rules
  // async restore() {
  //   await this.glassfyController.restore(); // removeForCustomApps
  // }

  async purchase(product) {
    // find the right product object

    try {
      const paywall = await adapty.getPaywall(
        "cb24dfc7-1d25-411b-add8-a7e5ccfacb99"
      );
      // const view = await createPaywallView(paywall);

      // view.present(); // shows a view

      // view.registerEventHandlers({
      //   onCloseButtonPress() {
      //     // ...
      //     return true;
      //   },
      //   onPurchaseCompleted() {
      //     // ...
      //     return true;
      //   },
      //   onRestoreCompleted() {
      //     // ...
      //     return true;
      //   },
      //   onProductSelected() {
      //     /* ... */
      //   },
      //   onPurchaseStarted() {
      //     /* ... */
      //   },
      //   onPurchaseCancelled() {
      //     /* ... */
      //   },
      //   onPurchaseFailed() {
      //     /* ... */
      //   },
      //   onRestoreFailed() {
      //     /* ... */
      //   },
      //   onRenderingFailed() {
      //     /* ... */
      //   },
      //   onLoadingProductsFailed() {
      //     /* ... */
      //   },
      // });
    } catch (error) {
      // handle the error
    }

    // if (
    //   this.glassfySKUs &&
    //   this.glassfySKUs?.[0] &&
    //   this.glassfySKUs?.[0].skus
    // ) {
    //   const glassfySKU = this.glassfySKUs[0].skus.find(
    //     x => x.productId == `sm_${product.noOfMatches}`,
    //   );

    //   this.glassfyController.purchase(glassfySKU, transaction => {
    //     if (transaction) {
    //       this.successCallbackGooglePlay(transaction);
    //     }
    //   });
    // }
  }

  payWithRazorINR(depositeAmount, initiatedData) {
    const options = {
      description: "Deposit",
      image: "https://www.cricclubs.com/utilsv2/favicon.ico",
      currency: initiatedData.currencyCode, // your 3 letter currency code
      // key: CONSTANTS.RAZORPAY_KEY_ID, // your Key Id from Razorpay dashboard
      key: initiatedData.pgPublishkey, // your Key Id from Razorpay dashboard
      amount: initiatedData.amount * 100, // Payment amount in smallest denomiation e.g. cents for USD
      // TODO name: this.ccUtil.customClubName? this.ccUtil.customClubName : 'CricClubs' + ' Streaming',
      name: "CricClubs" + " Streaming",
      prefill: {
        email: initiatedData.email,
        contact: initiatedData.phone,
        name: initiatedData.name,
      },
      theme: {
        color: "#F37254",
      },
    };

    const successCallback = (paymentId) => {
      let paymentObject;
      if (this.selectedPlan && this.selectedPlan.noOfMatches == 1000) {
        paymentObject = {
          txnToken: initiatedData.txnToken,
          txnStatus: "success",
          paymentVia: "Credit Card",
          txnId: paymentId,
          authToken: this.getReduxData().authToken,
          clubId: this.getReduxData().clubsList?.[0]?.clubId,
        };
      } else {
        paymentObject = {
          txnToken: initiatedData.txnToken,
          txnStatus: "success",
          paymentVia: "Credit Card",
          txnId: paymentId,
          authToken: this.getReduxData().authToken,
        };
      }

      paymentObject.paymentGateway = "RAZOR_PAY";
      // Send payment id to server
      this.successCallbackFunction({
        ...paymentObject,
        txnId: paymentId?.razorpay_payment_id,
      });
    };

    const cancelCallback = (error) => {
      this.dispatch(setShowModal(true));
      this.dispatch(
        setModalMessage({
          modalTitle: TRANSACTION_FAILED,
          modalBody: TRANSACTION_FAILED_CANCELLED,
        })
      );
    };

    Razorpay.open(options).then(successCallback).catch(cancelCallback);
  }

  async buyCoinsWithRazorpayINR({
    amount,
    currency,
    googlePlayStore = false,
    selectedPlan,
  }: {
    amount: number;
    currency: string;
    googlePlayStore?: boolean;
    selectedPlan: StreamingPriceInfo;
  }) {
    let clubId = 0;
    if (selectedPlan?.noOfMatches == 1000)
      clubId = this.getReduxData().clubsList?.[0]?.clubId;

    let paymentGateway = "RAZOR_PAY";
    if (googlePlayStore) paymentGateway = "GOOGLE_PLAY_STORE";

    this.dispatch(setShowLoader(true));

    const response = unwrapResult(
      await this.dispatch(
        initiatePaymentForStreaming({
          amount,
          currency,
          paymentGateway,
          clubId,
        })
      )
    );

    if (response.responseState) {
      // responseState `true` means we will have data
      const valueData = response.data;

      if (googlePlayStore) {
        this.initiatedTransactionData = valueData;
        this.purchase(selectedPlan); // removeForCustomApps
      } else {
        this.payWithRazorINR(amount, response.data);
      }
    } else {
      // show toast to display error message
      this.dispatch(setError(response?.payload?.errorMessage));
      this.dispatch(setIsErrorModalOpen(true));
    }
    this.dispatch(setShowLoader(false));
  }

  async buyCoinsWithStripe({ amount }: { amount: number }) {
    // MAKE DEPOSITE BY URL
    // http://www-test.cricclubs.com/stripePGCheckOutStreaming.do?authToken=7a6c34cb-c43e-4e7f-8fb8-c8c240fd6859&amount=199.99
    let URL = STRIPE.DEPOSITE_URL;
    // for cash free..as we are only using for Cash Deposit..deposit Type param not required
    if (this.selectedPlan && this.selectedPlan.noOfMatches == 1000) {
      URL =
        URL +
        "authToken=" +
        this.getReduxData().authToken +
        "&amount=" +
        amount +
        "&clubId=" +
        this.getReduxData().clubsList?.[0]?.clubId;
    } else {
      URL =
        URL +
        "authToken=" +
        this.getReduxData().authToken +
        "&amount=" +
        amount;
    }

    try {
      const inAppBrowserResult = await InAppBrowser.open(URL, {
        // You can customize your options here
        showTitle: false,
        toolbarColor: "#6200EE",
        secondaryToolbarColor: "#6200EE",
        navigationBarColor: "#6200EE",
        enableUrlBarHiding: true,
        enableDefaultShare: false,
      });

      // Handle success and failure based on the URL
      if (inAppBrowserResult.url.includes(STRIPE.DEPOSITE_SUCCESS_URL)) {
        // Call your success function here
        // successModalPayment(CONSTANTS.PAYMENT_MESSAGE.SUCCESS);
        await this.dispatch(streamingBalanceThunk({}));
      } else if (inAppBrowserResult.url.includes(STRIPE.DEPOSITE_FAILURE_URL)) {
        // Call your failure alert here
        // messageAlert('Oops!', CONSTANTS.PAYMENT_MESSAGE.FAILURE);
      }
    } catch (error) {
      console.error("Error opening InAppBrowser: ", error);
    }
  }

  buyMatches({ selectedPlan }: { selectedPlan: StreamingPriceInfo }) {
    // this method will decide - wheather to pay by Razorpay, Stripe or Cashfree
    // depends on currency, INR: Razorpay, USD: Stripe, Others: Cashfree
    if (selectedPlan.currency === "INR") {
      // pay with Razorpay
      this.buyCoinsWithRazorpayINR({
        amount: selectedPlan.amount,
        currency: selectedPlan.currency,
        selectedPlan,
      });
    } else if (selectedPlan.currency === "USD") {
      // pay with Stripe
      this.buyCoinsWithStripe({ amount: selectedPlan.amount });
    } else {
      // Stripe for USD and rest of all Razorpay
      // (No use of Cashfree in buycoins)
      // pay with Razorpay
      this.buyCoinsWithRazorpayINR({
        amount: selectedPlan.amount,
        currency: selectedPlan.currency,
        selectedPlan,
      });
    }
  }
}
