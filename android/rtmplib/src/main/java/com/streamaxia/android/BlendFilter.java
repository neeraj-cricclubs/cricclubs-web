package com.streamaxia.android;

import android.opengl.GLES11Ext;
import android.opengl.GLES20;

import com.seu.magicfilter.base.gpuimage.GPUImageFilter;
import com.seu.magicfilter.utils.MagicFilterType;
import com.streamaxia.publisher.R;

import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;

/**
 * Created by razvanchelemen on 26/11/2017.
 */

public class BlendFilter extends GPUImageFilter {
    private int inputTextureHandle = -1;
    private int inputTextureUniformLocation = -1;
    private int mGLStrengthLocation;
    private int overlayTextureId;

    public int mOverlayTextureCoordinateAttribute;
    private ByteBuffer mOverlayCoordinatesBuffer;
    private int mOverlayTransformIndex;
    private float[] mOverlayTransformMatrix;
    private boolean imageRendering;

    public BlendFilter(int blendingFragment, boolean imageRendering){
        super(MagicFilterType.AMARO, R.raw.blending_vertex, blendingFragment);
        //super(MagicFilterType.AMARO, R.raw.blending_vertex, R.raw.blending_fragment);

        this.imageRendering = imageRendering;

        float[] buffer = BlendFilter.getRotation(Rotation.NORMAL, false, false);

        ByteBuffer bBuffer = ByteBuffer.allocateDirect(32).order(ByteOrder.nativeOrder());
        FloatBuffer fBuffer = bBuffer.asFloatBuffer();
        fBuffer.put(buffer);
        fBuffer.flip();

        mOverlayCoordinatesBuffer = bBuffer;
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        GLES20.glDeleteTextures(1, new int[inputTextureHandle], 0);
        inputTextureHandle = -1;
    }

    @Override
    protected void onDrawArraysAfter(){
        //GLES20.glActiveTexture(GLES20.GL_TEXTURE1);
        //GLES20.glBindTexture(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, inputTextureHandle);


        //GLES20.glActiveTexture(GLES20.GL_TEXTURE0);
    }

    @Override
    protected void onDrawArraysPre(){
        GLES20.glActiveTexture(GLES20.GL_TEXTURE1);
        if (imageRendering) {
            GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, inputTextureHandle);
        } else {
            GLES20.glBindTexture(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, inputTextureHandle);
        }
        GLES20.glUniform1i(inputTextureUniformLocation, 1);

        GLES20.glUniformMatrix4fv(mOverlayTransformIndex, 1, false, mOverlayTransformMatrix, 0);

        //GLES20.glUniform2f(inputTextureUniformLocation, 0.5f, 0.5f);
    }

    @Override
    protected void onInit(){
        super.onInit();
        mOverlayTransformIndex = GLES20.glGetUniformLocation(getProgram(), "textureTransform2");
        inputTextureUniformLocation = GLES20.glGetUniformLocation(getProgram(), "inputImageTexture2");
        mOverlayTextureCoordinateAttribute = GLES20.glGetAttribLocation(getProgram(), "inputTextureCoordinate2");
        GLES20.glEnableVertexAttribArray(mOverlayTextureCoordinateAttribute);

        mGLStrengthLocation = GLES20.glGetUniformLocation(getProgram(), "strength");

//        GLES20.glEnableVertexAttribArray(mOverlayTextureCoordinateAttribute);
//        mOverlayCoordinatesBuffer.position(0);
        GLES20.glVertexAttribPointer(mOverlayTextureCoordinateAttribute, 2, GLES20.GL_FLOAT, false, 0, 0);
    }

    @Override
    protected void onInitialized(){
        super.onInitialized();
        setFloat(mGLStrengthLocation, 1.0f);
        runOnDraw(new Runnable(){
            public void run(){
                inputTextureHandle = overlayTextureId;//OpenGLUtils.loadTexture(getContext(), "mute.png");
            }
        });
    }

    public void setT(int t) {
        overlayTextureId = t;
        if (imageRendering) {
            inputTextureHandle = overlayTextureId;
        }
//        runOnDraw(new Runnable(){
//            public void run(){
//                inputTextureHandle = overlayTextureId;//OpenGLUtils.loadTexture(getContext(), "mute.png");
//            }
//        });
    }

    public static final float TEXTURE_NO_ROTATION[] = {
            0.0f, 1.0f,
            1.0f, 1.0f,
            0.0f, 0.0f,
            1.0f, 0.0f,
    };

    public static final float TEXTURE_ROTATED_90[] = {
            1.0f, 1.0f,
            1.0f, 0.0f,
            0.0f, 1.0f,
            0.0f, 0.0f,
    };
    public static final float TEXTURE_ROTATED_180[] = {
            1.0f, 0.0f,
            0.0f, 0.0f,
            1.0f, 1.0f,
            0.0f, 1.0f,
    };
    public static final float TEXTURE_ROTATED_270[] = {
            0.0f, 0.0f,
            0.0f, 1.0f,
            1.0f, 0.0f,
            1.0f, 1.0f,
    };

    public enum Rotation {
        NORMAL, ROTATION_90, ROTATION_180, ROTATION_270;
    }

    public static float[] getRotation(final Rotation rotation, final boolean flipHorizontal,
                                      final boolean flipVertical) {
        float[] rotatedTex;
        switch (rotation) {
            case ROTATION_90:
                rotatedTex = TEXTURE_ROTATED_90;
                break;
            case ROTATION_180:
                rotatedTex = TEXTURE_ROTATED_180;
                break;
            case ROTATION_270:
                rotatedTex = TEXTURE_ROTATED_270;
                break;
            case NORMAL:
            default:
                rotatedTex = TEXTURE_NO_ROTATION;
                break;
        }
        if (flipHorizontal) {
            rotatedTex = new float[]{
                    flip(rotatedTex[0]), rotatedTex[1],
                    flip(rotatedTex[2]), rotatedTex[3],
                    flip(rotatedTex[4]), rotatedTex[5],
                    flip(rotatedTex[6]), rotatedTex[7],
            };
        }
        if (flipVertical) {
            rotatedTex = new float[]{
                    rotatedTex[0], flip(rotatedTex[1]),
                    rotatedTex[2], flip(rotatedTex[3]),
                    rotatedTex[4], flip(rotatedTex[5]),
                    rotatedTex[6], flip(rotatedTex[7]),
            };
        }
        return rotatedTex;
    }

    private static float flip(final float i) {
        if (i == 0.0f) {
            return 1.0f;
        }
        return 0.0f;
    }

    public void setOverlayTransformMatrix(float[] mtx){
        mOverlayTransformMatrix = mtx;
    }
}
