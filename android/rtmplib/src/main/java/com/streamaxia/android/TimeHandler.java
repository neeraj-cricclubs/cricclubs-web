package com.streamaxia.android;

import android.os.Handler;
import android.os.Message;
import androidx.annotation.Keep;

import java.lang.ref.WeakReference;

@Keep
public class TimeHandler extends Handler {

    private static final int MSG_RECORD_TIME_UPDATE = 0;
    private static final int MSG_STREAMING_TIME_UPDATE = 1;

    private WeakReference<TimeListener> mWeakListener;

    public TimeHandler(TimeListener listener) {
        mWeakListener = new WeakReference<>(listener);
    }

    public void notifyRecordTimeUpdate(long time) {
        obtainMessage(MSG_RECORD_TIME_UPDATE, new Long(time)).sendToTarget();
    }

    public void notifyStreamingTimeUpdate(long time) {
        obtainMessage(MSG_STREAMING_TIME_UPDATE, new Long(time)).sendToTarget();
    }

    @Override  // runs on UI thread
    public void handleMessage(Message msg) {
        TimeListener listener = mWeakListener.get();
        if (listener == null) {
            return;
        }

        switch (msg.what) {
            case MSG_RECORD_TIME_UPDATE:
                listener.onRecordingTimeUpdate(((Long)msg.obj).longValue());
                break;
            case MSG_STREAMING_TIME_UPDATE:
                listener.onStreamingTimeUpdate(((Long)msg.obj).longValue());
                break;
            default:
                throw new RuntimeException("unknown msg " + msg.what);
        }
    }

    @Keep
    public interface TimeListener {

        void onRecordingTimeUpdate(long time);

        void onStreamingTimeUpdate(long time);

    }
}
