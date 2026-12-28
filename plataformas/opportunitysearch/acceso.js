/* La contraseña abre la llave privada en este navegador; la llave abre datos.json. Nada viaja a un servidor. */
var Acceso=(function(){
var DB="osp-acceso",kp=null;
if(!(window.crypto&&crypto.subtle)&&location.protocol==="http:"&&location.hostname!=="localhost")location.protocol="https:";
function b(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}
function txt(s){return new TextEncoder().encode(s)}
function idb(modo,fn){return new Promise(function(ok,no){var r=indexedDB.open(DB,1);r.onupgradeneeded=function(){r.result.createObjectStore("k")};r.onerror=no;r.onsuccess=function(){try{var t=r.result.transaction("k",modo),q=fn(t.objectStore("k"));t.oncomplete=function(){r.result.close();ok(q.result)};t.onerror=no}catch(x){no(x)}}})}
async function entrar(u,p){
 var n=u.replace(/\s/g,"").toLowerCase(),cred=txt(n+"\n"+p.toUpperCase().replace(/[^A-Z0-9]/g,""));
 var A=await (await fetch("acceso.json",{cache:"no-store"})).json();
 var h=new Uint8Array(await crypto.subtle.digest("SHA-256",txt("osp-user:"+n))),id=Array.from(h.slice(0,8),function(x){return x.toString(16).padStart(2,"0")}).join(""),r=A.usuarios[id];
 if(!r)throw{name:"OperationError"};
 var base=await crypto.subtle.importKey("raw",cred,"PBKDF2",false,["deriveKey"]);
 var k=await crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:b(r.sal),iterations:A.iter},base,{name:"AES-GCM",length:256},false,["decrypt"]);
 var pk=await crypto.subtle.decrypt({name:"AES-GCM",iv:b(r.iv)},k,b(r.llave));
 kp=await crypto.subtle.importKey("pkcs8",pk,{name:"ECDH",namedCurve:"P-256"},false,["deriveBits"]);
 try{await idb("readwrite",function(s){return s.put(kp,"llave")})}catch(_){}
}
async function recordar(){try{kp=await idb("readonly",function(s){return s.get("llave")})||null}catch(_){kp=null}return!!kp}
async function salir(){kp=null;try{await idb("readwrite",function(s){return s.delete("llave")})}catch(_){}}
async function abrir(d){
 var e=await crypto.subtle.importKey("raw",b(d.efimera),{name:"ECDH",namedCurve:"P-256"},false,[]);
 var z=await crypto.subtle.deriveBits({name:"ECDH",public:e},kp,256),hk=await crypto.subtle.importKey("raw",z,"HKDF",false,["deriveKey"]);
 var k=await crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:b(d.sal),info:txt("osp-datos")},hk,{name:"AES-GCM",length:256},false,["decrypt"]);
 return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b(d.iv)},k,b(d.datos))))}
return{entrar:entrar,recordar:recordar,salir:salir,abrir:abrir}})();
