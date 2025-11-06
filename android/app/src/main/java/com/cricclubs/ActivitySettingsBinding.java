package com.cricclubs;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.Spinner;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.viewbinding.ViewBinding;
import androidx.viewbinding.ViewBindings;

public final class ActivitySettingsBinding implements ViewBinding {
    @NonNull
    private final LinearLayout rootView;

    @NonNull
    public final LinearLayout activityStream;

    @NonNull
    public final Button btnSubmit;

    @NonNull
    public final EditText overlayUrl;

    @NonNull
    public final Spinner resolutionSpinner;

    @NonNull
    public final EditText youtubeKey;

    private ActivitySettingsBinding(@NonNull LinearLayout rootView,
                                    @NonNull LinearLayout activityStream, @NonNull Button btnSubmit,
                                    @NonNull EditText overlayUrl, @NonNull Spinner resolutionSpinner,
                                    @NonNull EditText youtubeKey) {
        this.rootView = rootView;
        this.activityStream = activityStream;
        this.btnSubmit = btnSubmit;
        this.overlayUrl = overlayUrl;
        this.resolutionSpinner = resolutionSpinner;
        this.youtubeKey = youtubeKey;
    }

    @Override
    @NonNull
    public LinearLayout getRoot() {
        return rootView;
    }

    @NonNull
    public static ActivitySettingsBinding inflate(@NonNull LayoutInflater inflater) {
        return inflate(inflater, null, false);
    }

    @NonNull
    public static ActivitySettingsBinding inflate(@NonNull LayoutInflater inflater,
                                                  @Nullable ViewGroup parent, boolean attachToParent) {
        View root = inflater.inflate(R.layout.activity_settings, parent, false);
        if (attachToParent) {
            parent.addView(root);
        }
        return bind(root);
    }

    @NonNull
    public static ActivitySettingsBinding bind(@NonNull View rootView) {
        // The body of this method is generated in a way you would not otherwise write.
        // This is done to optimize the compiled bytecode for size and performance.
        int id;
        missingId: {
            LinearLayout activityStream = (LinearLayout) rootView;

            id = R.id.btnSubmit;

            Button btnSubmit = ViewBindings.findChildViewById(rootView, id);
            if (btnSubmit == null) {
                break missingId;
            }

            id = R.id.overlay_url;
            EditText overlayUrl = ViewBindings.findChildViewById(rootView, id);
            if (overlayUrl == null) {
                break missingId;
            }

            id = R.id.resolution_spinner;
            Spinner resolutionSpinner = ViewBindings.findChildViewById(rootView, id);
            if (resolutionSpinner == null) {
                break missingId;
            }

            id = R.id.youtube_key;
            EditText youtubeKey = ViewBindings.findChildViewById(rootView, id);
            if (youtubeKey == null) {
                break missingId;
            }

            return new ActivitySettingsBinding((LinearLayout) rootView, activityStream, btnSubmit,
                    overlayUrl, resolutionSpinner, youtubeKey);
        }
        String missingId = rootView.getResources().getResourceName(id);
        throw new NullPointerException("Missing required view with ID: ".concat(missingId));
    }
}
