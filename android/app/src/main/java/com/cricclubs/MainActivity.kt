package com.cricclubs

import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.util.Log
import android.view.Window
import android.view.WindowManager
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.google.android.gms.ads.MobileAds
import com.swmansion.rnscreens.Screen
import org.devio.rn.splashscreen.SplashScreen

class MainActivity : ReactActivity() {

    companion object {
        var addsInitialized = false
        var showAdLoaded = false
        private var splashShown = false
    }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */

  override fun getMainComponentName(): String = "cricclubs"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
    

    override fun onCreate(savedInstanceState: Bundle?) {
        // Fix crash with react-native-screens by calling SplashScreen before super
        if (!splashShown) {
            try {
         SplashScreen.show(this,true)
            splashShown = true
            // ✅ Immediately clear any flags that might have been added
        window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
    } catch (e: Exception) {
        Log.e("MainActivity", "Failed to show splash screen", e)
        // Continue without splash screen
    }
           
        }

        // Pass null to avoid issues with react-native-screens
        super.onCreate(null)
        
        // Ensure screenshots are never blocked
        window?.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)

        // Initialize Google Mobile Ads SDK
            MobileAds.initialize(this) {
            addsInitialized = true
            // Set flag to let MyView know initialization is complete
            //Log.d("Ads", "Adversion Id ${MobileAds.getVersion()}", )
            
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    if (hasFocus) {
        try {
            SplashScreen.hide(this)
        } catch (e: Exception) {
            // Ignore if view is already detached
        }
        // Ensure screenshots are never blocked
        window?.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
    }
    }   

    override fun onResume() {
        super.onResume()
        // Ensure screenshots are never blocked
        window?.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
    }
}
