package com.streamaxia.android;


import android.content.Context;
import androidx.annotation.Keep;

import com.streamaxia.android.handlers.EncoderHandler;
import com.streamaxia.android.handlers.RecordHandler;
import com.streamaxia.android.handlers.RtmpHandler;
import com.streamaxia.android.utils.Size;

import java.util.List;


@Keep
public class StreamaxiaPublisher {

    private RTMPPublisher mRTMPPublisher;

    /**
     * StreamaxiaPublisher constructor
     */
    public StreamaxiaPublisher(CameraPreview cameraView, Context context) {
        mRTMPPublisher = new RTMPPublisher(cameraView, context);
    }

    /**
     * When invoked will start the process of streaming
     *
     * @param rtmpUrl - the url of endpoint
     */
    public void startPublish(String rtmpUrl) {
        mRTMPPublisher.startPublish(rtmpUrl);
    }

    /**
     * When invoked will stop the streaming process
     */
    public void stopPublish() {
        mRTMPPublisher.stopPublish();
    }

    /**
     * When invoked will switch the camera.
     * First it will check which camera is used, and it will switch the camera based on that.
     */
    public void switchCamera() {
        mRTMPPublisher.switchCamera();
    }

    /**
     * Set the camera by id.
     */
    public void setCameraFacing(int id) {
        mRTMPPublisher.setCameraId(id);
    }

    /**
     * Check if the publisher is currently set on mute.
     */
    public boolean isMute() {
        return mRTMPPublisher.isMute();
    }

    /**
     * When invoked will set the encoder to send only video, with no audio.
     * First will check if the mute option is already on, and will operate based on that.
     */
    public void setMute() {
        mRTMPPublisher.sendVideoOnly();
    }

    /**
     * When invoked it will start the local recording/saving of the video
     *
     * @param recordingPath - the path where to save the video
     */
    public boolean startRecord(String recordingPath) {
        return mRTMPPublisher.startRecord(recordingPath);
    }

    /**
     * When invoked it will stop the last initiated recording.
     */
    public void stopRecord() {
        mRTMPPublisher.stopRecord();
    }

    /**
     * When invoked it will pause the recording of the video.
     */
    public void pauseRecord() {
        mRTMPPublisher.pauseRecord();
    }

    /**
     * When invoked it will resume the recording of the video, if the {@link #pauseRecord()}
     */
    public void resumeRecord() {
        mRTMPPublisher.resumeRecord();
    }

    /**
     * When invoked will switch the encoder to software encoding.
     */
    public void switchToSoftEncoder() {
        mRTMPPublisher.swithToSoftEncoder();
    }

    /**
     * When invoked will switch the encoder to hardware encoding.
     */
    public void switchToHardEncoder() {
        mRTMPPublisher.swithToHardEncoder();
    }

    /**
     * Sets the publisher event on the Publisher object.
     *
     * @param handler - new {@link RtmpHandler} instance
     */
    public void setRtmpHandler(RtmpHandler handler) {
        mRTMPPublisher.setRtmpHandler(handler);
    }

    /**
     * Sets the publisher event on the Publisher object.
     *
     * @param handler - new {@link RecordHandler} instance
     */
    public void setRecordEventHandler(RecordHandler handler) {
        mRTMPPublisher.setRecordEventHandler(handler);
    }

    /**
     * Sets the event event on the Publisher object.
     *
     * @param handler - new {@link EncoderHandler} instance
     */
    public void setEncoderHandler(EncoderHandler handler) {
        mRTMPPublisher.setEncoderHandler(handler);
    }

    /**
     * Sets the time handler on the Publisher object.
     *
     * @param handler - new {@link EncoderHandler} instance
     */
    public void setTimeHandler(TimeHandler handler) {
        mRTMPPublisher.setTimeHandler(handler);
    }

    /**
     * Set the video output resolution.
     * Keep in mind that we only support 16:9 aspect ratio resolutions!
     *
     * @param width       - the width
     * @param height      - the height
     * @param orientation - the current orientation
     */
    public void setVideoOutputResolution(int width, int height, int orientation) {
        mRTMPPublisher.setOutputResolution(width, height, orientation);
    }

    /**
     * Returns the current output resolution
     */
    public Size getCurrentVideoOutputResolution() {
        return  mRTMPPublisher.getPreviewResolution();
    }

    /**
     * When invoked sets a new bitrate.
     *
     * @param bitRate - bitrate value - Example : 20000
     */
    public void setVideoBitRate(int bitRate) {
        mRTMPPublisher.setVideoBitrate(bitRate);
    }

    /**
     * Get current framerate.
     */
    public int getFramerate() {
        return mRTMPPublisher.getFramerate();
    }

    /**
     * Set the streaming and recording framerate.
     *
     * @param framerate - framerate value - Example : 10, 15, 30, 60
     */
    public boolean setFramerate(int framerate) {
        return mRTMPPublisher.setFramerate(framerate);
    }

    /**
     * Get current keyframe interval.
     */
    public int getKeyframeInterval() {
        return mRTMPPublisher.getKeyframeInterval();
    }

    /**
     * Set the streaming keyframe interval.
     * A negative value means no key frames are requested after the first frame.
     * A zero value means a stream containing all key frames is requested.
     *
     * @param keyframeInterval - keyframeInterval value in seconds
     */
    public void setKeyframeInterval(int keyframeInterval) {
        mRTMPPublisher.setKeyframeInterval(keyframeInterval);
    }

    /**
     * Sets the orientation of the video output.
     *
     * @param orientation - the new screen configuration
     */
    public void setScreenOrientation(int orientation) {
        mRTMPPublisher.setScreenOrientation(orientation);
    }

    /**
     * Get the list of supported streaming resolutions for the current camera.
     */
    public List<Size> getSupportedPictureSizes(int orientation) {
        return mRTMPPublisher.getSupportedPictureSizes(orientation);
    }

    /**
     * Check if it is using the audio soft encoder.
     */
    public boolean isAudioSoftEncode() {
        return mRTMPPublisher.isAudioSoftEncode();
    }

    /**
     * Set audio soft encode.
     */
    public boolean setAudioSoftEncode(boolean audioSoftEncode) {
        return mRTMPPublisher.setAudioSoftEncode(audioSoftEncode);
    }

    /**
     * Get the current streaming bitrate.
     */
    public double getCurrentBitrate() {
        return mRTMPPublisher.getCurrentBitrate();
    }

}
