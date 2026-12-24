# Portilla Law Firm — portillalaw.com

Sitio web del Programa de Aprendizaje Registrado (WIOA / Conexión Laboral) para patronos en Puerto Rico.

HTML estático, sin build. Todo el sitio está en `index.html`.

## Formularios

Los formularios de evaluación y de charlas abren la aplicación de correo del visitante con un mensaje listo para `gcalderin@portillalaw.com` (no necesita servidor).

## Hosting (GitHub Pages)

1. **Settings → Pages** → Source: *Deploy from a branch*, rama `main`, carpeta `/ (root)`.
2. El archivo `CNAME` asigna el dominio `portillalaw.com`.
3. En el registrador del dominio, añadir (sin tocar los registros MX del correo):
   - Registros `A` para `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - Registro `CNAME` para `www` → `gcode-revenue.github.io`
4. Cuando el DNS resuelva, activar **Enforce HTTPS** en Settings → Pages.

## OpportunitySearch PR (`plataformas/opportunitysearch/`)

Mapa de las zonas de oportunidad 2027 con los proyectos de la hoja "Zonas de Oportunidad PR 2027: proyectos y desarrolladores".

- `datos.json` va cifrado. Se abre con una llave privada que está en `acceso.json`, protegida por la contraseña.
- Para actualizar: exportar la hoja como `.xlsx` (fuera del repositorio), correr `python3 -I plataformas/opportunitysearch/actualizar.py hoja.xlsx` y publicar solo `datos.json`. No hace falta la contraseña.
- Nunca subir la hoja ni la contraseña: este repositorio es público.
- La ubicación de cada proyecto sale de la pestaña "Coordenadas" de la hoja, por año y número de caso.
