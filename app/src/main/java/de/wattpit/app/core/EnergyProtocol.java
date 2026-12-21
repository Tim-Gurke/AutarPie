package de.wattpit.app.core;

import java.util.*;

/** Narrow commands established from the user's captures, without credentials or arbitrary writes. */
public final class EnergyProtocol {
    private EnergyProtocol(){}
    public static byte[] solarRead(int reg){
        if(!Arrays.asList(0xedab,0xeda8,0xeda9,0xedad,0xedbb,0xed91).contains(reg))throw new IllegalArgumentException("Unbekannter Livewert.");
        return new byte[]{5,3,(byte)0x81,0x19,(byte)(reg>>8),(byte)reg};
    }
    public static byte[] output(int previousMode,boolean on){
        if(previousMode<0||previousMode>255)throw new IllegalArgumentException("Der Ausgangsmodus ist unbekannt.");
        return new byte[]{6,3,(byte)0x82,0x19,(byte)0xed,(byte)0xab,0x41,(byte)((previousMode&0xf0)|(on?4:0))};
    }
    public static Double solarValue(int reg,byte[] data){
        int size=reg==0xedab||reg==0xeda8||reg==0xed91?1:2;if(data==null||data.length!=size)return null;
        long raw=ArchiveCodec.u(data,0,size);if(raw==(size==1?255:65535))return null;
        if(reg==0xeda8&&raw>1)return null;return raw/(reg==0xedad?10.0:reg==0xeda9||reg==0xedbb?100.0:1.0);
    }
    public static byte[] chargerPoll(){return new byte[]{0x12,(byte)0xe4};}
    public static byte[] chargerStop(){return new byte[]{0x12,(byte)0xe6};}
    /** Legacy model battery action, isolated from the custom LiFe command. */
    public static byte[] chargerStart(int cells,int millivolts,int milliamps){
        if(cells!=3||millivolts!=4210||milliamps!=500)throw new IllegalArgumentException("App-Start ist bisher nur für das geprüfte 3S-Profil 4,21 V / 0,50 A verfügbar. Andere Profile am Lader starten.");
        return new byte[]{0x12,(byte)0xea,1,1,1,3,0x72,0x10,(byte)0xf4,1,1};
    }
    // AF01. Parameters are little-endian mV per cell and mA on the battery side.
    // Writing preset 5 and applying a custom task are distinct operations.
    public static byte[] readPresets(){return new byte[]{0x12,(byte)0xec};}
    public static byte[] readPreferences(){return new byte[]{0x12,(byte)0x9e};}
    public static byte[] life4(boolean saveFifth,int mv,int ma){
        if((mv!=3500&&mv!=3550)||ma<500||ma>10000||ma%100!=0)
            throw new IllegalArgumentException("LiFe 4S erfordert 3,50 oder 3,55 V und 0,5 bis 10,0 A in 0,1-A-Schritten.");
        return new byte[]{0x12,(byte)0xea,(byte)(saveFifth?4:255),(byte)(saveFifth?1:0),3,4,
                (byte)mv,(byte)(mv>>8),(byte)ma,(byte)(ma>>8),(byte)(saveFifth?0:1),0};
    }
    public static boolean reply(byte[] b,int type,int length){
        return b!=null&&b.length==length&&length>=2&&b[0]==0x31&&(b[1]&255)==type;
    }
    public static boolean preferences(byte[] b){
        return reply(b,0x9f,8)&&(b[2]==0||b[2]==1);
    }
    public static byte[] tone(byte[] readback,boolean on){
        if(!preferences(readback))throw new IllegalArgumentException("Zuerst die Toneinstellung auslesen.");
        // Preserve the five other setting bytes from this connection verbatim.
        byte[] out=readback.clone();out[0]=0x12;out[1]=(byte)0x9c;out[2]=(byte)(on?1:0);return out;
    }
    public static final class Preset {
        public final int kind,chemistry,cells,mv,ma;
        private Preset(byte[] b,int i){
            kind=b[i]&255;chemistry=b[i+1]&255;cells=b[i+2]&255;
            mv=(int)ArchiveCodec.u(b,i+3,2);ma=(int)ArchiveCodec.u(b,i+5,2);
        }
        public boolean matchesLife(int voltage,int current){
            return kind==1&&chemistry==3&&cells==4&&mv==voltage&&ma==current;
        }
    }
    public static Preset[] presets(byte[] b){
        if(!reply(b,0xed,38)||b[2]!=5)return null;
        Preset[] result=new Preset[5];
        for(int i=0;i<5;i++)result[i]=new Preset(b,3+i*7);
        return result;
    }
    public static final class ChargerSample {
        public final int mode,cells,chemistry,inputWatts;public final double inputVoltage;public final double current,voltage;public final long elapsed,capacity;public final double[] cellVoltages;
        private ChargerSample(byte[] b){
            inputVoltage=ArchiveCodec.u(b,2,2)/1000.0;
            inputWatts=(int)ArchiveCodec.u(b,4,2);chemistry=b[7]&255;
            mode=b[6]&255;current=ArchiveCodec.u(b,8,2)/1000.0;voltage=ArchiveCodec.u(b,10,2)/1000.0;elapsed=ArchiveCodec.u(b,14,4);capacity=ArchiveCodec.u(b,18,4);cells=b[22]&255;cellVoltages=new double[cells];for(int i=0;i<cells;i++)cellVoltages[i]=ArchiveCodec.u(b,23+4*i,2)/1000.0;}
    }
    public static ChargerSample charger(byte[] b){
        if(b==null||b.length<23||(b[0]&255)!=0x31||(b[1]&255)!=0xe5)return null;
        int n=b[22]&255,mode=b[6]&255;if(n>6||b.length!=23+4*n||!Arrays.asList(0,1,3).contains(mode))return null;
        ChargerSample s=new ChargerSample(b);if(s.voltage>32||s.current>25)return null;for(double v:s.cellVoltages)if(v>5.5)return null;return s;
    }
}
