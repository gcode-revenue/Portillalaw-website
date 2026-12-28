#!/usr/bin/env python3
"""Cifra la hoja de proyectos para el mapa: python3 -I actualizar.py hoja.xlsx
Usa solo clave-publica.pem: cifra, pero no puede leer lo ya publicado.
Salida: SIN CAMBIOS, ACTUALIZADO o ERROR (en ese caso no toca datos.json)."""
import sys,os,json,hashlib,base64,datetime,re
from openpyxl import load_workbook
from cryptography.hazmat.primitives import serialization as S,hashes
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
AQUI=os.path.dirname(os.path.abspath(__file__));SALIDA=os.path.join(AQUI,'datos.json')
def error(m):print('ERROR:',m);sys.exit(1)
def valor(v):
    if isinstance(v,datetime.datetime):return v.date().isoformat() if v.time()==datetime.time() else v.isoformat(' ','minutes')
    if isinstance(v,datetime.date):return v.isoformat()
    if isinstance(v,float) and v.is_integer():return int(v)
    return v.strip() if isinstance(v,str) else v
def tabla(wb,n,necesarias):
    if n not in wb.sheetnames:error(f'falta la pestaña "{n}"')
    it=wb[n].iter_rows(values_only=True);cab=[valor(c) for c in next(it,())]
    f=[c for c in necesarias if c not in cab]
    if f:error(f'en "{n}" faltan las columnas {f}')
    return [d for d in ({c:valor(v) for c,v in zip(cab,r) if c} for r in it) if any(v not in (None,'') for v in d.values())]
wb=load_workbook(sys.argv[1],data_only=True)
P=tabla(wb,'Proyectos',['Prioridad','Proyecto','Municipio','Zona (GEOID)','Caso OGPe'])
Z=tabla(wb,'Zonas 2027',['Municipio','Zona (GEOID)'])
C={str(r['Caso (año y número)']):r for r in tabla(wb,'Coordenadas',['Caso (año y número)','Latitud','Longitud'])}
P=[p for p in P if p.get('Proyecto')]
if not P:error('no hay proyectos')
if len(Z)<150:error(f'solo hay {len(Z)} zonas; se esperaban 178')
for p in P:
    p['Zona (GEOID)']=str(p['Zona (GEOID)'] or '')
    m=re.match(r'\d{4}-\d{6}',str(p.get('Caso OGPe') or ''));c=C.get(m.group()) if m else None
    if c and isinstance(c['Latitud'],(int,float)) and isinstance(c['Longitud'],(int,float)):p['_xy']=[c['Latitud'],c['Longitud']]
buenas={str(z['Zona (GEOID)']) for z in Z};fuera=[p['Proyecto'] for p in P if p['Zona (GEOID)'] not in buenas]
zonas=[{'geoid':str(z['Zona (GEOID)']),'municipio':z['Municipio'],'area':z.get('Área (km²)'),'enlace':z.get('Ver zona en el mapa')} for z in Z]
cuerpo={'proyectos':P,'zonas':zonas};huella=hashlib.sha256(json.dumps(cuerpo,ensure_ascii=False,sort_keys=True).encode()).hexdigest()
aviso=f' | sin zona válida: {fuera}' if fuera else ''
sin=[p['Proyecto'] for p in P if '_xy' not in p];aviso+=f' | sin coordenadas: {sin}' if sin else ''
if os.path.exists(SALIDA) and json.load(open(SALIDA))['huella']==huella:print(f'SIN CAMBIOS: {len(P)} proyectos{aviso}');sys.exit()
cuerpo['fecha']=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')
pub=S.load_pem_public_key(open(os.path.join(AQUI,'clave-publica.pem'),'rb').read())
e=ec.generate_private_key(ec.SECP256R1());sal,iv=os.urandom(16),os.urandom(12)
k=HKDF(hashes.SHA256(),32,sal,b'osp-datos').derive(e.exchange(ec.ECDH(),pub))
b=lambda x:base64.b64encode(x).decode()
d={'huella':huella,'efimera':b(e.public_key().public_bytes(S.Encoding.X962,S.PublicFormat.UncompressedPoint)),'sal':b(sal),'iv':b(iv),'datos':b(AESGCM(k).encrypt(iv,json.dumps(cuerpo,ensure_ascii=False).encode(),None))}
json.dump(d,open(SALIDA+'.tmp','w'));os.replace(SALIDA+'.tmp',SALIDA)
print(f'ACTUALIZADO: {len(P)} proyectos, {len(Z)} zonas{aviso}')
