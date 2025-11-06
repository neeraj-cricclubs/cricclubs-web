package com.streamaxia.android;

/**
 * Created by razvanchelemen on 28/12/2017.
 */

public interface ApplicationStateListener {
    void onStreamingStateChanged(String state);
    void onRecordingStateChanged(String state);
    void onOrientationChange(String orientation);
}
