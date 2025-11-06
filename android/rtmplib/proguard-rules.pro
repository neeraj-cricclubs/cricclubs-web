# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /Users/mac/Library/Android/sdk/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# If your project uses WebView with JS, uncomment the following
# and specify the fully qualified class name to the JavaScript interface
# class:
#-keepclassmembers class fqcn.of.javascript.interface.for.webview {
#   public *;
#}

-keep class libs.coremedia.iso.** { *; }

-keepclassmembers class com.streamaxia.android.Encoder {
    private void onSoftEncodedData(byte[], long, boolean);
    private native int RGBASoftEncode(byte[], int, int, boolean, int, long);
}

-keep public class com.streamaxia.android.streamer.StreamaxiaStreamer
-keep public class com.streamaxia.android.CameraPreview
-keep public class com.streamaxia.android.utils.Size
-keep public enum com.streamaxia.android.utils.ScalingMode { *; }

-keepclassmembers public class com.streamaxia.android.StreamaxiaPublisher { *; }
-keepclassmembers public class com.streamaxia.android.streamer.StreamaxiaStreamer { *; }
-keepclassmembers public class com.streamaxia.android.utils.Size { *; }

-keep public interface com.streamaxia.android.CameraPreview$SnapshotCallback {*;}
-keep public interface com.streamaxia.android.CameraPreview$CameraPreviewListener {*;}

-keepattributes Exceptions
-keep public class com.streamaxia.android.CameraSettingFailedException
-keepclassmembers public class com.streamaxia.android.CameraPreview {
    public <init>(android.content.Context);
    public <init>(android.content.Context, android.util.AttributeSet);
    public boolean startCamera();
    public void stopCamera();
    public boolean startTorch();
    public void stopTorch();
    public int getCameraFacing();
    public com.streamaxia.android.CameraPreview.ScalingMode getScalingMode();
    public void setScalingMode(com.streamaxia.android.CameraPreview.ScalingMode);
    public void takeSnapshot(com.streamaxia.android.CameraPreview$SnapshotCallback);

    public void setZoom(int);
    public int getZoom();
    public int[] getZoomRange();

    public String getOverlayURL();
    public void setOverlayURL(String);
    public String getImageOverlayURL();
    public void setImageOverlayURL(String);
    public void setImageOverlayRefreshRate(int);
    public void setScale(int);
    public int getScale();
 }

-keepclasseswithmembernames,includedescriptorclasses class * {
    native <methods>;
}

-keep class org.bouncycastle.** { *; }
-keeppackagenames org.bouncycastle
-keeppackagenames javax.naming.*
-keepnames class org.bouncycastle.** { *; }
-dontwarn org.bouncycastle.**
-dontwarn javax.naming.**
-dontwarn org.apache.lang.**