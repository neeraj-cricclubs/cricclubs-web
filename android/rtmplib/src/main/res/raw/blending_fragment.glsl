#extension GL_OES_EGL_image_external : require

precision mediump float;

varying mediump vec2 textureCoordinate;
varying mediump vec2 textureCoordinate2;

uniform samplerExternalOES inputImageTexture;
uniform samplerExternalOES inputImageTexture2;

uniform float strength;

void main()
{
    vec4 originColor = texture2D(inputImageTexture, textureCoordinate);
    vec4 bbTexel = texture2D(inputImageTexture2, textureCoordinate2);

//    if (textureCoordinate.x > 0.5 && textureCoordinate.y > 0.5) {
//        gl_FragColor = bbTexel;
//    } else {
//        gl_FragColor = originColor;
//    }

    gl_FragColor = vec4(mix(originColor.rgb, bbTexel.rgb, bbTexel.a), originColor.a);
}