# Landing page — Proyectos horizontales

Estructura inicial editable para una inmobiliaria de terrenos y proyectos horizontales.

## Abrir en Visual Studio Code

1. Descomprime el ZIP.
2. Abre Visual Studio Code.
3. Selecciona Archivo > Abrir carpeta y elige `landing-proyectos-horizontales`.
4. Abre `index.html`. Puedes abrirlo directamente en un navegador o utilizar la extensión Live Server si ya está instalada (clic derecho en `index.html` > Open with Live Server).

No necesitas instalar Node.js, npm ni otras dependencias para esta versión.

## Estructura

```
landing-proyectos-horizontales/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── main.js
├── assets/
│   ├── img/
│   └── icons/
└── README.md
```

- **index.html**: cabecera, Inicio, Nosotros, Equipo, Terrenos, Refiere y gana, Contáctanos y pie de página.
- **css/styles.css**: distribución responsive, colores y tipografía provisionales. Las variables principales están en :root.
- **js/main.js**: menú móvil, selección automática del interés desde los botones y validación básica del formulario de demostración.
- **assets/img/**: incorpora aquí el logo, renders, imágenes aéreas, planos, equipo y fotos.
- **assets/icons/**: incorpora aquí los iconos oficiales.

## Próxima etapa

Personalizar logo, paleta, tipografía, textos, imágenes, fichas de terrenos, programa de referidos y datos reales de contacto. Sustituir los espacios de imagen por elementos img con sus rutas relativas y textos alternativos.

El formulario solo valida campos en el navegador. No guarda ni envía datos. Antes de publicar, conectarlo a un servicio de formularios, CRM o canal de contacto autorizado y añadir el aviso de privacidad apropiado. Los datos de proyectos, equipo, empresa y condiciones del programa deben reemplazarse por información aprobada por el cliente.
