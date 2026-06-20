# ESTADO DEL PROYECTO — ILUMIRA (para continuar en chat nuevo)

## Qué es
App **React** (un solo archivo `src/App.jsx`, ~2.500 líneas) para inspección y medición de
iluminación interior bajo **RETILAP**, del organismo **ASIK** (inspector: Reinaldo Vides).
Usa **jsPDF + JSZip** (cargados en tiempo de ejecución desde cdnjs). Corre 100% en el navegador (PWA, sin servidor).

## Reglas importantes para el asistente
- **Responder en español.**
- Solo se construye la rama **RETILAP 2010**. El flujo **2024 NO se toca**.
- El asistente **NO puede ejecutar la app** en su entorno (sin internet en bash; no corre jsPDF).
  Las "previas" en PDF que genera son **muestras con reportlab** que imitan el layout, NO el PDF real.
  El usuario prueba la app desplegándola (npm install + npm run dev, o Vercel/Netlify).
- **jsPDF NO soporta** estos caracteres (salen como basura): ≥ ≤ – (en-dash) ✓ ✗ ● ○ ★ → ☑.
  Usar en su lugar: >=, <=, guion normal, "X", "CUMPLE/NO CUMPLE", texto.
  **SÍ soporta**: acentos latinos (í,ó,ñ,á), · (middle dot), × , ², — (em-dash, confirmado OK).
- Antes de empaquetar: validar balance de paréntesis/llaves/corchetes y fragmentos JSX `<>`/`</>`.
- Convención de empaque: copiar `src/App.jsx` a `/mnt/user-data/outputs/App.jsx`, zip del proyecto
  excluyendo node_modules/.git, y `present_files` con [pdf si aplica, zip, App.jsx].
- Pedir/mostrar una **muestra (preview o mockup)** antes de implementar o antes de empaquetar.

## Versión actual: **v61** (`ilumira-v61-firmas.zip`)

### Cambios v60 → v61 (firmas de Inspector y Director Técnico)
- **Captura de firma:** componente top-level `SignaturePad` (modal). Permite **dibujar con el dedo**
  (canvas, touch+mouse) o **subir imagen PNG** (botón "Subir imagen"); botones Borrar / Cancelar / Guardar.
  Devuelve dataURL PNG. Componente `SigSlot` muestra la miniatura + acciones en el formulario.
- **Almacenamiento:** `proj.firmaInspector` y `proj.firmaDirector` (base64 PNG). Persisten en
  localStorage y en el JSON exportado, igual que el resto del proyecto.
- **UI:** en PROYECTO, bajo "Sección 11 — Director técnico" y "Sección 11 — Inspector",
  cada uno tiene su `SigSlot` ("Tocar para firmar" / miniatura + "Volver a firmar" / 🗑).
- **Estampado en PDF:** helper `placeSig(img,x,yy,maxW,maxH)` (usa `getImageProperties`+`addImage`,
  apoya la base de la firma en la línea `yy`). Se estampa automáticamente la firma del rol en:
  F-OI-01-07 (Director izq + Inspector der), F-OI-01-10, F-OI-06-07, F-OI-06-02, F-OI-06-04,
  F-OI-06-05, F-OI-01-04 y la página final de Responsables (fila "Firma y sello" por rol).
- En el AST (F-OI-01-06), las tablas "Elaboró"/"Divulgado a" siguen como líneas en blanco
  (son para varias personas con C.C.), no se estampan firmas automáticas.
- Validado: compila con esbuild **sin warnings ni errores**; balance 0/0/0.
- **Por probar en dispositivo:** que la firma se dibuje bien con el dedo en el iPhone y que
  el PDF real (jsPDF) muestre las firmas en su sitio. Yo no puedo ejecutar jsPDF en mi entorno.

### Cambios v59 → v60 (correcciones de rutina, sin cambios de lógica)
- **Glyph PDF:** en F-OI-06-07 ítem 30, el en-dash `–` de "490.1 a)–f)" (en `t` y en `r`)
  se cambió por guion normal `-`. Era el único glyph no soportado por jsPDF que llegaba al PDF.
- **Limpieza:** quitado `;;;` sobrante al cerrar `exportPdf`.
- **Bug latente:** el `<video>` de la cámara ATV tenía dos atributos `ref` (estático + callback);
  React solo aplicaba el último, el estático era código muerto. Se dejó solo el callback (que ya asigna `atvVRef.current`).
- **Claves duplicadas:** en `setObs` (evdoc) y `setMarca` (materiales) había un valor por defecto
  reescrito de inmediato; se eliminó el redundante. Sin cambio de comportamiento.
- Validado: compila con esbuild **sin errores ni warnings**; balance de paréntesis/llaves/corchetes 0/0/0.

## LO QUE YA ESTÁ HECHO
### Formatos RETILAP 2010 (9, con estructura oficial de recuadros)
Orden del PDF combinado: OT (F-OI-01-07) → AST (F-OI-01-06) → Evaluación Documental (F-OI-01-10)
→ Verificación en Campo Interior (F-OI-06-07) → por cada área: F-OI-06-06, F-OI-06-02, F-OI-06-04,
F-OI-06-05 → Lista de Materiales (F-OI-01-04) al final.

### Plano del área
- Helper `drawPlano(x0,y0,bw,bh,ar,showPts)` dibuja el área a escala (metros→caja), con
  luminarias (círculo amarillo "L1"), zonas/puestos (polígono punteado naranja + nombre) y trazos.
- Medidas del área en **los 4 lados** (largo arriba/abajo, ancho izq/der).
- Con `showPts=true`: puntos de medición numerados en **cuadrícula automática** (gridCols×gridRows);
  círculo azul si tiene lectura / gris si no; **número al lado del círculo, en negro**.
- En el **anexo de mediciones** va un único "PLANO DEL ÁREA CON PUNTOS DE MEDICIÓN" (tabla de
  valores arriba + este plano con puntos abajo). El anexo usa azul oscuro (HB=[33,52,90]).

### Registro fotográfico (limpio)
- La función `stamp()` es passthrough (NO sobreimprime sello sobre la foto).
- Pie de foto SOLO: **"Punto N · lux"** (negrita). Sin orientación/altura/fecha.

### F-OI-06-06 rediseñado (diseño ágil) — lo último trabajado
- Tab "Diseño" reescrito como **IIFE** (`{tab==="diseno"&&(()=>{ const I=af.info||{}; ... return <>...</>;})()}`).
- Secciones **colapsables** con componente `Acc` (usa `<details>` nativo). "Objetivos" abierto por defecto.
- **"Objetivos" ya NO es campo de texto**: es título; debajo Nivel de diseño, CU, Otros.
- **Grado de deslumbramiento (UGR)**: en la **app** bajo "Objetivos" (siempre visible);
  en el **PDF** queda en su posición oficial (bajo "Aprovechamiento de la luz natural") y SIEMPRE se imprime.
- **Interruptor único "No aplica" de luz natural** (`I.natNoAplica`): al activarlo,
  en el PDF cada subítem de APROVECHAMIENTO (exterior, interior, CLD, CLD mínimo) muestra "No aplica"
  Y "Instalación luz día (Techo/Ventanas/Ambas)" muestra "No aplica". El UGR NO se afecta.
- **Tipo instalación natural**: desplegable con opción "No aplica" + campo de observación (`instNatObs`).
- **Heredar del proyecto**: en PROYECTO hay sección "Diseño por defecto" (`proj.dd`), y en cada área
  el botón "Heredar del proyecto" llena los campos vacíos. Helper `sd(k,v)` actualiza `proj.dd`.
- **Copiar diseño de otra área**: desplegable que clona `info` de otra área (preservando emergencia).
- **Indicador "📝 diseño"** (ámbar) en las tarjetas de área si faltan campos clave del 06-06.

### F-OI-06-05 Alumbrado de emergencia
- Por área, se imprime solo si `area.info?.emergTiene==="Sí"`. Campos en tab Diseño.

### Bloqueo por PIN (pasos 1 y 2)
- Componente `PinGate` (top-level). Configura PIN la 1ª vez (4-6 dígitos) + confirma; luego pide PIN al abrir.
- Toggle "Recordar en este equipo". PIN guardado en localStorage ("ilumira_pin", "ilumira_pin_remember").
- Muestra el **logo de ASIK** (const `LOGO_ASIK`, base64) en tarjeta blanca sobre "ILUMIRA".
- Es **control de acceso de cortesía**, NO cifra datos (la app corre en navegador). Advertido al usuario.

### Selector de versión SIEMPRE primero (v58)
- Estado `started` (default false). Gate `if(!started)` muestra "¿Bajo qué RETILAP vas a inspeccionar?".
- Tarjetas 2024/2010 hacen `sp("version",vk);setView("proyecto");setStarted(true)`.
- Si hay proyecto guardado (`proj.version && areas.length>0`): botón **"↩ Continuar donde quedé"**.
- `changeVersion` hace `sp("version","");setStarted(false)` para volver al selector.

### Pantalla de inicio con lista de proyectos (v59) — lo último
- En el gate `if(!started)`, además del "↩ Continuar donde quedé", se muestra **"MIS PROYECTOS GUARDADOS"**:
  lista del historial (`getHist()`), cada tarjeta con nombre, versión, # áreas, fecha + botones **CARGAR** y **🗑**.
- Estado `histTick` (+ `setHistTick`) para refrescar la lista tras borrar.
- `loadFromStart(data)`: guarda el proyecto en curso en el historial (si tiene datos), carga el seleccionado y `setStarted(true)`.
- `delHistEntry(id)`: borra del historial con confirmación.
- Un proyecto **entra al historial** al exportar el PDF combinado (`saveToHist(proj,areas)` tras `doc.save`),
  al exportar JSON (`expJ`) y al limpiar (`clr`).
- Las tarjetas RETILAP 2024/2010 ya muestran su **resolución** (`NORMAS[vk].res`): 40150 de 2024 / 180540 de 2010.
- El divisor "— O INICIA UNA NUEVA INSPECCIÓN —" aparece si `hayGuardado || tieneHist`.
- Sigue existiendo el modal de historial antiguo (botón "📂 Mis proyectos" en PROYECTO) — redundante con el inicio,
  se puede simplificar a futuro si se desea.

## PENDIENTE / PRÓXIMOS PASOS
1. **Revisión profunda de rutina** a la v58 (sintaxis, glyphs PDF, estructura IIFE, hooks, gates PIN/started)
   — el usuario la ha pedido y conviene hacerla antes de su presentación.
2. Mejoras de seguridad futuras (ya conversadas, no implementadas):
   - Cambio de PIN desde ajustes (paso 3).
   - Botón "🔒 Bloquear" para re-probar el lock sin borrar datos.
   - Exportar PDF con contraseña.
   - Login real con backend (otro nivel, requiere servidor).
3. "Todavía faltan cosas por hacer" (el usuario lo mencionó sin detallar) — **preguntarle qué sigue**.

## DATOS/CONSTANTES CLAVE
- `C` = objeto de colores (línea 3). `F0` = fuente. `NORMAS[vk]` = {label,res,desc,bg,color}.
- `blankA().info = {}` (objeto libre: campos 06-06, 06-02, emergencia, natNoAplica, instNatObs).
- `proj` incluye `dd:{}` (diseño por defecto). Helpers: `sp` (proyecto), `sd` (proj.dd), `ui` (area.info), `ua` (area).
- Componentes UI: Inp, Sel, G2, F, Div, **Acc**, Tog, ATVCard, Plano, Badge. Helper `stats`, `areaOk`, `checkArea`.
- localStorage: `KEY` (proyecto actual), `HIST_KEY="ilumira_historial"`, `ilumira_pin`, `ilumira_pin_remember`.
- Los hooks de App llegan hasta ~línea 2387; los gates (PIN, started, versión) van DESPUÉS de los hooks.

## CÓMO EMPEZAR EL CHAT NUEVO
Subir `ilumira-v59-proyectos-inicio.zip` (o `App.jsx`) + este .md. Pedir al asistente que **lea App.jsx
completo** antes de cambiar nada. Confirmar qué falta por hacer.
