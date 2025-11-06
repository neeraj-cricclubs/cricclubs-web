import {
  continueLiveMatchThunk,
  createLiveMatchThunk,
  deleteLiveMatchThunk,
} from "../api/thunks/liveStreamThunk";
import { MyMatch } from "../store/slices/liveScoringSlice";
import { dispatch } from "../store/store";

/**
 * //TODO Yet to be described
 */
export class StreamingController {
  constructor() {}
  async getLiveStreamDetails(match: MyMatch, deviceId?: string) {
    // const clubId = localStorage.getItem('clubId');
    // const clubId = 50;

    let paramString =
      "&fixtureId=" + match.fixtureId + "&clubId=" + match.clubId;
    if (match.channel) {
      paramString = paramString + "&channel=" + match.channel;
    }
    if (deviceId) {
      paramString = paramString + "&deviceId=" + deviceId;
      paramString = paramString + "&clearBackGround=" + 1;
    }
    const data = await dispatch(createLiveMatchThunk({ match, deviceId }));
    return data?.payload;
  }

  async continueLiveStreamDetails(match: MyMatch, deviceId?: string) {
    // continue existing stream - this will create new stream key if Youtube event got expired
    let paramString =
      "&fixtureId=" + match.fixtureId + "&clubId=" + match.clubId;
    if (match.channel) {
      paramString = paramString + "&channel=" + match.channel;
    }
    if (match.streamKey) {
      paramString = paramString + "&streamKey=" + match.streamKey;
    }
    if (deviceId) {
      paramString = paramString + "&deviceId=" + deviceId;
    }

    const data = await dispatch(continueLiveMatchThunk({ match, deviceId }));
    return data?.payload;
  }

  async deleteVideo(match: MyMatch) {
    await dispatch(deleteLiveMatchThunk({ match }));
  }
}
