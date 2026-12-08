# Aventura Numérica Lima · Lima Math Adventure 🇵🇪

Aplicación web progresiva (PWA) gamificada para el aprendizaje de aritmética en niños de **7 a 10 años (2.° a 5.° de Primaria)**, alineada a la currícula del **MINEDU (Perú)** — competencia *"Resuelve problemas de cantidad"* — con soporte completo **bilingüe Español (Perú) / Inglés**.

## Características del Piloto

- **Alineación curricular MINEDU (2.°–5.° grado):** Valor posicional y ceros intermedios, canje visual en sumas/restas, problemas verbales **PAEV** (Cambio, Combinación, Comparación, Igualación y Multiplicativos), sistema monetario peruano (**S/ Soles y céntimos**), fracciones visuales, múltiplos y números primos.
- **4 motores interactivos (Concreto → Pictórico → Simbólico):**
  1. **La Bodega del Barrio:** Compras y vuelto exacto con monedas y billetes peruanos.
  2. **Estación Base Diez:** Bloques interactivos (UM, C, D, U) con canje físico animado.
  3. **Parque de las Leyendas:** Historias PAEV contextualizadas en Lima con esquema de barras visual.
  4. **La Cocina Limeña:** Fracciones interactivas (4.°–5.°), arreglos visuales y cálculo mental (2.°–3.°).
- **Bilingüe `ES | EN`:** Cambio instantáneo de idioma en toda la interfaz, problemas, pistas y lectura en voz alta (TTS).
- **Local-First Multi-Perfil (Hogar y Aula):** Sin cuentas ni datos personales (cumple Ley N.° 29733 de Perú), funciona offline y permite múltiples estudiantes en el mismo dispositivo.
- **Panel de Evaluación (Padres / Docentes / Investigadores):** Protegido con candado parental, diagnóstico automático de brechas UMC/ENLA y exportación consolidada en **CSV (Excel)** y **JSON**.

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
