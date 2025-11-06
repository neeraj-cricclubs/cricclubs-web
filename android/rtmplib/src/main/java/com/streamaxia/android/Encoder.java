package com.streamaxia.android;

import android.content.Context;
import android.content.res.Configuration;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.AudioTimestamp;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaCodecList;
import android.media.MediaFormat;
import android.media.MediaRecorder;
import android.os.Build;
import androidx.annotation.NonNull;
import androidx.annotation.RequiresApi;
import android.util.Log;

import com.streamaxia.android.handlers.EncoderHandler;
import com.streamaxia.android.utils.Orientation;
import com.streamaxia.android.utils.Size;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;



/**
 * Created by Leo Ma on 4/1/2016.
 */
@SuppressWarnings("deprecation")
public class Encoder {
    private static final String TAG = "Encoder";

    public static final String VCODEC = "video/avc";
    public static final String ACODEC = "audio/mp4a-latm";
    public static String x264Preset = "veryfast";
    public static int vPrevWidth = 640;
    public static int vPrevHeight = 480;
    public static int vPortraitWidth = 480;
    public static int vPortraitHeight = 640;
    public static int vLandscapeWidth = 640;
    public static int vLandscapeHeight = 480;
    public static int vOutWidth = 480;   // Note: the stride of resolution must be set as 16x for hard encoding with some chip like MTK
    public static int vOutHeight = 640;  // Since Y component is quadruple size as U and V component, the stride must be set as 32x
    public static int vBitrate = 1200 * 1024;  // 1200 kbps
    public static final int ASAMPLERATE = 44100;
    public static int aChannelConfig = AudioFormat.CHANNEL_IN_STEREO;
    public static final int ABITRATE = 128 * 1024;  // 64 kbps
    public static final int VFPS = 24;

    private int mOrientation = Configuration.ORIENTATION_PORTRAIT;
    public int mCameraId = 0;
    private Context mContext;

    private FlvMuxer flvMuxer;
    private Mp4Muxer mp4Muxer;

    private MediaCodecInfo vmci;
    private MediaCodec vencoder;
    private MediaCodec aencoder;
    private MediaCodec.BufferInfo vebi = new MediaCodec.BufferInfo();
    private MediaCodec.BufferInfo aebi = new MediaCodec.BufferInfo();

    private EncoderHandler mHandler;
    private boolean networkWeakTriggered = false;
    private boolean mCameraFaceFront = true;
    private boolean useSoftEncoder = false;
    private boolean canSoftEncode = false;

    private long mPresentTimeUs;

    private int mVideoColorFormat;

    private int videoFlvTrack;
    private int videoMp4Track;
    private int audioFlvTrack;
    private int audioMp4Track;

    private boolean inBufferReady = false;
    private boolean outBufferReady = false;

    private boolean isEncoding = false;
    private RTMPPublisherState publisherState;

    private Orientation orientationHelper = new Orientation();

    private byte[] audioConfig;
    private boolean audioSoftEncode = false;
    private long currentTs = 0;

    private int framerate = 24;
    private int keyframeInterval = 48;

    private boolean externalSource = false;

    // Y, U (Cb) and V (Cr)
    // yuv420                     yuv yuv yuv yuv
    // yuv420p (planar)   yyyy*2 uu vv
    // yuv420sp(semi-planner)   yyyy*2 uv uv
    // I420 -> YUV420P   yyyy*2 uu vv
    // YV12 -> YUV420P   yyyy*2 vv uu
    // NV12 -> YUV420SP  yyyy*2 uv uv
    // NV21 -> YUV420SP  yyyy*2 vu vu
    // NV16 -> YUV422SP  yyyy uv uv
    // YUY2 -> YUV422SP  yuyv yuyv

    public Encoder(EncoderHandler handler, Context context) {
        mContext = context;
        mHandler = handler;
        mVideoColorFormat = chooseVideoEncoder();
    }

    public int getFramerate() {
        return framerate;
    }

    public void setFramerate(int framerate) {
        this.framerate = framerate;
    }

    public int getKeyframeInterval() {
        return keyframeInterval;
    }

    public MediaCodec getVideoEncoder() {
        return vencoder;
    }

    public void setKeyframeInterval(int keyframeInterval) {
        this.keyframeInterval = keyframeInterval;
    }

    public boolean isExternalSource() {
        return externalSource;
    }

    public void setExternalSource(boolean externalSource) {
        this.externalSource = externalSource;
    }

    public void setVideoColorFormat(int mVideoColorFormat) {
        this.mVideoColorFormat = mVideoColorFormat;
    }

    public boolean isEncoding() {
        return isEncoding;
    }

    public void setPublisherState(RTMPPublisherState publisherState) {
        this.publisherState = publisherState;
    }

    public void setFlvMuxer(FlvMuxer flvMuxer) {
        this.flvMuxer = flvMuxer;
    }

    public void setMp4Muxer(Mp4Muxer mp4Muxer) {
        this.mp4Muxer = mp4Muxer;
    }

    @RequiresApi(api = Build.VERSION_CODES.LOLLIPOP)
    private void setVideoEncoderCallback() {
        vencoder.setCallback(new MediaCodec.Callback() {
            @Override
            public void onInputBufferAvailable(@NonNull MediaCodec mediaCodec, int i) {
                inBufferReady = true;
            }

            @Override
            public void onOutputBufferAvailable(@NonNull MediaCodec mediaCodec, int i, @NonNull MediaCodec.BufferInfo bufferInfo) {
                outBufferReady = true;
            }

            @Override
            public void onError(@NonNull MediaCodec mediaCodec, @NonNull MediaCodec.CodecException e) {

            }

            @Override
            public void onOutputFormatChanged(@NonNull MediaCodec mediaCodec, @NonNull MediaFormat mediaFormat) {

            }
        });
    }

    public boolean start() {
        isEncoding = true;
        inBufferReady = false;
        outBufferReady = false;

        if (flvMuxer == null || mp4Muxer == null) {
            isEncoding = false;
            return false;
        }

        // the referent PTS for video and audio encoder.
        mPresentTimeUs = System.nanoTime() / 1000;
        currentTs = 0;

        // Note: the stride of resolution must be set as 16x for hard encoding with some chip like MTK
        // Since Y component is quadruple size as U and V component, the stride must be set as 32x
        if (!useSoftEncoder && (vOutWidth % 32 != 0 || vOutHeight % 32 != 0)) {
            if (vmci.getName().contains("MTK")) {
                //throw new AssertionError("MTK encoding revolution stride must be 32x");
            }
        }

        setEncoderResolution(vOutWidth, vOutHeight);
        setEncoderFps(framerate);
        setEncoderGop(keyframeInterval);
        // Unfortunately for some android phone, the output fps is less than 10 limited by the
        // capacity of poor cheap chips even with x264. So for the sake of quick appearance of
        // the first picture on the player, a spare lower GOP value is suggested. But note that
        // lower GOP will produce more I frames and therefore more streaming data flow.
        // setEncoderGop(15);
        setEncoderBitrate(vBitrate);
        setEncoderPreset(x264Preset);

        if (useSoftEncoder) {
            canSoftEncode = openSoftEncoder();
            if (!canSoftEncode) {
                isEncoding = false;
                return false;
            }
        }

        int ach = aChannelConfig == AudioFormat.CHANNEL_IN_STEREO ? 2 : 1;
        if (!audioSoftEncode) {
            // aencoder pcm to aac raw stream.
            // requires sdk level 16+, Android 4.1, 4.1.1, the JELLY_BEAN
            try {
                MediaCodecInfo info = chooseAudioEncoder(ACODEC);
                if (info != null) {
                    aencoder = MediaCodec.createByCodecName(info.getName());
                } else {
                    aencoder = MediaCodec.createEncoderByType(ACODEC);
                }
            } catch (IOException e) {
                Log.e(TAG, "create aencoder failed.");
                e.printStackTrace();
                isEncoding = false;
                return false;
            }

            // setup the aencoder.
            // @see https://developer.android.com/reference/android/media/MediaCodec.html
            MediaFormat audioFormat = MediaFormat.createAudioFormat(ACODEC, ASAMPLERATE, ach);
            audioFormat.setInteger(MediaFormat.KEY_BIT_RATE, ABITRATE);
            audioFormat.setInteger("encoder-delay", 0);
            audioFormat.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 0);
//        audioFormat.setInteger(MediaFormat.KEY_AAC_PROFILE,
//                MediaCodecInfo.CodecProfileLevel.AACObjectLC);
//        audioFormat.setInteger(MediaFormat.KEY_AAC_SBR_MODE, 2);
            aencoder.configure(audioFormat, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
            // add the audio tracker to muxer.
            audioFlvTrack = flvMuxer.addTrack(audioFormat);
            audioMp4Track = mp4Muxer.addTrack(audioFormat);
        } else {
            audioConfig = initAudioEncoder(ASAMPLERATE, ach, ABITRATE);
        }

        // vencoder yuv to 264 es stream.
        // requires sdk level 16+, Android 4.1, 4.1.1, the JELLY_BEAN
        try {
            vencoder = MediaCodec.createByCodecName(vmci.getName());
        } catch (IOException e) {
            Log.e(TAG, "create vencoder failed.");
            e.printStackTrace();
            isEncoding = false;
            return false;
        }

        if (android.os.Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            //setVideoEncoderCallback();
        }

        // setup the vencoder.
        // Note: landscape to portrait, 90 degree rotation, so we need to switch width and height in configuration
        MediaFormat videoFormat = MediaFormat.createVideoFormat(VCODEC, vOutWidth, vOutHeight);
        videoFormat.setInteger(MediaFormat.KEY_COLOR_FORMAT, mVideoColorFormat);
        videoFormat.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 0);
        videoFormat.setInteger(MediaFormat.KEY_BIT_RATE, vBitrate);
        videoFormat.setInteger(MediaFormat.KEY_FRAME_RATE, framerate);
        videoFormat.setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, keyframeInterval / framerate);
        vencoder.configure(videoFormat, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
        // add the video tracker to muxer.
        videoFlvTrack = flvMuxer.addTrack(videoFormat);
        videoMp4Track = mp4Muxer.addTrack(videoFormat);

        // start device and encoder.
        vencoder.start();

        if (!audioSoftEncode) {
            aencoder.start();
        }
        return true;
    }

    public void stop() {
        if (useSoftEncoder) {
            closeSoftEncoder();
            canSoftEncode = false;
        }

        if (aencoder != null) {
            Log.i(TAG, "stop aencoder");
            aencoder.stop();
            aencoder.release();
            aencoder = null;
        }

        if (vencoder != null) {
            Log.i(TAG, "stop vencoder");
            vencoder.stop();
            vencoder.release();
            vencoder = null;
        }

        isEncoding = false;
    }

    public boolean isAudioSoftEncode() {
        return audioSoftEncode;
    }

    public void setAudioSoftEncode(boolean audioSoftEncode) {
        this.audioSoftEncode = audioSoftEncode;
    }

    public void setCameraFrontFace(int cameraId) {
        mCameraFaceFront = true;
        mCameraId = cameraId;
    }

    public void setCameraBackFace(int cameraId) {
        mCameraFaceFront = false;
        mCameraId = cameraId;
    }

    public void switchToSoftEncoder() {
        useSoftEncoder = true;
    }

    public void switchToHardEncoder() {
        useSoftEncoder = false;
    }

    public boolean isSoftEncoder() {
        return useSoftEncoder;
    }

    public boolean canHardEncode() {
        return vencoder != null;
    }

    public boolean canSoftEncode() {
        return canSoftEncode;
    }

    public boolean isEnabled() {
        return canHardEncode() || canSoftEncode();
    }

    public void setPreviewResolution(int width, int height) {
        vPrevWidth = width;
        vPrevHeight = height;
    }

    public void setPortraitResolution(int width, int height) {
        vOutWidth = width;
        vOutHeight = height;
        vPortraitWidth = width;
        vPortraitHeight = height;
        vLandscapeWidth = height;
        vLandscapeHeight = width;
    }

    public void setLandscapeResolution(int width, int height) {
        vOutWidth = width;
        vOutHeight = height;
        vLandscapeWidth = width;
        vLandscapeHeight = height;
        vPortraitWidth = height;
        vPortraitHeight = width;
    }

    public void seVideoBitrate(int bitrate) {
        vBitrate = bitrate;
    }

    public void setVideoHDMode() {
        vBitrate = 1200 * 1024;  // 1200 kbps
        x264Preset = "veryfast";
    }

    public void setVideoSmoothMode() {
        vBitrate = 500 * 1024;  // 500 kbps
        x264Preset = "superfast";
    }

    public int getPreviewWidth() {
        return vPrevWidth;
    }

    public int getPreviewHeight() {
        return vPrevHeight;
    }

    public int getOutputWidth() {
        return vOutWidth;
    }

    public int getOutputHeight() {
        return vOutHeight;
    }

    public void setScreenOrientation(int orientation) {
        mOrientation = orientation;
        if (mOrientation == Configuration.ORIENTATION_PORTRAIT) {
            vOutWidth = vPortraitWidth;
            vOutHeight = vPortraitHeight;
        } else if (mOrientation == Configuration.ORIENTATION_LANDSCAPE) {
            vOutWidth = vLandscapeWidth;
            vOutHeight = vLandscapeHeight;
        }

        // Note: the stride of resolution must be set as 16x for hard encoding with some chip like MTK
        // Since Y component is quadruple size as U and V component, the stride must be set as 32x
        if (!useSoftEncoder && (vOutWidth % 32 != 0 || vOutHeight % 32 != 0)) {
            if (vmci.getName().contains("MTK")) {
                //throw new AssertionError("MTK encoding revolution stride must be 32x");
            }
        }

        setEncoderResolution(vOutWidth, vOutHeight);
    }

    private void onProcessedYuvFrame(byte[] yuvFrame, long pts) {
        //for post lolipop we can also check if buffers are ready
        if (android.os.Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            if (!inBufferReady || !outBufferReady) {
                //return;
            }
        }

        if (vencoder == null) {
            return;
        }
        ByteBuffer[] inBuffers = vencoder.getInputBuffers();
        ByteBuffer[] outBuffers = vencoder.getOutputBuffers();

        int inBufferIndex = vencoder.dequeueInputBuffer(-1);
        if (inBufferIndex >= 0) {
            ByteBuffer bb = inBuffers[inBufferIndex];
            bb.clear();
            bb.put(yuvFrame, 0, yuvFrame.length);
            vencoder.queueInputBuffer(inBufferIndex, 0, yuvFrame.length, pts, 0);
        }

        for (; ; ) {
            MediaCodec.BufferInfo vebi = new MediaCodec.BufferInfo();
            int outBufferIndex = vencoder.dequeueOutputBuffer(vebi, 0);
            if (outBufferIndex >= 0) {
                ByteBuffer bb = outBuffers[outBufferIndex];
                onEncodedAnnexbFrame(bb, vebi);
                vencoder.releaseOutputBuffer(outBufferIndex, false);
            } else {
                break;
            }
        }
    }

    private void onSoftEncodedData(byte[] es, long pts, boolean isKeyFrame) {
        ByteBuffer bb = ByteBuffer.wrap(es);
        vebi.offset = 0;
        vebi.size = es.length;
        vebi.presentationTimeUs = pts;
        vebi.flags = isKeyFrame ? MediaCodec.BUFFER_FLAG_KEY_FRAME : 0;
        onEncodedAnnexbFrame(bb, vebi);
    }

    // when got encoded h264 es stream.
    private void onEncodedAnnexbFrame(ByteBuffer es, MediaCodec.BufferInfo bi) {
        if (bi.size < 64) {
            mp4Muxer.writeSampleData(videoMp4Track, es.duplicate(), bi);
            if (publisherState.isPublishing()) {
                flvMuxer.writeSampleData(videoFlvTrack, es, bi);
            }
        } else {
            //if (publisherState.isRecording()) {
                mp4Muxer.writeSampleData(videoMp4Track, es.duplicate(), bi);
            //}
            if (publisherState.isPublishing()) {
                // Check video frame cache number to judge the networking situation.
                // Just cache GOP / FPS seconds data according to latency.
                AtomicInteger videoFrameCacheNumber = flvMuxer.getVideoFrameCacheNumber();
                if (videoFrameCacheNumber != null && videoFrameCacheNumber.get() < keyframeInterval) {
                    flvMuxer.writeSampleData(videoFlvTrack, es, bi);

                    if (networkWeakTriggered) {
                        networkWeakTriggered = false;
                        mHandler.notifyNetworkResume();
                    }
                } else {
                    mHandler.notifyNetworkWeak();
                    networkWeakTriggered = true;
                }
            }
        }
    }

    // when got encoded aac raw stream.
    private void onEncodedAacFrame(ByteBuffer es, MediaCodec.BufferInfo bi) {
        //if (publisherState.isRecording()) {
            mp4Muxer.writeSampleData(audioMp4Track, es.duplicate(), bi);
        //}
        if (publisherState.isPublishing()) {
            // Check video frame cache number to judge the networking situation.
            // Just cache GOP / FPS seconds data according to latency.
            AtomicInteger videoFrameCacheNumber = flvMuxer.getVideoFrameCacheNumber();
            if (videoFrameCacheNumber != null && videoFrameCacheNumber.get() < keyframeInterval) {
                flvMuxer.writeSampleData(audioFlvTrack, es, bi);
            }
        }
    }

    private boolean sendMeta = true;
    public void onGetPcmFrame(byte[] data, int size, AudioTimestamp ts) {
        // Check video frame cache number to judge the networking situation.
        // Just cache GOP / FPS seconds data according to latency.

        if (!audioSoftEncode) {
            ByteBuffer[] inBuffers = aencoder.getInputBuffers();
            ByteBuffer[] outBuffers = aencoder.getOutputBuffers();

            int inBufferIndex = aencoder.dequeueInputBuffer(-1);
            if (inBufferIndex >= 0) {
                ByteBuffer bb = inBuffers[inBufferIndex];
                bb.clear();
                bb.put(data, 0, size);

                //long pts = (count) * (1024 * (1000000 / ASAMPLERATE));
                //count++;

                currentTs += 1024.0 * (1000000.0 / ASAMPLERATE);
                //Log.d(TAG, "SIZY: " + size);
                long pts = currentTs;
                if (isPixel()) {
                    pts = System.nanoTime() / 1000 - mPresentTimeUs;
                }

                // count++;
                if (currentTs == 0) {
                    currentTs = mPresentTimeUs;
                }
                aencoder.queueInputBuffer(inBufferIndex, 0, size, pts, 0);
            }

            for (; ; ) {
                MediaCodec.BufferInfo aebi = new MediaCodec.BufferInfo();
                int outBufferIndex = aencoder.dequeueOutputBuffer(aebi, 0);
                if (outBufferIndex >= 0) {
                    ByteBuffer bb = outBuffers[outBufferIndex];
                    //long pts = System.nanoTime() / 1000 - mPresentTimeUs;
                    //aebi.presentationTimeUs = pts;
                    onEncodedAacFrame(bb, aebi);
                    aencoder.releaseOutputBuffer(outBufferIndex, false);
                } else {
                    break;
                }
            }
        } else {
            if (sendMeta && (audioConfig != null)) {
                sendMeta = false;

                aebi.size = audioConfig.length;
                aebi.offset = 0;

                onEncodedAacFrame(ByteBuffer.wrap(audioConfig), aebi);
            }

            byte[] accData = softEncodeAudio(data, 2048, size);
            //long pts = System.nanoTime() / 1000 - mPresentTimeUs;

            //long pts = count;
            //count += 22100;
            currentTs += 1024.0 * (1000000.0 / ASAMPLERATE);
            long pts = currentTs;

            if (isPixel()) {
                pts = System.nanoTime() / 1000 - mPresentTimeUs;
            }
           // count++;
            if (currentTs == 0) {
                currentTs = mPresentTimeUs;
            }

            if (accData.length > 0) {
                aebi.size = accData.length;
                aebi.offset = 0;
                aebi.presentationTimeUs = pts;

                onEncodedAacFrame(ByteBuffer.wrap(accData), aebi);

            } else {

            }
        }
    }

    public void onGetRgbaFrame(byte[] data, int width, int height) {
        //long pts = System.nanoTime() / 1000 - mPresentTimeUs;
        long pts = currentTs;
        if (isPixel()) {
            pts = System.nanoTime() / 1000 - mPresentTimeUs;
        }
        if (useSoftEncoder) {
            if (mOrientation == Configuration.ORIENTATION_PORTRAIT) {
                swPortraitYuvFrame(data, pts);
            } else {
                swLandscapeYuvFrame(data, pts);
            }
        } else {
            //byte[] processedData = mOrientation == Configuration.ORIENTATION_PORTRAIT ?
            //        hwPortraitYuvFrame(data) : hwLandscapeYuvFrame(data);
            byte[] processedData = hwRgbaFrame(data, width, height);
            if (processedData != null) {
                onProcessedYuvFrame(processedData, pts);
            } else {
                mHandler.notifyEncodeIllegalArgumentException(new IllegalArgumentException("libyuv failure"));
            }
        }

    }

    private byte[] hwRgbaFrame(byte[] data, int width, int height) {
        switch (mVideoColorFormat) {
            case MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420Planar:
                return RGBAToI420(data, width, height, true, 180);
            case MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420SemiPlanar:
                return RGBAToNV12(data, width, height, true, 180);
            default:
                throw new IllegalStateException("Unsupported color format!");
        }
    }

    public void onGetYuvFrame(byte[] data) {
        //long pts = System.nanoTime() / 1000 - mPresentTimeUs;
        long pts = currentTs;
        if (isPixel()) {
            pts = System.nanoTime() / 1000 - mPresentTimeUs;
        }
        if (useSoftEncoder) {
            if (mOrientation == Configuration.ORIENTATION_PORTRAIT) {
                swPortraitYuvFrame(data, pts);
            } else {
                swLandscapeYuvFrame(data, pts);
            }
        } else {
            byte[] processedData = mOrientation == Configuration.ORIENTATION_PORTRAIT ?
                    hwPortraitYuvFrame(data) : hwLandscapeYuvFrame(data);
            if (processedData != null) {
                onProcessedYuvFrame(processedData, pts);
            } else {
                mHandler.notifyEncodeIllegalArgumentException(new IllegalArgumentException("libyuv failure"));
            }
        }

    }

    private byte[] hwPortraitYuvFrame(byte[] data) {
        int rotation = orientationHelper.encoderRotation(mCameraId, mOrientation, mContext);

        if (mCameraFaceFront) {
            switch (mVideoColorFormat) {
                case MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420Planar:
                    return NV21ToI420(data, vPrevWidth, vPrevHeight, true, rotation);
                case MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420SemiPlanar:
                    return NV21ToNV12(data, vPrevWidth, vPrevHeight, true, rotation);
                default:
                    throw new IllegalStateException("Unsupported color format!");
            }
        } else {
            switch (mVideoColorFormat) {
                case MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420Planar:
                    return NV21ToI420(data, vPrevWidth, vPrevHeight, false, rotation);
                case MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420SemiPlanar:
                    return NV21ToNV12(data, vPrevWidth, vPrevHeight, false, rotation);
                default:
                    throw new IllegalStateException("Unsupported color format!");
            }
        }
    }

    private byte[] hwLandscapeYuvFrame(byte[] data) {
        if (externalSource) {
            return data;
        }

        int rotation = orientationHelper.encoderRotation(mCameraId, mOrientation, mContext);

        if (orientationHelper.getScreenOrientation(mContext) == Orientation.ScreenOrientation.LANDSCAPE) {
            if (mCameraFaceFront) {
                switch (mVideoColorFormat) {
                    case MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420Planar:
                        return NV21ToI420(data, vPrevWidth, vPrevHeight, true, rotation);
                    case MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420SemiPlanar:
                        return NV21ToNV12(data, vPrevWidth, vPrevHeight, true, rotation);
                    default:
                        throw new IllegalStateException("Unsupported color format!");
                }
            } else {
                switch (mVideoColorFormat) {
                    case MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420Planar:
                        return NV21ToI420(data, vPrevWidth, vPrevHeight, false, rotation);
                    case MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420SemiPlanar:
                        return NV21ToNV12(data, vPrevWidth, vPrevHeight, false, rotation);
                    default:
                        throw new IllegalStateException("Unsupported color format!");
                }
            }
        } else {
            if (mCameraFaceFront) {
                switch (mVideoColorFormat) {
                    case MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420Planar:
                        return NV21ToI420(data, vPrevWidth, vPrevHeight, true, rotation);
                    case MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420SemiPlanar:
                        return NV21ToNV12(data, vPrevWidth, vPrevHeight, true, rotation);
                    default:
                        throw new IllegalStateException("Unsupported color format!");
                }
            } else {
                switch (mVideoColorFormat) {
                    case MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420Planar:
                        return NV21ToI420(data, vPrevWidth, vPrevHeight, false, rotation);
                    case MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420SemiPlanar:
                        return NV21ToNV12(data, vPrevWidth, vPrevHeight, false, rotation);
                    default:
                        throw new IllegalStateException("Unsupported color format!");
                }
            }
        }
    }

    private void swPortraitYuvFrame(byte[] data, long pts) {
        if (mCameraFaceFront) {
            NV21SoftEncode(data, vPrevWidth, vPrevHeight, true, 270, pts);
        } else {
            NV21SoftEncode(data, vPrevWidth, vPrevHeight, false, 90, pts);
        }
    }

    private void swLandscapeYuvFrame(byte[] data, long pts) {
        if (orientationHelper.getScreenOrientation(mContext) == Orientation.ScreenOrientation.LANDSCAPE) {
            if (mCameraFaceFront) {
                NV21SoftEncode(data, vPrevWidth, vPrevHeight, true, 0, pts);
            } else {
                NV21SoftEncode(data, vPrevWidth, vPrevHeight, false, 0, pts);
            }
        } else {
            if (mCameraFaceFront) {
                NV21SoftEncode(data, vPrevWidth, vPrevHeight, true, 180, pts);
            } else {
                NV21SoftEncode(data, vPrevWidth, vPrevHeight, false, 180, pts);
            }
        }
    }

    public AudioRecord chooseAudioRecord() {
        AudioRecord mic = new AudioRecord(MediaRecorder.AudioSource.MIC, Encoder.ASAMPLERATE,
                aChannelConfig, AudioFormat.ENCODING_PCM_16BIT, getPcmBufferSize() * 4);
        if (mic.getState() != AudioRecord.STATE_INITIALIZED) {
            mic = new AudioRecord(MediaRecorder.AudioSource.DEFAULT, Encoder.ASAMPLERATE,
                    AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, getPcmBufferSize() * 4);
            if (mic.getState() != AudioRecord.STATE_INITIALIZED) {
                mic = null;
            } else {
                Encoder.aChannelConfig = AudioFormat.CHANNEL_IN_MONO;
            }
        } else {
            //Encoder.aChannelConfig = AudioFormat.CHANNEL_IN_STEREO;
        }

        return mic;
    }

    private int getPcmBufferSize() {
        int pcmBufSize = AudioRecord.getMinBufferSize(ASAMPLERATE, AudioFormat.CHANNEL_IN_STEREO,
                AudioFormat.ENCODING_PCM_16BIT) + 8191;
        return pcmBufSize - (pcmBufSize % 8192);
    }

    // choose the video encoder by name.
    private MediaCodecInfo chooseVideoEncoder(String name) {
        int nbCodecs = MediaCodecList.getCodecCount();
        for (int i = 0; i < nbCodecs; i++) {
            MediaCodecInfo mci = MediaCodecList.getCodecInfoAt(i);
            if (!mci.isEncoder()) {
                continue;
            }

            String[] types = mci.getSupportedTypes();
            for (int j = 0; j < types.length; j++) {
                if (types[j].equalsIgnoreCase(VCODEC)) {
                    Log.i(TAG, String.format("vencoder %s types: %s", mci.getName(), types[j]));
                    if (name == null) {
                        return mci;
                    }

                    if (mci.getName().contains(name)) {
                        return mci;
                    }
                }
            }
        }

        return null;
    }

    // choose the right supported color format. @see below:
    private int chooseVideoEncoder() {
        // choose the encoder "video/avc":
        //      1. select default one when type matched.
        //      2. google avc is unusable.
        //      3. choose qcom avc.
        //vmci = chooseVideoEncoder(null);
        if (isPixel()) {
            vmci = chooseVideoEncoder("google");
        } else {
            vmci = chooseVideoEncoder(null);
        }
        //vmci = chooseVideoEncoder("qcom");

        int matchedColorFormat = 0;
        MediaCodecInfo.CodecCapabilities cc = vmci.getCapabilitiesForType(VCODEC);
        for (int i = 0; i < cc.colorFormats.length; i++) {
            int cf = cc.colorFormats[i];
            Log.i(TAG, String.format("vencoder %s supports color fomart 0x%x(%d)", vmci.getName(), cf, cf));

            // choose YUV for h.264, prefer the bigger one.
            // corresponding to the color space transform in onPreviewFrame
            if (cf >= cc.COLOR_FormatYUV420Planar && cf <= cc.COLOR_FormatYUV420SemiPlanar) {
                if (cf > matchedColorFormat) {
                    matchedColorFormat = cf;
                }
            }
        }

        for (int i = 0; i < cc.profileLevels.length; i++) {
            MediaCodecInfo.CodecProfileLevel pl = cc.profileLevels[i];
            Log.i(TAG, String.format("vencoder %s support profile %d, level %d", vmci.getName(), pl.profile, pl.level));
        }

        Log.i(TAG, String.format("vencoder %s choose color format 0x%x(%d)", vmci.getName(), matchedColorFormat, matchedColorFormat));
        return matchedColorFormat;
    }

    private MediaFormat videoFormat(int width, int height) {
        MediaFormat videoFormat = MediaFormat.createVideoFormat(VCODEC, width, height);
        videoFormat.setInteger(MediaFormat.KEY_COLOR_FORMAT, mVideoColorFormat);
        videoFormat.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 0);
        videoFormat.setInteger(MediaFormat.KEY_BIT_RATE, vBitrate);
        videoFormat.setInteger(MediaFormat.KEY_FRAME_RATE, framerate);
        videoFormat.setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, keyframeInterval / framerate);

        return videoFormat;
    }

    private boolean isPixel() {
        String name = Build.MODEL;

        return (name != null && name.contains("Pixel"));
    }

    @RequiresApi(Build.VERSION_CODES.LOLLIPOP)
    public List<Size> supportedEncodingResolutions(List<Size> availableResolutions, int orientation) {
        List<Size> supported = new ArrayList<>();
        MediaCodecInfo.CodecCapabilities capabilities = vmci.getCapabilitiesForType(MediaFormat.MIMETYPE_VIDEO_AVC);

        for (Size size : availableResolutions) {
            MediaFormat videoFormat = null;
            Size newSize = null;
            if (orientation == Configuration.ORIENTATION_PORTRAIT) {
                videoFormat = videoFormat(size.height, size.width);
                newSize = size;//new Size(size.height, size.width);
            } else {
                newSize = size;
                videoFormat = videoFormat(size.width, size.height);
            }
            if (capabilities.isFormatSupported(videoFormat)) {
                supported.add(newSize);
            }
        }

        return supported;
    }

    protected MediaCodecInfo chooseAudioEncoder(String mime) {
        List<MediaCodecInfo> codecInfoList = getAllAudioEncoders(mime);
        for (MediaCodecInfo info : codecInfoList) {
            String name = info.getName().toLowerCase();
            if (isPixel()) {
                if (name.contains("c2.android")) return info;
            } else {
                if (name.contains("omx.google")) return info;
            }
        }
        if (codecInfoList.size() > 0) {
            return codecInfoList.get(0);
        } else {
            return null;
        }
    }

    public List<MediaCodecInfo> getAllAudioEncoders(String mime) {
        List<MediaCodecInfo> infoList = new ArrayList<>();

        List<MediaCodecInfo> mediaCodecInfos = new ArrayList<>();
        MediaCodecList codecs = new MediaCodecList(MediaCodecList.ALL_CODECS);
        mediaCodecInfos.addAll(Arrays.asList(codecs.getCodecInfos()));

        for (MediaCodecInfo info : mediaCodecInfos) {
            if (!info.isEncoder()) {
                continue;
            }
            String[] types = info.getSupportedTypes();
            for (String type : types) {
                if (type.equalsIgnoreCase(mime)) {
                    infoList.add(info);
                }
            }
        }
        return infoList;
    }


    interface RTMPPublisherState {
        boolean isPublishing();
        boolean isRecording();
    }

    private native void setEncoderResolution(int outWidth, int outHeight);
    private native void setEncoderFps(int fps);
    private native void setEncoderGop(int gop);
    private native void setEncoderBitrate(int bitrate);
    private native void setEncoderPreset(String preset);
    private native byte[] NV21ToI420(byte[] yuvFrame, int width, int height, boolean flip, int rotate);
    private native byte[] NV21ToNV12(byte[] yuvFrame, int width, int height, boolean flip, int rotate);
    private native int NV21SoftEncode(byte[] yuvFrame, int width, int height, boolean flip, int rotate, long pts);
    private native boolean openSoftEncoder();
    private native void closeSoftEncoder();

    private native byte[] initAudioEncoder(int sampleRate, int channels, int bitrate);
    private native byte[] softEncodeAudio(byte[] frame, int samplesNum, int size);

    private native byte[] RGBAToI420(byte[] frame, int width, int height, boolean flip, int rotate);
    private native byte[] RGBAToNV12(byte[] frame, int width, int height, boolean flip, int rotate);
    private native int RGBASoftEncode(byte[] frame, int width, int height, boolean flip, int rotate, long pts);


    static {
        System.loadLibrary("yuv");
        System.loadLibrary("enc");
    }
}
