package kjd.reactnative.bluetooth;

import androidx.annotation.NonNull;

import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.facebook.react.ReactPackage;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.uimanager.ViewManager;

import kjd.reactnative.bluetooth.conn.ConnectionAcceptorFactory;
import kjd.reactnative.bluetooth.conn.ConnectionConnectorFactory;
import kjd.reactnative.bluetooth.conn.DelimitedStringDeviceConnectionImpl;
import kjd.reactnative.bluetooth.conn.DeviceConnectionFactory;
import kjd.reactnative.bluetooth.conn.RfcommAcceptorThreadImpl;
import kjd.reactnative.bluetooth.conn.RfcommConnectorThreadImpl;
import kjd.reactnative.bluetooth.conn.StandardOption;
import kjd.reactnative.bluetooth.conn.ByteArrayDeviceConnectionImpl;

public class RNBluetoothClassicPackage implements ReactPackage {

    public static final Builder DEFAULT_BUILDER = RNBluetoothClassicPackage.builder()
            .withConnectionFactory(StandardOption.CONNECTION_TYPE.defaultValue(), DelimitedStringDeviceConnectionImpl::new)
            .withConnectionFactory("binary", ByteArrayDeviceConnectionImpl::new)
            .withConnectorFactory(StandardOption.CONNECTOR_TYPE.defaultValue(), RfcommConnectorThreadImpl::new)
            .withAcceptorFactory(StandardOption.ACCEPTOR_TYPE.defaultValue(), RfcommAcceptorThreadImpl::new);

    private final Map<String, DeviceConnectionFactory> mConnectionFactories;
    private final Map<String, ConnectionAcceptorFactory> mAcceptorFactories;
    private final Map<String, ConnectionConnectorFactory> mConnectorFactories;

    public RNBluetoothClassicPackage() {
        this.mConnectionFactories = new HashMap<String, DeviceConnectionFactory>() {{
            put(StandardOption.CONNECTION_TYPE.defaultValue(), DelimitedStringDeviceConnectionImpl::new);
            put("binary", ByteArrayDeviceConnectionImpl::new);
        }};
        this.mAcceptorFactories = Collections.singletonMap(
                StandardOption.ACCEPTOR_TYPE.defaultValue(),
                RfcommAcceptorThreadImpl::new);
        this.mConnectorFactories = Collections.singletonMap(
                StandardOption.CONNECTOR_TYPE.defaultValue(),
                RfcommConnectorThreadImpl::new);
    }

    private RNBluetoothClassicPackage(Builder builder) {
        this.mConnectionFactories = builder.mConnectionFactories;
        this.mAcceptorFactories = builder.mAcceptorFactories;
        this.mConnectorFactories = builder.mConnectorFactories;
    }

    @Override
    @NonNull
    public List<NativeModule> createNativeModules(@NonNull ReactApplicationContext reactContext) {
        RNBluetoothClassicModule module = new RNBluetoothClassicModule(
                reactContext,
                mAcceptorFactories,
                mConnectorFactories,
                mConnectionFactories
        );
        return Arrays.asList(module);
    }

    @Override
    @NonNull
    public List<ViewManager> createViewManagers(@NonNull ReactApplicationContext reactContext) {
        return Collections.emptyList();
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private final Map<String, DeviceConnectionFactory> mConnectionFactories;
        private final Map<String, ConnectionAcceptorFactory> mAcceptorFactories;
        private final Map<String, ConnectionConnectorFactory> mConnectorFactories;

        private Builder() {
            this.mConnectionFactories = new HashMap<>();
            this.mAcceptorFactories = new HashMap<>();
            this.mConnectorFactories = new HashMap<>();
        }

        public RNBluetoothClassicPackage build() {
            return new RNBluetoothClassicPackage(this);
        }

        public Builder withConnectionFactory(String type, DeviceConnectionFactory factory) {
            mConnectionFactories.put(type, factory);
            return this;
        }

        public Builder withAcceptorFactory(String type, ConnectionAcceptorFactory factory) {
            mAcceptorFactories.put(type, factory);
            return this;
        }

        public Builder withConnectorFactory(String type, ConnectionConnectorFactory factory) {
            mConnectorFactories.put(type, factory);
            return this;
        }
    }
}
