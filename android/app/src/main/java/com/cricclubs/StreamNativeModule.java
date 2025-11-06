package com.cricclubs;

import android.content.Intent;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;

public class StreamNativeModule extends ReactContextBaseJavaModule {

    private static ReactApplicationContext reactContext;

    StreamNativeModule(ReactApplicationContext context) {
        super(context);
        reactContext = context;
    }

    @Override
    public String getName() {
        return "StreamNativeModule";
    }

    @ReactMethod
    public void startStreaming(String key,String streamURL,String applicationName,String overlayURL,String resolution,String youtubePublicUrl,String localRecordingPath) {  
        SingleTone singleTone = SingleTone.getInstance();

        // TODO: get this data from the RN
//        String youtube = getString("YOUTUBESTREAMKEY");
//        String overlay = getString("OVERLAYURL");
//        Integer refresh = getInt("REFRESH_RATE");
//        String resolution = getString("RESOLUTION");
//        String youtubeUrl = getString("YOUTUBE_URL");
//        String recPath = getString("RECORDING_PATH");

//        singleTone.setData(youtube, overlay, resolution, refresh, youtubeUrl, recPath);
        singleTone.setData(key, overlayURL, resolution, 2000, streamURL, localRecordingPath, youtubePublicUrl);


        Intent intent = new Intent(reactContext, StreamViewActivity.class);
        intent.putExtra("key", key);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        reactContext.startActivity(intent);
        
    }
}