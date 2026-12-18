# Árbol de Navidad

[Ver la animación en GitHub Pages](https://systemsdevelopment2000.github.io/Arbol_Navidad/)

Abre `index.html` en un navegador moderno. El árbol ASCII 3D se forma en unos 14 segundos y gira una vuelta por minuto. Le siguen la galleta de jengibre, San Nicolás y los renos. Luego se forma «Feliz Navidad» en ASCII 3D. La cuenta regresiva del 5 al 1 sobre la ciudad cierra la secuencia con fuegos artificiales para recibir 2027. Cada escena se desvanece a negro y la secuencia vuelve al árbol.

Los tres personajes se forman por etapas durante unos siete segundos sobre la misma base de nieve del árbol. Arrastra el árbol, los personajes o el mensaje para girarlos en 3D. Los botones permiten reiniciar, pasar a la siguiente escena y pausar o reanudar. Si el sistema solicita movimiento reducido, se muestra el árbol completo en pausa. En pausa puedes avanzar de escena sin activar el movimiento.

Pulsa **Espacio** o el botón de las dos flechas para repetir la escena actual. El botón dorado indica que está fija. Pulsa de nuevo para continuar con todas las escenas desde ese punto. Reiniciar y Siguiente escena también desactivan la repetición.

El botón de las cuatro esquinas activa la **pantalla completa** en navegadores compatibles. Para salir, vuelve a pulsarlo o usa **Esc**.

Pulsa la nota musical para escuchar «Cascabeles» y «Noche de paz» en bucle con sonido de campanas. El botón se ilumina en dorado mientras suena. La música empieza apagada y es independiente de la animación.

Este proyecto es independiente. El navegador dibuja las escenas con Canvas y sintetiza la música con Web Audio, sin servicios externos ni archivos multimedia.

![Vista del árbol](arbol.png)

Para servirlo desde Windows, ejecuta `py -m http.server 3000 --bind 127.0.0.1` en la carpeta del proyecto y abre http://127.0.0.1:3000/.

## Pruebas

GitHub Actions comprueba la sintaxis y prueba la secuencia, el giro y la reproducción en dos tamaños de pantalla. Después de validarlos en `main`, el flujo publica el HTML y los scripts en GitHub Pages. Para repetir las pruebas desde la raíz con Node.js, Python y Chrome o Chromium en el PATH:

```sh
node --check personajes.js
node --check escenas.js
node --check modelo.js
node --check arbol.js
node --check musica.js
python -m pip install playwright==1.56.0
python tests/test_arbol.py
```
