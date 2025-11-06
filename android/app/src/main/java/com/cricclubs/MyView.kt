package com.cricclubs

import android.content.Context
import android.graphics.Color
import android.util.AttributeSet
import android.util.Log
import android.view.Gravity
import android.widget.Button
import android.widget.FrameLayout
import android.widget.TextView
import android.view.View
import android.view.Window
import android.app.Activity
import android.view.WindowManager
import android.util.DisplayMetrics;

import androidx.core.view.marginTop
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.AdListener
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.admanager.AdManagerAdRequest
import com.google.android.gms.ads.admanager.AdManagerAdView

import android.os.Handler
import android.os.Looper
import android.view.ViewGroup
import com.cricclubs.MainActivity
import com.cricclubs.MyReactPackage

import com.cricclubs.MainApplication
import com.cricclubs.MyNativeModule
import com.facebook.react.bridge.ReactContext
import com.facebook.react.uimanager.ThemedReactContext


class MyView @JvmOverloads constructor(
    context: Context, attrs: AttributeSet? = null, defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    private var adManagerAdView: AdManagerAdView? = null
    var adUnitId: String = ""
        private set

    fun setAdUnitId(adUnitId: String) {
        adUnitId?.let {
            this.adUnitId = adUnitId
        }
    }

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

    fun loadAd() {
        if (adUnitId.isEmpty()) {
            Log.e("Ads", "AdUnitId is not set")
            return
        }
        // Remove and destroy previous ad view
        adManagerAdView?.let { existingAdView ->
            existingAdView.destroy()
            removeView(existingAdView)
        }
        // Create new ad view
        adManagerAdView = AdManagerAdView(context).apply {
            this.adUnitId = this@MyView.adUnitId
            setAdSizes(AdSize(320, 50))
            Log.d("Ads", "Ad unit Id $adUnitId")
        }

        adManagerAdView?.adListener = object : AdListener() {
            override fun onAdLoaded() {
                super.onAdLoaded()

                Log.d("Ads", "Ad loaded successfully", )
                refreshWidow()
            }

            override fun onAdFailedToLoad(error: LoadAdError) {
                super.onAdFailedToLoad(error)
                Log.e("Ads", "Ad failed to load: ${error.message}")
            }
        }

        addView(adManagerAdView, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT).apply {
            gravity = Gravity.CENTER
        })

        try {
                Log.d("Ads", "Adversion Id ${MobileAds.getVersion()}" )
                val adRequest = AdManagerAdRequest.Builder().build()

                val handler = Handler(Looper.getMainLooper())
                handler.postDelayed({
                    adManagerAdView?.loadAd(adRequest)
                }, 1000)

                Log.d("Ads", "Ad request sent")
        } catch (e: Exception) {
            Log.e("Ads", "Exception while loading ad: ${e.message}")
        }
    }
}
