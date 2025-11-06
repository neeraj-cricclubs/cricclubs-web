package com.cricclubs

import com.facebook.react.bridge.Arguments
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.annotations.ReactProp
import com.facebook.react.common.MapBuilder
import com.facebook.react.uimanager.events.RCTEventEmitter

class InLineBannerAdManager : SimpleViewManager<InLineBannerAd>() {

    override fun getName(): String {
        return "InLineBannerAd"
    }

    override fun createViewInstance(reactContext: ThemedReactContext): InLineBannerAd {
        return InLineBannerAd(reactContext).apply {
            setOnClickListener {
                val map = Arguments.createMap()
                map.putString("dataFromNative","Hello!!!")
                reactContext.getJSModule(RCTEventEmitter::class.java)
                    .receiveEvent(id, "onPressEvent", map)
            }
        }
    }

    @ReactProp(name = "color")
    fun color(view: InLineBannerAd, color: String?) {
        if (color != null) {
            view.setBackgroundColor(android.graphics.Color.parseColor(color))
        }
    }

    @ReactProp(name = "adUnitId")
    fun setAdUnitId(view: InLineBannerAd, adUnitId: String?) {
        adUnitId?.let { id ->
            // Always set the new adUnitId and reload the ad
            // The view will handle creating a new AdManagerAdView instance
            view.setAdUnitId(id)
            if (MainActivity.addsInitialized) {
                view.loadAd()
            }
        }
    }

    @ReactProp(name = "adType")
    fun setAdType(view: InLineBannerAd, adType: String?) {
        adType?.let { type ->
            view.setAdType(type)
        }
    }

    override fun getExportedCustomDirectEventTypeConstants(): Map<String, Any> {
        return MapBuilder.builder<String, Any>()
            .put("onPressEvent", MapBuilder.of("registrationName", "onPressEvent")).build()
    }
}
