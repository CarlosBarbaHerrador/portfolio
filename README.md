# Portfolio personal

Web estática de presentación personal: portfolio, CV y una página por proyecto.
Sin build, sin frameworks: HTML, CSS y JavaScript vanilla servidos tal cual por nginx.

## Páginas

| Fichero | Contenido |
|---|---|
| `index.html` | Portada / portfolio |
| `cv.html` | Currículum |
| `cv.pdf` | Currículum en PDF, descargable |
| `proyecto-bot-dice.html` | Bot de estadísticas de tiradas |
| `proyecto-bot-polls.html` | Bot de encuestas semanales |
| `proyecto-bot-telegram.html` | Bot de recordatorios |
| `proyecto-devops.html` | Infraestructura casera |
| `proyecto-mapa.html` | Mapa interactivo |
| `proyecto-rpg.html` | Herramientas de campaña |
| `proyecto-servidor.html` | El servidor |

Comparten `styles.css`, `script.js` y `favicon.png`.

## Estructura

```
.
├── index.html, cv.html, cv.pdf, proyecto-*.html
├── 404.html               # página de error personalizada
├── styles.css
├── script.js
├── favicon.png            # 512x512, emblemático
├── og-image.png           # 1200x630 para Open Graph / Twitter
├── nginx.conf             # gzip, caché, cabeceras, 404 y 301 /index.html
├── ce6eecaf2e564f7abc0508542b1ea766.txt  # clave IndexNow (Bing/Yandex)
├── robots.txt
├── sitemap.xml
├── Dockerfile
└── .dockerignore
```

## Ejecutar en local

```bash
python3 -m http.server 8080
# o
docker build -t portfolio . && docker run --rm -p 8080:80 portfolio
```

## Despliegue

Imagen `nginx:alpine` con los ficheros copiados y `nginx.conf` como configuración del
servidor. Detrás de Caddy, que termina el TLS. Al añadir una página nueva hay que incluir
en el `<head>`:

```html
<link rel="icon" type="image/png" href="favicon.png">
```

## SEO

- Nombre completo (`Carlos Barba Herrador`) en `<title>`, H1, metadatos y JSON-LD.
- `canonical`, Open Graph y Twitter Card con `og-image.png` en todas las páginas.
- Schema.org: `Person`, `WebSite`, `ProfilePage`, `TechArticle` y `BreadcrumbList`.
- `sitemap.xml` y `robots.txt`; `/index.html` redirige 301 a `/`.
- gzip, caché de estáticos y cabeceras de seguridad en `nginx.conf`.
- IndexNow: la clave está en el fichero `.txt`; al publicar cambios se puede avisar a
  Bing/Yandex con `https://api.indexnow.org/indexnow`.
- Pendiente: verificar el dominio en Google Search Console y subir el sitemap.
- `cv.pdf` es el PDF oficial descargable; `cv.html` debe mantenerse sincronizado con él.
