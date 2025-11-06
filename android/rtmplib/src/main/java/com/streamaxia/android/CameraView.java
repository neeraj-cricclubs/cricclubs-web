package com.streamaxia.android;

import static android.graphics.Bitmap.Config.ALPHA_8;

import android.content.Context;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ImageFormat;
import android.graphics.PorterDuff;
import android.graphics.Rect;
import android.graphics.SurfaceTexture;
import android.graphics.YuvImage;
import android.hardware.Camera;
import android.opengl.GLES20;
import android.opengl.GLSurfaceView;
import android.opengl.Matrix;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.Looper;
import android.util.AttributeSet;
import android.view.Surface;

import com.seu.magicfilter.utils.MagicFilterType;
import com.seu.magicfilter.utils.OpenGLUtils;
import com.streamaxia.android.utils.Orientation;
import com.streamaxia.android.utils.Size;
import com.streamaxia.publisher.R;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.ByteBuffer;
import java.nio.IntBuffer;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ConcurrentLinkedQueue;

import javax.microedition.khronos.egl.EGLConfig;
import javax.microedition.khronos.opengles.GL10;


/**
 * Created by Leo Ma on 2016/2/25.
 */
public class CameraView extends GLSurfaceView implements GLSurfaceView.Renderer {
    private BlendFilter magicFilter;
    private SurfaceTexture surfaceTexture;
    private int mOESTextureId = OpenGLUtils.NO_TEXTURE;
    private int mSurfaceWidth;
    private int mSurfaceHeight;
    public int mPreviewWidth;
    public int mPreviewHeight;
    private volatile boolean mIsEncoding;
    private boolean mIsTorchOn = false;
    private float mInputAspectRatio;
    private float mOutputAspectRatio;
    private float[] mProjectionMatrix = new float[16];
    private float[] mSurfaceMatrix = new float[16];
    private float[] mViewMatrix = new float[16];
    private float[] mTransformMatrix = new float[16];
    private int framerate = 30;

    private Camera mCamera;
    private ByteBuffer mGLPreviewBuffer;
    private int mCamId = -1;
    private int mPreviewRotation = 90;
    public int mPreviewOrientation = Configuration.ORIENTATION_PORTRAIT;

    private Thread worker;
    private final Object writeLock = new Object();
    private ConcurrentLinkedQueue<IntBuffer> mGLIntBufferCache = new ConcurrentLinkedQueue<>();
    private PreviewCallback mPrevCb;

    private Canvas mSurfaceCanvas;
    private Surface mSurface;
    private SurfaceTexture viewSurfaceTexture;
    private int mViewTextureId = OpenGLUtils.NO_TEXTURE;

    private Orientation orientationHelper = new Orientation();
    private CameraPreview.SnapshotCallback snapshotCallback;

    private String imageOverlayURL;
    private Bitmap imageOverlay;
    private HandlerThread imageOverlayHandlerThred = new HandlerThread("HandlerThread");
    private Handler imageOverlayHandler;
    private int mImageOverlayTextureId = OpenGLUtils.NO_TEXTURE;
    private TextureLoader textureLoader;
    private boolean imageUpdateStarted = false;
    private boolean imageRenderingEnabled = false;
    private boolean needsImageOvelayTextureReload = true;
    private int imageOverlayRefreshRate = 2000;

    private CameraPreview.CameraPreviewListener mCameraPreviewListener;

    public CameraView(Context context, boolean imageRendering) {
        this(context, null, imageRendering);
    }

    public CameraView(Context context, AttributeSet attrs, boolean imageRendering) {
        super(context, attrs);

        imageRenderingEnabled = imageRendering;

//        setEGLContextFactory(new EGLContextFactory() {
//
//            @Override
//            public void destroyContext(EGL10 egl, EGLDisplay display, EGLContext context) {
//                egl.eglDestroyContext(display, context);
//            }
//
//            @Override
//            public EGLContext createContext(final EGL10 egl, final EGLDisplay display,
//                                            final EGLConfig eglConfig) {
//
//                EGLContext renderContext = egl.eglCreateContext(display, eglConfig,
//                        EGL10.EGL_NO_CONTEXT, null);
//
//                textureLoader = new TextureLoader(egl, renderContext, display, eglConfig, getContext());
//
//                return renderContext;
//            }
//        });

        imageOverlayHandlerThred.start();
        imageOverlayHandler = new Handler(imageOverlayHandlerThred.getLooper());

        setEGLContextClientVersion(2);
        setRenderer(this);
        setRenderMode(GLSurfaceView.RENDERMODE_WHEN_DIRTY);
    }

    public void setCameraPreviewListener(CameraPreview.CameraPreviewListener mCameraPreviewListener) {
        this.mCameraPreviewListener = mCameraPreviewListener;
    }

    public CameraPreview.CameraPreviewListener getCameraPreviewListener() {
        return mCameraPreviewListener;
    }

    public int getFramerate() {
        return framerate;
    }

    public void setFramerate(int framerate) throws RuntimeException {
        if (mCamera != null) {
            Camera.Parameters params = mCamera.getParameters();
            int[] range = adaptFpsRange(framerate, params.getSupportedPreviewFpsRange());
            params.setPreviewFpsRange(range[0], range[1]);
            mCamera.setParameters(params);
        } else {
            this.framerate = framerate;
        }

    }

    public List<Size> getSupportedPreviewSizes() {
        List<Size> supportedResolutions = new ArrayList<>();
        Camera.Parameters p = mCamera.getParameters();
        List<Camera.Size> sizes = p.getSupportedVideoSizes();

        if (sizes == null) {
            sizes = mCamera.getParameters().getSupportedPreviewSizes();
        }

        for (Camera.Size size : sizes) {
            Size size1 = new Size(size.width, size.height);
            supportedResolutions.add(size1);
        }

        return supportedResolutions;
    }

    public int getPreviewOrientation() {
        return mPreviewOrientation;
    }

    @Override
    public void onSurfaceCreated(GL10 gl, EGLConfig config) {
        GLES20.glDisable(GL10.GL_DITHER);
        GLES20.glClearColor(0, 0, 0, 0);

        if (imageRenderingEnabled) {
            magicFilter = new BlendFilter(R.raw.image_blending_fragment, imageRenderingEnabled);
        } else {
            magicFilter = new BlendFilter(R.raw.blending_fragment, imageRenderingEnabled);
        }
        magicFilter.init(getContext().getApplicationContext());

        mOESTextureId = OpenGLUtils.getExternalOESTextureID();
        surfaceTexture = new SurfaceTexture(mOESTextureId);
        surfaceTexture.setOnFrameAvailableListener(new SurfaceTexture.OnFrameAvailableListener() {
            @Override
            public void onFrameAvailable(SurfaceTexture surfaceTexture) {
                requestRender();
            }
        });

        int[] texture = new int[1];
        GLES20.glGenTextures(1, texture, 0);
        mViewTextureId = texture[0];
        if (!imageRenderingEnabled) {
            magicFilter.setT(mImageOverlayTextureId);
        }
        magicFilter.setT(mViewTextureId);
        viewSurfaceTexture = new SurfaceTexture(mViewTextureId);
        mSurface = new Surface(viewSurfaceTexture);

        // For camera preview on activity creation
        if (mCamera != null) {
            try {
                mCamera.setPreviewTexture(surfaceTexture);
            } catch (IOException ioe) {
                ioe.printStackTrace();
            }
        }

        new Handler(Looper.getMainLooper()).post(new Runnable() {
            @Override
            public void run() {
                if (mCameraPreviewListener != null) {
                    mCameraPreviewListener.onSurfaceCreated();
                }
            }
        });
    }

    @Override
    public void onSurfaceChanged(GL10 gl, int width, int height) {
        GLES20.glViewport(0, 0, width, height);
        mSurfaceWidth = width;
        mSurfaceHeight = height;
        magicFilter.onInputSizeChanged(mPreviewWidth, mPreviewHeight);
        magicFilter.onDisplaySizeChanged(width, height);

        if (mPreviewOrientation == Configuration.ORIENTATION_PORTRAIT) {
            viewSurfaceTexture.setDefaultBufferSize(height, width);
        } else {
            viewSurfaceTexture.setDefaultBufferSize(width, height);
        }
        //mGLIntBufferCache.clear();
        // clearCanvas();

        mOutputAspectRatio = width > height ? (float) width / height : (float) height / width;
        float aspectRatio = mOutputAspectRatio / mInputAspectRatio;
        if (width > height) {
            Matrix.orthoM(mProjectionMatrix, 0, -1.0f, 1.0f, -aspectRatio, aspectRatio, -1.0f, 1.0f);
        } else {
            Matrix.orthoM(mProjectionMatrix, 0, -aspectRatio, aspectRatio, -1.0f, 1.0f, -1.0f, 1.0f);
        }

        needsImageOvelayTextureReload = true;

        new Handler(Looper.getMainLooper()).post(new Runnable() {
            @Override
            public void run() {
                if (mCameraPreviewListener != null) {
                    mCameraPreviewListener.onSurfaceChanged();
                }
            }
        });
    }

    @Override
    public void onDrawFrame(GL10 gl) {
        GLES20.glClearColor(0.0f, 0.0f, 0.0f, 0.0f);
        GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT | GLES20.GL_DEPTH_BUFFER_BIT);

        surfaceTexture.updateTexImage();
        viewSurfaceTexture.updateTexImage();

        if (imageOverlay != null && needsImageOvelayTextureReload) {
            //textureLoader.run();
            mImageOverlayTextureId = OpenGLUtils.loadTexture(imageOverlay, mImageOverlayTextureId);
            needsImageOvelayTextureReload = false;
        }

        if (imageRenderingEnabled) {
            magicFilter.setT(mImageOverlayTextureId);
        }

        surfaceTexture.getTransformMatrix(mSurfaceMatrix);
        viewSurfaceTexture.getTransformMatrix(mViewMatrix);
        Matrix.multiplyMM(mTransformMatrix, 0, mSurfaceMatrix, 0, mProjectionMatrix, 0);
        magicFilter.setTextureTransformMatrix(mTransformMatrix);
        magicFilter.setOverlayTransformMatrix(mViewMatrix);

        if (imageRenderingEnabled && mImageOverlayTextureId == -1) {
            return;
        }

        magicFilter.onDrawFrame(mOESTextureId);

        if (mIsEncoding) {
            mGLIntBufferCache.add(magicFilter.getGLFboBuffer());
            synchronized (writeLock) {
                writeLock.notifyAll();
            }
        }
    }

    public void setPreviewCallback(PreviewCallback cb) {
        mPrevCb = cb;
    }

    public int[] setPreviewResolution(int width, int height) {
        getHolder().setFixedSize(width, height);

        mCamera = openCamera();
        mPreviewWidth = width;
        mPreviewHeight = height;
        Camera.Size rs = adaptPreviewResolution(mCamera.new Size(width, height));
        if (rs != null) {
            mPreviewWidth = rs.width;
            mPreviewHeight = rs.height;
        }
        mCamera.getParameters().setPreviewSize(mPreviewWidth, mPreviewHeight);


        mGLIntBufferCache.clear();
        mGLPreviewBuffer = ByteBuffer.allocateDirect(mPreviewWidth * mPreviewHeight * 4);
        mInputAspectRatio = mPreviewWidth > mPreviewHeight ?
                (float) mPreviewWidth / mPreviewHeight : (float) mPreviewHeight / mPreviewWidth;

        return new int[]{mPreviewWidth, mPreviewHeight};
    }

    public boolean setFilter(final MagicFilterType type) {
        if (mCamera == null) {
            return false;
        }

        queueEvent(new Runnable() {
            @Override
            public void run() {
                if (magicFilter != null) {
                    magicFilter.destroy();
                }
                //magicFilter = MagicFilterFactory.initFilters(MagicFilterType.KEVIN);
                if (magicFilter != null) {
                    magicFilter.init(getContext().getApplicationContext());
                    magicFilter.onInputSizeChanged(mPreviewWidth, mPreviewHeight);
                    magicFilter.onDisplaySizeChanged(mSurfaceWidth, mSurfaceHeight);
                }
            }
        });
        requestRender();
        return true;
    }

    private void deleteTextures() {
        if (mOESTextureId != OpenGLUtils.NO_TEXTURE) {
            queueEvent(new Runnable() {
                @Override
                public void run() {
                    GLES20.glDeleteTextures(1, new int[]{mOESTextureId}, 0);
                    mOESTextureId = OpenGLUtils.NO_TEXTURE;
                }
            });
        }
    }

    public void setImageOverlayURL(String overlayURL) {
        imageOverlayURL = overlayURL;

        if (imageOverlayURL != null && !imageUpdateStarted) {
            startImageOverlayUpdate();
        }
    }

    public String getImageOverlayURL() {
        return imageOverlayURL;
    }

    public void setImageOverlayRefreshRate(int rate) {
        imageOverlayRefreshRate = rate;
    }

    public void startImageOverlayUpdate() {
        if (imageUpdateStarted) {
            return;
        }

        if (imageOverlayURL != null) {
            imageUpdateStarted = true;
            imageOverlayHandler.post(new Runnable() {
                @Override
                public void run() {
                    imageOverlay = getBitmapFromURL(imageOverlayURL);
                }
            });
            updateImageOverlay();
        }
    }

    private void updateImageOverlay() {
        imageOverlayHandler.postDelayed(new Runnable() {
            @Override
            public void run() {
                if (imageUpdateStarted) {
                    //imageOverlayURL = "https://upload.wikimedia.org/wikipedia/commons/6/63/Icon_Bird_512x512.png";
                    imageOverlay = getBitmapFromURL(imageOverlayURL);
                    needsImageOvelayTextureReload = true;
                    updateImageOverlay();
                }
            }
        }, imageOverlayRefreshRate);
    }

    private void stopImageOverlayUpdate() {
        imageUpdateStarted = false;
    }

    private static Bitmap getBitmapFromURL(String src) {
        try {
            URL url = new URL(src);
            HttpURLConnection connection = (HttpURLConnection) url.openConnection();
            connection.setDoInput(true);
            connection.connect();
            InputStream input = connection.getInputStream();
            Bitmap myBitmap = BitmapFactory.decodeStream(input);
            return myBitmap;
        } catch (IOException e) {
            e.printStackTrace();

            Bitmap newBitmap = Bitmap.createBitmap(10, 10, ALPHA_8);
            Canvas canvas = new Canvas(newBitmap);
            canvas.drawColor(Color.TRANSPARENT);
            canvas.drawBitmap(newBitmap, 0, 0, null);

            return newBitmap;
        }
    }

    public void setCameraId(int id) {
        stopTorch();
        mCamId = id;
        setPreviewOrientation(mPreviewOrientation);
    }

    public void setPreviewOrientation(int orientation) {
//        mPreviewOrientation = orientation;
//        Camera.CameraInfo info = new Camera.CameraInfo();
//        Camera.getCameraInfo(mCamId, info);
//        if (orientation == Configuration.ORIENTATION_PORTRAIT) {
//            if (info.facing == Camera.CameraInfo.CAMERA_FACING_FRONT) {
//                mPreviewRotation = info.orientation % 360;
//                mPreviewRotation = (360 - mPreviewRotation) % 360;  // compensate the mirror
//            } else {
//                mPreviewRotation = (info.orientation + 360) % 360;
//            }
//        } else if (orientation == Configuration.ORIENTATION_LANDSCAPE) {
//            if (info.facing == Camera.CameraInfo.CAMERA_FACING_FRONT) {
//                mPreviewRotation = (info.orientation + 90) % 360;
//                mPreviewRotation = (360 - mPreviewRotation) % 360;  // compensate the mirror
//            } else {
//                mPreviewRotation = (info.orientation + 270) % 360;
//            }
//        }

        mPreviewOrientation = orientation;
        mPreviewRotation = orientationHelper.rotationForCamera(mCamId, orientation, getContext());

    }

    public int getCameraId() {
        return mCamId;
    }

    public void enableEncoding() {
        worker = new Thread(new Runnable() {
            @Override
            public void run() {
                while (!Thread.interrupted()) {
                    while (!mGLIntBufferCache.isEmpty()) {
                        IntBuffer picture = mGLIntBufferCache.poll();

                        //if (picture.array().length <= mGLPreviewBuffer.capacity()) {
                        // mGLPreviewBuffer.clear();
                        //if (mGLPreviewBuffer.capacity() * 4 == picture.array().length) {
                        mGLPreviewBuffer.asIntBuffer().put(picture.array());
                        mPrevCb.onGetRgbaFrame(mGLPreviewBuffer.array(), mPreviewWidth, mPreviewHeight);
                        //}
                        //}
                        if (snapshotCallback != null) {
                            snapshotCallback.onSnapshotTaken(dataToBitmap(mGLPreviewBuffer.array(), mCamera));
                            snapshotCallback = null;
                        }

                    }
                    // Waiting for next frame
                    synchronized (writeLock) {
                        try {
                            // isEmpty() may take some time, so we set timeout to detect next frame
                            writeLock.wait(500);
                        } catch (InterruptedException ie) {
                            worker.interrupt();
                        }
                    }
                }
            }
        });
        worker.start();
        mIsEncoding = true;
    }

    public void disableEncoding() {
        mIsEncoding = false;
        mGLIntBufferCache.clear();

        if (worker != null) {
            worker.interrupt();
            try {
                worker.join();
            } catch (InterruptedException e) {
                e.printStackTrace();
                worker.interrupt();
            }
            worker = null;
        }
    }

    public boolean startCamera() {
        if (mCamera == null) {
            mCamera = openCamera();
            if (mCamera == null) {
                return false;
            }
        }

        if (mPreviewHeight == 0) {
            setPreviewResolution(640, 480);
        }

        Camera.Parameters params = mCamera.getParameters();
        //params.setPictureSize(mPreviewWidth, mPreviewHeight);
        params.setPreviewSize(mPreviewWidth, mPreviewHeight);
        int[] range = adaptFpsRange(Encoder.VFPS, params.getSupportedPreviewFpsRange());
        params.setPreviewFpsRange(range[0], range[1]);
        params.setPreviewFormat(ImageFormat.NV21);
        params.setFlashMode(Camera.Parameters.FLASH_MODE_OFF);
        params.setWhiteBalance(Camera.Parameters.WHITE_BALANCE_AUTO);
        params.setSceneMode(Camera.Parameters.SCENE_MODE_AUTO);

        List<String> supportedFocusModes = params.getSupportedFocusModes();
        if (supportedFocusModes != null && !supportedFocusModes.isEmpty()) {
            if (supportedFocusModes.contains(Camera.Parameters.FOCUS_MODE_CONTINUOUS_PICTURE)) {
                params.setFocusMode(Camera.Parameters.FOCUS_MODE_CONTINUOUS_PICTURE);
            } else if (supportedFocusModes.contains(Camera.Parameters.FOCUS_MODE_AUTO)) {
                params.setFocusMode(Camera.Parameters.FOCUS_MODE_AUTO);
                mCamera.autoFocus(null);
            } else {
                params.setFocusMode(supportedFocusModes.get(0));
            }
        }

        List<String> supportedFlashModes = params.getSupportedFlashModes();
        if (supportedFlashModes != null && !supportedFlashModes.isEmpty()) {
            if (supportedFlashModes.contains(Camera.Parameters.FLASH_MODE_TORCH)) {
                if (mIsTorchOn) {
                    params.setFlashMode(Camera.Parameters.FLASH_MODE_TORCH);
                }
            } else {
                params.setFlashMode(supportedFlashModes.get(0));
            }
        }

        mCamera.setParameters(params);

        mCamera.setDisplayOrientation(mPreviewRotation);

        try {
            mCamera.setPreviewTexture(surfaceTexture);
        } catch (IOException e) {
            e.printStackTrace();
        }
        mCamera.startPreview();

        startImageOverlayUpdate();

        return true;
    }

    public void stopCamera() {
        disableEncoding();

        stopTorch();
        if (mCamera != null) {
            mCamera.stopPreview();
            mCamera.release();
            mCamera = null;
        }

        stopImageOverlayUpdate();
    }

    private Camera openCamera() {
        if (mCamera != null) {
            mCamera.stopPreview();
            mCamera.release();
            mCamera = null;
        }

        Camera camera;
        if (mCamId < 0) {
            Camera.CameraInfo info = new Camera.CameraInfo();
            int numCameras = Camera.getNumberOfCameras();
            int frontCamId = -1;
            int backCamId = -1;
            for (int i = 0; i < numCameras; i++) {
                Camera.getCameraInfo(i, info);
                if (info.facing == Camera.CameraInfo.CAMERA_FACING_BACK) {
                    backCamId = i;
                } else if (info.facing == Camera.CameraInfo.CAMERA_FACING_FRONT) {
                    frontCamId = i;
                    break;
                }
            }
            if (frontCamId != -1) {
                mCamId = frontCamId;
            } else if (backCamId != -1) {
                mCamId = backCamId;
            } else {
                mCamId = 0;
            }
        }
        camera = Camera.open(mCamId);
        mPrevCb.onCameraOpened();

        return camera;
    }

    private Camera.Size adaptPreviewResolution(Camera.Size resolution) {
        float diff = 100f;
        float xdy = (float) resolution.width / (float) resolution.height;
        Camera.Size best = null;
        for (Camera.Size size : mCamera.getParameters().getSupportedPreviewSizes()) {
            if (size.equals(resolution)) {
                return size;
            }
            float tmp = Math.abs(((float) size.width / (float) size.height) - xdy);
            if (tmp < diff) {
                diff = tmp;
                best = size;
            }
        }
        return best;
    }

    private int[] adaptFpsRange(int expectedFps, List<int[]> fpsRanges) {
        expectedFps *= 1000;
        int[] closestRange = fpsRanges.get(0);
        int measure = Math.abs(closestRange[0] - expectedFps) + Math.abs(closestRange[1] - expectedFps);
        for (int[] range : fpsRanges) {
            if (range[0] <= expectedFps && range[1] >= expectedFps) {
                int curMeasure = Math.abs(range[0] - expectedFps) + Math.abs(range[1] - expectedFps);
                if (curMeasure < measure) {
                    closestRange = range;
                    measure = curMeasure;
                }
            }
        }
        return closestRange;
    }

    public boolean startTorch() {
        if (mCamera != null) {
            Camera.Parameters params = mCamera.getParameters();
            List<String> supportedFlashModes = params.getSupportedFlashModes();
            if (supportedFlashModes != null && !supportedFlashModes.isEmpty()) {
                if (supportedFlashModes.contains(Camera.Parameters.FLASH_MODE_TORCH)) {
                    params.setFlashMode(Camera.Parameters.FLASH_MODE_TORCH);
                    mCamera.setParameters(params);
                    return true;
                }
            }
        }
        return false;
    }

    public void stopTorch() {
        if (mCamera != null) {
            Camera.Parameters params = mCamera.getParameters();
            params.setFlashMode(Camera.Parameters.FLASH_MODE_OFF);
            mCamera.setParameters(params);
        }
    }

    public interface PreviewCallback {

        void onGetRgbaFrame(byte[] data, int width, int height);

        void onCameraOpened();

    }

    public Canvas onDrawViewBegin() {
        mSurfaceCanvas = null;
        if (mSurface != null) {
            try {
                mSurfaceCanvas = mSurface.lockCanvas(null);
                mSurfaceCanvas.drawColor(Color.TRANSPARENT, PorterDuff.Mode.CLEAR);
            } catch (Exception e) {
                e.printStackTrace();
                //Log.e("asd", "error while rendering view to gl: " + e);
            }
        }
        return mSurfaceCanvas;
    }

    public void onDrawViewEnd() {
        if (mSurfaceCanvas != null) {
            mSurface.unlockCanvasAndPost(mSurfaceCanvas);
        }
        mSurfaceCanvas = null;
    }

    private void clearCanvas() {
        if (mSurface != null) {
            boolean locked = false;
            while (!locked) {
                try {
                    Canvas canvas = mSurface.lockCanvas(null);
                    canvas.drawColor(Color.TRANSPARENT, PorterDuff.Mode.CLEAR);

                    mSurface.unlockCanvasAndPost(canvas);
                    locked = true;
                } catch (Exception e) {
                    e.printStackTrace();
                    //Log.e("asd", "error while rendering view to gl: " + e);
                }
            }
        }
    }

    public void takeSnapshot(CameraPreview.SnapshotCallback snapshotCallback) {
        this.snapshotCallback = snapshotCallback;
    }

    public void setZoom(int zoom) throws CameraSettingFailedException {
        if (mCamera != null) {
            try {
                Camera.Parameters params = mCamera.getParameters();
                if (params.isZoomSupported()) {
                    params.setZoom(zoom);
                    mCamera.setParameters(params);
                } else {
                    throw new CameraSettingFailedException("Zoom not supported");
                }
            } catch (RuntimeException e) {
                throw new CameraSettingFailedException("Failed to set zoom");
            }
        } else {
            throw new CameraSettingFailedException("Camera not started");
        }
    }

    public int getZoom() throws CameraSettingFailedException {
        if (mCamera != null) {
            try {
                Camera.Parameters params = mCamera.getParameters();
                if (params.isZoomSupported()) {
                    return params.getZoom();
                } else {
                    throw new CameraSettingFailedException("Zoom not supported");
                }
            } catch (RuntimeException e) {
                throw new CameraSettingFailedException("Failed to get zoom");
            }
        } else {
            throw new CameraSettingFailedException("Camera not started");
        }
    }

    public int[] getZoomRange() throws CameraSettingFailedException {
        if (mCamera != null) {
            try {
                Camera.Parameters params = mCamera.getParameters();
                if (params.isZoomSupported()) {
                    int max = params.getMaxZoom();
                    return new int[]{0, max};
                } else {
                    throw new CameraSettingFailedException("Zoom not supported");
                }
            } catch (RuntimeException e) {
                throw new CameraSettingFailedException("Failed to get zoom range");
            }
        } else {
            throw new CameraSettingFailedException("Camera not started");

        }
    }


    private Bitmap dataToBitmap(byte[] data, Camera camera) {
        Camera.Parameters parameters = camera.getParameters();
        int width = parameters.getPreviewSize().width;
        int height = parameters.getPreviewSize().height;

        YuvImage yuv = new YuvImage(data, parameters.getPreviewFormat(), width, height, null);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        yuv.compressToJpeg(new Rect(0, 0, width, height), 50, out);

        byte[] bytes = out.toByteArray();
        final Bitmap bitmap = BitmapFactory.decodeByteArray(bytes, 0, bytes.length);

        android.graphics.Matrix matrix = new android.graphics.Matrix();
        matrix.postRotate(mPreviewRotation);
        Camera.CameraInfo cameraInfo = new Camera.CameraInfo();
        android.hardware.Camera.getCameraInfo(getCameraId(), cameraInfo);
        if (cameraInfo.facing == Camera.CameraInfo.CAMERA_FACING_FRONT) {
            matrix.preScale(-1.0f, 1.0f);

        }

        return Bitmap.createBitmap(bitmap, 0, 0, bitmap.getWidth(), bitmap.getHeight(), matrix, true);
    }
}
