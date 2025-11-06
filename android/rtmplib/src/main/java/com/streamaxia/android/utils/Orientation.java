package com.streamaxia.android.utils;

import android.content.Context;
import android.content.res.Configuration;
import android.hardware.Camera;
import android.hardware.camera2.CameraAccessException;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.os.Build;
import androidx.annotation.RequiresApi;
import android.view.Display;
import android.view.Surface;
import android.view.WindowManager;

import com.streamaxia.publisher.R;

/**
 * Created by razvanchelemen on 17/11/2017.
 */

public class Orientation {

    public enum ScreenOrientation {
        PORTRAIT, LANDSCAPE, REVERSE_LANDSCAPE
    }

    public ScreenOrientation getScreenOrientation(Context context) {
        if (isTabletDevice(context)) {
            return getScreenRotationOnTablet(context);
        } else {
            return getScreenRotationOnPhone(context);
        }
    }

    public int rotationDegrees(Context context) {
        final Display display = ((WindowManager) context.getSystemService(Context.WINDOW_SERVICE)).getDefaultDisplay();

        switch (display.getRotation()) {
            case Surface.ROTATION_0: return 90;
            case Surface.ROTATION_90: return 0;
            case Surface.ROTATION_180: return 270;
            case Surface.ROTATION_270: return 180;
        }

        return 90;
    }

    public int rotationForCamera(int cameraId, int orientation, Context context) {
        int rotation = 0;

        Camera.CameraInfo info = new Camera.CameraInfo();
        Camera.getCameraInfo(cameraId, info);

        if (orientation == Configuration.ORIENTATION_PORTRAIT) {
            if (info.facing == Camera.CameraInfo.CAMERA_FACING_FRONT) {
                rotation = info.orientation % 360;
                rotation = (360 - rotation) % 360;  // compensate the mirror
            } else {
                rotation = (info.orientation + 360) % 360;
            }
        } else if (orientation == Configuration.ORIENTATION_LANDSCAPE) {
            if (this.getScreenOrientation(context) == Orientation.ScreenOrientation.LANDSCAPE) {
                if (info.facing == Camera.CameraInfo.CAMERA_FACING_FRONT) {
                    rotation = (info.orientation + 90) % 360;
                    rotation = (360 - rotation) % 360;  // compensate the mirror
                } else {
                    rotation = (info.orientation + 270) % 360;
                }
            } else {
                if (info.facing == Camera.CameraInfo.CAMERA_FACING_FRONT) {
                    rotation = (info.orientation - 90) % 360;
                    rotation = (360 - rotation) % 360;  // compensate the mirror
                } else {
                    rotation = (info.orientation + 90) % 360;
                }
            }
        }

        return rotation;
    }

    public int encoderRotation(int cameraId, int orientation, Context context) {
        int ret = 0;
        int rotation = 0;

        Camera.CameraInfo info = new Camera.CameraInfo();
        Camera.getCameraInfo(cameraId, info);

        if (android.os.Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            try {
                ret = this.sensorOrientation(cameraId, context);
            } catch (Exception e) {
                ret = info.orientation;
            }
        } else {
            ret = info.orientation;
        }

        if (orientation == Configuration.ORIENTATION_PORTRAIT) {
            if (info.facing == Camera.CameraInfo.CAMERA_FACING_FRONT) {
                rotation = ret % 360;
//                if (android.os.Build.VERSION.SDK_INT < Build.VERSION_CODES.LOLLIPOP) {
//                    rotation = (360 - rotation) % 360;  // compensate the mirror
//                }
            } else {
                rotation = (ret + 360) % 360;
            }
        } else if (orientation == Configuration.ORIENTATION_LANDSCAPE) {
            if (this.getScreenOrientation(context) == Orientation.ScreenOrientation.LANDSCAPE) {
                if (info.facing == Camera.CameraInfo.CAMERA_FACING_FRONT) {
                    rotation = (ret + 90) % 360;
                    rotation = (360 - rotation) % 360;  // compensate the mirror
                } else {
                    rotation = (ret + 270) % 360;
                }
            } else {
                if (info.facing == Camera.CameraInfo.CAMERA_FACING_FRONT) {
                    rotation = (ret - 90) % 360;
                    rotation = (360 - rotation) % 360;  // compensate the mirror
                } else {
                    rotation = (ret + 90) % 360;
                }
            }
        }

        return  rotation;
    }

    @RequiresApi(api = Build.VERSION_CODES.LOLLIPOP)
    private int sensorOrientation(int cameraId, Context context) throws CameraAccessException {
        CameraManager manager = (CameraManager) context.getSystemService(Context.CAMERA_SERVICE);
        CameraCharacteristics cameraCharacteristics = null;
        cameraCharacteristics = manager.getCameraCharacteristics(Integer.toString(cameraId));

        return cameraCharacteristics.get(CameraCharacteristics.SENSOR_ORIENTATION);

    }

    private ScreenOrientation getScreenRotationOnPhone(Context context) {
        final Display display = ((WindowManager) context.getSystemService(Context.WINDOW_SERVICE)).getDefaultDisplay();

        switch (display.getRotation()) {
            case Surface.ROTATION_0:
                return ScreenOrientation.PORTRAIT;

            case Surface.ROTATION_90:
                return ScreenOrientation.LANDSCAPE;

            case Surface.ROTATION_180:
                return ScreenOrientation.PORTRAIT;

            case Surface.ROTATION_270:
                return ScreenOrientation.REVERSE_LANDSCAPE;

            default: return ScreenOrientation.PORTRAIT;
        }
    }

    private ScreenOrientation getScreenRotationOnTablet(Context context) {

        final Display display = ((WindowManager) context.getSystemService(Context.WINDOW_SERVICE)).getDefaultDisplay();

        switch (display.getRotation()) {
            case Surface.ROTATION_0:
                return ScreenOrientation.LANDSCAPE;

            case Surface.ROTATION_90:
                return ScreenOrientation.PORTRAIT;

            case Surface.ROTATION_180:
                return ScreenOrientation.REVERSE_LANDSCAPE;

            case Surface.ROTATION_270:
                return ScreenOrientation.PORTRAIT;

            default: return ScreenOrientation.PORTRAIT;
        }
    }

    private boolean isTabletDevice(Context context){
        boolean tabletSize = context.getResources().getBoolean(R.bool.isTablet);
        if (tabletSize) {
            return true;
        } else {
            return false;
        }
    }
}
