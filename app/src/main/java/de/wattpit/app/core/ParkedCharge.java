package de.wattpit.app.core;

/** Only adjacent measurements are integrated. A capacity difference is a separate net estimate. */
public final class ParkedCharge {
    private ParkedCharge(){}
    public static boolean valid(double v,double i,double ah,double full,double nominal){
        return nominal>=10&&nominal<=120&&v>=nominal*.65&&v<=nominal*1.35&&Math.abs(i)<=100&&full>0&&full<=500&&ah>=0&&ah<=full;
    }
    public static double measured(long dt,double v,double i,double w,double j){
        if(dt<=0||dt>8000||i<.1||j<.1)return Double.NaN;
        return (v*i+w*j)*.5*dt/3600000;
    }
    public static double gain(long dt,double ah,double full,double after,double fullAfter,double nominal,double v,double w,double plateau){
        double delta=after-ah,hours=dt/3600000.;
        if(dt<=8000||hours>72||Math.abs(fullAfter-full)>.01||delta<.1||w<v-.8||w>v+nominal*.4||
           delta>Math.min(full,hours*full+.05)||plateau>0&&delta>hours*plateau*1.35+.1)return Double.NaN;
        return delta*nominal;
    }
    public static boolean stable(double previous,double current){
        return previous>=.1&&current>=.1&&Math.abs(previous-current)<=Math.max(.05,previous*.07);
    }
}
