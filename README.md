# Mi cuaderno de la asamblea 2026-2027 (PWA)

App web instalable (PWA) con el diseño del cuaderno **«El que confía en Jehová es feliz»**.
Funciona en teléfono y tablet, también **sin internet**, y guarda todo lo que escribes en tu dispositivo.

## Qué incluye
- Todos los campos son editables: nombre, fecha, lugar, puntos que escuché (con botón para **añadir líneas**), título de La Atalaya y meta.
- Todas las casillas (✓) funcionan y se guardan. Arriba se ve el avance (ej. 5/23).
- Los 20 círculos de la hoja 5 se colorean al tocarlos.
- Hoja 9 con lienzo para **dibujar** (colores, grosor, borrador, deshacer).
- Menú ⋮ con: ir a una hoja, **editar los textos del programa**, imprimir/PDF, copia de seguridad y restaurar.
- El texto siempre baja a la siguiente línea; nunca se extiende hacia la derecha.

## Archivos (todos deben subirse, con sus carpetas)
```
index.html            ← la app
style.css
app.js
sw.js                 ← permite usarla sin internet
manifest.webmanifest  ← datos de instalación
favicon.ico
.nojekyll             ← (opcional) archivo vacío
icons/   (iconos de la app)
fonts/   (letra Poppins)
img/     (imágenes del cuaderno)
```

---

## Paso a paso: publicar en GitHub Pages (gratis)

### 1. Crear la cuenta
1. Entra a **https://github.com** y pulsa **Sign up**.
2. Crea tu cuenta y confirma el correo.

### 2. Crear el repositorio
1. Arriba a la derecha pulsa **+** → **New repository**.
2. **Repository name:** escribe `cuaderno-asamblea` (sin espacios ni acentos).
3. Déjalo en **Public**.
4. Marca **Add a README file** (así se crea más fácil) y pulsa **Create repository**.

### 3. Subir los archivos (desde una computadora)
1. Descomprime el ZIP que recibiste. Entra a la carpeta hasta ver `index.html`.
2. En tu repositorio pulsa **Add file** → **Upload files**.
3. **Selecciona TODO el contenido** de la carpeta (`index.html`, `style.css`, `app.js`, `sw.js`, `manifest.webmanifest`, `favicon.ico`, y las carpetas `icons`, `fonts`, `img`) y **arrástralo** a la ventana de GitHub.
   - Sube el *contenido*, no la carpeta contenedora: `index.html` debe quedar en la raíz del repositorio.
   - Si GitHub avisa que el README ya existe, no hay problema.
4. Espera a que termine la carga (barra verde).
5. Abajo, en **Commit changes**, pulsa el botón verde **Commit changes**.
6. Comprueba que en la lista del repositorio se vean `index.html`, `sw.js`, etc. y las carpetas `icons`, `fonts` e `img` con archivos dentro.

> Desde el celular, GitHub no deja subir carpetas fácilmente. Usa una computadora, o la app **GitHub Desktop**.

### 4. Activar GitHub Pages
1. En tu repositorio ve a **Settings** (Configuración).
2. En el menú izquierdo pulsa **Pages**.
3. En **Build and deployment → Source** elige **Deploy from a branch**.
4. En **Branch** elige **main** y la carpeta **/ (root)**. Pulsa **Save**.
5. Espera 1 o 2 minutos y recarga la página: aparecerá un cuadro con tu dirección:
   `https://TU-USUARIO.github.io/cuaderno-asamblea/`

### 5. Instalarla en el teléfono o tablet
- **Android (Chrome):** abre tu dirección → menú ⋮ → **Instalar app** (o **Añadir a pantalla de inicio**).
- **iPhone / iPad (Safari):** abre tu dirección → botón **Compartir** → **Añadir a pantalla de inicio** → **Añadir**.
- **Computadora (Chrome/Edge):** icono de instalar a la derecha de la barra de direcciones.

Abre la app una vez con internet; después funciona sin conexión.

---

## Alternativa con Git (opcional)
```bash
cd carpeta-del-proyecto
git init
git add .
git commit -m "Mi cuaderno de la asamblea"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/cuaderno-asamblea.git
git push -u origin main
```
Luego activa Pages como en el paso 4.

## Cómo actualizar la app después
1. En GitHub abre el archivo que quieras cambiar → icono del lápiz ✏️ → edita → **Commit changes**.
   (O vuelve a usar **Add file → Upload files** con los archivos nuevos; reemplazan a los anteriores.)
2. **Importante:** abre `sw.js` y cambia `const VERSION = 'v1.0.0';` por `'v1.0.1'`, `'v1.0.2'`… para que los teléfonos descarguen la nueva versión.

## Preguntas frecuentes
- **¿Dónde se guardan mis notas?** Solo en tu dispositivo (no se suben a ningún servidor). Si borras los datos del navegador se pierden: usa **Menú → Guardar copia de seguridad** de vez en cuando.
- **¿Se sincronizan entre mi teléfono y mi tablet?** No. Para pasar tus notas: guarda la copia en un dispositivo y cárgala en el otro (**Menú → Cargar copia de seguridad**).
- **¿Cómo cambio un título, hora o texto bíblico?** Menú ⋮ → **Editar textos del programa**, toca el texto y escribe.
- **No me aparece «Instalar».** Debes abrirla desde la dirección `https://…github.io/…` (no desde un archivo local) y usar Chrome (Android) o Safari (iPhone).
