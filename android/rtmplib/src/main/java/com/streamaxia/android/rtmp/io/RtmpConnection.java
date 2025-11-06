package com.streamaxia.android.rtmp.io;

import android.util.Log;

import com.streamaxia.android.handlers.RtmpHandler;
import com.streamaxia.android.rtmp.RtmpPublisher;
import com.streamaxia.android.rtmp.amf.AmfMap;
import com.streamaxia.android.rtmp.amf.AmfNull;
import com.streamaxia.android.rtmp.amf.AmfNumber;
import com.streamaxia.android.rtmp.amf.AmfObject;
import com.streamaxia.android.rtmp.amf.AmfString;
import com.streamaxia.android.rtmp.packets.Abort;
import com.streamaxia.android.rtmp.packets.Audio;
import com.streamaxia.android.rtmp.packets.Command;
import com.streamaxia.android.rtmp.packets.Data;
import com.streamaxia.android.rtmp.packets.Handshake;
import com.streamaxia.android.rtmp.packets.RtmpPacket;
import com.streamaxia.android.rtmp.packets.SetPeerBandwidth;
import com.streamaxia.android.rtmp.packets.UserControl;
import com.streamaxia.android.rtmp.packets.Video;
import com.streamaxia.android.rtmp.packets.WindowAckSize;

import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.EOFException;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.SocketAddress;
import java.net.SocketException;
import java.security.KeyManagementException;
import java.security.NoSuchAlgorithmException;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.logging.Level;
import java.util.logging.Logger;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Main RTMP connection implementation class
 *
 * @author francois, leoma, james
 */
public class RtmpConnection implements RtmpPublisher {

    private static final String TAG = "RtmpConnection";

    // rtmp://username:password@hostname:port/applicationName/instance
    private static final Pattern rtmpWithUserAndPassPattern = Pattern.compile("^rtmp://(\\S*):(\\S*)@([^/:]+)(:(\\d+))*(/(.*))*/([^/]+)$");
    private static final Pattern rtmpsWithUserAndPassPattern = Pattern.compile("^rtmps://(\\S*):(\\S*)@([^/:]+)(:(\\d+))*(/(.*))*/([^/]+)$");

    // rtmp://hostname:port/applicationName/instance
    private static final Pattern simpleRtmpUrlPattern = Pattern.compile("^rtmp://([^/:]+)(:(\\d+))*(/(.*))*/([^/]+)$");
    private static final Pattern simpleRtmpsUrlPattern = Pattern.compile("^rtmps://([^/:]+)(:(\\d+))*(/(.*))*/([^/]+)$");

    private RtmpHandler mHandler;
    private RtmpInternalListener mInternalListener;

    private String user;
    private String password;
    private String host;
    private int port;
    private String appName;
    private String streamName;
    private String publishType;
    private String swfUrl;
    private String tcUrl;
    private String pageUrl;
    private Socket socket;
    private String srsServerInfo = "";
    private String socketExceptionCause = "";
    private RtmpSessionInfo rtmpSessionInfo;
    private RtmpDecoder rtmpDecoder;
    private BufferedInputStream inputStream;
    private BufferedOutputStream outputStream;
    private Thread rxPacketHandler;
    private volatile boolean connected = false;
    private volatile boolean publishPermitted = false;
    private final Object connectingLock = new Object();
    private final Object publishLock = new Object();
    private final Object errorLock = new Object();
    private AtomicInteger videoFrameCacheNumber = new AtomicInteger(0);
    private int currentStreamId = 0;
    private int transactionIdCounter = 0;
    private AmfString serverIpAddr;
    private AmfNumber serverPid;
    private AmfNumber serverId;
    private int videoWidth;
    private int videoHeight;
    private int videoFrameCount;
    private int videoDataLength;
    private int audioFrameCount;
    private int audioDataLength;
    private long videoLastTimeMillis;
    private long audioLastTimeMillis;

    private boolean reconnecting = false;
    private boolean authoriseTrigerred = false;
    private boolean isSecure;

    private double lastVideoBitrate = 0;
    private double lastAudioBitrate = 0;

    public RtmpConnection(RtmpHandler handler, RtmpInternalListener internalListener) {
        mInternalListener = internalListener;
        mHandler = handler;
    }

    private void handshake(InputStream in, OutputStream out) throws IOException {
        Handshake handshake = new Handshake();
        handshake.writeC0(out);
        handshake.writeC1(out); // Write C1 without waiting for S0
        out.flush();
        handshake.readS0(in);
        handshake.readS1(in);
        handshake.writeC2(out);
        handshake.readS2(in);
    }

    @Override
    public boolean connect(String url) throws IOException {
        //setting all the needed connection session information's
        tcUrl = url;
        setConnectionSessionInfo(url);
        rtmpSessionInfo = new RtmpSessionInfo();
        rtmpDecoder = new RtmpDecoder(rtmpSessionInfo);



//        socket = new Socket();
//        SocketAddress socketAddress = new InetSocketAddress(host, port);
//        socket.connect(socketAddress, 3000);

        try {
            if (isSecure) {
                try {
                    TLSSocketFactory socketFactory = new TLSSocketFactory();
                    socket = socketFactory.createSocket(host, port);
                } catch (NoSuchAlgorithmException | KeyManagementException | IOException e) {
                    Log.e("CreateSSLSocket", "Error", e);
                    mHandler.notifyRtmpSocketException(null);
                    return false;
                }
            } else {
                socket = new Socket();

                try {
                    socket.setTcpNoDelay(true);
                } catch (Exception e) {
                    Log.d("asd", "failed to set no delay");
                }

                SocketAddress socketAddress = new InetSocketAddress(host, port);
                socket.connect(socketAddress, 5000);
            }

            inputStream = new BufferedInputStream(socket.getInputStream());
            outputStream = new BufferedOutputStream(socket.getOutputStream());
            Log.d(TAG, "connect(): socket connection established, doing handhake...");
            handshake(inputStream, outputStream);
            Log.d(TAG, "connect(): handshake done");
        } catch (IOException e) {
            e.printStackTrace();
            mHandler.notifyRtmpIOException(e);
            return false;
        }

//        inputStream = new BufferedInputStream(socket.getInputStream());
//        outputStream = new BufferedOutputStream(socket.getOutputStream());
//        Log.d(TAG, "connect(): socket connection established, doing handshake...");
//        handshake(inputStream, outputStream);
//        Log.d(TAG, "connect(): handshake done");

        // Start the "main" handling thread
        rxPacketHandler = new Thread(new Runnable() {

            @Override
            public void run() {
                try {
                    Log.d(TAG, "starting main rx handler loop");
                    handleRxPacketLoop();
                } catch (IOException ex) {
                    Logger.getLogger(RtmpConnection.class.getName()).log(Level.SEVERE, null, ex);
                } catch (Exception ex) {
                    Logger.getLogger(RtmpConnection.class.getName()).log(Level.SEVERE, null, ex);
                }
            }
        });
        rxPacketHandler.setName("RxPacketHandlerThread");
        rxPacketHandler.start();
        Log.d(TAG, " ---------> " + tcUrl);
        return rtmpConnect();
    }

    public void reconnect() {
        reconnecting = true;
        try {
            shutdown();
            connect(tcUrl);
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    /**
     * The information of the current connection session
     *
     * @param url - the of the server to stream too.
     */
    private void setConnectionSessionInfo(String url) throws IOException {
        Matcher matcher1 = rtmpWithUserAndPassPattern.matcher(url);
        Matcher matcher2 = simpleRtmpUrlPattern.matcher(url);//        Uri uri = Uri.parse(url);
        Matcher rtmpsMatcher = rtmpsWithUserAndPassPattern.matcher(url);
        Matcher simpleRtmpsMatcher = simpleRtmpsUrlPattern.matcher(url);

        if (!reconnecting) {
            if (rtmpsMatcher.matches()) {
                isSecure = true;
                Log.d(TAG, "Url contains user name & password - parsing the url.");
                tcUrl = url.substring(0, url.lastIndexOf('/'));
                swfUrl = "";
                pageUrl = "";
                user = rtmpsMatcher.group(1);
                password = rtmpsMatcher.group(2);
                host = rtmpsMatcher.group(3);
                String portStr = rtmpsMatcher.group(5);
                port = portStr != null ? Integer.parseInt(portStr) : 1935;
                appName = rtmpsMatcher.group(7);
                streamName = rtmpsMatcher.group(8);
            } else if (simpleRtmpsMatcher.matches()) {
                isSecure = true;
                Log.d(TAG, "Url does not contain user name & password - parsing the url.");
                tcUrl = url.substring(0, url.lastIndexOf('/'));
                swfUrl = "";
                pageUrl = "";
                // 6 groups if there is no user name and pass in the url
                host = simpleRtmpsMatcher.group(1);
                String portStr = simpleRtmpsMatcher.group(3);
                appName = simpleRtmpsMatcher.group(5);
                port = portStr != null ? Integer.parseInt(portStr) : 1935;
                streamName = simpleRtmpsMatcher.group(6);
            } else if (matcher1.matches()) {
                isSecure = false;
                Log.d(TAG, "Url contains user name & password - parsing the url.");
                tcUrl = url.substring(0, url.lastIndexOf('/'));
                swfUrl = "";
                pageUrl = "";
                user = matcher1.group(1);
                password = matcher1.group(2);
                host = matcher1.group(3);
                String portStr = matcher1.group(5);
                port = portStr != null ? Integer.parseInt(portStr) : 1935;
                appName = matcher1.group(7);
                streamName = matcher1.group(8);
            } else if (matcher2.matches()) {
                isSecure = false;
                Log.d(TAG, "Url does not contain user name & password - parsing the url.");
                tcUrl = url.substring(0, url.lastIndexOf('/'));
                swfUrl = "";
                pageUrl = "";
                // 6 groups if there is no user name and pass in the url
                host = matcher2.group(1);
                String portStr = matcher2.group(3);
                appName = matcher2.group(5);
                port = portStr != null ? Integer.parseInt(portStr) : 1935;
                streamName = matcher2.group(6);
            } else {
                throw new IOException("Invalid RTMP URL. Must be in format: rtmp://[username:pass@]host[:port]/application[/streamName]");
            }

            if (streamName == null || appName == null) {
                throw new IOException("Invalid RTMP URL. Must be in format: rtmp://[username:pass@]host[:port]/application[/streamName]");
            }
        } else {
            reconnecting = false;
        }
        // socket connection
        Log.d(TAG, "connect() called. Host: " + host + ", port: " + port + ", appName: " + appName + ", publishPath: " + streamName);
    }

    private boolean rtmpConnect() throws IllegalStateException {
        if (connected) {
            throw new IllegalStateException("Already connected to RTMP server");
        }

        // Mark session timestamp of all chunk stream information on connection.
        ChunkStreamInfo.markSessionTimestampTx();

        Log.d(TAG, "rtmpConnect(): Building 'connect' invoke packet");
        ChunkStreamInfo chunkStreamInfo = rtmpSessionInfo.getChunkStreamInfo(ChunkStreamInfo.RTMP_CID_OVER_CONNECTION);
        Command invoke = new Command("connect", ++transactionIdCounter, chunkStreamInfo);
        invoke.getHeader().setMessageStreamId(0);
        String strippedURL = removeUserAndPassFomUrl(tcUrl);
        AmfObject args = new AmfObject();
        args.setProperty("app", appName == null ? "" : appName);
        args.setProperty("flashVer", "FMLE/3.0 (compatible; FMSc/1.0");
        args.setProperty("swfUrl", swfUrl);
        args.setProperty("tcUrl", strippedURL);
        args.setProperty("fpad", false);
        args.setProperty("capabilities", 239);
        args.setProperty("audioCodecs", 0x0400);
        args.setProperty("videoCodecs", 0x0080);
        args.setProperty("videoFunction", 1);
        args.setProperty("pageUrl", pageUrl);
        args.setProperty("objectEncoding", 0);
        invoke.addData(args);
        sendRtmpPacket(invoke);
        if (!authoriseTrigerred) {
            mHandler.notifyRtmpConnecting("Connecting");
        }

        synchronized (connectingLock) {
            try {
                connectingLock.wait(5000);
            } catch (InterruptedException ex) {
                // do nothing
            }
        }

        if (!connected) {
            shutdown();
        }

        if (authoriseTrigerred) {
            mHandler.notifyRtmpAuthenticating("Authenticating");
            reconnect();
        }
        return connected;
    }

    private String removeUserAndPassFomUrl(String rtmpUrl) {
        if (user != null && !user.equals("") && password != null && !password.equals("")) {
            String target = user + ":" + password + "@";
            if (rtmpUrl.contains(target)) {
                return rtmpUrl.replace(target, "");
            } else {
                return tcUrl;
            }
        } else {
            return tcUrl;
        }
    }

    @Override
    public boolean publish(String type) throws IllegalStateException, IOException {
        publishType = type;
        return createStream();
    }

    private boolean createStream() {
        if (!connected) {
            throw new IllegalStateException("Not connected to RTMP server");
        }
        if (currentStreamId != 0) {
            throw new IllegalStateException("Current stream object has existed");
        }

        Log.d(TAG, "createStream(): Sending releaseStream command...");
        // transactionId == 2
        Command releaseStream = new Command("releaseStream", ++transactionIdCounter);
        releaseStream.getHeader().setChunkStreamId(ChunkStreamInfo.RTMP_CID_OVER_STREAM);
        releaseStream.addData(new AmfNull());  // command object: null for "createStream"
        releaseStream.addData(streamName == null ? "" : streamName);  // command object: null for "releaseStream"
        sendRtmpPacket(releaseStream);

        Log.d(TAG, "createStream(): Sending FCPublish command...");
        // transactionId == 3
        Command FCPublish = new Command("FCPublish", ++transactionIdCounter);
        FCPublish.getHeader().setChunkStreamId(ChunkStreamInfo.RTMP_CID_OVER_STREAM);
        FCPublish.addData(new AmfNull());  // command object: null for "FCPublish"
        FCPublish.addData(streamName == null ? "" : streamName);
        sendRtmpPacket(FCPublish);

        Log.d(TAG, "createStream(): Sending createStream command...");
        ChunkStreamInfo chunkStreamInfo = rtmpSessionInfo.getChunkStreamInfo(ChunkStreamInfo.RTMP_CID_OVER_CONNECTION);
        // transactionId == 4
        Command createStream = new Command("createStream", ++transactionIdCounter, chunkStreamInfo);
        createStream.addData(new AmfNull());  // command object: null for "createStream"
        sendRtmpPacket(createStream);

        // Waiting for "NetStream.Publish.Start" response.
        synchronized (publishLock) {
            try {
                publishLock.wait(5000);
            } catch (InterruptedException ex) {
                // do nothing
            }
        }
        if (publishPermitted) {
            mHandler.notifyRtmpConnected("connected" + srsServerInfo);
        } else {
            shutdown();
        }
        return publishPermitted;
    }

    private void fmlePublish() throws IllegalStateException {
        if (!connected) {
            throw new IllegalStateException("Not connected to RTMP server");
        }
        if (currentStreamId == 0) {
            throw new IllegalStateException("No current stream object exists");
        }

        Log.d(TAG, "fmlePublish(): Sending publish command...");
        // transactionId == 0
        Command publish = new Command("publish", 0);
        publish.getHeader().setChunkStreamId(ChunkStreamInfo.RTMP_CID_OVER_STREAM);
        publish.getHeader().setMessageStreamId(currentStreamId);
        publish.addData(new AmfNull());  // command object: null for "publish"
        publish.addData(streamName);
        publish.addData(publishType);
        sendRtmpPacket(publish);
    }

    private void onMetaData() throws IllegalStateException {
        if (!connected) {
            throw new IllegalStateException("Not connected to RTMP server");
        }
        if (currentStreamId == 0) {
            throw new IllegalStateException("No current stream object exists");
        }

        Log.d(TAG, "onMetaData(): Sending empty onMetaData...");
        Data metadata = new Data("@setDataFrame");
        metadata.getHeader().setMessageStreamId(currentStreamId);
        metadata.addData("onMetaData");
        AmfMap ecmaArray = new AmfMap();
        ecmaArray.setProperty("duration", 0);
        ecmaArray.setProperty("width", videoWidth);
        ecmaArray.setProperty("height", videoHeight);
        ecmaArray.setProperty("videodatarate", 0);
        ecmaArray.setProperty("framerate", 0);
        ecmaArray.setProperty("audiodatarate", 0);
        ecmaArray.setProperty("audiosamplerate", 44100);
        ecmaArray.setProperty("audiosamplesize", 16);
        ecmaArray.setProperty("stereo", true);
        ecmaArray.setProperty("filesize", 0);
        metadata.addData(ecmaArray);
        sendRtmpPacket(metadata);
    }

    @Override
    public void closeStream() throws IllegalStateException {
        if (!connected) {
            throw new IllegalStateException("Not connected to RTMP server");
        }
        if (currentStreamId == 0) {
            throw new IllegalStateException("No current stream object exists");
        }
        if (!publishPermitted) {
            throw new IllegalStateException("Not get _result(Netstream.Publish.Start)");
        }
        Log.d(TAG, "closeStream(): setting current stream ID to 0");
        Command closeStream = new Command("closeStream", 0);
        closeStream.getHeader().setChunkStreamId(ChunkStreamInfo.RTMP_CID_OVER_STREAM);
        closeStream.getHeader().setMessageStreamId(currentStreamId);
        closeStream.addData(new AmfNull());
        sendRtmpPacket(closeStream);
        mHandler.notifyRtmpStopped();
    }

    @Override
    public void shutdown() {
        if (isSecure) {
            secureShutdown();
            return;
        }

        if (socket != null) {
            try {
                // It will raise EOFException in handleRxPacketThread
                socket.shutdownInput();
                // It will raise SocketException in sendRtmpPacket
                socket.shutdownOutput();
            } catch (IOException ioe) {
                ioe.printStackTrace();
            }

            // shutdown rxPacketHandler
            if (rxPacketHandler != null) {
                rxPacketHandler.interrupt();
                try {
                    rxPacketHandler.join();
                } catch (InterruptedException ie) {
                    rxPacketHandler.interrupt();
                }
                rxPacketHandler = null;
            }

            // shutdown socket as well as its input and output stream
            try {
                socket.close();
                Log.d(TAG, "socket closed");
            } catch (IOException ex) {
                Log.e(TAG, "shutdown(): failed to close socket", ex);
            }
            if (!authoriseTrigerred) {
                mHandler.notifyRtmpDisconnected();
            }
        }
        reset();
    }

    private void secureShutdown() {
        if (socket != null) {
            // shutdown socket as well as its input and output stream
            try {
                socket.close();
                Log.d(TAG, "socket closed");
            } catch (IOException ex) {
                Log.e(TAG, "shutdown(): failed to close socket", ex);
            }

            // shutdown rxPacketHandler
            if (rxPacketHandler != null) {
                rxPacketHandler.interrupt();
                try {
                    rxPacketHandler.join();
                } catch (InterruptedException ie) {
                    rxPacketHandler.interrupt();
                }
                rxPacketHandler = null;
            }

            if (!authoriseTrigerred) {
                mHandler.notifyRtmpDisconnected();
            }
        }
        reset();
    }

    private void reset() {
        connected = false;
        publishPermitted = false;
//        tcUrl = null;
//        swfUrl = null;
//        pageUrl = null;
//        appName = null;
//        streamName = null;
        publishType = null;
        currentStreamId = 0;
        transactionIdCounter = 0;
        videoFrameCacheNumber.set(0);
        socketExceptionCause = "";
        serverIpAddr = null;
        serverPid = null;
        serverId = null;
        rtmpSessionInfo = null;
        rtmpDecoder = null;
    }

    @Override
    public void publishAudioData(byte[] data, int dts, int size) throws IllegalStateException {
        if (!connected) {
            throw new IllegalStateException("Not connected to RTMP server");
        }
        if (currentStreamId == 0) {
            throw new IllegalStateException("No current stream object exists");
        }
        if (!publishPermitted) {
            throw new IllegalStateException("Not get _result(Netstream.Publish.Start)");
        }
        Audio audio = new Audio();
        audio.setData(data, size);
        audio.getHeader().setAbsoluteTimestamp(dts);
        audio.getHeader().setMessageStreamId(currentStreamId);
        sendRtmpPacket(audio);
        calcAudioBitrate(audio.getHeader().getPacketLength());
        mHandler.notifyRtmpAudioStreaming();
    }

    @Override
    public void publishVideoData(byte[] data, int dts, int size) throws IllegalStateException {
        if (data == null || data.length == 0 || dts < 0) {
            mHandler.notifyRtmpIllegalArgumentException(new IllegalArgumentException("Invalid Video Data"));
            return;
        }
        if (!connected) {
            throw new IllegalStateException("Not connected to RTMP server");
        }
        if (currentStreamId == 0) {
            throw new IllegalStateException("No current stream object exists");
        }
        if (!publishPermitted) {
            throw new IllegalStateException("Not get _result(Netstream.Publish.Start)");
        }
        Video video = new Video();
        video.setData(data, size);
        video.getHeader().setAbsoluteTimestamp(dts);
        video.getHeader().setMessageStreamId(currentStreamId);
        sendRtmpPacket(video);
        videoFrameCacheNumber.decrementAndGet();
        calcVideoFpsAndBitrate(video.getHeader().getPacketLength());
        mHandler.notifyRtmpVideoStreaming();
    }

    private void calcVideoFpsAndBitrate(int length) {
        videoDataLength += length;
        if (videoFrameCount == 0) {
            videoLastTimeMillis = System.nanoTime() / 1000000;
            videoFrameCount++;
        } else {
            if (++videoFrameCount >= 48) {
                long diffTimeMillis = System.nanoTime() / 1000000 - videoLastTimeMillis;
                mHandler.notifyRtmpVideoFpsChanged((double) videoFrameCount * 1000 / diffTimeMillis);
                lastVideoBitrate = (double) videoDataLength * 8 * 1000 / diffTimeMillis;
                mHandler.notifyRtmpVideoBitrateChanged(lastVideoBitrate);
                mHandler.notifyRtmpBitrateChanged(lastAudioBitrate + lastVideoBitrate);
                videoFrameCount = 0;
                videoDataLength = 0;
            }
        }
    }

    private void calcAudioBitrate(int length) {
        audioDataLength += length;
        if (audioFrameCount == 0) {
            audioLastTimeMillis = System.nanoTime() / 1000000;
            audioFrameCount++;
        } else {
            if (++audioFrameCount >= 48) {
                long diffTimeMillis = System.nanoTime() / 1000000 - audioLastTimeMillis;
                lastAudioBitrate = (double) audioDataLength * 8 * 1000 / diffTimeMillis;
                mHandler.notifyRtmpAudioBitrateChanged(lastAudioBitrate);
                audioFrameCount = 0;
                audioDataLength = 0;
            }
        }
    }

    private void sendRtmpPacket(RtmpPacket rtmpPacket) {
        try {
            ChunkStreamInfo chunkStreamInfo = rtmpSessionInfo.getChunkStreamInfo(rtmpPacket.getHeader().getChunkStreamId());
            chunkStreamInfo.setPrevHeaderTx(rtmpPacket.getHeader());
            if (!(rtmpPacket instanceof Video || rtmpPacket instanceof Audio)) {
                rtmpPacket.getHeader().setAbsoluteTimestamp((int) chunkStreamInfo.markAbsoluteTimestampTx());
            }
            rtmpPacket.writeTo(outputStream, rtmpSessionInfo.getTxChunkSize(), chunkStreamInfo);
            //Log.d(TAG, "wrote packet: " + rtmpPacket + ", size: " + rtmpPacket.getHeader().getPacketLength());
            if (rtmpPacket instanceof Command) {
                rtmpSessionInfo.addInvokedCommand(((Command) rtmpPacket).getTransactionId(), ((Command) rtmpPacket).getCommandName());
            }
            outputStream.flush();
        } catch (SocketException se) {
            if (!socketExceptionCause.contentEquals(se.getMessage())) {
                socketExceptionCause = se.getMessage();
                Log.e(TAG, "Caught SocketException during write loop, shutting down: " + se.getMessage());
                mInternalListener.onSocketException(se);
            }
        } catch (IOException ioe) {
            Log.e(TAG, "Caught IOException during write loop, shutting down: " + ioe.getMessage());
            mInternalListener.onIOException(ioe);
        }
    }

    // Executes on "main" thread
    private void handleRxPacketLoop() throws IOException {
        // Handle all queued received RTMP packets
        while (!Thread.interrupted()) {
            try {
                // It will be blocked when no data in input stream buffer
                if (rtmpDecoder != null) {
                    RtmpPacket rtmpPacket = rtmpDecoder.readPacket(inputStream);
                    if (rtmpPacket != null) {
                        //Log.d(TAG, "handleRxPacketLoop(): RTMP rx packet message type: " + rtmpPacket.getHeader().getMessageType());
                        switch (rtmpPacket.getHeader().getMessageType()) {
                            case ABORT:
                                rtmpSessionInfo.getChunkStreamInfo(((Abort) rtmpPacket).getChunkStreamId()).clearStoredChunks();
                                break;
                            case USER_CONTROL_MESSAGE:
                                UserControl user = (UserControl) rtmpPacket;
                                switch (user.getType()) {
                                    case STREAM_BEGIN:
                                        if (currentStreamId != user.getFirstEventData()) {
                                            throw new IllegalStateException("Current stream ID error!");
                                        }
                                        break;
                                    case PING_REQUEST:
                                        ChunkStreamInfo channelInfo = rtmpSessionInfo.getChunkStreamInfo(ChunkStreamInfo.RTMP_CID_PROTOCOL_CONTROL);
                                        Log.d(TAG, "handleRxPacketLoop(): Sending PONG reply..");
                                        UserControl pong = new UserControl(user, channelInfo);
                                        sendRtmpPacket(pong);
                                        break;
                                    case STREAM_EOF:
                                        Log.i(TAG, "handleRxPacketLoop(): Stream EOF reached, closing RTMP writer...");
                                        break;
                                    default:
                                        // Ignore...
                                        break;
                                }
                                break;
                            case WINDOW_ACKNOWLEDGEMENT_SIZE:
                                WindowAckSize windowAckSize = (WindowAckSize) rtmpPacket;
                                int size = windowAckSize.getAcknowledgementWindowSize();
                                Log.d(TAG, "handleRxPacketLoop(): Setting acknowledgement window size: " + size);
                                rtmpSessionInfo.setAcknowledgmentWindowSize(size);
                                break;
                            case SET_PEER_BANDWIDTH:
                                SetPeerBandwidth bw = (SetPeerBandwidth) rtmpPacket;
                                rtmpSessionInfo.setAcknowledgmentWindowSize(bw.getAcknowledgementWindowSize());
                                int acknowledgementWindowsize = rtmpSessionInfo.getAcknowledgementWindowSize();
                                ChunkStreamInfo chunkStreamInfo = rtmpSessionInfo.getChunkStreamInfo(ChunkStreamInfo.RTMP_CID_PROTOCOL_CONTROL);
                                Log.d(TAG, "handleRxPacketLoop(): Send acknowledgement window size: " + acknowledgementWindowsize);
                                sendRtmpPacket(new WindowAckSize(acknowledgementWindowsize, chunkStreamInfo));
                                // Set socket option
                                socket.setSendBufferSize(acknowledgementWindowsize);
                                break;
                            case COMMAND_AMF0:
                                handleRxInvoke((Command) rtmpPacket);
                                break;
                            default:
                                Log.w(TAG, "handleRxPacketLoop(): Not handling unimplemented/unknown packet of type: " + rtmpPacket.getHeader().getMessageType());
                                break;
                        }
                    }
                }
            } catch (EOFException eof) {
                Thread.currentThread().interrupt();
            } catch (SocketException se) {
                Log.e(TAG, "Caught SocketException while reading/decoding packet, shutting down: " + se.getMessage());
                mInternalListener.onSocketException(se);

            } catch (IOException ioe) {
                Log.e(TAG, "Caught exception while reading/decoding packet, shutting down: " + ioe.getMessage());
                mInternalListener.onIOException(ioe);
            }
        }
    }

    /**
     * Handles the incoming responses from the server
     * Executes on "main" thread
     */
    private void handleRxInvoke(Command invoke) throws IOException {
        String commandName = invoke.getCommandName();
//        Log.i(TAG, responseDescription);
        switch (commandName) {
            case "_result":
                // This is the result of one of the methods invoked by us
                String method = rtmpSessionInfo.takeInvokedCommand(invoke.getTransactionId());

                Log.d(TAG, "handleRxInvoke: Got result for invoked method: " + method);
                if ("connect".equals(method)) {
                    // Capture server ip/pid/id information if any
                    srsServerInfo = onSrsServerInfo(invoke);
                    // We can now send createStream commands
                    connected = true;
                    authoriseTrigerred = false;
                    synchronized (connectingLock) {
                        connectingLock.notifyAll();
                    }
                } else if ("createStream".contains(method)) {
                    // Get stream id
                    currentStreamId = (int) ((AmfNumber) invoke.getData().get(1)).getValue();
                    Log.d(TAG, "handleRxInvoke(): Stream ID to publish: " + currentStreamId);
                    if (streamName != null && publishType != null) {
                        fmlePublish();
                    }
                } else if ("releaseStream".contains(method)) {
                    Log.d(TAG, "handleRxInvoke(): 'releaseStream'");
                } else if ("FCPublish".contains(method)) {
                    Log.d(TAG, "handleRxInvoke(): 'FCPublish'");
                } else {
                    Log.w(TAG, "handleRxInvoke(): '_result' message received for unknown method: " + method);
                }
                break;
            case "onBWDone":
                Log.d(TAG, "handleRxInvoke(): 'onBWDone'");
                break;
            case "onFCPublish":
                Log.d(TAG, "handleRxInvoke(): 'onFCPublish'");
                //ADDED THIS PART
                break;
            case "onStatus":
                String code = ((AmfString) ((AmfObject) invoke.getData().get(1)).getProperty("code")).getValue();
                Log.d(TAG, "handleRxInvoke(): onStatus " + code);
                if (code.equals("NetStream.Publish.Start")) {
                    onMetaData();
                    // We can now publish AV data
                    publishPermitted = true;
                    synchronized (publishLock) {
                        publishLock.notifyAll();
                    }
                }
                break;
            case "_error":
                String responseDescription = ((AmfString) ((AmfObject) invoke.getData().get(1)).getProperty("description")).getValue();
                RtmpAuthentication rtmpAuthentication = new RtmpAuthentication(user, password, host, port, appName, tcUrl);
                rtmpAuthentication.checkError(responseDescription);
                tcUrl = rtmpAuthentication.getTcUrl();
                appName = rtmpAuthentication.getAppName();
                authoriseTrigerred = true;
                Log.i(TAG, "_error response :" + responseDescription);
                synchronized (connectingLock) {
                    connectingLock.notifyAll();
                }
                break;
            default:
                Log.e(TAG, "handleRxInvoke(): Unknown/unhandled server invoke: " + invoke);
                break;
        }
    }

    private String onSrsServerInfo(Command invoke) {
        // SRS server special information
        AmfObject objData = (AmfObject) invoke.getData().get(1);
        if ((objData).getProperty("data") instanceof AmfObject) {
            objData = ((AmfObject) objData.getProperty("data"));
            serverIpAddr = (AmfString) objData.getProperty("srs_server_ip");
            serverPid = (AmfNumber) objData.getProperty("srs_pid");
            serverId = (AmfNumber) objData.getProperty("srs_id");
        }
        String info = "";
        info += serverIpAddr == null ? "" : " ip: " + serverIpAddr.getValue();
        info += serverPid == null ? "" : " pid: " + (int) serverPid.getValue();
        info += serverId == null ? "" : " id: " + (int) serverId.getValue();
        return info;
    }

    @Override
    public AtomicInteger getVideoFrameCacheNumber() {
        return videoFrameCacheNumber;
    }

    @Override
    public RtmpHandler getEventHandler() {
        return mHandler;
    }

    @Override
    public final String getServerIpAddr() {
        return serverIpAddr == null ? null : serverIpAddr.getValue();
    }

    @Override
    public final int getServerPid() {
        return serverPid == null ? 0 : (int) serverPid.getValue();
    }

    @Override
    public final int getServerId() {
        return serverId == null ? 0 : (int) serverId.getValue();
    }

    @Override
    public void setVideoResolution(int width, int height) {
        videoWidth = width;
        videoHeight = height;
    }

    public interface RtmpInternalListener {
        void onSocketException(SocketException exception);
        void onIOException(IOException exception);
        void onIllegalStateException(IllegalStateException exception);
    }
}
