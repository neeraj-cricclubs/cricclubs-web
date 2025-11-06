package com.streamaxia.android.rtmp;

import com.streamaxia.android.handlers.RtmpHandler;
import com.streamaxia.android.rtmp.io.RtmpConnection;

import java.io.IOException;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Srs implementation of an RTMP publisher
 *
 * @author francois, leoma
 */
public class PublishEventHandler implements RtmpPublisher {

    private RtmpConnection rtmpConnection;


    public PublishEventHandler(RtmpHandler handler, RtmpConnection.RtmpInternalListener internalListener) {
        rtmpConnection = new RtmpConnection(handler, internalListener);
    }

    @Override
    public boolean connect(String url) throws IOException {
        return rtmpConnection.connect(url);
    }

    @Override
    public void shutdown() {
        rtmpConnection.shutdown();
    }

    @Override
    public boolean publish(String publishType) throws IllegalStateException, IOException {
        if (publishType == null) {
            throw new IllegalStateException("No publish type specified");
        }
        return rtmpConnection.publish(publishType);
    }

    @Override
    public void closeStream() throws IllegalStateException {
        rtmpConnection.closeStream();
    }

    @Override
    public void publishVideoData(byte[] data, int dts, int size) throws IllegalStateException {
        rtmpConnection.publishVideoData(data, size, dts);
    }

    @Override
    public void publishAudioData(byte[] data, int dts, int size) throws IllegalStateException {
        rtmpConnection.publishAudioData(data, size, dts);
    }

    @Override
    public AtomicInteger getVideoFrameCacheNumber() {
        return rtmpConnection.getVideoFrameCacheNumber();
    }

    @Override
    public final RtmpHandler getEventHandler() {
        return rtmpConnection.getEventHandler();
    }

    @Override
    public final String getServerIpAddr() {
        return rtmpConnection.getServerIpAddr();
    }

    @Override
    public final int getServerPid() {
        return rtmpConnection.getServerPid();
    }

    @Override
    public final int getServerId() {
        return rtmpConnection.getServerId();
    }

    @Override
    public void setVideoResolution(int width, int height) {
        rtmpConnection.setVideoResolution(width, height);
    }
}
