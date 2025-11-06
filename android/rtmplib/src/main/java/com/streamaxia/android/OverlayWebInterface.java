package com.streamaxia.android;

import android.os.Handler;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

/**
 * Created by razvanchelemen on 18/12/2017.
 */

public class OverlayWebInterface implements ApplicationStateListener {
    private WebView webView;
    private ApplicationState appState;
    private int asyncId = -1;
    private boolean broadcastsEvents = false;

    private static OverlayWebInterface instance = null;

    protected OverlayWebInterface() {
        // Exists only to defeat instantiation.
    }

    public static OverlayWebInterface getInstance() {
        if(instance == null) {
            instance = new OverlayWebInterface();
        }
        return instance;
    }

    public  OverlayWebInterface(WebView webView) {
        this.webView = webView;
        instance = this;
    }

    public void setAppState(ApplicationState appState) {
        this.appState = appState;
    }

    @JavascriptInterface
    public int AppGetPropertyAsync(String property) {
        asyncId++;

        switch (property) {
            case "recordingState":
                respondWithRecordingState(asyncId);
                break;
            case "streamingState":
                respondWithStreamingState(asyncId);
                break;
            case "orientation":
                respondWithOrientation(asyncId);
                break;
            default:
                asyncId--;
                return -1;
        }

        return asyncId;
    }

    @JavascriptInterface
    public int AppCallFuncAsync(String func) {
        return -1;
    }

    @JavascriptInterface
    public int AppSubscribeEvents() {
        broadcastsEvents = true;

        return  0;
    }

    private void callJavascript(String javascript) {
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.KITKAT) {
            webView.evaluateJavascript(javascript, null);
        } else {
            webView.loadUrl("javascript:" + javascript);
        }
    }

    private void respondWithRecordingState(final int asyncId) {
        final Handler handler = new Handler();
        handler.postDelayed(new Runnable() {
            @Override
            public void run() {
                webView.post(new Runnable() {
                    @Override
                    public void run() {
                        if (appState != null) {
                            callJavascript("window.OnAsyncCallback(" + asyncId + ", \"" + appState.recordingState() + "\");");
                        } else {
                            callJavascript("window.OnAsyncCallback(" + asyncId + ", \"unknown\");");
                        }
                    }
                });
            }
        }, 100);
    }

    private void respondWithStreamingState(final int asyncId) {
        final Handler handler = new Handler();
        handler.postDelayed(new Runnable() {
            @Override
            public void run() {
                webView.post(new Runnable() {
                    @Override
                    public void run() {
                        if (appState != null) {
                            callJavascript("window.OnAsyncCallback(" + asyncId + ", \"" + appState.streamingState() + "\");");
                        } else {
                            callJavascript("window.OnAsyncCallback(" + asyncId + ", \"unknown\");");
                        }
                    }
                });
            }
        }, 100);
    }

    private void respondWithOrientation(final int asyncId) {
        final Handler handler = new Handler();
        handler.postDelayed(new Runnable() {
            @Override
            public void run() {
                webView.post(new Runnable() {
                    @Override
                    public void run() {
                        if (appState != null) {
                            callJavascript("window.OnAsyncCallback(" + asyncId + ", \"" + appState.getOrientation() + "\");");
                        } else {
                            callJavascript("window.OnAsyncCallback(" + asyncId + ", \"unknown\");");
                        }
                    }
                });
            }
        }, 100);
    }

    @Override
    public void onStreamingStateChanged(final String state) {
        webView.post(new Runnable() {
            @Override
            public void run() {
                callJavascript("window.OnEvent(\"streamingState\", \"" + state + "\");");
            }
        });
    }

    @Override
    public void onRecordingStateChanged(final String state) {
        webView.post(new Runnable() {
            @Override
            public void run() {
                callJavascript("window.OnEvent(\"recordingState\", \"" + state + "\");");
            }
        });
    }

    @Override
    public void onOrientationChange(final String orientation) {
        webView.post(new Runnable() {
            @Override
            public void run() {
                callJavascript("window.OnEvent(\"orientation\", \"" + orientation + "\");");
            }
        });
    }

}
