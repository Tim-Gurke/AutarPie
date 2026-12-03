package de.wattpit.app.ride;

import org.junit.Test;
import static org.junit.Assert.*;

public class StandstillTest {
    @Test public void manualEndCannotManufactureAStandstill() {
        Standstill motion = new Standstill();
        assertFalse(motion.confirmed(1000));
        motion.observe(1200, 3.0, 0.1);
        assertFalse(motion.confirmed(1300));
        motion.observe(1100, 0.0, 0.1);
        assertFalse(motion.confirmed(1400));
    }

    @Test public void sufficientlyRecentLowSpeedCounts() {
        Standstill motion = new Standstill();
        motion.observe(1200, 0.05, 0.15);
        assertTrue(motion.confirmed(2000));
        assertFalse(motion.confirmed(6300));
        motion.observe(6400, 0.05, 0.8);
        assertFalse(motion.confirmed(6500));
    }

    @Test public void preexistingQuietWindowCanPermitLockAfterTripEnd() {
        assertNull(JbdControl.rejection(true, false, false, true, false,
                0.03, 0.01, JbdControl.QUIET_MS, 0));
        assertNotNull(JbdControl.rejection(true, false, false, true, false,
                0.03, 0.01, JbdControl.QUIET_MS - 1, 0));
        assertNotNull(JbdControl.rejection(false, false, false, true, false,
                0.03, 0.01, JbdControl.QUIET_MS, 0));
        assertNotNull(JbdControl.rejection(true, false, false, true, false,
                0.03, 0.01, JbdControl.QUIET_MS, 5));
    }
}
