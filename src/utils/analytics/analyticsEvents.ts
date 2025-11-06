import { generateEvent } from "./analyticsEventUtil";

/**
 * Login Events
 */
export const initLogin = generateEvent("init_login", "Login Screen");

export const loginUnsuccessful = generateEvent(
  "login_unsuccessful",
  "Login Screen",
  {
    button_id: "submit_button",
    button_name: "Login",
  }
);

export const loginSuccessful = generateEvent(
  "login_successful",
  "Login Screen",
  {
    button_id: "submit_button",
    button_name: "Login",
  }
);

export const initForgotPwd = generateEvent(
  "init_forgot_pwd",
  "Forgot Password Screen"
);

export const initForgotPwdEmail = generateEvent(
  "init_forgot_pwd_email",
  "Forgot Password Screen"
);

export const initForgotPwdPhone = generateEvent(
  "init_forgot_pwd_phone",
  "Forgot Password Screen"
);

export const initForgotPwdOtp = generateEvent(
  "init_forgot_pwd_otp",
  "Forgot Password Screen"
);

export const forgotPwdComplete = generateEvent(
  "forgot_pwd_complete",
  "Forgot Password Screen"
);

export const initSkipLogin = generateEvent("init_skip_login", "Login Screen", {
  button_name: "Skip Login",
});

/**
 * Live Scoring Events
 */
export const initLiveScoring = generateEvent(
  "init_live_scoring",
  "Live Scoring Screen"
);

export const initScoringChangeLeague = generateEvent(
  "init_scoring_change_league",
  "Live Scoring Screen",
  {
    element_name: "Change League",
  }
);

export const initScoringSelectUpcomingGame = generateEvent(
  "init_scoring_select_upcoming_game",
  "Live Scoring Screen"
);

export const initResumeScoring = generateEvent(
  "init_resume_scoring",
  "Live Scoring Screen"
);

export const initScoringTakeover = generateEvent(
  "init_scoring_takeover",
  "Live Scoring Screen"
);

export const initPlayerSelection = generateEvent(
  "init_player_selection",
  "Player Selection Screen"
);

export const matchCreateSuccessful = generateEvent(
  "match_create_successful",
  "Player Selection Screen"
);

export const matchCreateUnsuccessful = generateEvent(
  "match_create_unsuccessful",
  "Player Selection Screen"
);

export const initToss = generateEvent("init_toss", "Toss Screen");

export const liveScoringSuccessful = generateEvent(
  "live_scoring_successful",
  "Scoring Screen"
);

export const liveScoringComplete = generateEvent(
  "live_scoring_complete",
  "Scoring Screen",
  {
    button_name: "End Match",
  }
);

export const initLiveScoringSummary = generateEvent(
  "init_live_scoring_summary",
  "Match Summary Screen"
);

/**
 * Live Streaming Events
 */
export const initLiveStreaming = generateEvent(
  "init_live_streaming",
  "Live Streaming Screen"
);

export const initStreamingChangeLeague = generateEvent(
  "init_streaming_change_league",
  "Live Streaming Screen",
  {
    element_name: "Change League",
  }
);

export const initStreamingSelectUpcomingGame = generateEvent(
  "init_streaming_select_upcoming_game",
  "Live Streaming Screen"
);

export const initResumeStreaming = generateEvent(
  "init_resume_streaming",
  "Live Streaming Screen"
);

export const initStreamingTakeover = generateEvent(
  "init_streaming_takeover",
  "Live Streaming Screen"
);

export const startMobileStreaming = generateEvent(
  "mobile_stream",
  "Live Streaming Screen"
);

export const resumeMobileStreaming = generateEvent(
  "resume_mobile_streaming",
  "Live Streaming Screen"
);

export const pauseMobileStreaming = generateEvent(
  "pause_mobile_streaming",
  "Live Streaming Screen"
);

export const stopMobileStreaming = generateEvent(
  "stop_mobile_streaming",
  "Live Streaming Screen"
);

export const initLinkNinjaCaster = generateEvent(
  "init_link_ninja_caster",
  "Live Streaming Screen"
);

export const mobileEventCreateSuccessful = generateEvent(
  "mobile_event_create_successful",
  "Live Streaming Screen"
);

export const mobileEventCreateUnsuccessful = generateEvent(
  "mobile_event_create_unsuccessful",
  "Live Streaming Screen"
);

export const mobileEventExpired = generateEvent(
  "mobile_event_expired",
  "Live Streaming Screen"
);

export const mobileLinkedEventCreateSuccessful = generateEvent(
  "mobile_linked_event_create_successful",
  "Live Streaming Screen"
);

export const mobileLinkedEventCreateUnsuccessful = generateEvent(
  "mobile_linked_event_create_unsuccessful",
  "Live Streaming Screen"
);

export const ncEventCreateSuccessful = generateEvent(
  "nc_event_create_successful",
  "Live Streaming Screen"
);

export const ncEventCreateUnsuccessful = generateEvent(
  "nc_event_create_unsuccessful",
  "Live Streaming Screen"
);

export const ncEventExpired = generateEvent(
  "nc_event_expired",
  "Live Streaming Screen"
);

export const ncLinkedEventCreateSuccessful = generateEvent(
  "nc_linked_event_create_successful",
  "Live Streaming Screen"
);

export const ncLinkedEventCreateUnsuccessful = generateEvent(
  "nc_linked_event_create_unsuccessful",
  "Live Streaming Screen"
);

export const initStreamingBalanceRecharge = generateEvent(
  "init_streaming_balance_recharge",
  "Streaming Screen"
);

export const streamingBalanceRechargeSuccessful = generateEvent(
  "streaming_balance_recharge_successful",
  "Streaming Screen"
);

export const streamingBalanceRechargeUnsuccessful = generateEvent(
  "streaming_balance_recharge_unsuccessful",
  "Streaming Screen"
);
