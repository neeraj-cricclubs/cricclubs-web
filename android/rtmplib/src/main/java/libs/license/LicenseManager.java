/*
 * Copyright (C) 2015 the original author or authors.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
package libs.license;

import android.content.Context;
import android.content.res.AssetManager;
import android.util.Base64;

import com.streamaxia.publisher.R;

import java.io.IOException;
import java.io.InputStream;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.Properties;

/**
 * @author Decebal Suiu
 */
public class LicenseManager {

    public static final String LICENSE_FILE = "license.dat";
    public static final String PUBLIC_KEY_FILE = "public.key";
    public static final String SIGNATURE = "signature";

    private static LicenseManager licenseManager = new LicenseManager();

    public static LicenseManager getInstance() {
        return licenseManager;
    }

    public boolean isValidLicense(License license) throws LicenseNotFoundException, LicenseException {
        return !license.isExpired();
    }

    public License getLicense(Context context) throws LicenseNotFoundException, LicenseException {
        AssetManager assetManager = context.getAssets();
        InputStream licenseInputStream = null;
        InputStream publicKeyInputStream = context.getResources().openRawResource(R.raw.streamaxiapublic);
        try {
            licenseInputStream = assetManager.open(LICENSE_FILE);
        } catch (IOException e) {
            throw new LicenseNotFoundException();
        }

        License license;
        try {
            license = loadLicense(licenseInputStream, publicKeyInputStream);
        } catch (Exception e) {
            throw new LicenseException(e);
        }

        return license;
    }


    private License loadLicense(InputStream licenseInputStream, InputStream publicKeyInputStream) throws Exception {
        Properties features = PropertiesUtils.loadProperties(licenseInputStream);
        if (!features.containsKey(SIGNATURE)) {
            throw new LicenseException("Missing signature");
        }

        String signature = (String) features.remove(SIGNATURE);
        String encoded = features.toString();

        PublicKey publicKey = readPublicKey(publicKeyInputStream);

        if (!verify(encoded.getBytes(), signature, publicKey)) {
            throw new LicenseException();
        }

        return new License(features);
    }

    private PublicKey readPublicKey(InputStream publicKeyInputStream) throws Exception {
        byte[] bytes;
        bytes = IoUtils.getBytes(publicKeyInputStream);

        X509EncodedKeySpec keySpec = new X509EncodedKeySpec(bytes);
        KeyFactory keyFactory = KeyFactory.getInstance("DSA");

        return keyFactory.generatePublic(keySpec);
    }

    private boolean verify(byte[] message, String signature, PublicKey publicKey) throws Exception {
        Signature dsa = Signature.getInstance("SHA/DSA");
        dsa.initVerify(publicKey);
        dsa.update(message);

        // TODO use java.util.Base64 from java 8
        byte[] decoded = Base64.decode(signature, Base64.DEFAULT);

        return dsa.verify(decoded);
    }
}
