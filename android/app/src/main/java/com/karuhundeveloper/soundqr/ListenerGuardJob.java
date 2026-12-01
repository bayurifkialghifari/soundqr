package com.karuhundeveloper.soundqr;

import android.app.job.JobParameters;
import android.app.job.JobService;
import android.util.Log;

/** Runs every 15 minutes to bring back a listener that the system unbound. */
public class ListenerGuardJob extends JobService {

    private static final String TAG = "SoundQR";

    @Override
    public boolean onStartJob(JobParameters params) {
        try {
            ListenerGuard.ensure(getApplicationContext());
        } catch (Exception error) {
            Log.w(TAG, "Listener watchdog failed", error);
        }
        // Work is done synchronously; nothing to reschedule by hand.
        return false;
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        return true;
    }
}
