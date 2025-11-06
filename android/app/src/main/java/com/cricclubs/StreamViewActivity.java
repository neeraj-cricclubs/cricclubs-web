package com.cricclubs;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.app.Dialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.DialogInterface;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.Drawable;
import android.hardware.Camera;
import android.os.Bundle;
import android.os.Handler;
import android.os.SystemClock;
import android.text.Editable;
import android.text.TextWatcher;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.MotionEvent;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.view.animation.AlphaAnimation;
import android.view.animation.Animation;
import android.view.animation.LinearInterpolator;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageButton;
import android.widget.ImageView;
import android.widget.RelativeLayout;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;

import com.google.android.material.sidesheet.SideSheetBehavior;
import com.google.android.material.sidesheet.SideSheetCallback;
import com.google.android.material.sidesheet.SideSheetDialog;
import com.streamaxia.android.CameraPreview;
import com.streamaxia.android.CameraSettingFailedException;
import com.streamaxia.android.StreamaxiaPublisher;
import com.streamaxia.android.handlers.EncoderHandler;
import com.streamaxia.android.handlers.RecordHandler;
import com.streamaxia.android.handlers.RtmpHandler;
import com.streamaxia.android.utils.ScalingMode;
import com.streamaxia.android.utils.Size;

import java.io.IOException;
import java.net.SocketException;
import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.IntStream;

import androidx.coordinatorlayout.widget.CoordinatorLayout;

public class StreamViewActivity extends Activity implements RtmpHandler.RtmpListener, RecordHandler.RecordListener, EncoderHandler.EncodeListener {

    ActivityStreamBinding binding;

    // Set default values for the streamer
    String[] resolutions = {"192 * 144", "320 * 240", "426 * 240", "352 * 288", "480 * 360", "640 * 360", "640 * 480", "854 * 480", "960 * 540", "1280 * 720", "1920 * 1080", "2560 * 1440", "3840 * 2160", "7680 * 4032", "Standard144p", "Standard240p", "Standard288p", "Standard540p", "Standard480p", "Standard720p", "Standard1080p"};


    public String youtubeKey = "zy3k-g3uj-1h95-y3b2-dq0d";
    public String overlayURL = "";
    public String resolution = "";
    public Integer refreshRate = 2000;
    public String youtube_url = "";
    public String youtube_public_url = "";
    String recPath = "";
    String startStopText = "START";
    Boolean userStoppedStreaming = true;

    Handler handler = new Handler();
    Runnable runnable;
    int delay = 10 * 1000; //Delay for 10 seconds.  One second = 1000 milliseconds.

    // The view that displays the camera feed
    int orientaion;
    private StreamaxiaPublisher mPublisher;

    AlertDialog dialog;


    @Override
    public void onBackPressed() {
        createConfirmationDialog();
    }

    private void createConfirmationDialog() {
        // Create a dialog instance
        final Dialog alertBuilder = new Dialog(this);
        alertBuilder.setContentView(R.layout.dialog_confirmation);
        alertBuilder.getWindow().setBackgroundDrawable(new ColorDrawable(android.graphics.Color.TRANSPARENT));

        // Get references to the dialog views
        Button btnConfirm = alertBuilder.findViewById(R.id.btn_confirm);
        Button btnCancel = alertBuilder.findViewById(R.id.btn_cancel);

        // Set cancel button click event
        btnCancel.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View view) {
                alertBuilder.dismiss(); // Close the dialog
            }
        });

        // Set confirm button click event
        btnConfirm.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View view) {
                // Perform the action (e.g., exit the app)
                exit(); // Call your exit function
                alertBuilder.dismiss(); // Close the dialog
            }
        });

        // Show the dialog
        alertBuilder.show();
    }


    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        System.out.println("STARTING UI");

//        requestWindowFeature(Window.FEATURE_NO_TITLE);

        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        binding = ActivityStreamBinding.inflate(getLayoutInflater());

        requestWindowFeature(Window.FEATURE_NO_TITLE);

        View view = binding.getRoot(); //Root xml or viewGroup will be a part of converted view over here
        setContentView(view);

        binding.exit.bringToFront();

        binding.btnYoutube.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                youtubeUrl();
            }
        });

        binding.btnMute.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                muteUnmute();
            }
        });

        binding.exit.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                createConfirmationDialog();
            }
        });

        binding.btnZoomIn.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                zoomInClick();
            }
        });

        binding.btnZoomOut.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                zoomOutClick();
            }
        });

        binding.btnSetting.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                String status = binding.stateTextView.getText().toString().toLowerCase();
                if (status.equals("connected") || status.equals("connecting")) {
                    // Inflate the custom dialog layout
                    View dialogView = LayoutInflater.from(v.getContext()).inflate(R.layout.dialog_stop_streaming, null);

                    // Build the AlertDialog
                    AlertDialog dialog = new AlertDialog.Builder(v.getContext())
                            .setView(dialogView)
                            .setCancelable(true)
                            .create();

                    // Set up Cancel Button
                    Button cancelBtn = dialogView.findViewById(R.id.btn_cancel);
                    cancelBtn.setOnClickListener(new View.OnClickListener() {
                        @Override
                        public void onClick(View v) {
                            dialog.dismiss(); // Close the dialog
                        }
                    });

                    // Set up Confirm Button
                    Button confirmBtn = dialogView.findViewById(R.id.btn_confirm);
                    confirmBtn.setOnClickListener(new View.OnClickListener() {
                        @Override
                        public void onClick(View v) {
                            dialog.dismiss(); // Close the dialog
                            // Perform action here (optional)
                        }
                    });

                    // Show the dialog
                    dialog.show();
                } else {
                    settingBtnClick();
                }
            }
        });

        binding.btnOpenRecPath.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                openRecordingPathClick();
            }
        });

        binding.startStop.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                startStopClicked();
            }
        });

//        getWindow().setFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN, WindowManager.LayoutParams.FLAG_FULLSCREEN);
//        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE);

        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
//        ButterKnife.bind(this);


        hideStatusBar();
        mPublisher = new StreamaxiaPublisher(binding.mCameraView, this);
        mPublisher.setEncoderHandler(new EncoderHandler(this));
        mPublisher.setRtmpHandler(new RtmpHandler(this));
        mPublisher.setRecordEventHandler(new RecordHandler(this));

        mPublisher.setVideoBitRate(5000 * 1024);
//        mPublisher.setFramerate(30);
//        mPublisher.setKeyframeInterval(5);

        mPublisher.setCameraFacing(determineCameraId());
        binding.mCameraView.setScalingMode(ScalingMode.MARGINS);
        SingleTone singleTone = SingleTone.getInstance();
        String arr[] = singleTone.getData();
        youtubeKey = arr[0];
        overlayURL = arr[1];
        refreshRate = Integer.parseInt(arr[3]);
        youtube_url = arr[4];
        youtube_public_url = arr[6];
        resolution = arr[2];

        if (arr[5].length() > 5) {
            recPath = getExternalMediaDirs()[0].getAbsolutePath() + "/" + arr[5];
            binding.btnOpenRecPath.setVisibility(View.VISIBLE);
        }
        binding.mCameraView.setCameraPreviewListener(new CameraPreview.CameraPreviewListener() {
            @Override
            public void onSurfaceCreated() {
                setStreamerDefaultValues();
            }

            @Override
            public void onSurfaceChanged() {

            }
        });

        binding.mCameraView.startCamera();
        binding.mCameraView.setImageOverlayRefreshRate(2000);
        binding.mCameraView.setImageOverlayURL(overlayURL);

        View dialogView = LayoutInflater.from(this).inflate(R.layout.dialog_settings, null);
        Spinner streamingResolutionSpinner = dialogView.findViewById(R.id.sp_streaming_resolution);
        ImageView closeButton = dialogView.findViewById(R.id.btn_close);
        closeButton.setOnClickListener(v -> dialog.dismiss());

        EditText etStreamKey = dialogView.findViewById(R.id.et_stream_key);
        EditText etOverlayUrl = dialogView.findViewById(R.id.et_overlay_url);
        Spinner spStreamingResolution = dialogView.findViewById(R.id.sp_streaming_resolution);

        Button saveChanges = dialogView.findViewById(R.id.btn_save_changes);
        etStreamKey.setText(youtubeKey);
        etOverlayUrl.setText(overlayURL);

        ArrayAdapter<String> adapter = new ArrayAdapter<>(this, R.layout.spinner_item, resolutions);
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);

        spStreamingResolution.setAdapter(adapter);


        View rightPanel = findViewById(R.id.rightPanel);


        SideSheetBehavior<View> sideSheetBehavior = SideSheetBehavior.from(rightPanel);
        ImageButton expandIcon = findViewById(R.id.expandIcon);
        sideSheetBehavior.expand();
//        expandIcon.setRotation(180);
        expandIcon.setImageResource(R.drawable.baseline_arrow_right_24);


        sideSheetBehavior.addCallback(new SideSheetCallback() {
            @Override
            public void onStateChanged(@NonNull View sheet, int newState) {

                if (newState == SideSheetBehavior.STATE_HIDDEN) {
//                    expandIcon.setRotation(0);
                    expandIcon.setImageResource(R.drawable.baseline_arrow_left);
                } else if (newState == SideSheetBehavior.STATE_EXPANDED) {
//                    expandIcon.setRotation(180);
                    expandIcon.setImageResource(R.drawable.baseline_arrow_right_24);
                }

            }

            @Override
            public void onSlide(@NonNull View sheet, float slideOffset) {

            }
        });


        expandIcon.setOnClickListener(v -> {
            // Toggle side sheet state
            if (sideSheetBehavior.getState() == SideSheetBehavior.STATE_EXPANDED) {
                sideSheetBehavior.setState(SideSheetBehavior.STATE_HIDDEN);
//                expandIcon.setRotation(0);
                expandIcon.setImageResource(R.drawable.baseline_arrow_left);
                sideSheetBehavior.hide();

            } else {
                sideSheetBehavior.setState(SideSheetBehavior.STATE_EXPANDED);
//                expandIcon.setRotation(180);
                expandIcon.setImageResource(R.drawable.baseline_arrow_right_24);

                sideSheetBehavior.expand();
            }
        });


        int index;
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.N) {
            index = IntStream.range(0, resolutions.length).filter(i -> resolutions[i].equals(resolution)).findFirst().orElse(-1);
        } else {
            index = 0;
        }

// Loop through the array to find the index

        spStreamingResolution.post(() -> spStreamingResolution.setSelection(index));


        saveChanges.setOnClickListener(v -> {
            // Get the text from EditText fields
            String streamKey = etStreamKey.getText().toString().trim();
            String overlayUrl = etOverlayUrl.getText().toString().trim();

            // Check if streamKey or overlayUrl is empty
            if (streamKey.isEmpty() || overlayUrl.isEmpty()) {
                Toast.makeText(this, "Stream Key and Overlay URL cannot be empty", Toast.LENGTH_SHORT).show();
                return; // Exit the method to prevent dialog from dismissing
            }

            // Get the selected item from the spinner
            String selectedResolution = spStreamingResolution.getSelectedItem().toString();

            // Use the SingleTone class to save the data
            singleTone.setData(streamKey, overlayUrl, selectedResolution, refreshRate, youtube_url, recPath, youtube_public_url);

            startStopStream(true);

            // Dismiss the dialog
            dialog.dismiss();
        });


        etStreamKey.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {
            }

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                // Show the close icon only if there is text; hide otherwise
                if (s.length() > 0) {
                    // Show the close icon
                    Drawable drawable = getResources().getDrawable(R.drawable.ic_close_black);

// Set the desired size
                    int width = (int) (18 * getResources().getDisplayMetrics().density); // 24dp
                    int height = (int) (18 * getResources().getDisplayMetrics().density); // 24dp
                    drawable.setBounds(0, 0, width, height); // Set bounds for the drawable

// Set the drawable as the end icon
                    etStreamKey.setCompoundDrawables(null, null, drawable, null);
                } else {
                    // Hide the close icon
                    etStreamKey.setCompoundDrawablesWithIntrinsicBounds(0, 0, 0, 0);
                }
            }

            @Override
            public void afterTextChanged(Editable s) {

            }
        });

        Drawable drawable = getResources().getDrawable(R.drawable.ic_close_black);

// Set the desired size
        int width = (int) (18 * getResources().getDisplayMetrics().density); // 24dp
        int height = (int) (18 * getResources().getDisplayMetrics().density); // 24dp
        drawable.setBounds(0, 0, width, height); // Set bounds for the drawable

// Set the drawable as the end icon
        etStreamKey.setCompoundDrawables(null, null, drawable, null);

// Set an OnTouchListener to handle the close icon click
        etStreamKey.setOnTouchListener((v, event) -> {
            if (event.getAction() == MotionEvent.ACTION_UP) {
                // Get the drawable (close icon) on the right side of the EditText
                Drawable closeIcon = etStreamKey.getCompoundDrawables()[2];
                if (closeIcon != null) {
                    // Calculate the position of the close icon
                    int iconStartX = etStreamKey.getWidth() - etStreamKey.getPaddingRight() - closeIcon.getBounds().width();

                    // Check if the touch event is within the close icon's horizontal bounds
                    if (event.getX() >= iconStartX) {
                        // Action for close icon click
                        etStreamKey.setText(""); // Clear the text
                        return true; // Event handled
                    }
                }
            }
            return false; // Event not handled; continue processing
        });

        etOverlayUrl.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {
            }

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                // Show the close icon only if there is text; hide otherwise
                if (s.length() > 0) {
                    // Show the close icon
                    Drawable drawable = getResources().getDrawable(R.drawable.ic_close_black);

// Set the desired size
                    int width = (int) (18 * getResources().getDisplayMetrics().density); // 24dp
                    int height = (int) (18 * getResources().getDisplayMetrics().density); // 24dp
                    drawable.setBounds(0, 0, width, height); // Set bounds for the drawable

// Set the drawable as the end icon
                    etOverlayUrl.setCompoundDrawables(null, null, drawable, null);
                } else {
                    // Hide the close icon
                    etOverlayUrl.setCompoundDrawablesWithIntrinsicBounds(0, 0, 0, 0);
                }
            }

            @Override
            public void afterTextChanged(Editable s) {

            }
        });

        Drawable drawable1 = getResources().getDrawable(R.drawable.ic_close_black);

// Set the desired size
        int width1 = (int) (18 * getResources().getDisplayMetrics().density); // 24dp
        int height1 = (int) (18 * getResources().getDisplayMetrics().density); // 24dp
        drawable1.setBounds(0, 0, width1, height1); // Set bounds for the drawable

// Set the drawable as the end icon
        etOverlayUrl.setCompoundDrawables(null, null, drawable1, null);

// Set an OnTouchListener to handle the close icon click
        etOverlayUrl.setOnTouchListener((v, event) -> {
            if (event.getAction() == MotionEvent.ACTION_UP) {
                // Get the drawable (close icon) on the right side of the EditText
                Drawable closeIcon = etOverlayUrl.getCompoundDrawables()[2];
                if (closeIcon != null) {
                    // Calculate the position of the close icon
                    int iconStartX = etOverlayUrl.getWidth() - etOverlayUrl.getPaddingRight() - closeIcon.getBounds().width();

                    // Check if the touch event is within the close icon's horizontal bounds
                    if (event.getX() >= iconStartX) {
                        // Action for close icon click
                        etOverlayUrl.setText(""); // Clear the text
                        return true; // Event handled
                    }
                }
            }
            return false; // Event not handled; continue processing
        });

        adapter = new ArrayAdapter<>(this, R.layout.spinner_item, resolutions);

        adapter.setDropDownViewResource(R.layout.spinner_item);

        // Apply the adapter to the Spinner
        streamingResolutionSpinner.setAdapter(adapter);


        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        builder.setView(dialogView);
        dialog = builder.create();

        dialog.setOnDismissListener(dialogInterface -> {
            // Code to execute when the dialog is dismissed
            SingleTone singleTone1 = SingleTone.getInstance();
            String[] arr1 = singleTone1.getData();

            String youtubeKey1 = arr1[0];
            String overlayURL1 = arr1[1];

            String resolution1 = arr1[2];


            etStreamKey.setText(youtubeKey1);
            etOverlayUrl.setText(overlayURL1);
            int index1;
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.N) {
                index1 = IntStream.range(0, resolutions.length).filter(i -> resolutions[i].equals(resolution1)).findFirst().orElse(-1);
            } else {
                index1 = 0;
            }
            spStreamingResolution.post(() -> spStreamingResolution.setSelection(index1));

            // Additional logic here
            // For example: Reload data, update UI, or perform any other action
        });

    }

    @Override
    protected void onResume() {
        //Start handler as activity become visible
        handler.postDelayed(runnable = () -> {

            //Check if Streaming is runnning
            String status = binding.stateTextView.getText().toString().toLowerCase();


            if (status.equals("connected") || status.equals("connecting")) {
                //Streaming is either connecting or is connected
            } else {

                //Streaming is not connected
                //Check is User has stopped the streaming
                if (!userStoppedStreaming) {
                    // User did not stopped the Streaming by themself
                    // Therefore Auto-Start the Streaming
                    startStopStream(false);
                }
            }

            handler.postDelayed(runnable, delay);
        }, delay);

        super.onResume();

        SingleTone singleTone = SingleTone.getInstance();
        String[] arr = singleTone.getData();

        if (arr.length > 2 && arr[0] != null && arr[1] != null && arr[2] != null) {

            youtubeKey = arr[0];
            overlayURL = arr[1];

            binding.mCameraView.setImageOverlayURL(overlayURL);
            binding.mCameraView.setImageOverlayRefreshRate(2000);

            resolution = arr[2];
            String[] resol = resolution.split(" * ");
            if (3 == resol.length) {
                mPublisher.setVideoOutputResolution(Integer.parseInt(resol[0]), Integer.parseInt(resol[2]), orientaion);
            }
        }

        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            stopStreaming();
            stopChronometer();
            startStopText = "START";
            binding.startStop.setImageResource(R.drawable.ic_play_new);
        } else {
            // Intent intent = new Intent(this, SplashscreenActivity.class);
            // startActivity(intent);
            Toast.makeText(this, "You need to grant persmissions in order to begin streaming.", Toast.LENGTH_LONG).show();
        }
    }

    public void youtubeUrl() {
        ClipboardManager clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        ClipData clip = ClipData.newPlainText("link", youtube_public_url);
        clipboard.setPrimaryClip(clip);

        Toast toast = Toast.makeText(getApplicationContext(), "Youtube steaming URL copied to clipboard", Toast.LENGTH_SHORT);

        toast.show();
    }

    public void muteUnmute() {
        mPublisher.setMute();
        if (mPublisher.isMute()) {
            ((ImageButton) binding.btnMute).setImageResource(R.drawable.ic_mic_off);
        } else {
            ((ImageButton) binding.btnMute).setImageResource(R.drawable.ic_mic);
        }
    }

    public void exit() {
        finish();
    }

    public void zoomInClick() {
        try {
            int zoomCount = binding.mCameraView.getZoom();
            binding.mCameraView.setZoom(zoomCount + 2);
        } catch (CameraSettingFailedException e) {
            e.printStackTrace();
        }
    }

    public void zoomOutClick() {
        try {
            int zoomCount = binding.mCameraView.getZoom();
            if (zoomCount > 1) {
                zoomCount = zoomCount - 2;
            } else {
                zoomCount = 1;
            }
            binding.mCameraView.setZoom(zoomCount);
        } catch (CameraSettingFailedException e) {
            e.printStackTrace();
        }
    }

    public void settingBtnClick() {
//        Intent intent = new Intent(getBaseContext(), SettingsActivity.class);
        SingleTone singleTone = SingleTone.getInstance();
        singleTone.setData(youtubeKey, overlayURL, resolution, refreshRate, youtube_url, recPath, youtube_public_url);

        dialog.show();
    }

    public void openRecordingPathClick() {
        String path = getExternalMediaDirs()[0].getAbsolutePath() + "/";

        Toast toast = Toast.makeText(getApplicationContext(), "Saved Recording - " + path, Toast.LENGTH_LONG);

        toast.show();
    }

    @Override
    protected void onRestart() {
        super.onRestart();
        binding.mCameraView.startCamera();
    }

    @Override
    protected void onPause() {
        handler.removeCallbacks(runnable); //stop handler when activity not visible
        super.onPause();
        stopChronometer();
        binding.mCameraView.stopCamera();
        mPublisher.stopPublish();
        mPublisher.pauseRecord();
//        binding.selectImgBtn.clearAnimation();
//        binding.selectImgBtn.setVisibility(View.INVISIBLE);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);

        if (hasFocus) {
            Log.d("ControlPanelListener", "Control panel closed or app regained focus.");
            // Reapply immersive mode or handle UI changes
            getWindow().setFlags(
                    WindowManager.LayoutParams.FLAG_FULLSCREEN,
                    WindowManager.LayoutParams.FLAG_FULLSCREEN
            );
        } else {
            Log.d("ControlPanelListener", "Control panel opened or app lost focus.");
            // Handle the case where control panel is opened
        }
    }


    @Override
    protected void onDestroy() {
        super.onDestroy();
        mPublisher.stopPublish();
        mPublisher.stopRecord();
//        binding.selectImgBtn.clearAnimation();
//        binding.selectImgBtn.setVisibility(View.INVISIBLE);
    }

    public void startStopClicked() {
        startStopStream(true);
    }

    public void startStopStream(boolean userClicked) {
        if (startStopText.toString().toLowerCase().equals("start")) {
            if (!userClicked) {
                Toast.makeText(this, "Reconnecting...", Toast.LENGTH_LONG).show();
            }
            SingleTone singleTone = SingleTone.getInstance();
            String arr[] = singleTone.getData();
            youtubeKey = arr[0];
            startStopText = "STOP";
            ((ImageButton) binding.startStop).setImageResource(R.drawable.ic_stop);
            binding.mChronometer.setBase(SystemClock.elapsedRealtime());
            binding.mChronometer.start();
            mPublisher.startPublish("rtmp://a.rtmp.youtube.com/live2/" + youtubeKey);
            takeSnapshot();
            if (recPath.length() > 5) {
                SimpleDateFormat dateFormat = new SimpleDateFormat("yyyyMMddHHmmss");
                String currentDateTime = dateFormat.format(new Date());

                recPath = recPath.replace(".mp4", "_" + currentDateTime + ".mp4");
                mPublisher.startRecord(recPath);
                Animation mAnimation = new AlphaAnimation(1, 0);
                mAnimation.setDuration(1000);
                mAnimation.setInterpolator(new LinearInterpolator());
                mAnimation.setRepeatCount(Animation.INFINITE);
                mAnimation.setRepeatMode(Animation.REVERSE);

//                binding.selectImgBtn.startAnimation(mAnimation);
//                binding.selectImgBtn.setOnClickListener(v -> {
//                    Toast toast = Toast.makeText(getApplicationContext(), "Stream is being recorded to save to the device", Toast.LENGTH_SHORT);
//
//                    toast.show();
//                });
            }

        } else {
            userStoppedStreaming = userClicked;
            startStopText = "START";
            ((ImageButton) binding.startStop).setImageResource(R.drawable.ic_play_new);
            stopChronometer();
            mPublisher.stopPublish();
            mPublisher.stopRecord();
//            binding.selectImgBtn.clearAnimation();
//            binding.selectImgBtn.setVisibility(View.INVISIBLE);
        }
    }

    private void stopStreaming() {
        mPublisher.stopPublish();
    }

    private void takeSnapshot() {
        final Handler handler = new Handler();
        handler.postDelayed(new Runnable() {
            @Override
            public void run() {
                binding.mCameraView.takeSnapshot(new CameraPreview.SnapshotCallback() {
                    @Override
                    public void onSnapshotTaken(Bitmap image) {
                        //Do something with the snapshot
                    }
                });
            }
        }, 5000);
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        mPublisher.setScreenOrientation(newConfig.orientation);
    }

    private void hideStatusBar() {
        View decorView = getWindow().getDecorView();
        // Hide the status bar.
        int uiOptions = View.SYSTEM_UI_FLAG_FULLSCREEN;
        decorView.setSystemUiVisibility(uiOptions);
    }

    private void setStreamerDefaultValues() {
        // Set one of the available resolutions
        List<Size> sizes = mPublisher.getSupportedPictureSizes(getResources().getConfiguration().orientation);
        Size res = sizes.get(0);
        resolution = res.width + " * " + res.height;
        orientaion = this.getResources().getConfiguration().orientation;

        SingleTone singleTone = SingleTone.getInstance();
        String[] arr = singleTone.getData();
        if (arr[2] != null) {
            resolution = arr[2];
            String[] resol = resolution.split(" * ");
            if (3 == resol.length) {
                mPublisher.setVideoOutputResolution(Integer.parseInt(resol[0]), Integer.parseInt(resol[2]), orientaion);
            } else {
                mPublisher.setVideoOutputResolution(res.width, res.height, orientaion);
            }
        } else {
            mPublisher.setVideoOutputResolution(res.width, res.height, orientaion);
        }
    }

    private void setStatusMessage(final String msg) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
//                Disconnected, STOPPED
                binding.stateTextView.setText(msg.toUpperCase(Locale.ROOT));

                if (msg.toLowerCase().equals("disconnected")){
                    binding.visibilityDot.setBackgroundResource(R.drawable.dot_red);
                } else if (msg.toLowerCase().equals("connected")) {
                    binding.visibilityDot.setBackgroundResource(R.drawable.dot_green);
                }
                if (msg.toLowerCase().equals("disconnected") || msg.toLowerCase().equals("stopped")) {
                    if (!startStopText.toString().toLowerCase().equals("start")) {
                        startStopStream(false);
                    }
                }
            }
        });
    }


    /*
     * EncoderHandler implementation
     * You can use these callbacks to get events from the streamer
     * */

    @Override
    public void onNetworkWeak() {

    }

    @Override
    public void onNetworkResume() {

    }

    @Override
    public void onEncodeIllegalArgumentException(IllegalArgumentException e) {
        handleException(e);
    }


    /*
     * RecordHandler implementation
     * */

    @Override
    public void onRecordPause() {

    }

    @Override
    public void onRecordResume() {

    }

    @Override
    public void onRecordStarted(String s) {

    }

    @Override
    public void onRecordFinished(String s) {

    }

    @Override
    public void onRecordIllegalArgumentException(IllegalArgumentException e) {
        handleException(e);
    }

    @Override
    public void onRecordIOException(IOException e) {
        handleException(e);
    }

    /*
     * RTMPListener implementation
     * */

    @Override
    public void onRtmpConnecting(String s) {
        setStatusMessage(s);
    }

    @Override
    public void onRtmpConnected(String s) {
        setStatusMessage(s);
        startStopText = "STOP";
        ((ImageButton) binding.startStop).setImageResource(R.drawable.ic_stop_new);
    }

    @Override
    public void onRtmpVideoStreaming() {

    }

    @Override
    public void onRtmpAudioStreaming() {

    }

    @Override
    public void onRtmpStopped() {
        setStatusMessage("STOPPED");
    }

    @Override
    public void onRtmpDisconnected() {
        setStatusMessage("Disconnected");
    }

    @Override
    public void onRtmpVideoFpsChanged(double v) {

    }

    @Override
    public void onRtmpVideoBitrateChanged(double v) {

    }

    @Override
    public void onRtmpAudioBitrateChanged(double v) {

    }

    @Override
    public void onRtmpBitrateChanged(double v) {

    }

    @Override
    public void onRtmpSocketException(SocketException e) {
        handleException(e);
    }

    @Override
    public void onRtmpIOException(IOException e) {
        handleException(e);
    }

    @Override
    public void onRtmpIllegalArgumentException(IllegalArgumentException e) {
        handleException(e);
    }

    @Override
    public void onRtmpIllegalStateException(IllegalStateException e) {
        handleException(e);
    }

    @Override
    public void onRtmpAuthenticationg(String s) {

    }

    private void stopChronometer() {
        binding.mChronometer.setBase(SystemClock.elapsedRealtime());
        binding.mChronometer.stop();
    }

    private void handleException(Exception e) {
        try {
            Toast.makeText(getApplicationContext(), e.getMessage(), Toast.LENGTH_LONG).show();
            Log.d("tag_4",e.getMessage());
            if (!startStopText.toString().toLowerCase().equals("start")) {
                startStopStream(false);
            }
        } catch (Exception e1) {
            // Ignore
            Log.d("tag_5",e1.getMessage());
            Toast.makeText(getApplicationContext(), e1.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    private int determineCameraId() {
        final int cameraCount = Camera.getNumberOfCameras();
        final Camera.CameraInfo cameraInfo = new Camera.CameraInfo();

        // prefer back-facing camera
        for (int i = 0; i < cameraCount; i++) {
            Camera.getCameraInfo(i, cameraInfo);
            if (cameraInfo.facing == Camera.CameraInfo.CAMERA_FACING_BACK) return i;
        }

        // fall back to front-facing camera
        for (int i = 0; i < cameraCount; i++) {
            Camera.getCameraInfo(i, cameraInfo);
            if (cameraInfo.facing == Camera.CameraInfo.CAMERA_FACING_FRONT) return i;
        }

        return -1;
    }
}