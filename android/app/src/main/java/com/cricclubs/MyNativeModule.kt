package com.cricclubs

import android.util.Log
import com.facebook.react.bridge.*

import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeHost

import com.facebook.react.ReactInstanceManager
import com.facebook.react.bridge.ReactContext
import com.facebook.react.modules.core.DeviceEventManagerModule

import com.cricclubs.MainActivity

class MyNativeModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName() = "MyNativeModule"

    @ReactMethod
    fun getData(promise: Promise) {
        val map = Arguments.createMap()
        map.putString("adShowStatus", "AdStatus")
        myNativeMethod()
        promise.resolve(map)
    }

    fun sendEvent(eventName: String, params: WritableMap?) {
        reactApplicationContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(eventName, params)
    }

    // Example usage
    @ReactMethod
    fun  myNativeMethod() {
        val params = Arguments.createMap().apply {
            putBoolean("adShowStatus", MainActivity.showAdLoaded)
        }
        Log.d("myNativeMethod", " sendEvent " )
        sendEvent("myCustomEvent", params)
    }
}