package com.cricclubs;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Spinner;

public class SettingsActivity extends Activity implements
        AdapterView.OnItemSelectedListener  {

    ActivitySettingsBinding binding;

    String selectedResolution;
    Integer refreshRate;
    String youtube_url;
    String youtube_public_url;
    String recordingPath;


    String[] resolutions = {
            "192 * 144",
            "320 * 240",
            "426 * 240",
            "352 * 288",
            "480 * 360",
            "640 * 360",
            "640 * 480",
            "854 * 480",
            "960 * 540",
            "1280 * 720",
            "1920 * 1080",
            "2560 * 1440",
            "3840 * 2160",
            "7680 * 4032",
            "Standard144p",
            "Standard240p",
            "Standard288p",
            "Standard540p",
            "Standard480p",
            "Standard720p",
            "Standard1080p",
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        binding = ActivitySettingsBinding.inflate(getLayoutInflater());
        View view = binding.getRoot(); //Root xml or viewGroup will be a part of converted view over here
        setContentView(view); //view is set by view binding

        binding.btnSubmit.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                submitClick();
            }
        });

        //getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        SingleTone singleTone = SingleTone.getInstance();
        String arr[] = singleTone.getData();
        binding.youtubeKey.setText(arr[0]);
        binding.overlayUrl.setText(arr[1]);
        selectedResolution = arr[2];
        refreshRate = Integer.parseInt(arr[3]);
        youtube_url = arr[4];
        recordingPath = arr[5];
        youtube_public_url = arr[6];


        //Getting the instance of Spinner and applying OnItemSelectedListener on it
        Spinner spin = (Spinner) binding.resolutionSpinner;
        spin.setOnItemSelectedListener(this);

        //Creating the ArrayAdapter instance having the country list
        ArrayAdapter aa = new ArrayAdapter(this, R.layout.spinner_item, resolutions);
        aa.setDropDownViewResource( R.layout.spinner_item);
        //Setting the ArrayAdapter data on the Spinner
        spin.setAdapter(aa);

        //set the default according to value
        int spinnerPosition = aa.getPosition(selectedResolution);
        spin.setSelection(spinnerPosition);
    }


    //Performing action onItemSelected and onNothing selected
    @Override
    public void onItemSelected(AdapterView<?> arg0, View arg1, int position, long id) {
        selectedResolution = resolutions[position];
    }

    @Override
    public void onNothingSelected(AdapterView<?> arg0) {
        // TODO Auto-generated method stub
    }


    public void submitClick()  {
        // Put the String to pass back into an Intent and close this activity
        // Intent intent = new Intent(SettingsActivity.this, StreamActivity.class);

        SingleTone singleTone = SingleTone.getInstance();
        singleTone.setData(binding.youtubeKey.getText().toString(), binding.overlayUrl.getText().toString(), selectedResolution, refreshRate, youtube_url, recordingPath, youtube_public_url);
        finish();
        // startActivity(intent);
        // SettingsActivity.this.finish();
    }

}

