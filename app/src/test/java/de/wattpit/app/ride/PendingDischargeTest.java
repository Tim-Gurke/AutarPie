package de.wattpit.app.ride;

import org.junit.Test;

import static org.junit.Assert.*;

public final class PendingDischargeTest {
    private static final String ROLLER = "AA:BB:CC:DD:EE:FF";

    @Test public void showsTheOriginalLockRequestOnlyForTheRightRoller() {
        PendingDischarge pending = new PendingDischarge();
        assertTrue(pending.begin(44, false, ROLLER, 1000));
        assertFalse(pending.begin(45, true, ROLLER, 1100));
        assertNull(pending.take("AA:BB:CC:DD:EE:00", 2000));
        PendingDischarge.Request request = pending.take(ROLLER, 2001);
        assertEquals(44, request.id);
        assertFalse(request.enabled);
        assertEquals(21000, request.until);
        assertNull(pending.take(ROLLER, 2002));
    }

    @Test public void expiryAndCancellationCannotBeReplayedOnReconnect() {
        PendingDischarge pending = new PendingDischarge();
        assertTrue(pending.begin(1, true, ROLLER, 1000));
        assertNull(pending.take(ROLLER, 21000));
        assertEquals(1, pending.expire(21000).id);
        assertNull(pending.take(ROLLER, 21001));
        assertTrue(pending.begin(2, true, ROLLER, 22000));
        assertEquals(2, pending.cancel().id);
        assertNull(pending.take(ROLLER, 22001));
    }
}
