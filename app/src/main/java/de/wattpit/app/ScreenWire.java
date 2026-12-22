package de.wattpit.app;

import de.wattpit.app.core.LanWire;
import java.io.*;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import org.json.*;

/** One authenticated stream per session. Direction and sequence are authenticated too. */
final class ScreenWire {
    final Socket socket;
    private final byte[] key;
    private final String send,receive;
    private int sent,received;
    ScreenWire(Socket s,String secret,boolean viewer)throws Exception {
        socket=s;key=LanWire.key(secret);send=viewer?"input":"video";receive=viewer?"video":"input";
        s.setTcpNoDelay(true);s.setSoTimeout(9000);
    }
    void put(String message)throws Exception{
        LanWire.write(socket.getOutputStream(),key,send+"."+sent+++"."+message,1600000);
    }
    String get()throws Exception{
        String raw=LanWire.read(socket.getInputStream(),key,receive.equals("video")?1600000:2048);
        String prefix=receive+"."+received+++".";
        if(!raw.startsWith(prefix))throw new IOException();
        return raw.substring(prefix.length());
    }
    static void input(String value,DataOutputStream out,int width,int height)throws Exception {
        JSONArray a=new JSONArray(value);
        switch(a.getString(0)){
            case "key":
                int code=a.getInt(1);
                if(code!=3&&code!=4&&code!=187&&code!=66&&code!=67)throw new IOException();
                for(int state=0;state<=1;state++){
                    out.writeByte(0);out.writeByte(state);out.writeInt(code);out.writeLong(0);
                }
                break;
            case "text":
                byte[] text=a.getString(1).getBytes(StandardCharsets.UTF_8);
                if(text.length>300)throw new IOException();
                out.writeByte(1);out.writeInt(text.length);out.write(text);
                break;
            case "touch":
                int action=a.getInt(1),x=a.getInt(2),y=a.getInt(3);
                if(action<0||action>3||x<0||y<0||x>=width||y>=height)throw new IOException();
                out.writeByte(2);out.writeByte(action);out.writeLong(0);
                out.writeInt(x);out.writeInt(y);out.writeShort(width);out.writeShort(height);
                out.writeShort(action==1||action==3?0:65535);out.writeLong(0);
                break;
            default:throw new IOException();
        }
        out.flush();
    }
}
