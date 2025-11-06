attribute vec4 position;
attribute vec4 inputTextureCoordinate;
attribute vec4 inputTextureCoordinate2;

varying vec2 textureCoordinate;
varying vec2 textureCoordinate2;

uniform mat4 textureTransform;
uniform mat4 textureTransform2;

void main() {
    textureCoordinate = (textureTransform * inputTextureCoordinate).xy;
    textureCoordinate2 = (textureTransform2 * inputTextureCoordinate2).xy;
    gl_Position = position;
}