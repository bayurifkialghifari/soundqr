package com.karuhundeveloper.soundqr;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SoundQrNativePlugin.class);
        super.onCreate(savedInstanceState);

        // A crash during a component toggle must not leave it disabled.
        ListenerGuard.ensureComponentEnabled(this);
        ListenerGuard.schedule(this);
    }

    @Override
    public void onResume() {
        super.onResume();
        // Opening the app is the cheapest moment to repair a dead listener.
        ListenerGuard.ensure(this);
    }
}
