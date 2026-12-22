package de.wattpit.app;

import de.wattpit.app.core.LanWire;
import java.io.IOException;
import java.net.*;
import org.junit.Test;
import static org.junit.Assert.*;

public final class ScreenWireTest {
    @Test public void twoIndependentDirections()throws Exception{
        try(ServerSocket server=new ServerSocket(0,1,InetAddress.getLoopbackAddress());
            Socket phone=new Socket(server.getInetAddress(),server.getLocalPort());Socket central=server.accept()){
            String secret=LanWire.random(32);
            ScreenWire viewer=new ScreenWire(phone,secret,true),host=new ScreenWire(central,secret,false);
            host.put("540x960");viewer.put("ping");
            assertEquals("ping",host.get());assertEquals("540x960",viewer.get());
            host.put("Vframe");assertEquals("Vframe",viewer.get());
        }
    }
    @Test public void otherDeviceKeyRejected()throws Exception{
        try(ServerSocket server=new ServerSocket(0,1,InetAddress.getLoopbackAddress());
            Socket phone=new Socket(server.getInetAddress(),server.getLocalPort());Socket central=server.accept()){
            ScreenWire viewer=new ScreenWire(phone,LanWire.random(32),true),host=new ScreenWire(central,LanWire.random(32),false);
            viewer.put("ping");
            assertThrows(java.security.GeneralSecurityException.class,host::get);
        }
    }
    @Test public void unexpectedSequenceAndDirectionRejected()throws Exception{
        try(ServerSocket server=new ServerSocket(0,1,InetAddress.getLoopbackAddress());
            Socket phone=new Socket(server.getInetAddress(),server.getLocalPort());Socket central=server.accept()){
            String secret=LanWire.random(32);
            for(String value:new String[]{"input.2.ping","video.0.ping"}){
                LanWire.write(phone.getOutputStream(),LanWire.key(secret),value,2048);
                assertThrows(IOException.class,new ScreenWire(central,secret,false)::get);
            }
        }
    }
}
