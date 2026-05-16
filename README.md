# Formulario de Reserva — Castillos El Lobito

Página web estática (un solo formulario) que recoge los datos de una reserva
de castillos hinchables y, al confirmar, abre WhatsApp con un mensaje ya
redactado dirigido a la empresa. El mensaje incluye un enlace para añadir el
evento a Google Calendar con un solo toque.

**Sin backend, sin base de datos, sin cookies, sin frameworks.** Solo HTML, CSS
y JavaScript. Pensado para alojarse gratis en GitHub Pages.

---

## 📂 Estructura del proyecto

```
/
├── index.html      → Página principal con el formulario de reserva
├── terminos.html   → Términos y Condiciones de Alquiler (RGPD incluido)
├── css/
│   └── styles.css  → Todos los estilos
├── js/
│   └── app.js      → Validación, mensaje de WhatsApp y enlace de Calendar
├── assets/
│   ├── logo-principal.png  → Logo de la cabecera
│   ├── logo-wa.png         → Logo del pie de página
│   ├── galeria-1.jpg … galeria-4.jpg  → Fotos de la galería
│   └── TerminosCondiciones_ElLobito.docx  → Documento legal original (copia)
├── README.md
└── .gitignore
```

> Los Términos y Condiciones se publican como página web (`terminos.html`),
> no como PDF: así se ven perfectos en el móvil y no hay que mantener dos
> versiones del documento.

---

## 🚀 Cómo desplegarlo en GitHub Pages

### Opción A — Desde la web de GitHub (sin instalar nada)

1. Entra en [github.com](https://github.com) e inicia sesión (o crea una
   cuenta gratuita).
2. Pulsa **New repository**. Ponle un nombre, por ejemplo `reservas`.
   Marca **Public** y crea el repositorio.
3. En la página del repositorio nuevo, pulsa **uploading an existing file**.
4. Arrastra **todos los archivos y carpetas** de este proyecto
   (`index.html`, `terminos.html`, las carpetas `css`, `js`, `assets`…).
5. Pulsa **Commit changes**.
6. Ve a **Settings** → **Pages**.
7. En **Source**, elige la rama `main` y la carpeta `/ (root)`. Pulsa **Save**.
8. Espera 1-2 minutos. GitHub mostrará la URL pública, del tipo:
   `https://TU-USUARIO.github.io/reservas/`

### Opción B — Con Git desde el ordenador

```bash
git init
git add .
git commit -m "Formulario de reserva Castillos El Lobito"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/reservas.git
git push -u origin main
```

Después activa GitHub Pages como en los pasos 6-8 de la Opción A.

El enlace que se le pasa al cliente por WhatsApp será esa URL
(`https://TU-USUARIO.github.io/reservas/`).

---

## 🧪 Cómo probarlo en tu ordenador

- **Lo más rápido:** abre `index.html` haciendo doble clic. Funciona casi
  todo, aunque algunos navegadores limitan acciones al abrir archivos locales.
- **Recomendado (servidor local):** abre una terminal en la carpeta del
  proyecto y ejecuta:

  ```bash
  python -m http.server 8000
  ```

  Luego abre `http://localhost:8000` en el navegador. Para móvil real, usa las
  herramientas de desarrollador del navegador en modo responsive.

---

## 🔧 Cómo mantener y modificar el proyecto

### Cambiar el número de WhatsApp de la empresa
Edita **`js/app.js`**, al principio del archivo, en el bloque `CONFIG`:

```js
const CONFIG = {
  whatsappNumero: '34692963695',  // ← 34 (España) + número, sin "+" ni espacios
  horaMaximaFin: '20:00'
};
```

### Cambiar la hora máxima de recogida
En el mismo bloque `CONFIG`, modifica `horaMaximaFin`. Recuerda actualizar
también el texto informativo en `index.html` si lo cambias.

### Actualizar los Términos y Condiciones
Edita el texto directamente en **`terminos.html`**. Si quieres conservar el
documento original de Word como referencia, está en
`assets/TerminosCondiciones_ElLobito.docx`.

### Añadir, quitar o cambiar campos del formulario
1. En **`index.html`**: añade o edita el bloque `.field` correspondiente
   (etiqueta, input y `<span class="field__error">`).
2. En **`js/app.js`**:
   - Si es un campo de texto/select/textarea, añádelo a la lista `CAMPOS`
     con su función de validación.
   - Si es un grupo de opciones (radio), añade su `name` a la lista `RADIOS`.
   - Inclúyelo en `obtenerDatos()` y, si debe aparecer en el mensaje, en
     `generarMensajeWhatsApp()` y/o `generarEnlaceCalendar()`.

### Cambiar colores o estilos
Todos los colores de marca están como variables CSS al principio de
**`css/styles.css`** (bloque `:root`). Cambiar un color ahí lo cambia en
toda la página.

### Cambiar los logos
Sustituye los archivos `assets/logo-principal.png` (cabecera) y
`assets/logo-wa.png` (pie) manteniendo los mismos nombres.

### Cambiar las fotos de la galería
La galería usa cuatro fotos: `assets/galeria-1.jpg` … `galeria-4.jpg`.
Para cambiarlas, sustituye esos archivos manteniendo los mismos nombres.
Recomendación: usa fotos horizontales y ligeras (máx. ~900 px de ancho y
unos 150 KB cada una) para que la página cargue rápido en el móvil. Se
recortan automáticamente a formato 4:3, así que cualquier proporción vale.

---

## ✅ Cómo funciona, de un vistazo

1. El cliente rellena el formulario en su móvil y acepta los Términos.
2. Al pulsar **Confirmar reserva**, se valida todo y se abre WhatsApp con un
   mensaje estructurado listo para enviar al `692 96 36 95`.
3. El cliente solo pulsa **Enviar** en WhatsApp.
4. La empresa recibe el mensaje y, al final, un enlace **Añadir al calendario**
   que abre Google Calendar con el evento pre-rellenado. Solo hay que pulsar
   **Guardar**.

No se almacena ningún dato: la información viaja directamente del formulario
al WhatsApp del cliente. No hay servidor, cookies ni seguimiento.
