package com.cricclubs

import android.content.Context
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class SharedPreferencesModule(reactContext: ReactApplicationContext?) :
    ReactContextBaseJavaModule(reactContext) {
    override fun getName(): String {
        return "SharedPreferencesModule"
    }

    @ReactMethod
    fun getValue(key: String?, promise: Promise) {
        try {
            val sharedPreferences = reactApplicationContext
                .getSharedPreferences(PREFERENCE_NAME, Context.MODE_PRIVATE)
            val value = sharedPreferences.getString(key, null)
            if (value != null) {
                promise.resolve(value)
            } else {
                promise.reject("NOT_FOUND", "Key not found")
            }
        } catch (e: Exception) {
            promise.reject("ERROR", e.message)
        }
    }

    companion object {
        private const val PREFERENCE_NAME = "CapacitorStorage"
    }
}