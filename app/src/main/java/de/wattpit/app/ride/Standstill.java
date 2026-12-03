package de.wattpit.app.ride;

/** Uses observed speed, including its uncertainty. A cleared trip speed is no evidence. */
final class Standstill {
    private static final long MAX_AGE_MS = 5000;
    private static final double MAX_STOPPED_METERS_PER_SECOND = 2.0 / 3.6;
    private long observedAt;
    private boolean stationary;

    void observe(long at, double speed, double uncertainty) {
        if (at <= observedAt) return;
        observedAt = at;
        stationary = Double.isFinite(speed) && Double.isFinite(uncertainty) && speed >= 0
                && uncertainty >= 0 && speed + uncertainty < MAX_STOPPED_METERS_PER_SECOND;
    }

    boolean confirmed(long now) {
        return stationary && now >= observedAt && now - observedAt <= MAX_AGE_MS;
    }
}
