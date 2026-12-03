package de.wattpit.app;

import android.app.job.JobParameters;
import android.app.job.JobService;

public final class RideSyncJobService extends JobService {
    private Thread worker;

    @Override public boolean onStartJob(JobParameters parameters) {
        worker = new Thread(() -> {
            boolean complete = false;
            try {
                complete = RideExchange.flush(getApplicationContext());
            } catch (Exception ignored) {
                // The outbox remains durable. JobScheduler retries when the network allows it.
            }
            if (!Thread.currentThread().isInterrupted()) jobFinished(parameters, !complete);
        }, "AutarPie-Fahrtenabgleich");
        worker.start();
        return true;
    }

    @Override public boolean onStopJob(JobParameters parameters) {
        if (worker != null) worker.interrupt();
        return true;
    }
}
