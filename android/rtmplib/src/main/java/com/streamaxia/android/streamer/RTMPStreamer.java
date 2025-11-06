package com.streamaxia.android.streamer;

import android.content.Context;
import android.content.res.Configuration;
import android.media.AudioTimestamp;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.widget.Toast;

import com.streamaxia.android.Encoder;
import com.streamaxia.android.FlvMuxer;
import com.streamaxia.android.Mp4Muxer;
import com.streamaxia.android.SettingsResponse;
import com.streamaxia.android.handlers.EncoderHandler;
import com.streamaxia.android.handlers.RecordHandler;
import com.streamaxia.android.handlers.RtmpHandler;
import com.streamaxia.android.rtmp.io.RtmpConnection;
import com.streamaxia.android.utils.Size;

import java.io.File;
import java.io.IOException;
import java.net.SocketException;
import java.util.ArrayList;
import java.util.List;

import libs.license.License;
import libs.license.LicenseException;
import libs.license.LicenseManager;
import libs.license.LicenseNotFoundException;

public class RTMPStreamer implements RtmpConnection.RtmpInternalListener {
    private static final String TAG = "RTMPStreamer";

    private Context mContext;

    private FlvMuxer mFlvMuxer;
    private Mp4Muxer mMp4Muxer;
    private Encoder mEncoder;
    private boolean isPublishing = false;
    private License mLicense;

    RTMPStreamer(Context context) {
        mContext = context;
    }

    void startPublish(String rtmpUrl) {
        if (isLicenseExpired()) {
            Toast.makeText(mContext, "License not valid!Please check your license!", Toast.LENGTH_SHORT).show();
            Log.e(TAG, "License not valid! ------> Please check your license!");

            return;
        }
        if (!checkPackageName(mContext, mLicense)) {
            Log.e(TAG, "Please chek your package name! Expected : " + mLicense.getPackageName() + "found:" + mContext.getPackageName());
            Toast.makeText(mContext, "Package name not valid!", Toast.LENGTH_SHORT).show();

            return;
        }

        if (isSupportExpired()) {
            Toast.makeText(mContext, "License not valid!Please check your license! Looks like this version of the sdk is too new for your license.", Toast.LENGTH_SHORT).show();
            Log.e(TAG, "License not valid! ------> Please check your license! Looks like this version of the sdk is too new for your license.");

            return;
        }
        //the context MUST come from an activity!
        //if we use no full sensor the activity will restore to the default orientation
        isPublishing = true;

        if (mFlvMuxer != null) {
            //this will start the actual connection to the endpoint
            mFlvMuxer.start(rtmpUrl);
            mFlvMuxer.setVideoResolution(mEncoder.getOutputWidth(), mEncoder.getOutputHeight());
            startEncode();
        }
    }

    private License checkIfLicenseExists() {
        LicenseManager licenseManager = LicenseManager.getInstance();
        try {
            mLicense = licenseManager.getLicense(mContext);
            return mLicense;
        } catch (LicenseNotFoundException e) {
            Log.e(TAG, "License not found!");
            Toast.makeText(mContext, "License not found!", Toast.LENGTH_SHORT).show();
            return null;
        } catch (LicenseException e) {
            Log.e(TAG, "License expired! ------> Please contact the supplier!");
            return null;
        }
    }

    void stopPublish() {
        if (mFlvMuxer != null) {
            isPublishing = false;
            stopEncode();
            mFlvMuxer.stop();
        }
    }

    boolean startRecord(String recPath) {
        return mMp4Muxer != null && mMp4Muxer.record(new File(recPath));
    }

    void stopRecord() {
        if (mMp4Muxer != null) {
            mMp4Muxer.stop();
        }
    }

    void pauseRecord() {
        if (mMp4Muxer != null) {
            mMp4Muxer.pause();
        }
    }

    void resumeRecord() {
        if (mMp4Muxer != null) {
            mMp4Muxer.resume();
        }
    }

    public void sendAudioFrames(byte[] data, int size, AudioTimestamp ts) {
        mEncoder.onGetPcmFrame(data, size, ts);
    }

    public void sendVideoFrames(byte[] data) {
        mEncoder.onGetYuvFrame(data);
    }

    void swithToSoftEncoder() {
        mEncoder.switchToSoftEncoder();
    }

    void swithToHardEncoder() {
        mEncoder.switchToHardEncoder();
    }

    public boolean isAudioSoftEncode() {
        return mEncoder.isAudioSoftEncode();
    }

    public boolean setAudioSoftEncode(boolean audioSoftEncode) {
        if (isPublishing) { return false; }

        mEncoder.setAudioSoftEncode(audioSoftEncode);

        return true;
    }

    public boolean isSoftEncoder() {
        return mEncoder.isSoftEncoder();
    }

    public List<Size> getSupportedPictureSizes(Size size) {
        //for post lolipop we can also check if the encoder supports the resolutions
        if (android.os.Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            List<Size> sizes = new ArrayList<>();
            sizes.add(size);
            List<Size> supportedSizes = mEncoder.supportedEncodingResolutions(sizes, Configuration.ORIENTATION_LANDSCAPE);
            return supportedSizes;
        }

        return new ArrayList<>();
    }

    public Size getPreviewResolution() {
        Size size = new Size(mEncoder.getOutputWidth(), mEncoder.getOutputHeight());

        return size;
    }

    SettingsResponse.VideoResolutionChangeResponse setOutputResolution(int width, int height) {
        if (isPublishing) {
            return SettingsResponse.VideoResolutionChangeResponse.FAIL_STREAMING_ON;
        }

        mEncoder.setPreviewResolution(width, height);
        mEncoder.setPortraitResolution(width, height);
        mEncoder.setLandscapeResolution(width, height);

        return SettingsResponse.VideoResolutionChangeResponse.SUCCESS;
    }

    void setVideoBitrate(int bitrate) {
        mEncoder.seVideoBitrate(bitrate);
    }

    public int getFramerate() {
        return mEncoder.getFramerate();
    }

    public boolean setFramerate(int framerate) {
        if (isPublishing) {
            return false;
        }

        try {
            //mCameraView.setFramerate(framerate);
            //mEncoder.setFramerate(mCameraView.getFramerate());

            return true;
        } catch (RuntimeException e) {
            return false;
        }
    }

    public void setColorFormat(int colorFormat) {
        if (mEncoder != null) {
            mEncoder.setVideoColorFormat(colorFormat);
        }
    }

    public int getKeyframeInterval() {
        return mEncoder.getKeyframeInterval();
    }

    public void setKeyframeInterval(int keyframeInterval) {
        mEncoder.setKeyframeInterval(keyframeInterval);
    }

    private boolean isLicenseExpired() {
        License license = checkIfLicenseExists();
        return license == null || license.isExpired();
    }

    private boolean isSupportExpired() {
        return mLicense == null || mLicense.isSupportExpired();
    }

    private boolean checkPackageName(Context context, License license) {
        String packageName = context.getPackageName();
        String licensePackageName = license.getPackageName();
        return packageName.equals(licensePackageName) || licensePackageName.equals("unlimited");
    }

    public void startEncode() {
        if (!mEncoder.start()) {
            return;
        }

        mEncoder.setScreenOrientation(Configuration.ORIENTATION_LANDSCAPE);
    }

    void stopEncode() {
        mEncoder.stop();
    }

    void setRtmpHandler(RtmpHandler handler) {
        mFlvMuxer = new FlvMuxer(handler, this);
        if (mEncoder != null) {
            mEncoder.setFlvMuxer(mFlvMuxer);
        }
    }

    void setRecordEventHandler(RecordHandler handler) {
        mMp4Muxer = new Mp4Muxer(handler);
        if (mEncoder != null) {
            mEncoder.setMp4Muxer(mMp4Muxer);
        }
    }

    void setEncoderHandler(EncoderHandler handler) {
        mEncoder = new Encoder(handler, mContext);
        mEncoder.setExternalSource(true);
        if (mFlvMuxer != null) {
            mEncoder.setFlvMuxer(mFlvMuxer);
        }
        if (mMp4Muxer != null) {
            mEncoder.setMp4Muxer(mMp4Muxer);
        }
    }

    @Override
    public void onSocketException(SocketException exception) {
        stopOnMainThread();
    }

    @Override
    public void onIOException(IOException exception) {
        stopOnMainThread();
    }

    @Override
    public void onIllegalStateException(IllegalStateException exception) {
        stopOnMainThread();
    }

    private void stopOnMainThread() {
        Handler mainHandler = new Handler(Looper.getMainLooper());

        Runnable myRunnable = new Runnable() {
            @Override
            public void run() {
                stopPublish();
                stopRecord();
            }
        };
        mainHandler.post(myRunnable);
    }
}
