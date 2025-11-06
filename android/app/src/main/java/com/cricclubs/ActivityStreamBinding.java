package com.cricclubs;

import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Chronometer;
import android.widget.ImageButton;
import android.widget.RelativeLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.viewbinding.ViewBinding;
import androidx.viewbinding.ViewBindings;

import com.streamaxia.android.CameraPreview;

public final class ActivityStreamBinding implements ViewBinding {
    @NonNull
    private final RelativeLayout rootView;

    @NonNull
    public final RelativeLayout activityStream;

    @NonNull
    public final ImageButton btnMute;

    @NonNull
    public final ImageButton btnOpenRecPath;

    @NonNull
    public final ImageButton btnSetting;

    @NonNull
    public final ImageButton btnYoutube;

    @NonNull
    public final ImageButton btnZoomIn;

    @NonNull
    public final ImageButton btnZoomOut;

    @NonNull
    public final ImageButton exit;

    @NonNull
    public final CameraPreview mCameraView;

    @NonNull
    public final Chronometer mChronometer;

    @NonNull
    public final ImageButton selectImgBtn;

    @NonNull
    public final ImageButton startStop;

    @NonNull
    public final TextView stateTextView;

    @NonNull
    public final View visibilityDot;

    private ActivityStreamBinding(@NonNull RelativeLayout rootView,
                                  @NonNull RelativeLayout activityStream, @NonNull ImageButton btnMute,
                                  @NonNull ImageButton btnOpenRecPath, @NonNull ImageButton btnSetting,
                                  @NonNull ImageButton btnYoutube, @NonNull ImageButton btnZoomIn,
                                  @NonNull ImageButton btnZoomOut, @NonNull ImageButton exit,
                                  @NonNull CameraPreview mCameraView, @NonNull Chronometer mChronometer,
                                  @NonNull ImageButton selectImgBtn, @NonNull ImageButton startStop,
                                  @NonNull TextView stateTextView, @NonNull View visibilityDot) {
        this.rootView = rootView;
        this.activityStream = activityStream;
        this.btnMute = btnMute;
        this.btnOpenRecPath = btnOpenRecPath;
        this.btnSetting = btnSetting;
        this.btnYoutube = btnYoutube;
        this.btnZoomIn = btnZoomIn;
        this.btnZoomOut = btnZoomOut;
        this.exit = exit;
        this.mCameraView = mCameraView;
        this.mChronometer = mChronometer;
        this.selectImgBtn = selectImgBtn;
        this.startStop = startStop;
        this.stateTextView = stateTextView;
        this.visibilityDot = visibilityDot;
    }

    @Override
    @NonNull
    public RelativeLayout getRoot() {
        return rootView;
    }

    @NonNull
    public static ActivityStreamBinding inflate(@NonNull LayoutInflater inflater) {
        return inflate(inflater, null, false);
    }

    @NonNull
    public static ActivityStreamBinding inflate(@NonNull LayoutInflater inflater,
                                                @Nullable ViewGroup parent, boolean attachToParent) {
        View root = inflater.inflate(R.layout.activity_stream, parent, false);
        if (attachToParent) {
            parent.addView(root);
        }
        return bind(root);
    }

    @NonNull
    public static ActivityStreamBinding bind(@NonNull View rootView) {
        // The body of this method is generated in a way you would not otherwise write.
        // This is done to optimize the compiled bytecode for size and performance.
        int id;
        missingId: {
            RelativeLayout activityStream = (RelativeLayout) rootView;

            id = R.id.btn_mute;
            ImageButton btnMute = ViewBindings.findChildViewById(rootView, id);
            if (btnMute == null) {
                break missingId;
            }

            id = R.id.btn_open_rec_path;
            ImageButton btnOpenRecPath = ViewBindings.findChildViewById(rootView, id);
            if (btnOpenRecPath == null) {
                break missingId;
            }

            id = R.id.btn_setting;
            ImageButton btnSetting = ViewBindings.findChildViewById(rootView, id);
            if (btnSetting == null) {
                break missingId;
            }

            id = R.id.btn_youtube;
            ImageButton btnYoutube = ViewBindings.findChildViewById(rootView, id);
            if (btnYoutube == null) {
                break missingId;
            }

            id = R.id.btn_zoomIn;
            ImageButton btnZoomIn = ViewBindings.findChildViewById(rootView, id);
            if (btnZoomIn == null) {
                break missingId;
            }

            id = R.id.btn_zoomOut;
            ImageButton btnZoomOut = ViewBindings.findChildViewById(rootView, id);
            if (btnZoomOut == null) {
                break missingId;
            }

            id = R.id.exit;
            ImageButton exit = ViewBindings.findChildViewById(rootView, id);
            if (exit == null) {
                break missingId;
            }

            id = R.id.mCameraView;
            CameraPreview mCameraView = ViewBindings.findChildViewById(rootView, id);
            if (mCameraView == null) {
                break missingId;
            }

            id = R.id.mChronometer;
            Chronometer mChronometer = ViewBindings.findChildViewById(rootView, id);
            if (mChronometer == null) {
                break missingId;
            }

            id = R.id.selectImgBtn;
            ImageButton selectImgBtn = ViewBindings.findChildViewById(rootView, id);
            if (selectImgBtn == null) {
                break missingId;
            }

            id = R.id.start_stop;
            ImageButton startStop = ViewBindings.findChildViewById(rootView, id);
            if (startStop == null) {
                break missingId;
            }

            id = R.id.stateTextView;
            TextView stateTextView = ViewBindings.findChildViewById(rootView, id);
            if (stateTextView == null) {
                break missingId;
            }

            id = R.id.visibilityDot;
            View visibilityDot = ViewBindings.findChildViewById(rootView, id);
            if (visibilityDot == null) {
                break missingId;
            }

            return new ActivityStreamBinding((RelativeLayout) rootView, activityStream, btnMute,
                    btnOpenRecPath, btnSetting, btnYoutube, btnZoomIn, btnZoomOut, exit, mCameraView,
                    mChronometer, selectImgBtn, startStop, stateTextView, visibilityDot);
        }
        String missingId = rootView.getResources().getResourceName(id);
        throw new NullPointerException("Missing required view with ID: ".concat(missingId));
    }
}
