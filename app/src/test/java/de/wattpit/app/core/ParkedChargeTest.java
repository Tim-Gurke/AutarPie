package de.wattpit.app.core;
import org.junit.Test;
import static org.junit.Assert.*;
public class ParkedChargeTest {
    @Test public void stableAndTaper(){
        assertTrue(ParkedCharge.stable(1.7,1.72));assertFalse(ParkedCharge.stable(1.7,3));
        assertEquals(3.4*48.1,ParkedCharge.gain(7200000,4,26,7.4,26,48.1,46,49,1.7),.001);
        assertEquals(481,ParkedCharge.gain(14400000,4,26,14,26,48.1,46,51,3),.001);
        assertEquals(48.1,ParkedCharge.gain(7200000,25,26,26,26,48.1,53,54,3),.001);
    }
    @Test public void voltageAndUnknown(){
        assertEquals(100/3600.,ParkedCharge.measured(1000,49,2,51,2),1e-8);
        assertTrue(Double.isNaN(ParkedCharge.measured(9000,49,2,51,2)));
        assertTrue(Double.isNaN(ParkedCharge.gain(7200000,4,26,14,26,48.1,46,51,1.7)));
        assertTrue(Double.isNaN(ParkedCharge.gain(7200000,4,26,5,20,48.1,46,51,1.7)));
    }
}
