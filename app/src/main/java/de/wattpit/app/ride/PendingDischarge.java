package de.wattpit.app.ride;

/** One confirmed rider action, bound to the scooter and the original deadline. */
final class PendingDischarge {
    static final long TIMEOUT_MS=20000;
    static final class Request {
        final long id,until;
        final boolean enabled;
        final String mac;
        Request(long id,boolean enabled,String mac,long now){this.id=id;this.enabled=enabled;this.mac=mac;until=now+TIMEOUT_MS;}
    }
    private Request request;
    boolean pending(){return request!=null;}
    boolean begin(long id,boolean enabled,String mac,long now){
        if(id<=0||mac.isEmpty()||pending())return false;
        request=new Request(id,enabled,mac,now);return true;
    }
    Request expire(long now){return pending()&&now>=request.until?cancel():null;}
    Request take(String mac,long now){return pending()&&now<request.until&&request.mac.equalsIgnoreCase(mac)?cancel():null;}
    Request cancel(){Request value=request;request=null;return value;}
}
