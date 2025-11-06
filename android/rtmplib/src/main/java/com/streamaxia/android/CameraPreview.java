package com.streamaxia.android;

import android.content.Context;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.os.Build;
import android.os.Handler;
import androidx.annotation.NonNull;
import android.util.AttributeSet;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import com.streamaxia.android.utils.ScalingMode;
import com.streamaxia.android.utils.Size;

/**
 * Created by razvanchelemen on 16/09/2017.
 */

public class CameraPreview extends FrameLayout {

    public interface SnapshotCallback {
        void onSnapshotTaken(Bitmap image);
    }

    public interface CameraPreviewListener {
        void onSurfaceCreated();
        void onSurfaceChanged();
    }

    public CameraView mCameraView;
    private GLWebView mWebView;
    private OverlayWebInterface overlayWebInterface;

    private int width;
    private int height;
    private int scale = 100;

    private Size overlayResolution = new Size(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT);

    private String overlayURL;
    private ScalingMode scalingMode = ScalingMode.TRIM;

    public CameraPreview(@NonNull Context context, boolean imageRenderingEnabled) {
        super(context);

        mCameraView = new CameraView(context, imageRenderingEnabled);
        addWebView(context);
        addView(mCameraView);
        setBackgroundColor(Color.parseColor("#000000"));
    }

    public CameraPreview(Context context, AttributeSet attrs) {
        super(context, attrs);

        boolean imageRendering = attrs.getAttributeBooleanValue( "http://schemas.android.com/apk/res-auto", "imageRendering", false);

        mCameraView = new CameraView(context, attrs, imageRendering);
        addWebView(context);
        addView(mCameraView);
        setBackgroundColor(Color.parseColor("#000000"));
    }

    public void setCameraPreviewListener(CameraPreview.CameraPreviewListener mCameraPreviewListener) {
        this.mCameraView.setCameraPreviewListener(mCameraPreviewListener);
    }

    public CameraPreview.CameraPreviewListener getCameraPreviewListener() {
        return this.mCameraView.getCameraPreviewListener();
    }

    public void setAppState(ApplicationState state) {
        overlayWebInterface.setAppState(state);
    }

    @Override
    protected void onSizeChanged(int w, int h, int oldw, int oldh) {
        super.onSizeChanged(w, h, oldw, oldh);

        setCameraPreviewOrientationInternal(mCameraView.mPreviewOrientation, w, h);


        final Handler handler = new Handler();
        handler.postDelayed(new Runnable() {
            @Override
            public void run() {
                mWebView.invalidate();
            }
        }, 0);

        post(new Runnable() {
            @Override
            public void run() {
                requestLayout();
            }
        });
    }

    public void setCameraPreviewOrientation(int theight, int twidth, int orientation) {
        width = twidth;
        height = theight;

        int pWidth = getWidth();
        int pHeight = getHeight();

        setCameraPreviewOrientationInternal(orientation, pWidth, pHeight);

        mCameraView.stopCamera();
        mCameraView.setPreviewOrientation(orientation);
        mCameraView.startCamera();

        final Handler handler = new Handler();
        handler.postDelayed(new Runnable() {
            @Override
            public void run() {
                mWebView.invalidate();
            }
        }, 0);

        //mWebView.invalidate();
        if (orientation == Configuration.ORIENTATION_PORTRAIT) {
            setOverlayResolution(new Size(width, height));
        } else {
            setOverlayResolution(new Size(height, width));
        }
    }

    void setCameraPreviewOrientationInternal(int orientation, int viewWidth, int viewHeight) {
        int pWidth = viewWidth;
        int pHeight = viewHeight;

        if (orientation == Configuration.ORIENTATION_PORTRAIT) {
            if (scalingMode == ScalingMode.MARGINS) {
                float ph = ((float) height * (float) pWidth) / (float) width;
                float margin = (pHeight - ph) / 2.0f;

                setCameraMargins(0, (int) margin, 0, (int) margin);
            } else {
                float pw = ((float) width * (float) pHeight) / (float) height;

                if (pw > pWidth) {
                    float margin = (pWidth - pw) / 2.0f;
                    setCameraMargins((int) margin, 0, (int) margin, 0);
                } else {
                    float ph = ((float) height * (float) pWidth) / (float) width;
                    float margin = (pHeight - ph) / 2.0f;
                    setCameraMargins(0, (int) margin, 0, (int) margin);
                }
            }
        } else if (orientation == Configuration.ORIENTATION_LANDSCAPE) {
            if (scalingMode == ScalingMode.MARGINS) {
                float ph = ((float) height * (float) pHeight) / (float)width;
                float margin = (pWidth - ph) / 2.0f;

                setCameraMargins((int)margin, 0, (int)margin, 0);
            } else {
                float pw = ((float) height * (float) pHeight) / (float) width;

                if (pw > pWidth) {
                    float margin = (pWidth - pw) / 2.0f;
                    setCameraMargins((int) margin, 0, (int) margin, 0);
                } else {
                    float ph = ((float) width * (float) pWidth) / (float) height;
                    float margin = (pHeight - ph) / 2.0f;
                    setCameraMargins(0, (int) margin, 0, (int) margin);
                }
            }
        }

        OverlayWebInterface.getInstance().onOrientationChange(orientation == Configuration.ORIENTATION_PORTRAIT ? "portrait" : "landscape");
    }

    void addWebView(final Context context) {
        mWebView = new GLWebView(context);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            mWebView.getSettings().setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        }
        mWebView.setLayoutParams(new LayoutParams(overlayResolution.width, overlayResolution.height));
        mWebView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                mWebView.setInitialScale(99);
                mWebView.setInitialScale(CameraPreview.this.scale);
                mWebView.setVisibility(VISIBLE);

                super.onPageFinished(view, url);
            }
        });
        mWebView.setWebChromeClient(new WebChromeClient());
        mWebView.setViewToGLRenderer(mCameraView);
        mWebView.setBackgroundColor(0x00000000);
        mWebView.loadUrl(overlayURL);
        mWebView.setInitialScale(this.scale);
        mWebView.setVerticalScrollBarEnabled(false);
        mWebView.setHorizontalScrollBarEnabled(false);
        addView(mWebView, 0);

        WebSettings webSettings = mWebView.getSettings();
        webSettings.setJavaScriptEnabled(true);
        webSettings.setDomStorageEnabled(true);
        //webSettings.setLoadWithOverviewMode(true);
        //webSettings.setUseWideViewPort(true);

        overlayWebInterface = new OverlayWebInterface(mWebView);
        mWebView.addJavascriptInterface(overlayWebInterface, "external");
    }

//    private int getScale(){
//        Display display = ((WindowManager) mCameraView.getContext().getSystemService(Context.WINDOW_SERVICE)).getDefaultDisplay();
//        int width = display.getWidth();
//        Double val = new Double(width)/1280;
//        val = val * 100d;
//        return val.intValue();
//    }

    public void setCameraMargins(int left, int top, int right, int bottom) {
        FrameLayout.MarginLayoutParams params = (FrameLayout.MarginLayoutParams) new FrameLayout.LayoutParams(mCameraView.getLayoutParams());
        params.setMargins(left, top, right, bottom);
        mCameraView.setLayoutParams(params);
    }

    /**
     * Returns the id of the camera currently used
     */
    public int getCameraFacing() {
        return mCameraView.getCameraId();
    }

    /**
     * Start the camera preview. The camera must be started before publishing the stream.
     */
    public boolean startCamera() {
        return mCameraView.startCamera();
    }

    /**
     * Stop the camera preview.
     */
    public void stopCamera() {
        mCameraView.stopCamera();
    }

    /**
     * Start the camera flash.
     */
    public boolean startTorch() {
        return mCameraView.startTorch();
    }

    /**
     * Stop the camera flash.
     */
    public void stopTorch() {
        mCameraView.stopTorch();
    }

    /**
     * Set the scaling mode for the camera preview.
     */
    public ScalingMode getScalingMode() {
        return scalingMode;
    }

    /**
     * Get the scaling mode for the camera preview.
     */
    public void setScalingMode(ScalingMode scalingMode) {
        this.scalingMode = scalingMode;

        int orientation = getContext().getResources().getConfiguration().orientation;
        setCameraPreviewOrientationInternal(orientation, getWidth(), getHeight());

    }

    /**
     * Get the URL of the overlay shown.
     */
//    public String getOverlayURL() {
//        return overlayURL;
//    }

    /**
     * Set the URL of the overlay to be displayed over camera feed.
     */
//    public void setOverlayURL(String overlayURL) {
//        this.overlayURL = overlayURL;
//
//        //mWebView.reload();
//        if (mWebView.getUrl() != null) {
//            mWebView.setVisibility(INVISIBLE);
//        }
//        mWebView.loadUrl(overlayURL);
//    }

    /**
     * Set image overlay url. The android version currently supports only image links so the provided url should point to an actual image resource.
     */
    public void setImageOverlayURL(String overlayURL) {
        mCameraView.setImageOverlayURL(overlayURL);
    }

    /**
     * Get image overlay url.
     */
    public String getImageOverlayURL() {
        return mCameraView.getImageOverlayURL();
    }

    /**
     * Set the refresh time in miliseconds.
     */
    public void setImageOverlayRefreshRate(int rate) {
        mCameraView.setImageOverlayRefreshRate(rate);
    }

    /**
     * Get the current overlay refresh time.
     */
    private Size getOverlayResolution() {
        return overlayResolution;
    }

    private void setOverlayResolution(Size overlayResolution) {
        this.overlayResolution = overlayResolution;

        if (mWebView != null) {
            final float scale = getContext().getResources().getDisplayMetrics().density;
            //int widthPixels = (int) (overlayResolution.width * scale + 0.5f);
            //int heightPixels = (int) (overlayResolution.height * scale + 0.5f);

            mWebView.setLayoutParams(new LayoutParams(overlayResolution.width, overlayResolution.height));

            mWebView.setInitialScale(this.scale);
            //mWebView.reload();
            //mWebView.loadUrl(overlayURL);
        }
    }

    /**
     * Take a snapshot.
     */
    public void takeSnapshot(SnapshotCallback snapshotCallback) {
        mCameraView.takeSnapshot(snapshotCallback);
    }

    public void setZoom(int zoom) throws CameraSettingFailedException {
        mCameraView.setZoom(zoom);
    }

    public int getZoom() throws CameraSettingFailedException {
        return mCameraView.getZoom();
    }

    public int[] getZoomRange() throws CameraSettingFailedException {
        return mCameraView.getZoomRange();
    }

//    public void setScale(int scale) {
//        this.scale = scale;
//
//        mWebView.setInitialScale(this.scale);
//    }
//
//    public int getScale() {
//        return scale;
//    }
}
