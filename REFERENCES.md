# Referencias y Fuentes Oficiales · Aventura Numérica Lima

Este documento consolida las fuentes curriculares, pedagógicas, normativas y técnicas en las que se apoya el piloto **Aventura Numérica Lima / My Math Adventure**, y distingue explícitamente entre **estándares oficiales** y **heurísticas internas del proyecto**.

---

## 1. Marco Curricular y de Evaluación (MINEDU – Perú)

1. **Currículo Nacional de la Educación Básica (CNEB)**
   - **Entidad:** Ministerio de Educación del Perú (MINEDU).
   - **Norma de aprobación:** Resolución Ministerial N.° 281-2016-MINEDU.
   - **Uso en el proyecto:** Estructura general del área de Matemática en Educación Primaria (4 competencias oficiales) y enfoque formativo de evaluación por niveles de logro (`AD`, `A`, `B`, `C`).

2. **Programa Curricular de Educación Primaria**
   - **Entidad:** Ministerio de Educación del Perú (MINEDU).
   - **Normas:** Aprobado por Resolución Ministerial N.° 649-2016-MINEDU y modificado por Resolución Ministerial N.° 159-2017-MINEDU.
   - **Uso en el proyecto:**
     - Organización de Primaria por ciclos: **Ciclo III** (1.° y 2.° grado), **Ciclo IV** (3.° y 4.° grado) y **Ciclo V** (5.° y 6.° grado).
     - Las **4 competencias del área de Matemática** y las **4 capacidades específicas de cada competencia**:
       - *Resuelve problemas de cantidad:* Traduce cantidades a expresiones numéricas; Comunica su comprensión sobre los números y las operaciones; Usa estrategias y procedimientos de estimación y cálculo; Argumenta afirmaciones sobre las relaciones numéricas y las operaciones.
       - *Resuelve problemas de regularidad, equivalencia y cambio:* Traduce datos y condiciones a expresiones algebraicas y gráficas; Comunica su comprensión sobre las relaciones algebraicas; Usa estrategias y procedimientos para encontrar equivalencias y reglas generales; Argumenta afirmaciones sobre relaciones de cambio y equivalencia.
       - *Resuelve problemas de forma, movimiento y localización:* Modela objetos con formas geométricas y sus transformaciones; Comunica su comprensión sobre las formas y relaciones geométricas; Usa estrategias y procedimientos para orientarse en el espacio; Argumenta afirmaciones sobre relaciones geométricas.
       - *Resuelve problemas de gestión de datos e incertidumbre:* Representa datos con gráficos y medidas estadísticas o probabilísticas; Comunica su comprensión de los conceptos estadísticos y probabilísticos; Usa estrategias y procedimientos para recopilar y procesar datos; Sustenta conclusiones o decisiones con base en la información obtenida.

3. **Norma que regula la Evaluación de las Competencias de los Estudiantes de Educación Básica**
   - **Entidad:** Ministerio de Educación del Perú (MINEDU).
   - **Norma:** Resolución Viceministerial N.° 094-2020-MINEDU.
   - **Uso en el proyecto:** Referencia para la escala literal oficial de calificación en Educación Básica Regular (`AD` Logro destacado, `A` Logro esperado, `B` En proceso, `C` En inicio).

4. **UMC y ENLA (Evaluación Nacional de Logros de Aprendizaje)**
   - **Entidad:** Oficina de Medición de la Calidad de los Aprendizajes (UMC) – MINEDU Perú (`umc.minedu.gob.pe`).
   - **Uso en el proyecto:** Los informes pedagógicos y orientaciones de la UMC reportan dificultades frecuentes en Educación Primaria en **valor posicional** (incluidos ceros intermedios), **canje** en adición y sustracción, **Problemas Aritméticos Elementales Verbales (PAEV)** y **fracciones**. El proyecto utiliza estas cuatro áreas como ejes temáticos de práctica y seguimiento diagnóstico.

---

## 2. Marcos Pedagógicos y Referentes Internacionales

5. **Problemas Aritméticos Elementales Verbales (PAEV)**
   - **Referencia:** Lineamientos didácticos del MINEDU Perú para Educación Primaria.
   - **Uso en el proyecto:** Clasificación de problemas verbales de estructura aditiva en **Cambio**, **Combinación**, **Comparación** e **Igualación** (y problemas multiplicativos en grados superiores), modelados con esquemas de barras para evitar la resolución mecánica por palabras clave.

6. **Enfoque Concreto → Pictórico → Simbólico (CPA)**
   - **Referencia:** Enfoque CPA del Método Singapur, fundamentado en los tres modos de representación del desarrollo cognitivo propuestos por **Jerome Bruner** (enactivo, icónico y simbólico).
   - **Uso en el proyecto:** Progresión interactiva desde manipulables visuales (bloques Base Diez, monedas, balanzas, arreglos) hacia esquemas gráficos y expresiones simbólicas.

7. **Marco de Evaluación de Matemática PISA (OCDE)**
   - **Entidad:** Organización para la Cooperación y el Desarrollo Económicos (OCDE / OECD).
   - **Uso en el proyecto:** Equivalencia conceptual entre las 4 competencias del CNEB y las 4 categorías de contenido matemático de PISA (*Quantity*, *Change and Relationships*, *Space and Shape*, *Uncertainty and Data*), así como los procesos matemáticos (*formular*, *emplear*, *interpretar/evaluar*).
   - **Aclaración:** PISA evalúa estudiantes de 15 años, no de Educación Primaria. Su uso en este proyecto es estrictamente una referencia de alineación conceptual y de seguimiento formativo temprano.

---

## 3. Marco Legal y Monetario (Perú)

8. **Ley N.° 29733 – Ley de Protección de Datos Personales (Perú)**
   - **Entidad:** Congreso de la República del Perú / Autoridad Nacional de Protección de Datos Personales (MINJUSDH).
   - **Uso en el proyecto:** Principio de minimización de datos (*local-first*, sin cuentas en la nube ni solicitud de apellidos).
   - **Aclaración:** La arquitectura local reduce la exposición de datos personales, pero no constituye una certificación legal automática; si una institución educativa exporta archivos CSV/JSON desde el Panel de Evaluación y los vincula a menores identificables, el responsable del tratamiento debe aplicar las disposiciones vigentes de la Ley N.° 29733.

9. **Sistema Monetario Peruano – Sol (`S/`)**
   - **Normas:** Ley N.° 30381 (vigente desde el 15 de diciembre de 2015, que oficializó el nombre **Sol** y el símbolo **`S/`** sin punto) y Circular N.° 047-2015-BCRP del Banco Central de Reserva del Perú (`bcrp.gob.pe`).
   - **Uso en el proyecto:** Denominaciones reales de curso legal utilizadas en los retos monetarios (billetes de S/ 10, S/ 20, S/ 50 y monedas de S/ 5, S/ 2, S/ 1, 50 céntimos, 20 céntimos y 10 céntimos; se omiten S/ 100 y S/ 200 por alcance didáctico).

---

## 4. Separación explícita: Estándares oficiales vs. Heurísticas del piloto

Para evitar confusiones entre normativa oficial y diseño propio de la aplicación:

| Elemento | ¿Es oficial? | Naturaleza |
| :--- | :--- | :--- |
| 4 competencias de Matemática, capacidades por competencia y Ciclos III–V | **Sí** | CNEB / Programa Curricular de Educación Primaria (MINEDU) |
| Escala literal `AD`, `A`, `B`, `C` | **Sí** | CNEB / R.V.M. N.° 094-2020-MINEDU |
| 4 categorías de contenido matemático de PISA | **Sí** | Marco de Matemática PISA (OCDE) |
| Símbolo `S/` y denominaciones de monedas/billetes | **Sí** | Ley N.° 30381 y BCRP |
| Conversión de puntaje ponderado `0–100` (`AD ≥ 88`, `A ≥ 72`, `B ≥ 48`, `C < 48`) y pesos por dificultad | **No** | Heurística interna del piloto (`src/curriculum/competency.ts`) |
| Etiquetas familiares (*Inicial / Básico / Intermedio / Avanzado*) | **No** | Mapeo divulgativo propio del piloto |
| Códigos `mineduCode` (ej. `C3-2G-VP`, `C4-4G-FRAC`) | **No** | Identificadores internos de ítems del piloto (`src/curriculum/generators.ts`) |
| Índice de preparación Pre-PISA y umbrales de alerta UMC | **No** | Indicadores internos del piloto (`src/curriculum/pisaReadiness.ts`, `src/storage/store.ts`) |

---

## 5. Recursos externos

- **Google Fonts:** Tipografías `Fredoka` y `Nunito` cargadas desde `fonts.googleapis.com` en `index.html`.
