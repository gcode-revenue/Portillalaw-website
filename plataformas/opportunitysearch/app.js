(function(){
var $=function(i){return document.getElementById(i)},mapa,capaZ,capaP,D=null,huella="",formas=null,Z={},vista={t:"inicio"},tope=40,capas={};
var COL=["#ffffff","#b7e2d6","#5FC2A8","#1F7A66"];
var CONOCIDAS=["Prioridad","Proyecto","Tipo de obra","Municipio","Zona (GEOID)"];
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function plano(s){return String(s==null?"":s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
function cuenta(n,a,c){return n+" "+(n===1?a:c)}
function radio(n){var z=mapa.getZoom(),r=z<10?3:z<12?4.5:7;return n>1?r+1.5:r}
function tramo(n){return n===0?0:n<3?1:n<6?2:3}
function fecha(v){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(v);return m?+m[3]+" de "+["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"][m[2]-1]+" de "+m[1]:v}
function nombreZ(g){var z=Z[g],t=g.slice(5),n=String(+t.slice(0,4))+(t.slice(4)==="00"?"":"."+t.slice(4));return(z?z.municipio:"")+", zona "+n}

function filtrados(){var q=plano($("q").value).trim().split(/\s+/),m=$("fm").value,p=$("fp").value,c=$("fc").value;
 return D.proyectos.filter(function(x){return(!m||x["Municipio"]===m)&&(!p||String(x["Prioridad"])===p)&&(!c||x["Contacto"]===c)&&q.every(function(w){return x._t.indexOf(w)>=0})})}

function tarjeta(p,abierto){
 var filas=Object.keys(p).filter(function(k){return k[0]!=="_"&&CONOCIDAS.indexOf(k)<0&&p[k]!==null&&p[k]!==""}).map(function(k){var v=p[k];
  return"<div><dt>"+esc(k)+"</dt><dd>"+(/^https?:\/\//.test(v)?'<a href="'+esc(v)+'" target="_blank" rel="noopener">'+esc(v)+"</a>":esc(fecha(String(v))))+"</dd></div>"}).join("");
 var g=p["Zona (GEOID)"],lk=p._xy?'<a href="https://www.google.com/maps/search/?api=1&query='+p._xy.join(",")+'" target="_blank" rel="noopener">Abrir en Google Maps</a>':'<span class="vacio">Sin ubicación en el mapa</span>';
 if(vista.t!=="zona"&&Z[g])lk+='<a href="#" data-z="'+esc(g)+'">Ver su zona</a>';
 return'<details class="pr" data-i="'+p._i+'"'+(abierto?" open":"")+'><summary><span class="pt'+(String(p["Prioridad"])==="1"?" p1":"")+'"></span><strong>'+esc(p["Proyecto"])+"</strong><small>"+esc([p["Tipo de obra"],p["Municipio"]].filter(Boolean).join(" · "))+"</small></summary><dl><div><dt>Prioridad</dt><dd>"+esc(p["Prioridad"])+"</dd></div>"+filas+'</dl><div class="lk">'+lk+"</div></details>"}

function pintar(foco){
 var L_=filtrados(),n={},h="",c=$("cont");L_.forEach(function(p){var g=p["Zona (GEOID)"];n[g]=(n[g]||0)+1});
 Object.keys(capas).forEach(function(g){var s=vista.t==="zona"&&vista.g===g;capas[g].setStyle({fillColor:COL[tramo(n[g]||0)],fillOpacity:n[g]?.62:.4,color:s?"#C98A12":"#1F7A66",weight:s?4:1.4});capas[g]._n=n[g]||0});
 capaP.clearLayers();var gr={};L_.forEach(function(p){if(p._xy){var k=p._xy.join();(gr[k]=gr[k]||[]).push(p)}});
 Object.keys(gr).forEach(function(k){var a=gr[k],uno=a.some(function(p){return String(p["Prioridad"])==="1"});
  L.circleMarker(a[0]._xy,{radius:radio(a.length),_n:a.length,color:"#0B1730",weight:2,fillColor:uno?"#0B1730":"#ffffff",fillOpacity:1,pane:"puntos"}).bindTooltip(a.length>1?a.length+" proyectos":esc(a[0]["Proyecto"])).on("click",function(e){L.DomEvent.stopPropagation(e);verZona(a[0]["Zona (GEOID)"],a.map(function(p){return p._i}))}).addTo(capaP)});
 if(vista.t==="zona"){var z=Z[vista.g]||{},l=L_.filter(function(p){return p["Zona (GEOID)"]===vista.g}),ab=vista.abiertos||[],tot=D.proyectos.filter(function(p){return p["Zona (GEOID)"]===vista.g}).length;
  l.sort(function(a,b){return(ab.indexOf(b._i)>=0)-(ab.indexOf(a._i)>=0)});
  h='<button class="atras" type="button" data-inicio>← Todos los proyectos</button><h2>'+esc(nombreZ(vista.g))+'</h2><p class="sub">'+cuenta(l.length,"proyecto","proyectos")+(tot!==l.length?" de "+tot+" con estos filtros":"")+(z.area?" · "+esc(z.area)+" km²":"")+" · GEOID "+esc(vista.g)+(z.enlace?'<br><a href="'+esc(z.enlace)+'" target="_blank" rel="noopener">Ver la zona en opportunityzones.com</a>':"")+"</p>"+
  (l.map(function(p){return tarjeta(p,ab.indexOf(p._i)>=0||l.length===1)}).join("")||'<p class="vacio">'+(tot?"Ningún proyecto de esta zona cumple con los filtros.":"No hay proyectos en la hoja para esta zona.")+"</p>")
 }else{h="<h2>"+cuenta(L_.length,"proyecto","proyectos")+'</h2><p class="sub">En '+cuenta(Object.keys(n).length,"zona","zonas")+" de "+Object.keys(Z).length+" del mapa 2027. Toque una zona para ver los suyos.</p>"+(L_.slice(0,tope).map(function(p){return tarjeta(p)}).join("")||'<p class="vacio">Ningún proyecto cumple con los filtros.</p>')+(L_.length>tope?'<button class="mas" type="button">Mostrar más</button>':"")}
 var y=c.scrollTop;c.innerHTML=h;c.scrollTop=foco?0:y}

function verZona(g,ab){vista={t:"zona",g:g,abiertos:ab};pintar(true);var k=capas[g];if(k){k.bringToFront();if(!ab)mapa.fitBounds(k.getBounds(),{padding:[30,30],maxZoom:16});else{var p=D.proyectos.find(function(x){return x._i===ab[0]});mapa.setView(p._xy,Math.max(mapa.getZoom(),15))}}}

function crear(){
 mapa=L.map("mapa",{zoomControl:false,minZoom:7,zoomSnap:.5,maxBounds:[[17,-68.6],[19.3,-64.6]]});L.control.zoom({position:"topright",zoomInTitle:"Acercar",zoomOutTitle:"Alejar"}).addTo(mapa);
 var calles=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}),
 sat=L.tileLayer("https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,maxNativeZoom:16,attribution:"USGS The National Map"});
 calles.addTo(mapa);var fondo=L.control({position:"topright"});fondo.onAdd=function(){var b=L.DomUtil.create("button","fondo");b.type="button";b.textContent="Satélite";L.DomEvent.disableClickPropagation(b);
  b.onclick=function(){var s=mapa.hasLayer(sat);if(s)mapa.removeLayer(sat);else sat.addTo(mapa).bringToFront();b.textContent=s?"Satélite":"Calles"};return b};fondo.addTo(mapa);
 mapa.on("zoomend",function(){if(capaP)capaP.eachLayer(function(c){c.setRadius(radio(c.options._n))})});
 mapa.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
 mapa.createPane("puntos").style.zIndex=450;capaP=L.layerGroup().addTo(mapa);
 capaZ=L.featureGroup().addTo(mapa);
 var ley=L.control({position:"bottomleft"});ley.onAdd=function(){var d=L.DomUtil.create("details","ley");d.open=innerWidth>820;L.DomEvent.disableClickPropagation(d);d.innerHTML="<summary>Leyenda</summary>Proyectos por zona<br>"+["Ninguno","1 a 2","3 a 5","6 o más"].map(function(t,i){return'<i style="background:'+COL[i]+'"></i>'+t}).join("<br>")+'<br><i class="c" style="background:#0B1730"></i>Prioridad 1<br><i class="c" style="background:#fff"></i>Prioridad 2';return d};ley.addTo(mapa);
 mapa.fitBounds([[17.92,-67.28],[18.52,-65.24]]);new ResizeObserver(function(){mapa.invalidateSize()}).observe($("mapa"))}

function zonasMapa(){capaZ.clearLayers();capas={};Object.keys(Z).forEach(function(g){var f=formas[g];if(!f)return;
 var l=L.geoJSON({type:"MultiPolygon",coordinates:f}).getLayers()[0];l.bindTooltip(function(){return esc(nombreZ(g))+"<br>"+cuenta(l._n||0,"proyecto","proyectos")},{sticky:true});
 l.on("click",function(){verZona(g)});capas[g]=l;capaZ.addLayer(l)})}

function opciones(id,todas,v){var s=$(id),a=s.value;s.innerHTML='<option value="">'+todas+"</option>"+v.map(function(x){return"<option"+(Array.isArray(x)?' value="'+esc(x[0])+'">'+esc(x[1]):">"+esc(x))+"</option>"}).join("");s.value=a;if(s.selectedIndex<0)s.value=""}
function unicos(k){return Array.from(new Set(D.proyectos.map(function(p){return p[k]}).filter(function(x){return x!=null&&x!==""}))).sort(function(a,b){return String(a).localeCompare(String(b),"es")})}

async function cargar(){
 var r=await fetch("datos.json?t="+Date.now(),{cache:"no-store"});if(!r.ok)throw new Error("datos.json "+r.status);var c=await r.json();
 if(c.huella===huella&&D)return;
 var n=await Acceso.abrir(c);if(!formas)formas=await (await fetch("zonas.json")).json();
 n.proyectos.forEach(function(p,i){p._i=p["Caso OGPe"]||String(i);p._t=plano(Object.keys(p).filter(function(k){return k[0]!=="_"}).map(function(k){return p[k]}).join(" "))});
 D=n;huella=c.huella;Z={};n.zonas.forEach(function(z){Z[z.geoid]=z});
 $("act").innerHTML="Hoja al <b>"+esc(new Date(n.fecha).toLocaleString("es-PR",{timeZone:"America/Puerto_Rico",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}))+"</b>";
 opciones("fm","Municipio",unicos("Municipio"));opciones("fp","Prioridad",unicos("Prioridad").map(function(x){return[x,"Prioridad "+x]}));opciones("fc","Contacto",unicos("Contacto"));
 $("gate").hidden=true;$("app").hidden=false;if(!mapa)crear();zonasMapa();
 if(vista.t==="zona"&&!Z[vista.g])vista={t:"inicio"};
 if(vista.t==="zona"){vista.abiertos=Array.from(document.querySelectorAll(".pr[open]"),function(x){return x.dataset.i})}
 pintar()}

function gate(msg){$("app").hidden=true;$("gate").hidden=false;if(msg)falla(msg)}
function falla(t){$("e").textContent=t;$("e").hidden=false;$("go").disabled=false;$("go").textContent="Entrar"}
$("sh").onchange=function(){$("p").type=this.checked?"text":"password"};
$("f").addEventListener("submit",async function(ev){ev.preventDefault();$("e").hidden=true;$("go").disabled=true;$("go").textContent="Verificando…";
 try{await Acceso.entrar($("u").value,$("p").value)}catch(x){return falla(x&&x.name==="OperationError"?"Usuario o contraseña incorrectos.":"No se pudo verificar el acceso. Revise su conexión e intente otra vez.")}
 try{await cargar();$("p").value="";$("go").disabled=false;$("go").textContent="Entrar"}catch(x){falla("No se pudieron cargar los proyectos. Recargue la página e intente otra vez.")}});
$("salir").onclick=async function(){await Acceso.salir();location.reload()};
["q","fm","fp","fc"].forEach(function(i){$(i).addEventListener("input",function(){tope=40;
 if(i==="fm"){vista={t:"inicio"};var b=L.latLngBounds([]);Object.keys(Z).forEach(function(g){if($("fm").value&&Z[g].municipio===$("fm").value&&capas[g])b.extend(capas[g].getBounds())});mapa.fitBounds(b.isValid()?b:[[17.92,-67.28],[18.52,-65.24]],{padding:[20,20]})}
 pintar(true)})});
$("cont").addEventListener("click",function(e){var a=e.target.closest("[data-z],[data-inicio],.mas");if(!a)return;e.preventDefault();
 if(a.className==="mas"){tope+=60;return pintar()}
 if(a.dataset.z){var i=a.closest(".pr").dataset.i;verZona(a.dataset.z);var d=Array.from(document.querySelectorAll(".pr")).find(function(x){return x.dataset.i===i});if(d){d.open=true;d.scrollIntoView({block:"nearest"})}}
 else{vista={t:"inicio"};pintar(true)}$("cont").focus({preventScroll:true})});
function refrescar(){if(D&&!document.hidden)cargar().catch(function(){})}
setInterval(refrescar,3e5);document.addEventListener("visibilitychange",refrescar);
Acceso.recordar().then(function(ok){if(!ok)return gate();cargar().catch(async function(x){if(x&&x.name==="OperationError")await Acceso.salir();gate(x&&x.name==="OperationError"?"":"No se pudieron cargar los proyectos. Revise su conexión.")})});
})();
