package de.wattpit.app.core;

import org.junit.Test;
import static org.junit.Assert.*;
import static de.wattpit.app.core.EnergyProtocol.*;

public final class Charger608ProtocolTest {
    @Test public void customAndPresetAreNeverInterchanged(){
        assertArrayEquals(new byte[]{18,-22,-1,0,3,4,-34,13,-48,7,1,0},life4(false,3550,2000));
        assertArrayEquals(new byte[]{18,-22,4,1,3,4,-84,13,-12,1,0,0},life4(true,3500,500));
        for(int mv:new int[]{3500,3550})for(int ma=500;ma<=10000;ma+=100){
            byte[] start=life4(false,mv,ma);
            assertEquals(ma,(start[8]&255)+256*(start[9]&255));
            assertEquals(1,start[10]);
            byte[] b=life4(true,mv,ma),list=new byte[38];
            list[0]=49;list[1]=-19;list[2]=5;
            System.arraycopy(b,3,list,31,7);
            assertTrue(presets(list)[4].matchesLife(mv,ma));
            list[2]=4;assertNull(presets(list));
        }
        for(int ma:new int[]{-100,0,100,499,999,4001,9999,10001,10100,65536})
            assertThrows(IllegalArgumentException.class,()->life4(false,3550,ma));
        assertThrows(IllegalArgumentException.class,()->life4(true,4200,500));
    }
    @Test public void preserveOtherSettingsAndSeparateInputFromOutput(){
        byte[] read={49,-97,0,12,34,56,78,90};
        assertArrayEquals(new byte[]{18,-100,1,12,34,56,78,90},tone(read,true));
        assertEquals(0,read[2]);assertNull(presets(read));
        assertThrows(IllegalArgumentException.class,()->tone(new byte[8],false));
        byte[] sample=new byte[23];sample[0]=49;sample[1]=-27;sample[2]=0x60;sample[3]=0x6d;
        sample[4]=17;sample[6]=1;sample[7]=3;sample[8]=-24;sample[9]=3;
        ChargerSample m=charger(sample);
        assertEquals(28,m.inputVoltage,0);assertEquals(17,m.inputWatts);
        assertEquals(3,m.chemistry);assertEquals(1,m.current,0);
    }
}
