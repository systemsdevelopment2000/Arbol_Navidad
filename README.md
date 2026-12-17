# Árbol de Navidad

Abre `index.html` en un navegador moderno. La escena se construye en unos 14 segundos con JavaScript y Canvas, sin dependencias ni archivos de video. Usa Reiniciar para volver al principio. Arrastra el árbol para girarlo y usa el botón superior para pausar o reanudar. Si el sistema solicita movimiento reducido, la escena empieza completa y en pausa.

![Vista de la escena final](arbol.png)

Para servirlo desde Windows, ejecuta `py -m http.server 3000 --bind 127.0.0.1` en la carpeta del proyecto y abre http://127.0.0.1:3000/.

## Pruebas

GitHub Actions comprueba la sintaxis y prueba la secuencia, el giro y la reproducción en dos tamaños de pantalla. Para repetir las pruebas desde la raíz con Node.js, Python y Chrome o Chromium en el PATH:

```sh
node --check modelo.js
node --check arbol.js
python -m pip install playwright==1.56.0
python tests/test_arbol.py
```
