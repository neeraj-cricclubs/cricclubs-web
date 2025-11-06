package com.streamaxia.android.streamer;

import android.content.Context;

import com.streamaxia.android.handlers.EncoderHandler;
import com.streamaxia.android.handlers.RecordHandler;
import com.streamaxia.android.handlers.RtmpHandler;
import com.streamaxia.android.utils.Size;

public class StreamaxiaStreamer {

    private RTMPStreamer mRTMPStreamer;

    /**
     * StreamaxiaStreamer constructor
     */
    public StreamaxiaStreamer(Context context) {
        mRTMPStreamer = new RTMPStreamer(context);
    }

    /**
     * When invoked will start the process of streaming
     *
     * @param rtmpUrl - the url of endpoint
     */
    public void startPublish(String rtmpUrl) {
        mRTMPStreamer.startPublish(rtmpUrl);
    }

    /**
     * When invoked will stop the streaming process
     */
    public void stopPublish() {
        mRTMPStreamer.stopPublish();
    }

    /**
     * When invoked it will start the local recording/saving of the video
     *
     * @param recordingPath - the path where to save the video
     */
    public boolean startRecord(String recordingPath) {
        return mRTMPStreamer.startRecord(recordingPath);
    }

    /**
     * When invoked it will stop the last initiated recording.
     */
    public void stopRecord() {
        mRTMPStreamer.stopRecord();
    }

    /**
     * When invoked it will pause the recording of the video.
     */
    public void pauseRecord() {
        mRTMPStreamer.pauseRecord();
    }

    /**
     * When invoked it will resume the recording of the video, if the {@link #pauseRecord()}
     */
    public void resumeRecord() {
        mRTMPStreamer.resumeRecord();
    }

    /**
     * Send audio frames if the streamer publishing is already enabled. Maximum supported buffer length is 4096.
     */
    public void sendAudioFrames(byte[] data) {
        mRTMPStreamer.sendAudioFrames(data, Math.min(data.length, 4096), null);
    }

    /**
     * Send video frames if the streamer publishing is already enabled.
     */
    public void sendVideoFrames(byte[] data) {
        mRTMPStreamer.sendVideoFrames(data);
    }

    /**
     * When invoked will switch the encoder to software encoding.
     */
    public void switchToSoftEncoder() {
        mRTMPStreamer.swithToSoftEncoder();
    }

    /**
     * When invoked will switch the encoder to hardware encoding.
     */
    public void switchToHardEncoder() {
        mRTMPStreamer.swithToHardEncoder();
    }

    /**
     * Sets the publisher event on the Streamer object.
     *
     * @param handler - new {@link RtmpHandler} instance
     */
    public void setRtmpHandler(RtmpHandler handler) {
        mRTMPStreamer.setRtmpHandler(handler);
    }

    /**
     * Sets the publisher event on the Streamer object.
     *
     * @param handler - new {@link RecordHandler} instance
     */
    public void setRecordEventHandler(RecordHandler handler) {
        mRTMPStreamer.setRecordEventHandler(handler);
    }

    /**
     * Sets the event event on the Streamer object.
     *
     * @param handler - new {@link EncoderHandler} instance
     */
    public void setEncoderHandler(EncoderHandler handler) {
        mRTMPStreamer.setEncoderHandler(handler);
    }

    /**
     * Set the video output resolution.
     * Keep in mind that we only support 16:9 aspect ratio resolutions!
     *
     * @param width       - the width
     * @param height      - the height
     */
    public void setVideoOutputResolution(int width, int height) {
        mRTMPStreamer.setOutputResolution(width, height);
    }

    /**
     * Returns the current output resolution
     */
    public Size getCurrentVideoOutputResolution() {
        return  mRTMPStreamer.getPreviewResolution();
    }

    /**
     * When invoked sets a new bitrate.
     *
     * @param bitRate - bitrate value - Example : 20000
     */
    public void setVideoBitRate(int bitRate) {
        mRTMPStreamer.setVideoBitrate(bitRate);
    }

    /**
     * Get current framerate.
     */
    public int getFramerate() {
        return mRTMPStreamer.getFramerate();
    }

    /**
     * Set the streaming and recording framerate.
     *
     * @param framerate - framerate value - Example : 10, 15, 30, 60
     */
    public boolean setFramerate(int framerate) {
        return mRTMPStreamer.setFramerate(framerate);
    }

    /**
     * Get current keyframe interval.
     */
    public int getKeyframeInterval() {
        return mRTMPStreamer.getKeyframeInterval();
    }

    /**
     * Set the streaming keyframe interval.
     * A negative value means no key frames are requested after the first frame.
     * A zero value means a stream containing all key frames is requested.
     *
     * @param keyframeInterval - keyframeInterval value in seconds
     */
    public void setKeyframeInterval(int keyframeInterval) {
        mRTMPStreamer.setKeyframeInterval(keyframeInterval);
    }

    /**
     * Set the color format of the frames that will be received.
     *
     * @param colorFormat - the CodecCapabilities constant for color format
     */
    public void setColorFormat(int colorFormat) {
        mRTMPStreamer.setColorFormat(colorFormat);
    }

    /**
     * Get the list of supported streaming resolutions for the current camera.
     */
    public boolean isResolutionSupported(Size resolution) {
        return !mRTMPStreamer.getSupportedPictureSizes(resolution).isEmpty();
    }

    /**
     * Check if it is using the audio soft encoder.
     */
    public boolean isAudioSoftEncode() {
        return mRTMPStreamer.isAudioSoftEncode();
    }

    /**
     * Set audio soft encode.
     */
    public boolean setAudioSoftEncode(boolean audioSoftEncode) {
        return mRTMPStreamer.setAudioSoftEncode(audioSoftEncode);
    }
}
