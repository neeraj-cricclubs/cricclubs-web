package com.cricclubs;

public class SingleTone {
    String youtubeKey;
    String overlayURL;
    String resolution;
    Integer refreshRate;
    String youtubeUrl;
    String recordingPath;
    String youtubePublicUrl;

    private static final SingleTone ourInstance = new SingleTone();

    public static SingleTone getInstance() {
        return ourInstance;
    }

    private SingleTone() {
    }

    public void setData(String youtube, String overlay, String resol, Integer refresh, String youtubeUrl, String recordingPath, String youtubePublicUrl) {
        this.youtubeKey = youtube;
        this.overlayURL = overlay;
        this.resolution = resol;
        this.refreshRate = refresh;
        this.youtubeUrl = youtubeUrl;
        this.recordingPath = recordingPath;
        this.youtubePublicUrl = youtubePublicUrl;
    }

    public String[] getData() {
        return new String[]{youtubeKey, overlayURL, resolution, refreshRate.toString(), youtubeUrl, recordingPath, youtubePublicUrl};
    }
}
