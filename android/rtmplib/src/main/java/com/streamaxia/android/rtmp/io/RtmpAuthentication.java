package com.streamaxia.android.rtmp.io;

import android.util.Base64;
import android.util.Log;

import java.io.IOException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HashMap;
import java.util.Random;

/**
 * Class tha checks the response error and formats the rtmp URI according to it.
 */
class RtmpAuthentication {

    private String user;
    private String password;
    private String host;
    private int port;
    private String appName;
    private String tcUrl;

    private static final String TAG = RtmpAuthentication.class.getSimpleName();

    RtmpAuthentication(String user, String password, String host, int port, String appName, String tcUrl) {
        this.user = user;
        this.password = password;
        this.host = host;
        this.port = port;
        this.appName = appName;
        this.tcUrl = tcUrl;
    }

    void checkError(String description) throws IOException {
        if (description.contains("reason=nosuchuser")) {
            Log.e(TAG, "Authentication failed! User such user!");
        } else if (description.contains("reason=authfailed")) {
            Log.e(TAG, "Authentication failed! User name  or password is wrong!");
        } else if (description.contains("reason=needauth")) {
            initAdobeAuth(description);
        } else if (description.contains("authmod=adobe")) {
            Log.d(TAG, "Doing first reconnection");
            tcUrl = "rtmp://" + user + ":" + password + "@" + host + ":" + port + "/" + appName + (tcUrl.contains("?") ? "&" : "?") + "authmod=adobe&user=" + user;
            appName = appName + (appName.contains("?") ? "&" : "?") + "authmod=adobe&user=" + user;
        }
    }

    // Executes on "main" thread
    private void initAdobeAuth(String description) throws IOException {
        //[ AccessManager.Reject ] : [ authmod=adobe ] : ?reason=needauth&user=test&salt=8XZfhg==&challenge=RyK5Uw==&opaque=RyK5Uw==
        int index = description.indexOf("?");
        if (index != -1) {
            HashMap<String, String> map = new HashMap<>();
            String query = description.substring(index);
            String[] keyValuePairs = query.split("&");
            for (String pair : keyValuePairs) {
                int indexOf = pair.indexOf("=");
                String key = pair.substring(0, indexOf);
                String value = pair.substring(indexOf + 1);
                map.put(key, value);
            }
            formatUrl(map);
        }
    }

    // Executes on "main" thread
    private void formatUrl(HashMap<String, String> sessionMap) {
        String command = tcUrl;
        String newAppName = appName;
        Random random = new Random();
        String challenge1 = String.format("%08x", random.nextInt());
        String salt = sessionMap.get("salt");
        String response = calculateMD5(user + salt + password);
        if (sessionMap.get("opaque") != null) {
            String opaque = sessionMap.get("opaque");
            command = command + "&opaque=" + opaque;
            newAppName = newAppName + "&opaque=" + opaque;
            response = response + opaque;
        } else if (sessionMap.get("challenge") != null) {
            String challenge = sessionMap.get("challenge");
            response = response + challenge;
        }
        response = calculateMD5(response + challenge1);
        command = command + "&challenge=" + challenge1 + "&response=" + response;
        newAppName = newAppName + "&challenge=" + challenge1 + "&response=" + response;
        appName = newAppName;
        tcUrl = command;
    }

    // Executes on "main" thread
    private static String calculateMD5(String in) {
        MessageDigest digest;
        try {
            digest = MessageDigest.getInstance("MD5");
            digest.reset();
            digest.update(in.getBytes());
            byte[] a = digest.digest();
            String result = Base64.encodeToString(a, Base64.DEFAULT);
            return result.replaceAll("(\r\n|\r|\n|\n\r)", "");

        } catch (NoSuchAlgorithmException e) {
            e.printStackTrace();
        }
        return null;
    }

    public String getUser() {
        return user;
    }

    public String getPassword() {
        return password;
    }

    public String getHost() {
        return host;
    }

    public int getPort() {
        return port;
    }

    public String getAppName() {
        return appName;
    }

    public String getTcUrl() {
        return tcUrl;
    }
}
