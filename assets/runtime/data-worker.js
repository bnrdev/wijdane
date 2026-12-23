/* Same encrypted-data decoder; all Arabic bytes and data semantics preserved. */
self.window=self;
if(typeof DecompressionStream==='undefined')importScripts('data-compat.js');
const _dm=[236,116,32,56,115,147,60,119,159,230,5,89,92,56,102,160,71,179,210,184,145,34,44,4,241,205,229,228,72,124,169,188];
  const _ds=[163,74,198,33,63,1,111,143,77,84,99,117,151,118,139,80,253,112,63,226,134,143,242,129,132,62,94,54,189,36,198,92];
  var _dkP=null;
  async function __qrDat(t){
    t=String(t).trim();
    if(t.slice(0,4)!=="QD1:") throw new Error("unreadable data");
    if(typeof crypto==="undefined"||!crypto.subtle) throw new Error("crypto unsupported");
    var bin=atob(t.slice(4)),raw=new Uint8Array(bin.length),i;
    for(i=0;i<bin.length;i++) raw[i]=bin.charCodeAt(i);
    if(!_dkP){
      var m=new Uint8Array(32);
      for(i=0;i<32;i++) m[i]=_dm[i]^_ds[i];
      var h=await crypto.subtle.digest("SHA-256",m);
      _dkP=crypto.subtle.importKey("raw",h,{name:"AES-CBC"},false,["decrypt"]);
    }
    var key=await _dkP;
    var plain=await crypto.subtle.decrypt({name:"AES-CBC",iv:raw.subarray(0,16)},key,raw.subarray(16));
    var u=new Uint8Array(plain);
    if(u[0]===0x1f&&u[1]===0x8b){
      if(typeof DecompressionStream==="undefined") throw new Error("gzip unsupported");
      var ds=new DecompressionStream("gzip"),w=ds.writable.getWriter();
      w.write(u);w.close();
      u=new Uint8Array(await new Response(ds.readable).arrayBuffer());
    }
    return JSON.parse(new TextDecoder("utf-8").decode(u));
  }

self.onmessage=function(event){var m=event.data;__qrDat(m.text).then(function(value){self.postMessage({id:m.id,value:value})},function(error){self.postMessage({id:m.id,error:String(error.message||error)})})};
