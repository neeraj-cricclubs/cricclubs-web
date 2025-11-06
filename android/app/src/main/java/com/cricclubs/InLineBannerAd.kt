package com.cricclubs

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.util.AttributeSet
import android.util.Log
import android.view.Gravity
import android.widget.FrameLayout
import com.facebook.react.uimanager.ThemedReactContext
import com.google.android.gms.ads.AdListener
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.admanager.AdManagerAdRequest
import com.google.android.gms.ads.admanager.AdManagerAdView


class InLineBannerAd @JvmOverloads constructor(
    context: Context, attrs: AttributeSet? = null, defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    private var adManagerAdView: AdManagerAdView? = null
    var adUnitId: String = ""
        private set
    var adType: String = "banner" // 'banner' or 'inlineAdaptive'
        private set

    private fun refreshWidow(){
        Log.d("Ads", "RefreshWidow " )
        MainActivity.showAdLoaded = false

        val myNativeModule = (context as ThemedReactContext).reactApplicationContext.getNativeModule("MyNativeModule")
        (myNativeModule as MyNativeModule).myNativeMethod()
        Log.d("myNativeMethod", "Send False" )

        val handler = Handler(Looper.getMainLooper())
        handler.postDelayed({
            MainActivity.showAdLoaded = true
            val myNativeModule = (context as ThemedReactContext).reactApplicationContext.getNativeModule("MyNativeModule")
            (myNativeModule as MyNativeModule).myNativeMethod()
            Log.d("myNativeMethod", "Send True" )
        }, 1)
    }

    init {
        if(MainActivity.addsInitialized){
            loadAd()
        }
    }

    fun setAdUnitId(adUnitId: String) {
        adUnitId?.let {
            this.adUnitId = adUnitId
//            if (::adManagerAdView.isInitialized) {
//                adManagerAdView.adUnitId = adUnitId
//            }
        }
    }

    fun setAdType(adType: String) {
        this.adType = adType
    }

    internal fun loadAd() {
        if (adUnitId.isEmpty()) {
            Log.e("Ads", "AdUnitId is not set")
            return
        }

        // Always destroy and remove the previous ad view if it exists
        adManagerAdView?.let { existingAdView ->
            existingAdView.destroy()
            removeView(existingAdView)
        }

        // Create new AdManagerAdView with the ad unit ID
        adManagerAdView = AdManagerAdView(context).apply {
            // Set adUnitId only once when creating the AdView
            this.adUnitId = this@InLineBannerAd.adUnitId
            setAdSizes(AdSize.getInlineAdaptiveBannerAdSize(320, 300))
            Log.d("Ads11", "Ad unit Id: $adUnitId ${adSize.toString()}")
        }

        adManagerAdView?.let { adView ->
            adView.adListener = object : AdListener() {
                override fun onAdLoaded() {
                    super.onAdLoaded()
                    Log.d("Ads", "Ad loaded successfully")
                    val params = this@InLineBannerAd.layoutParams
                    params.height = adView.height
                    this@InLineBannerAd.layoutParams = params
                    refreshWidow()
                }

                override fun onAdFailedToLoad(error: LoadAdError) {
                    super.onAdFailedToLoad(error)
                    Log.e("Ads", "Ad failed to load: ${error.message}")
                }
            }

            addView(adView, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT).apply {
                gravity = Gravity.CENTER
            })

            try {
                Log.d("Ads", "Adversion Id ${MobileAds.getVersion()}" )
                val adRequest = AdManagerAdRequest.Builder().build()

                val handler = Handler(Looper.getMainLooper())
                handler.postDelayed({
                    adView.loadAd(adRequest)
                }, 1000)

                Log.d("Ads", "Ad request sent")
            } catch (e: Exception) {
                Log.e("Ads", "Exception while loading ad: ${e.message}")
            }
        }
    }
}
