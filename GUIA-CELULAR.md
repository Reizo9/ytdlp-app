# 📱 Guía para Subir a GitHub y Render desde tu Celular

## 🎯 Resumen del Proceso

1. **Descargar** el proyecto
2. **Crear cuenta** en GitHub (si no tienes)
3. **Subir** el proyecto a GitHub
4. **Crear cuenta** en Render (con GitHub)
5. **Desplegar** automáticamente desde GitHub

---

## 📥 PASO 1: Descargar el Proyecto

El archivo `ytdlp-app.tar.gz` contiene todo el proyecto. Guárdalo en tu celular.

---

## 🔐 PASO 2: Crear Cuenta en GitHub

1. Abre tu navegador y ve a **github.com**
2. Toca **"Sign up"** (Registrarse)
3. Ingresa tu email, crea contraseña y elige nombre de usuario
4. Verifica tu email
5. Completa el captcha
6. Selecciona plan **"Free"** (Gratuito)

---

## 📤 PASO 3: Subir el Proyecto a GitHub

### Opción A: Desde la App de GitHub (Más fácil)

1. **Descarga** la app "GitHub" desde Play Store/App Store
2. **Inicia sesión** con tu cuenta
3. Toca el **+** (más) abajo a la derecha
4. Selecciona **"New repository"**
5. Nombre: `youtube-audio-downloader`
6. Descripción: `Descargador de audio de YouTube en alta calidad`
7. Selecciona **"Public"** (Público)
8. Toca **"Create repository"**

### Subir archivos (desde el navegador):

1. Ve a tu repositorio en **github.com**
2. Toca **"Add file"** → **"Upload files"**
3. Toca **"choose your files"**
4. Selecciona todos los archivos del proyecto:
   - `backend/` (carpeta)
   - `frontend/` (carpeta)
   - `render.yaml`
   - `README.md`
   - `.gitignore`
   - `start.sh`
5. Escribe mensaje: "Initial commit"
6. Toca **"Commit changes"**

> 💡 **Tip**: Si no puedes subir carpetas desde el celular, usa el navegador en modo escritorio (desktop site).

---

## 🚀 PASO 4: Crear Cuenta en Render

1. Ve a **render.com** en tu navegador
2. Toca **"Get Started for Free"**
3. Selecciona **"Sign up with GitHub"**
4. Autoriza a Render para acceder a tu GitHub
5. Completa tu información

---

## 🎬 PASO 5: Desplegar en Render

1. En el dashboard de Render, toca **"New +"**
2. Selecciona **"Web Service"**
3. Busca tu repositorio: `youtube-audio-downloader`
4. Toca **"Connect"**

### Configuración:

| Campo | Valor |
|-------|-------|
| **Name** | youtube-audio-downloader |
| **Region** | Oregon (US West) |
| **Branch** | main |
| **Runtime** | Python 3 |
| **Build Command** | `pip install -r backend/requirements.txt` |
| **Start Command** | `cd backend && gunicorn app:app --bind 0.0.0.0:$PORT` |
| **Plan** | Free |

5. Toca **"Create Web Service"**
6. Espera a que termine el despliegue (3-5 minutos)

---

## ✅ PASO 6: Verificar el Despliegue

1. Render te dará una URL como:
   `https://youtube-audio-downloader-xxx.onrender.com`

2. Ábrela en tu navegador

3. ¡La app debería funcionar!

---

## 🔄 Actualizaciones Futuras

Cuando quieras actualizar el código:

1. Edita los archivos en GitHub (desde el navegador)
2. Render se actualiza **automáticamente**
3. O usa la app GitHub para hacer cambios

---

## 🛠️ Solución de Problemas

### Error: "Build failed"
- Verifica que `requirements.txt` esté en `backend/`
- Revisa que `render.yaml` esté en la raíz

### Error: "No module named gunicorn"
- Asegúrate de que `gunicorn==21.2.0` esté en `requirements.txt`

### Error: "Cannot find app"
- Verifica que `app.py` esté en `backend/`

---

## 📋 Checklist Pre-Despliegue

Antes de subir a GitHub, asegúrate de tener:

- [ ] `backend/app.py` - Código del servidor
- [ ] `backend/requirements.txt` - Con gunicorn incluido
- [ ] `frontend/index.html` - Página principal
- [ ] `frontend/css/style.css` - Estilos
- [ ] `frontend/js/app.js` - JavaScript
- [ ] `render.yaml` - Configuración de Render
- [ ] `.gitignore` - Archivos a ignorar
- [ ] `README.md` - Documentación

---

## 🎉 ¡Listo!

Tu app estará online en minutos. Comparte la URL con tus amigos.

---

## 💡 Consejos para Celular

1. **Usa Chrome** en modo escritorio para mejor experiencia
2. **Guarda contraseñas** en el gestor del navegador
3. **Activa notificaciones** de GitHub para ver cambios
4. **Usa la app GitHub** para revisar código rápidamente

---

## 📞 Soporte

Si tienes problemas:
- Revisa los logs en Render (pestaña "Logs")
- Verifica que todos los archivos estén subidos
- Asegúrate de que las rutas sean correctas
