package com.streamaxia.android;

/**
 * Created by razvanchelemen on 16/09/2017.
 */

public class SettingsResponse {

    public static enum VideoResolutionChangeResponse {
        // the resolution was successfully changed
        SUCCESS,
        // the resoultion could not be changed because the streaming is started
        FAIL_STREAMING_ON
    }

}
