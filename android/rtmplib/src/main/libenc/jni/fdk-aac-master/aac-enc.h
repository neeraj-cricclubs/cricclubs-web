
#include "libAACenc/include/aacenc_lib.h"

typedef struct aacenc {
    HANDLE_AACENCODER handle;
    AACENC_InfoStruct info;
    int channels;
} aacenc_t;

aacenc_t *aacenc_init(int samplerate, int channels, int bitrate);