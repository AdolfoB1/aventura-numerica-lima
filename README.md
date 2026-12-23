# Aventura Numérica Lima · My Math Adventure 🇵🇪

Aplicación web progresiva (PWA) gamificada para el aprendizaje de matemática en niños de **6 a 12 años (1.° a 6.° de Primaria)**, alineada a las **4 competencias del área de Matemática del CNEB (MINEDU Perú)** — con soporte completo **bilingüe Español (Perú) / Inglés**.

## Características del Piloto

- **Alineación curricular MINEDU CNEB (1.°–6.° grado · Ciclos III, IV y V):**
  1. *Resuelve problemas de cantidad:* valor posicional y ceros intermedios, canje visual en sumas/restas, Problemas Aritméticos Elementales Verbales (**PAEV**: Cambio, Combinación, Comparación, Igualación y Multiplicativos), sistema monetario peruano (**S/ Soles y céntimos** según Ley N.° 30381 / BCRP), fracciones, múltiplos y primos.
  2. *Resuelve problemas de regularidad, equivalencia y cambio:* patrones aditivos/multiplicativos, balanzas de equivalencia, proporcionalidad y ecuaciones.
  3. *Resuelve problemas de forma, movimiento y localización:* figuras 2D/3D, perímetros, áreas, ángulos y plano cartesiano.
  4. *Resuelve problemas de gestión de datos e incertidumbre:* pictogramas, gráficos de barras y líneas, moda/promedio y probabilidad.
- **Motores interactivos (enfoque Concreto → Pictórico → Simbólico):**
  1. **La Bodega / Compras en Soles (`bodega`):** Pagos exactos, vueltos, orden de precios y presupuesto con billetes y monedas peruanas.
  2. **Estación Base Diez (`base10`):** Bloques interactivos (UM, C, D, U), descomposición y canje visual.
  3. **Parque de las Leyendas (`paev`):** Historias PAEV contextualizadas en Lima con esquema de barras y construcción de ecuaciones.
  4. **La Cocina Limeña (`fractions_mental`):** Fracciones visuales, arreglos de multiplicación, reparto equitativo y cálculo mental.
  5. **Laboratorio de Regularidad (`matific_lab`):** Recta numérica, balanzas de equivalencia, clasificación en canastas y patrones.
  6. **Laboratorio de Geometría (`geometry_lab`):** Figuras 2D/3D, cuadrículas de perímetro/área, ángulos y coordenadas.
  7. **Laboratorio de Datos y Azar (`data_lab`):** Pictogramas, gráficos de barras/líneas y ruletas de probabilidad.
- **Bilingüe `ES | EN`:** Cambio instantáneo de idioma en toda la interfaz, problemas, pistas y lectura en voz alta (TTS).
- **Local-First Multi-Perfil (Hogar y Aula):** Sin cuentas en la nube ni solicitud de apellidos (minimización de datos orientada a la Ley N.° 29733 de Perú; ver aclaración en [`REFERENCES.md`](./REFERENCES.md)), funciona offline y permite múltiples estudiantes en el mismo dispositivo.
- **Panel de Evaluación (Padres / Docentes / Investigadores):** Protegido con candado parental, reporte de competencias con escala literal CNEB (`C / B / A / AD`, R.V.M. N.° 094-2020-MINEDU), seguimiento de ejes de dificultad UMC/ENLA, indicador formativo Pre-PISA y exportación consolidada en **CSV (Excel)** y **JSON**.
  - *Nota metodológica:* Los puntajes ponderados (`0–100`), etiquetas familiares, códigos internos (`mineduCode`), umbrales UMC y el índice Pre-PISA son **heurísticas internas del piloto**, no conversiones ni resultados oficiales del MINEDU ni de la OCDE.

## Bibliografía y Referencias Oficiales

Consulta el detalle completo de normas del MINEDU, BCRP, marco PISA (OCDE), Ley N.° 29733 y la separación explícita entre estándares oficiales y heurísticas internas en **[`REFERENCES.md`](./REFERENCES.md)**.

## Desarrollo local

```bash
npm install
npm run dev
```

## Pruebas y compilación

```bash
npm test
npm run build
```

## Despliegue en GitHub Pages

El repositorio incluye el workflow automático `.github/workflows/deploy.yml`:

1. Sube este proyecto a un repositorio en GitHub (rama `main`).
2. En GitHub, ve a **Settings → Pages → Build and deployment → Source** y selecciona **GitHub Actions**.
3. Cada `push` a `main` ejecutará automáticamente las pruebas unitarias, compilará el bundle estático con el `base` path correcto (`/<nombre-del-repo>/`) y publicará la PWA en `https://<tu-usuario>.github.io/<nombre-del-repo>/`.
