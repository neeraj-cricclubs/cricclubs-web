package com.streamaxia.android;

import android.app.Activity;
import android.content.Context;
import android.content.pm.ActivityInfo;
import android.content.res.Configuration;
import android.hardware.Camera;
import android.media.AudioManager;
import android.media.AudioRecord;
import android.media.AudioTimestamp;
import android.media.MediaCodec;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.widget.Toast;

import com.streamaxia.android.handlers.EncoderHandler;
import com.streamaxia.android.handlers.RecordHandler;
import com.streamaxia.android.handlers.RtmpHandler;
import com.streamaxia.android.rtmp.io.RtmpConnection;
import com.streamaxia.android.utils.Size;

import java.io.File;
import java.io.IOException;
import java.net.SocketException;
import java.util.Arrays;
import java.util.List;

import libs.license.License;
import libs.license.LicenseException;
import libs.license.LicenseManager;
import libs.license.LicenseNotFoundException;

import static android.content.pm.ActivityInfo.SCREEN_ORIENTATION_LOCKED;

public class RTMPPublisher implements RtmpConnection.RtmpInternalListener, Encoder.RTMPPublisherState, ApplicationState {
    private static final String TAG = "RTMPPublisher";

    private AudioRecord mic;
    private boolean aloop = false;
    private Thread aworker;
    private Context mContext;

    private CameraView mCameraView;
    private CameraPreview mCameraPreview;

    private boolean sendAudioOnly = false;
    private int videoFrameCount;
    private long lastTimeMillis;
    private double mSamplingFps;
    private int mPreviousOrientation;

    private FlvMuxer mFlvMuxer;
    private Mp4Muxer mMp4Muxer;
    private Encoder mEncoder;
    private boolean isPublishing = false;
    private boolean isRecording = false;
    private boolean sendVideoOnly = false;
    private License mLicense;

    private TimeHandler timeNotifier;
    private boolean timerStarted = false;
    private int timerInterval = 1000;
    private long timerStartTime;
    private Handler timerHandler;
    Runnable timerAction = new Runnable() {
        @Override
        public void run() {
            try {
                if (isPublishing) {
                    updatePublishTimer(System.currentTimeMillis() - timerStartTime);
                }
                if (isRecording) {
                    updateRecordTimer(mMp4Muxer.getDuration() / 100);
                }
            } finally {
                timerHandler.postDelayed(timerAction, timerInterval);
            }
        }
    };

    RTMPPublisher(CameraPreview cameraView, Context context) {
        mCameraPreview = cameraView;
        mCameraPreview.setAppState(this);
        mCameraView = cameraView.mCameraView;
        mContext = context;
        timerHandler = new Handler();
        setCallbackPreview();
    }

    private void setCallbackPreview() {
        mCameraView.setPreviewCallback(new CameraView.PreviewCallback() {
            @Override
            public void onGetRgbaFrame(byte[] data, int width, int height) {
                // Calculate YUV sampling FPS
                if (videoFrameCount == 0) {
                    lastTimeMillis = System.nanoTime() / 1000000;
                    videoFrameCount++;
                } else {
                    if (++videoFrameCount >= 48) {
                        long diffTimeMillis = System.nanoTime() / 1000000 - lastTimeMillis;
                        mSamplingFps = (double) videoFrameCount * 1000 / diffTimeMillis;
                        videoFrameCount = 0;
                    }
                }
                if (!sendAudioOnly && (isPublishing || isRecording)) {
                    mEncoder.onGetRgbaFrame(data, width, height);

                    //mEncoder.onGetYuvFrame(data);
                }
            }

            @Override
            public void onCameraOpened() {
                mEncoder.mCameraId = mCameraView.getCameraId();
            }
        });
    }

    public void startEncode() {
        if ((mEncoder != null) && (mEncoder.isEncoding())) { return; }

        if (!mEncoder.start()) {
            return;
        }

        if (mCameraView != null) {
            mCameraView.enableEncoding();
        }

        mic = mEncoder.chooseAudioRecord();
        if (mic == null) {
            return;
        }

        aworker = new Thread(new Runnable() {
            @Override
            public void run() {
                android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_AUDIO);
                startAudio();
            }
        });
        aloop = true;
        aworker.start();
    }

    void stopEncode() {
        if (isPublishing || isRecording) { return; }

        mCameraView.disableEncoding();
        stopAudio();
        mEncoder.stop();
    }

    void startPublish(String rtmpUrl) {
        if (!checkAccess()) { return; }

        //the context MUST come from an activity!
        //if we use no full sensor the activity will restore to the default orientation
        setPublishing(true);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.JELLY_BEAN_MR2) {
            mPreviousOrientation = ((Activity) mContext).getRequestedOrientation();
            ((Activity) mContext).setRequestedOrientation(SCREEN_ORIENTATION_LOCKED);
        }
        //cameraHack();
        setPreviewResolution();

        if (mFlvMuxer != null) {
            //this will start the actual connection to the endpoint
            mFlvMuxer.start(rtmpUrl);
            mFlvMuxer.setVideoResolution(mEncoder.getOutputWidth(), mEncoder.getOutputHeight());
            startEncode();
            requestKeyFrame();
            startTimer();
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

    private boolean checkAccess() {
        if (isLicenseExpired()) {
            Toast.makeText(mContext, "License not valid!Please check your license!", Toast.LENGTH_SHORT).show();
            Log.e(TAG, "License not valid! ------> Please check your license!");

            return false;
        }

        if (!checkPackageName(mContext, mLicense)) {
            Log.e(TAG, "Please chek your package name! Expected : " + mLicense.getPackageName() + "found:" + mContext.getPackageName());
            Toast.makeText(mContext, "Package name not valid!", Toast.LENGTH_SHORT).show();

            return false;
        }

        if (isSupportExpired()) {
            Toast.makeText(mContext, "License not valid!Please check your license! Looks like this version of the sdk is too new for your license.", Toast.LENGTH_SHORT).show();
            Log.e(TAG, "License not valid! ------> Please check your license! Looks like this version of the sdk is too new for your license.");

            return false;
        }

        return true;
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

    void stopPublish() {
        if (mFlvMuxer != null) {
            setPublishing(false);
            stopEncode();
            mFlvMuxer.stop();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.JELLY_BEAN_MR2) {
                if (((Activity) mContext).getRequestedOrientation() == ActivityInfo.SCREEN_ORIENTATION_LOCKED) {
                    ((Activity) mContext).setRequestedOrientation(mPreviousOrientation);
                }
            }
            stopTimer();
        }
    }

    boolean startRecord(String recPath) {
        if (!checkAccess()) { return false; }

        isRecording = true;

        setPreviewResolution();
        startEncode();
        requestKeyFrame();
        startTimer();

        return mMp4Muxer != null && mMp4Muxer.record(new File(recPath));
    }

    void stopRecord() {
        isRecording = false;
        stopEncode();
        if (mMp4Muxer != null) {
            mMp4Muxer.stop();
        }
        stopTimer();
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

    void startTimer() {
        if (!timerStarted) {
            timerStarted = true;
            timerHandler.postDelayed(timerAction, timerInterval);
            timerStartTime = System.currentTimeMillis();
        }
    }

    void stopTimer() {
        if (!isPublishing && !isRecording) {
            timerHandler.removeCallbacksAndMessages(null);
            timerStarted = false;
        }
    }

    void updatePublishTimer(long duration) {
        if (timeNotifier != null) {
            timeNotifier.notifyStreamingTimeUpdate(duration);
        }
    }

    void updateRecordTimer(long duration) {
        if (timeNotifier != null) {
            timeNotifier.notifyRecordTimeUpdate(duration);
        }
    }

    void swithToSoftEncoder() {
        mEncoder.switchToSoftEncoder();
    }

    void swithToHardEncoder() {
        mEncoder.switchToHardEncoder();
    }

    public boolean isSoftEncoder() {
        return mEncoder.isSoftEncoder();
    }

    public double getmSamplingFps() {
        return mSamplingFps;
    }

    public List<Size> getSupportedPictureSizes(int orientation) {
        List<Size> cameraSizes = mCameraView.getSupportedPreviewSizes();

        //for post lolipop we can also check if the encoder supports the resolutions
        if (android.os.Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            List<Size> supportedSizes = mEncoder.supportedEncodingResolutions(cameraSizes, orientation);
            return supportedSizes;
        }

        return cameraSizes;
    }

    SettingsResponse.VideoResolutionChangeResponse setOutputResolution(int width, int height, int orientation) {
        if (isPublishing) {
            return SettingsResponse.VideoResolutionChangeResponse.FAIL_STREAMING_ON;
        }

        //mCameraView.stopCamera();

        if (orientation == Configuration.ORIENTATION_PORTRAIT) {
            mCameraView.setPreviewResolution(width, height);
            mEncoder.setPortraitResolution(mCameraView.mPreviewHeight, mCameraView.mPreviewWidth);

        } else if (orientation == Configuration.ORIENTATION_LANDSCAPE) {
            mCameraView.setPreviewResolution(width, height);
            mEncoder.setLandscapeResolution(mCameraView.mPreviewWidth, mCameraView.mPreviewHeight);
        }

        mCameraPreview.setCameraPreviewOrientation(width, height, orientation);
        //mCameraView.startCamera();

        return SettingsResponse.VideoResolutionChangeResponse.SUCCESS;
    }

    public void setPreviewResolution() {
        mEncoder.setScreenOrientation(mContext.getResources().getConfiguration().orientation);
        mEncoder.setPreviewResolution(mCameraView.mPreviewWidth, mCameraView.mPreviewHeight);
    }

    public Size getPreviewResolution() {
        Size size = new Size(mCameraView.mPreviewWidth, mCameraView.mPreviewHeight);

        return size;
    }

    void setScreenOrientation(final int orientation) {
        if (!isPublishing) {
            stopEncode();
            stopRecord();
            mEncoder.setScreenOrientation(orientation);

            if (orientation == Configuration.ORIENTATION_PORTRAIT) {
                mEncoder.setPortraitResolution(mCameraView.mPreviewHeight, mCameraView.mPreviewWidth);
                //mEncoder.setPortraitResolution(mCameraView.mPreviewWidth, mCameraView.mPreviewHeight);

            } else if (orientation == Configuration.ORIENTATION_LANDSCAPE) {
                mEncoder.setLandscapeResolution(mCameraView.mPreviewWidth, mCameraView.mPreviewHeight);
                //mEncoder.setLandscapeResolution(mCameraView.mPreviewHeight, mCameraView.mPreviewWidth);
            }
            mCameraPreview.setCameraPreviewOrientation(mCameraView.mPreviewWidth, mCameraView.mPreviewHeight, orientation);
        }
    }

//    void setCameraPreviewOrientation(int height, int width, int orientation) {
//        if (orientation == Configuration.ORIENTATION_PORTRAIT) {
//            int pWidth = mCameraPreview.getWidth();
//            int pHeight = mCameraPreview.getHeight();
//
//            float ph = ((float)height * (float)pWidth) / (float)width;
//            float margin = (pHeight - ph) / 2.0f;
//
//            mCameraPreview.setCameraMargins(0, (int)margin, 0, (int)margin);
//        } else if (orientation == Configuration.ORIENTATION_LANDSCAPE) {
//            int pWidth = mCameraPreview.getWidth();
//            int pHeight = mCameraPreview.getHeight();
//
//            float ph = ((float) height * (float) pHeight) / (float)width;
//            float margin = (pWidth - ph) / 2.0f;
//
//            mCameraPreview.setCameraMargins((int)margin, 0, (int)margin, 0);
//        }
//
//        mCameraView.stopCamera();
//        mCameraView.setPreviewOrientation(orientation);
//        mCameraView.startCamera();
//    }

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
            mCameraView.setFramerate(framerate);
            mEncoder.setFramerate(mCameraView.getFramerate());

            return true;
        } catch (RuntimeException e) {
            return false;
        }
    }

    public int getKeyframeInterval() {
        return mEncoder.getKeyframeInterval();
    }

    public void setKeyframeInterval(int keyframeInterval) {
        mEncoder.setKeyframeInterval(keyframeInterval);
    }

    public double getCurrentBitrate() {
        if (mFlvMuxer != null) {
            return mFlvMuxer.getCurrentBitrate();
        } else {
            return  0;
        }
    }

    public void setVideoSmoothMode() {
        mEncoder.setVideoSmoothMode();
    }

    public void setSendAudioOnly(boolean flag) {
        sendAudioOnly = flag;
    }

    void switchCamera() {
        int id = 0;
        //for post lolipop we can also check if the camera is available
//        if (android.os.Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
//            CameraManager cameraManager = (CameraManager) mContext.getSystemService(Context.CAMERA_SERVICE);
//            try {
//                List<String> ids = Arrays.asList(cameraManager.getCameraIdList());
//                int index = ids.indexOf(String.valueOf(mCameraView.getCameraId()));
//                if (index != ids.size() - 1) {
//                    id = Integer.parseInt(ids.get(index + 1));
//                } else {
//                    id = Integer.parseInt(ids.get(0));
//                }
//            } catch (CameraAccessException e) {
//                e.printStackTrace();
//            }
//        } else {
            id = (mCameraView.getCameraId() == Camera.CameraInfo.CAMERA_FACING_BACK) ? Camera.CameraInfo.CAMERA_FACING_FRONT : Camera.CameraInfo.CAMERA_FACING_BACK;
  //      }

        setCameraId(id);
    }

    void setCameraId(int id) {
        if (mCameraView != null) {
            mCameraView.stopCamera();
            mCameraView.setCameraId(id);
            if (id == 0) {
                mEncoder.setCameraBackFace(id);
            } else {
                mEncoder.setCameraFrontFace(id);
            }
            if (mEncoder != null && mEncoder.isEnabled()) {
                mCameraView.enableEncoding();
            }
            mCameraView.startCamera();
        }
    }

    private void startAudio() {
        if (mic != null) {
            mic.startRecording();

            byte pcmBuffer[] = new byte[4096];
            while (aloop && !Thread.interrupted()) {
                AudioTimestamp ts = new AudioTimestamp();
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                    mic.getTimestamp(ts, AudioTimestamp.TIMEBASE_MONOTONIC);
                }
                int size = mic.read(pcmBuffer, 0, pcmBuffer.length);
                if (size <= 0) {
                    break;
                }
                if (sendVideoOnly) {
                    Arrays.fill( pcmBuffer, (byte) 0 );
                }

                mEncoder.onGetPcmFrame(pcmBuffer, size, ts);
            }
        }
    }

    public void sendVideoOnly() {
        sendVideoOnly = !sendVideoOnly;
    }

    public boolean isMute() {
        return sendVideoOnly;
    }

    public boolean isAudioSoftEncode() {
        return mEncoder.isAudioSoftEncode();
    }

    public boolean setAudioSoftEncode(boolean audioSoftEncode) {
        if (isPublishing) { return false; }

        mEncoder.setAudioSoftEncode(audioSoftEncode);

        return true;
    }

    private void stopAudio() {
        aloop = false;
        if (aworker != null) {
            aworker.interrupt();
            try {
                aworker.join();
            } catch (InterruptedException e) {
                e.printStackTrace();
                aworker.interrupt();
            }
            aworker = null;
        }

        if (mic != null) {
            mic.setRecordPositionUpdateListener(null);
            mic.stop();
            mic.stop();
            mic.release();
            mic = null;
        }
    }

    public void switchMute() {
        AudioManager audioManager = (AudioManager) mCameraView.getContext().getSystemService(Context.AUDIO_SERVICE);
        int oldMode = audioManager.getMode();
        audioManager.setMode(AudioManager.MODE_IN_COMMUNICATION);
        boolean isMute = !audioManager.isMicrophoneMute();
        audioManager.setMicrophoneMute(isMute);
        audioManager.setMode(oldMode);
    }

    void setRtmpHandler(RtmpHandler handler) {
        mFlvMuxer = new FlvMuxer(handler, this);
        if (mEncoder != null) {
            mEncoder.setFlvMuxer(mFlvMuxer);
        }
    }

    private void requestKeyFrame() {
        Bundle param = new Bundle();
        param.putInt(MediaCodec.PARAMETER_KEY_REQUEST_SYNC_FRAME, 0);
        try {
            if (mEncoder.getVideoEncoder() != null) {
                mEncoder.getVideoEncoder().setParameters(param);
            }
        } catch (IllegalStateException e) {
            e.printStackTrace();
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
        mEncoder.setPublisherState(this);
        if (mFlvMuxer != null) {
            mEncoder.setFlvMuxer(mFlvMuxer);
        }
        if (mMp4Muxer != null) {
            mEncoder.setMp4Muxer(mMp4Muxer);
        }
    }

    void setTimeHandler(TimeHandler handler) {
        timeNotifier = handler;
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
                //stopRecord();
            }
        };
        mainHandler.post(myRunnable);
    }

    @Override
    public boolean isPublishing() {
        return isPublishing;
    }

    @Override
    public boolean isRecording() {
        return isRecording;
    }

    @Override
    public String recordingState() {
        return mMp4Muxer.recordingState();
    }

    @Override
    public String streamingState() {
        return isPublishing ? "streaming" : "stopped";
    }

    @Override
    public String getOrientation() {
        return mCameraView.getPreviewOrientation() == Configuration.ORIENTATION_PORTRAIT ? "portrait" : "landscape";
    }

    void setPublishing(boolean publishing) {
        isPublishing = publishing;

        OverlayWebInterface.getInstance().onStreamingStateChanged(isPublishing ? "streaming" : "stopped");
    }
}
