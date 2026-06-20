import { useState, useRef, useEffect, useCallback, useMemo } from "react";

const C = { bg:"#1a1f2e",card:"#222840",card2:"#2a3050",border:"#3a4060",accent:"#f0a500",accentL:"#ffc84a",green:"#4ade80",greenBg:"#1a3028",red:"#f87171",redBg:"#2a1a1a",blue:"#7dd3fc",blueBg:"#1a2535",purple:"#c084fc",purpleBg:"#1e1530",teal:"#2dd4bf",tealBg:"#0a2525",text:"#f0ece4",text2:"#c8c4bc",muted:"#8890a8" };
const F0 = "'Segoe UI','Helvetica Neue',Arial,sans-serif";
const M0 = "'IBM Plex Mono','Courier New',monospace";
const si = (x={}) => ({ width:"100%",boxSizing:"border-box",background:"#1e2438",border:`1.5px solid ${C.border}`,borderRadius:8,color:C.text,fontFamily:F0,fontSize:15,padding:"11px 14px",outline:"none",...x });
const sl = (x={}) => ({ fontSize:11,letterSpacing:1.5,color:C.muted,marginBottom:6,textTransform:"uppercase",fontWeight:600,fontFamily:F0,...x });
const sc = (x={}) => ({ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"16px 17px",marginBottom:12,...x });
const sb = (bg=C.accent,fg="#1a1f2e",x={}) => ({ display:"block",width:"100%",padding:"13px",background:bg,border:"none",borderRadius:9,color:fg,fontFamily:F0,fontSize:13,fontWeight:700,letterSpacing:1,cursor:"pointer",textTransform:"uppercase",marginTop:10,...x });
const F = ({label,children}) => <div style={{marginBottom:12}}><div style={sl()}>{label}</div>{children}</div>;
const Inp = ({label,value,onChange,type="text",placeholder=""}) => <F label={label}><input style={si()} type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></F>;
const Sel = ({label,value,onChange,options=[]}) => <F label={label}><select style={si()} value={value} onChange={e=>onChange(e.target.value)}>{options.map(o=><option key={o}>{o}</option>)}</select></F>;
const G2 = ({children,gap=10}) => <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap}}>{children}</div>;
const G3 = ({children}) => <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>{children}</div>;
const Div = ({label,color=C.muted}) => <div style={{display:"flex",alignItems:"center",gap:12,margin:"20px 0 14px"}}><div style={{flex:1,height:1,background:C.border}}/><span style={{fontSize:10,letterSpacing:2,color,textTransform:"uppercase",fontWeight:700,fontFamily:F0}}>{label}</span><div style={{flex:1,height:1,background:C.border}}/></div>;
const Acc = ({title,sub,open,children}) => <details open={open||undefined} style={{border:`1px solid ${C.border}`,borderRadius:8,marginBottom:8,background:C.card2,overflow:"hidden"}}><summary style={{cursor:"pointer",padding:"11px 13px",fontSize:13,fontWeight:700,color:C.text,display:"flex",justifyContent:"space-between",alignItems:"center",userSelect:"none"}}><span>{title}</span>{sub&&<span style={{fontSize:11,fontWeight:400,color:sub==="proyecto"?C.green:C.muted}}>{sub}</span>}</summary><div style={{padding:"2px 13px 12px"}}>{children}</div></details>;
const Badge = ({pass}) => <span style={{fontSize:10,fontWeight:700,color:pass?C.green:C.red,background:pass?C.greenBg:C.redBg,border:`1.5px solid ${pass?C.green:C.red}`,borderRadius:99,padding:"3px 10px",fontFamily:F0}}>{pass?"✓ CUMPLE":"✗ NO CUMPLE"}</span>;
const Tog = ({opts=["Limpia","Media","Sucia"],val,on}) => <div style={{display:"flex",gap:6}}>{opts.map(o=><button key={o} onClick={()=>on(o)} style={{flex:1,padding:"9px 4px",background:val===o?C.accent:"#1e2438",border:`1.5px solid ${val===o?C.accent:C.border}`,borderRadius:7,color:val===o?"#1a1f2e":C.muted,fontFamily:F0,fontSize:12,cursor:"pointer",fontWeight:val===o?700:400}}>{o}</button>)}</div>;

const RETILAP = [{label:"Oficinas generales",min:300,uo:0.6},{label:"Salas de conferencia",min:500,uo:0.6},{label:"Pasillos / circulaciones",min:100,uo:0.4},{label:"Bodegas / almacenes",min:100,uo:0.4},{label:"Talleres mecánicos",min:300,uo:0.5},{label:"Salas de cómputo",min:500,uo:0.6},{label:"Laboratorios",min:500,uo:0.6},{label:"Aulas / salones",min:300,uo:0.6},{label:"Parqueo interior",min:75,uo:0.4},{label:"Baños / vestidores",min:200,uo:0.4},{label:"Recepción / lobby",min:200,uo:0.5},{label:"Cocinas industriales",min:500,uo:0.6},{label:"Áreas de carga",min:150,uo:0.4},{label:"Cuartos de control",min:500,uo:0.7},{label:"Otro / Manual",min:null,uo:null}];
const ATV_TIPOS = [{label:"Escritorios / oficina",min:300,uo:0.6},{label:"Pantallas / cómputo",min:500,uo:0.6},{label:"Lectura / escritura",min:300,uo:0.6},{label:"Dibujo técnico",min:750,uo:0.7},{label:"Taller / banco trabajo",min:300,uo:0.5},{label:"Ensamble fino",min:500,uo:0.6},{label:"Trabajo con maquinaria",min:300,uo:0.5},{label:"Recepción / atención",min:200,uo:0.5},{label:"Almacenamiento",min:100,uo:0.4},{label:"Circulación interna",min:100,uo:0.4},{label:"Otro / Manual",min:null,uo:null}];

// ── Tabla 410.1 RETILAP 2010 · Niveles de iluminancia (Mín/Medio/Máx) y UGR ──
// Categorías de interior más usadas (valores oficiales Tabla 410.1). El "objetivo
// de diseño" es el MEDIO; el promedio medido no debe ser < mínimo ni > máximo.
// uo = valor por defecto editable (uniformidad pendiente de confirmar con 410.4).
const RT2010_GRUPOS = [
  {g:"Áreas generales en edificaciones", o:[
    {label:"Circulación, corredores",min:50,med:100,max:150,ugr:28,uo:0.4},
    {label:"Escaleras, escaleras mecánicas",min:100,med:150,max:200,ugr:25,uo:0.4},
    {label:"Vestidores, baños",min:100,med:150,max:200,ugr:25,uo:0.4},
    {label:"Almacenes, bodegas",min:100,med:150,max:200,ugr:25,uo:0.4},
  ]},
  {g:"Oficinas", o:[
    {label:"Oficina general, mecanografía, computación",min:300,med:500,max:750,ugr:19,uo:0.4},
    {label:"Oficinas abiertas",min:500,med:750,max:1000,ugr:19,uo:0.4},
    {label:"Oficinas de dibujo",min:500,med:750,max:1000,ugr:16,uo:0.4},
    {label:"Salas de conferencia",min:300,med:500,max:750,ugr:19,uo:0.4},
  ]},
  {g:"Industria / talleres", o:[
    {label:"Áreas generales interior de fábricas",min:200,med:300,max:500,ugr:25,uo:0.4},
    {label:"Cuartos de control, laboratorios",min:300,med:500,max:750,ugr:19,uo:0.4},
    {label:"Taller — trabajo ocasional",min:150,med:200,max:300,ugr:25,uo:0.4},
    {label:"Taller — banco/maquinado basto, soldadura",min:200,med:300,max:500,ugr:22,uo:0.4},
    {label:"Taller — maquinado/trabajo media precisión",min:300,med:500,max:750,ugr:22,uo:0.4},
    {label:"Taller — maquinado/trabajo fino, inspección",min:500,med:750,max:1000,ugr:19,uo:0.4},
  ]},
  {g:"Colegios y centros educativos", o:[
    {label:"Salones de clase — iluminación general",min:300,med:500,max:750,ugr:19,uo:0.4},
    {label:"Tableros",min:300,med:500,max:750,ugr:19,uo:0.4},
    {label:"Salas de conferencias — general",min:300,med:500,max:750,ugr:22,uo:0.4},
    {label:"Laboratorios",min:300,med:500,max:750,ugr:19,uo:0.4},
    {label:"Talleres (educativos)",min:300,med:500,max:750,ugr:19,uo:0.4},
    {label:"Salas de asamblea",min:150,med:200,max:300,ugr:22,uo:0.4},
  ]},
  {g:"Comercio", o:[
    {label:"Almacén grande / centro comercial",min:500,med:750,max:1000,ugr:19,uo:0.4},
    {label:"Almacén general",min:300,med:500,max:750,ugr:22,uo:0.4},
    {label:"Supermercados",min:500,med:750,max:1000,ugr:19,uo:0.4},
  ]},
  {g:"Salud", o:[
    {label:"Centro médico — sala, iluminación general",min:50,med:100,max:150,ugr:22,uo:0.4},
    {label:"Estación de enfermería",min:200,med:300,max:500,ugr:19,uo:0.4},
    {label:"Consultorios — iluminación general",min:300,med:500,max:750,ugr:19,uo:0.4},
  ]},
  {g:"", o:[
    {label:"Otro / Manual",min:null,med:null,max:null,ugr:null,uo:null},
  ]},
];
const RT2010 = RT2010_GRUPOS.flatMap(grp=>grp.o.map(it=>({...it,g:grp.g})));
const LF = ["Lineal","Rectangular","De sobreponer","De empotrar","Suspendida","Directa","Indirecta","Otro"];
const LS = ["LED","Fluorescente T8","Fluorescente T5","Haluro metálico","Sodio alta presión","Incandescente","Otro"];
const MATS = ["Concreto","Drywall","Cerámica","Madera","Alfombra","Epóxico","Metálico","Cielo raso","Otro"];
const COLS = ["Blanco","Crema","Gris claro","Gris oscuro","Beige","Amarillo","Otro"];
const TEXS = ["Lisa","Rugosa","Texturizada","Brillante","Mate"];
const PLANOS_H = [{label:"Escritorio / oficina (0.75 m)",val:"0.75"},{label:"Mesón / taller (0.85 m)",val:"0.85"},{label:"Piso / circulación (0.00 m)",val:"0.00"},{label:"Bancada alta (0.90 m)",val:"0.90"},{label:"Manual",val:""}];
const KEY = "ilumira_v1";
const LOGO_ASIK = "data:image/jpeg;base64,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";

// ── Checklist F-OI-06-07 · Verificación en campo · INTERIOR (refs RETILAP 2010) ──
const VERIF_INT_2010 = [
  {sec:"Inspección general y seguridad"},
  {n:1,t:"Verificar que todos los sistemas de control funcionen correctamente.",r:"450-2-3-4-5"},
  {n:2,t:"Verificar que el sistema de alumbrado interior tenga 100 horas de uso.",r:"490.1"},
  {n:3,t:"Verificar que el levantamiento de la infraestructura interior existente corresponda con los planos.",r:"200.3.1"},
  {n:4,t:"Verificar la tierra de carcasas de luminarias.",r:"390"},
  {n:5,t:"Verificar el nivel de tensión.",r:"490.1"},
  {n:6,t:"Verificar que los conductores y aislamientos del alambrado de las luminarias estén en buen estado, bien sujetos para evitar abrasión, y que no haya empalmes o conexiones.",r:"320.5"},
  {n:7,t:"Accesibilidad a todos los dispositivos de control de luminarias.",r:"450-2-3-4-5"},
  {n:8,t:"Verificar el sistema de emergencia.",r:"419"},
  {n:9,t:"Verificar si la instalación requiere alumbrado de emergencia: a) Edificios de más de 5 pisos o que en cualquier hora de la noche concentren más de 100 personas; b) Todo recinto cuya ocupación sea mayor a 100 personas; c) Rutas de evacuación desde el origen hasta el espacio exterior seguro; d) Parqueaderos cerrados/cubiertos > 100 m²; e) Zonas de baños en edificios de uso público; f) Lugares con tableros de distribución o accionamiento del alumbrado; g) Instalaciones que por reglamentación especial lo requieran.",r:"470.2"},
  {n:10,t:"Verificar que sea fija y esté provista de fuente propia de energía.",r:"470.3 a)"},
  {n:11,t:"Verificar que entre automáticamente en funcionamiento al producirse una falla de la alimentación del alumbrado normal en las zonas cubiertas.",r:"470.3 b)"},
  {n:12,t:"Verificar que el alumbrado de emergencia de las vías de evacuación no demore más de 15 segundos en estar disponible.",r:"470.3 c)"},
  {n:13,t:"Verificar que la instalación cumple servicio continuo durante 1 hora como mínimo a partir de la falla.",r:"470.3 d)"},
  {n:14,t:"Verificar que en vías de evacuación de ancho <= 2 m la iluminancia horizontal en el suelo sea >= 1 lux en el eje central y >= 0,5 lux en la banda central (mín. la mitad del ancho). Vías > 2 m se tratan como bandas de máx. 2 m.",r:"470.3 e)"},
  {n:15,t:"Verificar que en los puntos con equipos de seguridad, protección contra incendios de uso manual y cuadros de distribución, la iluminancia horizontal sea >= 5 lux.",r:"470.3 f)"},
  {n:16,t:"Verificar que los niveles se obtengan con factor de reflexión nulo en paredes y techos y un factor de mantenimiento que contemple suciedad de luminarias y envejecimiento de bombillas.",r:"470.3 g)"},
  {n:17,t:"Verificar que el índice de rendimiento cromático Ra mínimo de las bombillas sea 40 (para identificar colores de seguridad).",r:"470.3 h)"},
  {n:18,t:"Verificar que a los circuitos de alumbrado de emergencia no se conecten artefactos ni bombillas ajenos al sistema de emergencia.",r:"470.3 i)"},
  {n:19,t:"Verificar que los sistemas de emergencia estén diseñados de modo que la falla de un elemento (p. ej. bombilla fundida) no deje a oscuras los espacios que requieran emergencia.",r:"470.3 j)"},
  {n:20,t:"Verificar que cuando el alumbrado normal sea solo de descarga de alta intensidad (Hg, Na alta presión, halogenuros), el de emergencia funcione hasta restablecer totalmente el alumbrado normal.",r:"470.3 k)"},
  {n:21,t:"Verificar que las baterías de fuentes de emergencia tengan capacidad para alimentar 1 hora mínimo la carga total, sin que la tensión caiga por debajo del 87,5% de la nominal.",r:"470.3 l)"},
  {n:22,t:"Verificar que las luminarias de emergencia se sitúen al menos a 2 m sobre el nivel del suelo.",r:"470.4 a)"},
  {n:23,t:"Verificar que haya una luminaria de emergencia en cada puerta de salida y donde se requiera destacar peligro o equipo de seguridad: puertas de las rutas, escaleras (cada tramo con luz directa), cambios de nivel, cambios de dirección e intersecciones de pasillos.",r:"470.4 b)"},
  {n:24,t:"Verificar que toda salida o vía de escape sea claramente visible y esté señalizada de forma que conduzca inequívocamente a sitio seguro.",r:"470.5 a)"},
  {n:25,t:"Verificar que todos los medios de evacuación tengan iluminación artificial y de emergencia.",r:"470.5 c)"},
  {n:26,t:"Verificar que el idioma de las señales sea el castellano.",r:"470.5 d)"},
  {n:27,t:"Verificar el estado de los equipos.",r:"820.3"},
  {n:28,t:"En salas de lectura y auditorios, verificar que se disponga de alumbrado de emergencia y señalización de salidas.",r:"470"},
  {sec:"Mediciones fotométricas — iluminación general y uniformidad"},
  {n:29,t:"Verificar que el espacio se divida en cuadrados y la iluminancia se mida en el centro de cada uno, a la altura del plano de trabajo (0,75 m sentado / 0,85 m de pie si no se especifica). Promediar las lecturas; cuadrícula de 0,6 m apropiada para muchos espacios.",r:"490.1"},
  {n:30,t:"Verificar el espacio y medir con los métodos de la sección 490.1 a)-f) según aplique (áreas regulares con distintas disposiciones de luminarias).",r:"490.1 a)-f)"},
  {n:31,t:"Verificar el coeficiente de uniformidad de iluminancias del sistema general (iluminancia horizontal promedio en lux).",r:"410.4"},
  {sec:"Mediciones fotométricas — puestos de trabajo y uniformidad"},
  {n:32,t:"Verificar y medir tantos puestos de trabajo como existan. Medir con el trabajador en posición normal; el sensor en el plano o porción donde se realiza la tarea visual crítica (horizontal, vertical o inclinada). Registrar según Tabla 490-2.a.",r:"490.2"},
  {n:33,t:"Verificar el coeficiente de uniformidad de iluminancias del área de los puestos de trabajo.",r:"410.4"},
  {sec:"Cumplimiento de los valores ofrecidos en el diseño"},
  {n:34,t:"Verificar el cumplimiento de los valores ofrecidos en el diseño contra las mediciones realizadas.",r:"210.2.4"},
];

// ── F-OI-01-06 · Análisis Seguro de Trabajo (AST V5) ──────────
const AST_COND = [
  "Se cuenta con el soporte físico de la seguridad social de los participantes al día, con su nivel de cotización y aporte según su actividad económica.",
  "Se encuentran identificadas las áreas en las instalaciones donde se está ejecutando el trabajo.",
  "Se realizó la inspección ocular de las condiciones de seguridad del lugar donde se realizará la actividad.",
  "Se realizó observación preventiva con las 7A's.",
  "Se identificaron los riesgos a los cuales se está expuesto al realizar los trabajos y los puntos anteriores.",
  "Se identificaron las rutas de evacuación y puntos de encuentro.",
];
const AST_RIESGOS = ["Caída a mismo / distinto nivel","Caída de objetos","Contacto con sustancias químicas","Contacto eléctrico","Incendio / explosión","Desprendimiento / derrumbe","Ataques de animales","Exposición a contaminantes biológicos","Posturas forzadas","Iluminación","Ruido / vibraciones","Atrapamientos","Atropellos","Choques","Golpes / cortes","Proyecciones","Radiaciones","Inseguridad pública"];
const AST_EPP = ["Casco","Barboquejo","Guantes","Gafas de seguridad","Protección respiratoria","Protección auditiva","Botas de seguridad","Protección para alturas"];
const blankAst = () => ({fecha:new Date().toISOString().slice(0,10),proyecto:"",cliente:"",direccion:"",ciudad:"",inspectores:"",trabajo:"",tiempoHrs:"",equipos:"",cond:{},puntoEncuentro:"",riesgos:{},riesgosOtros:"",epp:{},eppOtros:"",pasos:[{paso:"",riesgo:"",control:""}],obs:"",elaboro:[{nombre:"",cc:""}],divulgado:[{nombre:"",cc:""}]});

// ── F-OI-01-04 · Lista de verificación de materiales RETILAP ──
const MAT_PRODUCTOS = [
  "Arrancadores para lámparas de descarga de gas (fluorescentes, sodio, mercurio)",
  "Atenuador automático de luminosidad",
  "Atenuador manual de luminosidad (Dimmer)",
  "Balasto electromagnético",
  "Balastos electrónicos",
  "Bases para fotocontrol",
  "Bombillas o lámparas incandescentes de potencia mayor a 25 W",
  "Bombillas o lámparas incandescentes halógenas",
  "Bombillas o lámparas de descarga en gas a alta presión",
  "Bombillas o lámparas de descarga en gas a baja presión",
  "Bombillas o lámparas de halogenuros metálicos",
  "Bombillas o lámparas de mercurio de alta presión",
  "Bombillas o lámparas de sodio a baja presión",
  "Bombillas o lámparas de vapor de sodio a alta presión",
  "Lámparas para alumbrado de emergencia",
  "Lámparas o tubos de descarga de gas tipo tubular recta fluorescente",
  "Lámparas o tubos de descarga de gas tipo tubular circular, fluorescente",
  "Lámparas o tubos de descarga de gas tipo tubular en U, fluorescente",
  "Lámpara fluorescente compacta con balasto integrado",
  "Lámpara fluorescente compacta para balasto no integrado",
  "Lámparas eléctricas de cabecera, mesa, oficina o de pie",
  "Condensadores tipo seco para lámparas de descarga en gas",
  "Contactores para sistemas de iluminación exterior",
  "Dimmers o atenuadores de intensidad",
  "Equipos para control automático de iluminación",
  "Fotocontroles, fotoceldas, fotocontroles temporizados",
  "Fusibles y portafusibles para luminaria de alumbrado público",
  "Luminarias para iluminación interior o exterior, directas e indirectas o combinadas, provistas o no con difusor, rejilla o refractor",
  "Luminarias para alumbrado público, directas e indirectas o combinadas, provistas o no con difusor, rejilla o refractor",
  "Luminarias para túneles",
  "Portabombillas, portalámparas y sockets para bombillas o lámparas incandescentes o de descarga, y en general de soporte y conexión de cualquier fuente",
  "Postes de madera, concreto, metálicos u otros materiales, destinados exclusivamente a iluminación de áreas públicas o alumbrado público",
  "Proyectores para iluminación, con fuentes lumínicas de más de 20 W",
  "Proyectores sumergibles para fuentes ornamentales de agua o piscinas, cualquier potencia",
  "Sensores para control de iluminación",
  "Soportes o brazos metálicos para luminarias de alumbrado público",
  "LED, OLED o LEP de potencias mayores a 10 W, o arreglos de LEDs para potencias mayores a 10 W",
  "Lámparas de inducción de potencias mayores a 10 W",
];
const blankMat = () => ({revision:"",fecha:new Date().toISOString().slice(0,10),items:{},obs:"",nombre:"",matricula:""});

// ── F-OI-01-07 · Orden de Trabajo (V5) ────────────────────────
const blankOt = () => ({otNum:"",fecha:new Date().toISOString().slice(0,10),ofertaNum:"",cliente:"",contacto:"",telCel:"",ubicacion:"",alcance:"",inspectores:"",actividades:"",procedimientos:"",obs:""});

// ── F-OI-01-10 · Evaluación Documental RETILAP (Internas, v3) ──
const EVDOC_SECCIONES = [
  {rom:"I",titulo:"Declaraciones de cumplimiento",docs:["Declaración del constructor","Declaración del diseñador"]},
  {rom:"II",titulo:"Diseño detallado",docs:["Memorias descriptivas","Planos de montaje y distribución de luminarias","Cálculos fotométricos","Propuesta de esquema funcional de la instalación para el uso racional de la energía","Cálculos fotométricos de alumbrado de emergencia y seguridad","§Tipo de metodología de iluminación empleada en el diseño","• Iluminación general","• Iluminación general localizada","• Iluminación localizada","Puesto de trabajo","Planos de montaje y distribución de alumbrado de emergencia"]},
  {rom:"III",titulo:"Esquema y programa de mantenimiento",docs:["Esquema de mantenimiento disponible al operador o propietario"]},
  {rom:"IV",titulo:"Cumplimiento y resultado del diseño",docs:["Cálculos de CLD","Cálculos de VEEI","Cálculos de UGR","Cálculo del factor de mantenimiento de la instalación"]},
  {rom:"V",titulo:"Documentos adicionales",docs:["Cédula y matrícula profesional del constructor y diseñador; certificado de estudios y experiencia en iluminación","Análisis de riesgo propios del sistema de iluminación","Dictamen RETIE de la instalación"]},
  {rom:"VI",titulo:"Certificado de productos y especificación de materiales",docs:["Atenuador automático o manual de luminosidad","Balasto","Bombillas o lámparas incandescentes, descarga, mercurio o sodio","Lámparas para alumbrado de emergencia","Lámparas o tubos de descarga de gas tipo tubular recta, en U o circular fluorescente","Equipos para control automático de iluminación","Luminarias para iluminación interior o exterior, directas e indirectas o combinadas, provistas o no con difusor, rejilla o refractor","Portabombillas, portalámparas y Sockets para bombillas o lámparas incandescentes o de descarga, y en general de soporte y conexión de cualquier fuente lumínica para uso de iluminación","Proyectores para iluminación, con fuentes lumínicas de más de 20 W","Proyectores sumergibles para fuentes ornamentales de agua o piscinas, cualquier potencia","Sensores para control de iluminación","LED, OLED o LEP de potencias mayores a 10 W o arreglos de LEDs para potencias mayores a 10 W","Lámparas de inducción de potencias mayores a 10 W","Lámparas y luces decorativas y fuentes lumínicas tipo LED de más de 10 W"]},
];
const blankEvdoc = () => ({fechaEntrega:"",revision:"",alcance:"",items:{},obs:"",inspector:"",matricula:""});

// ── Versiones de la norma (selección al crear proyecto) ───────
const NORMAS = {
  "2024": {
    label:"RETILAP 2024",
    res:"Resolución 40150 de 2024",
    full:"RETILAP · Resolución 40150 de 2024",
    desc:"Reglamento vigente. Formato integrado 4.3.9.4.a (Hojas 1·2·3). Para proyectos nuevos.",
    color:"#4ade80", bg:"#1a3028",
  },
  "2010": {
    label:"RETILAP 2010",
    res:"Resolución 180540 de 2010",
    full:"RETILAP · Resolución 180540 de 2010",
    desc:"Transmisibilidad. Formatos separados (F-OI-06-02 / 04 / 05 / 06 / 07). Para proyectos diseñados o certificados bajo la versión 2010.",
    color:"#7dd3fc", bg:"#1a2535",
  },
};

// Chequea qué campos importantes faltan en un área
const checkArea = a => {
  const missing = [];
  if(!a.largo||!a.ancho||!a.altura) missing.push("Dimensiones");
  if(!a.hm) missing.push("Alt. montaje");
  if(!a.luminarias[0]?.marca) missing.push("Marca luminaria");
  if(!a.luminarias[0]?.w) missing.push("Potencia luminaria");
  if(!a.plano?.elements?.length) missing.push("Plano sin dibujar");
  return missing;
};
let ids = 1; const uid = () => ++ids;
const stats = rs => { const n=rs.filter(r=>r.lux>0).map(r=>r.lux); if(!n.length)return null; const a=n.reduce((x,y)=>x+y,0)/n.length,mn=Math.min(...n),mx=Math.max(...n); return {avg:a,min:mn,max:mx,uo:a>0?mn/a:0,count:n.length}; };
// Cumplimiento: Em ≥ mínimo, Uo ≥ requerido, y (solo 2010) Em ≤ máximo.
const hasMax = a => a&&a.maxE!=null&&a.maxE!==""&&!isNaN(parseFloat(a.maxE));
const okMax = (a,st) => !hasMax(a)||st.avg<=parseFloat(a.maxE);
const areaOk = (a,st) => !!st && st.avg>=a.minE && st.uo>=a.minUo && okMax(a,st);
const grid = (L,A,hm,hp) => { const l=parseFloat(L),a=parseFloat(A),h=parseFloat(hm)-parseFloat(hp||0); if(!l||!a||isNaN(h)||h<=0)return{c:3,r:3,k:null}; const k=(l*a)/((l+a)*h),n=k<1?2:k<2?3:k<3?4:k<4?5:k<6?6:7,rt=l/a; return{c:Math.max(2,Math.round(n*Math.sqrt(rt))),r:Math.max(2,Math.round(n/Math.sqrt(rt))),k:k.toFixed(2)}; };
async function stamp(url,num,lux){ return url; }
const blankL = () => ({id:uid(),forma:"De empotrar",fuente:"LED",marca:"",ref:"",w:"",lm:"",k:"4000",cant:"",condicion:"Limpia",obs:""});
const blankS = () => ({material:"Concreto",color:"Blanco",textura:"Lisa",limpieza:"Limpia"});
const blankATV = () => ({id:uid(),nombre:"",tipoIdx:0,minE:"",minUo:"",planoTipo:"Horizontal",planoH:"0.75",readings:[]});
const blankA = () => ({id:uid(),name:"",taskIdx:0,minE:"",medE:"",maxE:"",ugr:"",minUo:"",clasificacion:"",fecha:new Date().toISOString().slice(0,10),hora:"",largo:"",ancho:"",altura:"",hm:"",planoPreset:"0.75",planoH:"0.75",planoTipo:"Horizontal",gridCols:3,gridRows:3,gridLocked:false,paredes:blankS(),techo:blankS(),piso:blankS(),supTrabajo:blankS(),equipo:blankS(),luminarias:[blankL()],tieneATV:false,atvs:[],plano:{elements:[]},obsArea:"",info:{},readings:[]});

// ── Plano interactivo ─────────────────────────────────────────
const LUM_SYM=["●","■","◆","▲","★"], LUM_CLR=[C.accentL,C.blue,C.green,C.purple,"#fb923c"];
const ZN_CLR=["#f0a50030","#60a5fa30","#4ade8030","#c084fc30","#2dd4bf30","#f8717130"];
const ZN_BDR=[C.accent,C.blue,C.green,C.purple,C.teal,C.red];

function Plano({largo,ancho,lums,plano,onChange}){
  const ref=useRef(null); const dr=useRef(false); const dg=useRef(null);
  const [mode,setMode]=useState("view"); const [actL,setActL]=useState(0);
  const [els,setEls]=useState(plano?.elements||[]);
  const [path,setPath]=useState([]); const [zName,setZName]=useState(""); const [pZona,setPZona]=useState(null);
  const L=parseFloat(largo)||8,A=parseFloat(ancho)||6,PAD=28;
  useEffect(()=>onChange({elements:els}),[els]);
  const size=()=>{ const el=ref.current; if(!el)return{w:320,h:200,sc:30}; const w=el.offsetWidth||320; const sc=Math.min((w-PAD*2)/L,(w*0.65-PAD*2)/A); return{w,h:Math.round(A*sc+PAD*2),sc}; };
  const toC=(x,y)=>{ const{sc}=size(); return{x:PAD+x*sc,y:PAD+y*sc}; };
  const frC=(cx,cy)=>{ const{sc}=size(); return{x:Math.max(0,Math.min(L,(cx-PAD)/sc)),y:Math.max(0,Math.min(A,(cy-PAD)/sc))}; };
  const gp=(e,c)=>{ const r=c.getBoundingClientRect(),t=e.touches?e.touches[0]:e; return{cx:t.clientX-r.left,cy:t.clientY-r.top}; };

  const draw=useCallback(()=>{
    const cv=ref.current; if(!cv)return;
    const{w,h,sc}=size(); cv.width=w; cv.height=h;
    const ctx=cv.getContext("2d");
    ctx.fillStyle="#161b2a"; ctx.fillRect(0,0,w,h);
    ctx.strokeStyle="#2a3050"; ctx.lineWidth=0.5;
    for(let x=0;x<=L;x++){const cx=PAD+x*sc;ctx.beginPath();ctx.moveTo(cx,PAD);ctx.lineTo(cx,PAD+A*sc);ctx.stroke();}
    for(let y=0;y<=A;y++){const cy=PAD+y*sc;ctx.beginPath();ctx.moveTo(PAD,cy);ctx.lineTo(PAD+L*sc,cy);ctx.stroke();}
    ctx.strokeStyle=C.accent; ctx.lineWidth=2.5; ctx.strokeRect(PAD,PAD,L*sc,A*sc);
    ctx.fillStyle=C.muted; ctx.font=`10px ${F0}`; ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillText(`${L}m`,PAD+L*sc/2,PAD-10);
    ctx.save(); ctx.translate(PAD-14,PAD+A*sc/2); ctx.rotate(-Math.PI/2); ctx.fillText(`${A}m`,0,0); ctx.restore();
    els.forEach(el=>{
      if(el.type==="lum"){ const{x:cx,y:cy}=toC(el.x,el.y); const col=LUM_CLR[el.li%LUM_CLR.length]; ctx.fillStyle=col+"44"; ctx.strokeStyle=col; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(cx,cy,10,0,Math.PI*2); ctx.fill(); ctx.stroke(); ctx.fillStyle=col; ctx.font=`bold 10px ${F0}`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(LUM_SYM[el.li%LUM_SYM.length],cx,cy); ctx.fillStyle=C.muted; ctx.font=`8px ${F0}`; ctx.textBaseline="top"; ctx.fillText(`L${el.li+1}`,cx,cy+12); }
      if(el.type==="zona"&&el.path?.length>2){ const pts=el.path.map(p=>toC(p.x,p.y)); ctx.beginPath(); ctx.moveTo(pts[0].x,pts[0].y); pts.slice(1).forEach(p=>ctx.lineTo(p.x,p.y)); ctx.closePath(); ctx.fillStyle=ZN_CLR[el.ci%ZN_CLR.length]; ctx.fill(); ctx.strokeStyle=ZN_BDR[el.ci%ZN_BDR.length]; ctx.lineWidth=2; ctx.setLineDash([4,3]); ctx.stroke(); ctx.setLineDash([]); const cx=pts.reduce((s,p)=>s+p.x,0)/pts.length,cy=pts.reduce((s,p)=>s+p.y,0)/pts.length; ctx.fillStyle=ZN_BDR[el.ci%ZN_BDR.length]; ctx.font=`bold 9px ${F0}`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(el.name||"Zona",cx,cy); }
      if(el.type==="free"&&el.path?.length>1){ const pts=el.path.map(p=>toC(p.x,p.y)); ctx.strokeStyle=C.text2; ctx.lineWidth=1.5; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(pts[0].x,pts[0].y); pts.slice(1).forEach(p=>ctx.lineTo(p.x,p.y)); ctx.stroke(); }
    });
    const lumTypes=[...new Set(els.filter(e=>e.type==="lum").map(e=>e.li))];
    if(lumTypes.length&&lums?.length){ let ly=PAD+A*sc+10; lumTypes.forEach(i=>{ const l=lums[i]; if(!l)return; const col=LUM_CLR[i%LUM_CLR.length]; ctx.fillStyle=col; ctx.font=`bold 9px ${F0}`; ctx.textAlign="left"; ctx.fillText(`${LUM_SYM[i%LUM_SYM.length]} L${i+1}: ${l.marca||"Lum"} ${l.ref||""} ${l.w?l.w+"W":""}`,PAD,ly); ly+=13; }); }
  },[els,largo,ancho]);

  useEffect(()=>draw(),[draw]);

  const [znCount,setZnCount]=useState(0);
  const onStart=e=>{ e.preventDefault(); const{cx,cy}=gp(e,ref.current); const{x,y}=frC(cx,cy);
    if(mode==="addLum"){ setEls(p=>[...p,{id:uid(),type:"lum",x,y,li:actL}]); }
    else if(mode==="zona"||mode==="free"){ dr.current=true; setPath([{x,y}]); }
    else if(mode==="del"){ const{sc}=size(); setEls(p=>p.filter(el=>{ if(el.type!=="lum")return true; const dx=(el.x-x)*sc,dy=(el.y-y)*sc; return Math.sqrt(dx*dx+dy*dy)>15; })); }
    else{ const{sc}=size(); const hit=els.find(el=>{ if(el.type!=="lum")return false; const dx=(el.x-x)*sc,dy=(el.y-y)*sc; return Math.sqrt(dx*dx+dy*dy)<15; }); if(hit)dg.current=hit.id; }
  };
  const onMove=e=>{ e.preventDefault(); const{cx,cy}=gp(e,ref.current); const{x,y}=frC(cx,cy);
    if(dr.current){ setPath(p=>[...p,{x,y}]); draw(); const cv=ref.current; if(!cv)return; const ctx=cv.getContext("2d"); const pts=[...path,{x,y}].map(p=>toC(p.x,p.y)); if(pts.length>1){ ctx.strokeStyle=mode==="zona"?C.green:C.text2; ctx.lineWidth=2; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(pts[0].x,pts[0].y); pts.slice(1).forEach(p=>ctx.lineTo(p.x,p.y)); ctx.stroke(); ctx.setLineDash([]); } }
    if(dg.current){ setEls(p=>p.map(el=>el.id===dg.current?{...el,x,y}:el)); }
  };
  const onEnd=e=>{ e.preventDefault(); dg.current=null; if(!dr.current)return; dr.current=false;
    if(mode==="free"&&path.length>2){ setEls(p=>[...p,{id:uid(),type:"free",path}]); }
    else if(mode==="zona"&&path.length>3){ setPZona({path,ci:znCount}); setZnCount(n=>n+1); }
    setPath([]);
  };
  const confirmZ=()=>{ if(!pZona)return; setEls(p=>[...p,{id:uid(),type:"zona",...pZona,name:zName||"Zona"}]); setPZona(null); setZName(""); };
  const BTNS=[{id:"view",ic:"✋",lb:"Mover",cl:C.blue},{id:"addLum",ic:"💡",lb:"Luminaria",cl:C.accentL},{id:"zona",ic:"✏️",lb:"Zona tarea",cl:C.green},{id:"free",ic:"🖊️",lb:"Libre",cl:C.purple},{id:"del",ic:"⌫",lb:"Borrar",cl:C.red}];
  return <div>
    <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:8}}>
      {BTNS.map(b=><button key={b.id} onClick={()=>setMode(b.id)} style={{flex:"1 1 auto",minWidth:55,padding:"7px 4px",background:mode===b.id?b.cl+"33":"#1e2438",border:`1.5px solid ${mode===b.id?b.cl:C.border}`,borderRadius:7,color:mode===b.id?b.cl:C.muted,fontFamily:F0,fontSize:10,cursor:"pointer",fontWeight:mode===b.id?700:400,textAlign:"center"}}><div style={{fontSize:13,marginBottom:1}}>{b.ic}</div>{b.lb}</button>)}
    </div>
    {mode==="addLum"&&lums?.length>0&&<div style={{marginBottom:8,background:C.card2,borderRadius:7,padding:"8px 10px",border:`1px solid ${C.accentL}44`}}>
      <div style={sl({marginBottom:6})}>¿Cuál luminaria colocas?</div>
      <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
        {lums.map((l,i)=><button key={i} onClick={()=>setActL(i)} style={{padding:"5px 9px",background:actL===i?LUM_CLR[i%LUM_CLR.length]+"33":"#1e2438",border:`1.5px solid ${actL===i?LUM_CLR[i%LUM_CLR.length]:C.border}`,borderRadius:6,color:actL===i?LUM_CLR[i%LUM_CLR.length]:C.muted,fontFamily:F0,fontSize:11,cursor:"pointer",fontWeight:actL===i?700:400}}>{LUM_SYM[i%LUM_SYM.length]} L{i+1} {l.marca||""} {l.w?l.w+"W":""}</button>)}
      </div>
      <div style={{fontSize:11,color:C.muted,marginTop:5}}>Toca el plano para colocar</div>
    </div>}
    {mode==="zona"&&<div style={{marginBottom:8,background:C.greenBg,borderRadius:7,padding:"7px 10px",border:`1px solid ${C.green}44`,fontSize:11,color:C.green}}>✏️ Dibuja el contorno con el dedo. Al soltar escribe el nombre.</div>}
    {mode==="free"&&<div style={{marginBottom:8,background:C.purpleBg,borderRadius:7,padding:"7px 10px",border:`1px solid ${C.purple}44`,fontSize:11,color:C.purple}}>🖊️ Dibuja libremente — paredes, mesas, obstáculos</div>}
    <div style={{background:"#161b2a",borderRadius:10,border:`1.5px solid ${C.border}`,overflow:"hidden"}}>
      <canvas ref={ref} style={{width:"100%",display:"block",touchAction:"none",cursor:mode==="view"?"grab":"crosshair"}}
        onMouseDown={onStart} onMouseMove={onMove} onMouseUp={onEnd}
        onTouchStart={onStart} onTouchMove={onMove} onTouchEnd={onEnd}/>
    </div>
    {pZona&&<div style={{marginTop:8,background:C.card2,borderRadius:8,padding:"12px",border:`1.5px solid ${C.green}`}}>
      <div style={{fontSize:12,color:C.green,fontWeight:700,marginBottom:8}}>Nombre del puesto de trabajo</div>
      <input style={si()} value={zName} onChange={e=>setZName(e.target.value)} placeholder="Ej: Escritorios, Área de cómputo..." autoFocus onKeyDown={e=>e.key==="Enter"&&confirmZ()}/>
      <G2 gap={8}><button onClick={()=>{setPZona(null);setZName("");}} style={sb("#1e2438",C.muted,{border:`1px solid ${C.border}`,marginTop:8,fontSize:12})}>Cancelar</button><button onClick={confirmZ} style={sb(C.greenBg,C.green,{border:`1.5px solid ${C.green}`,marginTop:8,fontSize:12})}>✓ Guardar zona</button></G2>
    </div>}
    {els.length>0&&<div style={{marginTop:6,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      <div style={{fontSize:10,color:C.muted}}>{els.filter(e=>e.type==="lum").length} lum · {els.filter(e=>e.type==="zona").length} zonas</div>
      <button onClick={()=>{if(confirm("¿Limpiar plano?"))setEls([]);}} style={{background:"none",border:`1px solid ${C.red}`,borderRadius:5,color:C.red,padding:"2px 8px",fontSize:10,cursor:"pointer",fontFamily:F0}}>🗑 Limpiar</button>
    </div>}
    {els.filter(e=>e.type==="zona").length>0&&<div style={{marginTop:6}}>
      {els.filter(e=>e.type==="zona").map(z=><div key={z.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:C.card2,borderRadius:6,padding:"6px 10px",marginBottom:4,border:`1px solid ${ZN_BDR[z.ci%ZN_BDR.length]}44`}}>
        <div style={{display:"flex",alignItems:"center",gap:7}}><div style={{width:10,height:10,borderRadius:2,background:ZN_BDR[z.ci%ZN_BDR.length]}}/><span style={{fontSize:12,color:C.text2,fontWeight:600}}>{z.name}</span></div>
        <button onClick={()=>setEls(p=>p.filter(e=>e.id!==z.id))} style={{background:"none",border:"none",color:C.red,cursor:"pointer",fontSize:13}}>✕</button>
      </div>)}
    </div>}
  </div>;
}

// ── ATV Card ─────────────────────────────────────────────────
function ATVCard({atv,onUpdate,onDelete,onCapture,version,zonas=[]}){
  const up=(k,v)=>onUpdate({...atv,[k]:v});
  const [custom,setCustom]=useState(false);
  const isCustom=custom||(atv.nombre!==""&&!zonas.includes(atv.nombre));
  const task=ATV_TIPOS[atv.tipoIdx]||{};
  const isM=task.label==="Otro / Manual";
  const nums=atv.readings.map(r=>r.lux).filter(v=>v>0);
  const st=nums.length?{avg:nums.reduce((a,b)=>a+b,0)/nums.length,min:Math.min(...nums),count:nums.length}:null;
  const minE=isM?parseFloat(atv.minE):task.min, minU=isM?parseFloat(atv.minUo):(version==="2010"?0.5:task.uo);
  const uo=st?st.min/st.avg:null, ok=st&&st.avg>=minE&&uo>=minU;
  return <div style={sc({border:`1.5px solid ${C.teal}44`,background:C.card2,marginBottom:10})}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
      <div style={{fontSize:13,fontWeight:700,color:C.teal}}>🔍 Puesto de trabajo</div>
      <button onClick={onDelete} style={{background:"none",border:`1px solid ${C.red}`,borderRadius:5,color:C.red,padding:"2px 8px",fontSize:11,cursor:"pointer",fontFamily:F0}}>✕</button>
    </div>
    {zonas.length===0
      ? <Inp label="Nombre / descripción" value={atv.nombre} onChange={v=>up("nombre",v)} placeholder="Ej: Escritorios zona norte"/>
      : <><F label="Puesto de trabajo (zona del plano)"><select style={si()} value={isCustom?"__otro__":(atv.nombre||"")} onChange={e=>{const v=e.target.value;if(v==="__otro__"){setCustom(true);up("nombre","");}else{setCustom(false);up("nombre",v);}}}><option value="">— Selecciona una zona —</option>{zonas.map((z,i)=><option key={i} value={z}>{z}</option>)}<option value="__otro__">✏️ Escribir otro…</option></select></F>
        {isCustom&&<Inp label="Nombre del puesto (otro)" value={atv.nombre} onChange={v=>up("nombre",v)} placeholder="Ej: Escritorios zona norte"/>}</>
    }
    <F label="Tipo de actividad visual"><select style={si()} value={atv.tipoIdx} onChange={e=>up("tipoIdx",Number(e.target.value))}>{ATV_TIPOS.map((t,i)=><option key={i} value={i}>{t.label}{t.min?` — ≥${t.min} lux`:""}</option>)}</select></F>
    {isM&&<G2><Inp label="E mínima (lux)" value={atv.minE} onChange={v=>up("minE",v)} type="number"/><Inp label="Uo mínima" value={atv.minUo} onChange={v=>up("minUo",v)} type="number"/></G2>}
    <G2><Sel label="Plano medición" value={atv.planoTipo} onChange={v=>up("planoTipo",v)} options={["Horizontal","Vertical","Inclinado"]}/><Inp label="Altura plano (m)" value={atv.planoH} onChange={v=>up("planoH",v)} type="number" placeholder="0.75"/></G2>
    <div style={{background:"#1e2438",borderRadius:8,padding:"10px 12px",border:`1px solid ${C.border}`}}>
      <div style={{fontSize:11,color:C.teal,fontWeight:700,marginBottom:8}}>Medidas ({atv.readings.length} puntos)</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginBottom:8}}>
        {atv.readings.map((r,i)=>(
          <div key={i} style={{borderRadius:8,overflow:"hidden",border:`1.5px solid ${r.lux>=minE?C.green+"60":C.red+"60"}`,background:C.card2}}>
            {r.photo&&<img src={r.photo} alt="" style={{width:"100%",display:"block",maxHeight:80,objectFit:"cover"}}/>}
            <div style={{padding:"6px 8px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontSize:11,fontWeight:700,color:C.teal,fontFamily:M0}}>P{r.punto||i+1}</span>
                <span style={{fontSize:14,fontWeight:700,color:r.lux>=minE?C.green:C.red,fontFamily:M0}}>{r.lux}<span style={{fontSize:9,marginLeft:1}}>lux</span></span>
              </div>
              {r.obs&&<div style={{fontSize:9,color:C.muted,marginTop:1}}>{r.obs}</div>}
            </div>
            <div style={{display:"flex",borderTop:`1px solid ${C.border}`}}>
              <button onClick={()=>onCapture&&onCapture(atv.id,minE,{reading:r,idx:i})} style={{flex:1,padding:"5px",background:"none",border:"none",color:C.accentL,cursor:"pointer",fontSize:11,fontFamily:F0}}>✏️</button>
              <div style={{width:1,background:C.border}}/>
              <button onClick={()=>up("readings",atv.readings.filter((_,j)=>j!==i))} style={{flex:1,padding:"5px",background:"none",border:"none",color:C.red,cursor:"pointer",fontSize:11,fontFamily:F0}}>✕</button>
            </div>
          </div>
        ))}
      </div>
      <button onClick={()=>onCapture&&onCapture(atv.id,minE)}
        style={sb("#0a2525",C.teal,{border:`2px solid ${C.teal}`,fontSize:14,padding:"14px",marginTop:4})}>
        📷 FOTOGRAFIAR + REGISTRAR MEDIDA ATV
      </button>
    </div>
    {st&&<div style={{marginTop:8,display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6}}>
      {[{v:st.avg.toFixed(1),l:"Eprom lux",ok:st.avg>=minE},{v:uo.toFixed(3),l:"Uo",ok:uo>=minU},{v:st.min.toFixed(0),l:"E mín",ok:null}].map((x,i)=><div key={i} style={{background:"#1e2438",borderRadius:6,padding:"7px 5px",textAlign:"center",border:`1px solid ${C.border}`}}>
        <div style={{fontSize:16,fontWeight:700,color:x.ok===null?C.text2:x.ok?C.green:C.red,fontFamily:M0}}>{x.v}</div>
        <div style={{fontSize:9,color:C.muted,marginTop:2,fontWeight:600,textTransform:"uppercase",letterSpacing:1}}>{x.l}</div>
      </div>)}
    </div>}
    {st&&<div style={{marginTop:7,textAlign:"center"}}><Badge pass={ok}/></div>}
  </div>;
}

// ═══════════════════════════════════════════════════════════════
function PinGate({onUnlock}){
  const stored=(()=>{try{return localStorage.getItem("ilumira_pin")||"";}catch(e){return "";}})();
  const [step,setStep]=useState(stored?"enter":"new");
  const [val,setVal]=useState("");
  const [first,setFirst]=useState("");
  const [remember,setRemember]=useState(true);
  const [err,setErr]=useState("");
  const press=d=>{setErr("");setVal(v=>v.length>=6?v:v+d);};
  const back=()=>{setErr("");setVal(v=>v.slice(0,-1));};
  const submit=()=>{
    if(step==="new"){if(val.length<4){setErr("Mínimo 4 dígitos");return;}setFirst(val);setVal("");setStep("confirm");return;}
    if(step==="confirm"){if(val!==first){setErr("No coincide, vuelve a crearlo");setVal("");setFirst("");setStep("new");return;}try{localStorage.setItem("ilumira_pin",first);if(remember)localStorage.setItem("ilumira_pin_remember","1");}catch(e){}onUnlock();return;}
    if(val===stored){try{if(remember)localStorage.setItem("ilumira_pin_remember","1");else localStorage.removeItem("ilumira_pin_remember");}catch(e){}onUnlock();}
    else{setErr("PIN incorrecto");setVal("");}
  };
  const titles={new:["Configura el PIN de acceso","Crea un PIN del organismo (4 a 6 dígitos)"],confirm:["Confirma el PIN","Vuelve a ingresarlo"],enter:["ILUMIRA bloqueada","Ingresa el PIN del organismo"]};
  const [t1,t2]=titles[step];
  const keyBtn=(label,fn)=><button onClick={fn} style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:10,padding:"15px 0",color:C.text,fontFamily:F0,fontSize:20,fontWeight:600,cursor:"pointer"}}>{label}</button>;
  return <div style={{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:20,fontFamily:F0}}>
    <div style={{width:"100%",maxWidth:340,textAlign:"center"}}>
      <div style={{width:150,height:74,margin:"0 auto 10px",background:"#fff",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",padding:8,boxShadow:`0 0 0 1px ${C.border}`}}><img src={LOGO_ASIK} alt="ASIK" style={{maxWidth:"100%",maxHeight:"100%",objectFit:"contain"}}/></div>
      <div style={{fontSize:30,fontWeight:700,color:C.accent,letterSpacing:1,marginBottom:2}}>ILUMIRA</div>
      <div style={{fontSize:18,fontWeight:600,color:C.text,marginTop:14}}>{t1}</div>
      <div style={{fontSize:12.5,color:C.muted,margin:"4px 0 18px"}}>{t2}</div>
      <div style={{display:"flex",justifyContent:"center",gap:9,marginBottom:14}}>
        {Array.from({length:6}).map((_,i)=><span key={i} style={{width:13,height:13,borderRadius:"50%",background:i<val.length?C.accent:"transparent",border:i<val.length?"none":`1.5px solid ${C.border}`}}/>)}
      </div>
      {err&&<div style={{fontSize:12.5,color:C.red,marginBottom:12,fontWeight:600}}>{err}</div>}
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:9,maxWidth:250,margin:"0 auto 14px"}}>
        {["1","2","3","4","5","6","7","8","9"].map(d=>keyBtn(d,()=>press(d)))}
        <div/>
        {keyBtn("0",()=>press("0"))}
        {keyBtn("⌫",back)}
      </div>
      <label style={{display:"flex",alignItems:"center",justifyContent:"center",gap:9,fontSize:12.5,color:C.text2,marginBottom:16,cursor:"pointer"}} onClick={()=>setRemember(r=>!r)}>
        <span style={{width:38,height:22,borderRadius:14,background:remember?C.accent:C.border,position:"relative",flexShrink:0}}><span style={{position:"absolute",top:2,left:remember?18:2,width:18,height:18,borderRadius:"50%",background:"#fff",transition:"left .15s"}}/></span>
        Recordar en este equipo
      </label>
      <button onClick={submit} disabled={val.length<4} style={{width:"100%",padding:"13px",borderRadius:10,border:"none",background:val.length>=4?C.accent:C.card2,color:val.length>=4?"#1a1f2e":C.muted,fontFamily:F0,fontSize:15,fontWeight:700,cursor:val.length>=4?"pointer":"default"}}>{step==="new"?"Siguiente":step==="confirm"?"Confirmar":"Entrar"}</button>
      {step==="enter"&&<div style={{fontSize:10.5,color:C.muted,marginTop:14,lineHeight:1.45}}>El PIN se guarda solo en este dispositivo. Es un control de acceso, no cifra los datos.</div>}
    </div>
  </div>;
}

// ═══════════════════════════════════════════════════════════════
// Pad de firma: dibujar con el dedo o subir imagen PNG. Devuelve dataURL PNG.
function SignaturePad({title,initial,onSave,onCancel}){
  const ref=useRef(null), drawing=useRef(false), last=useRef(null), dirty=useRef(false), fileRef=useRef(null);
  const setupCanvas=cv=>{
    if(!cv||cv._ready)return;
    const w=cv.offsetWidth||300, h=180;
    cv.width=Math.round(w*2); cv.height=Math.round(h*2);
    const ctx=cv.getContext("2d"); ctx.scale(2,2);
    ctx.lineWidth=2.2; ctx.lineCap="round"; ctx.lineJoin="round"; ctx.strokeStyle="#111111";
    cv._ctx=ctx; cv._w=w; cv._h=h; cv._ready=true;
    if(initial){const img=new Image();img.onload=()=>{ctx.clearRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);};img.src=initial;}
  };
  const pos=e=>{const cv=ref.current,r=cv.getBoundingClientRect(),t=e.touches?e.touches[0]:e;return{x:t.clientX-r.left,y:t.clientY-r.top};};
  const start=e=>{e.preventDefault();const cv=ref.current;if(!cv?._ctx)return;drawing.current=true;last.current=pos(e);};
  const move=e=>{if(!drawing.current)return;e.preventDefault();const cv=ref.current,ctx=cv._ctx,p=pos(e);ctx.beginPath();ctx.moveTo(last.current.x,last.current.y);ctx.lineTo(p.x,p.y);ctx.stroke();last.current=p;dirty.current=true;};
  const end=e=>{if(e)e.preventDefault();drawing.current=false;};
  const clear=()=>{const cv=ref.current;if(cv?._ctx){cv._ctx.clearRect(0,0,cv._w,cv._h);dirty.current=false;}};
  const upload=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=ev=>{const cv=ref.current,ctx=cv._ctx,img=new Image();img.onload=()=>{ctx.clearRect(0,0,cv._w,cv._h);const r=Math.min(cv._w/img.width,cv._h/img.height);const dw=img.width*r,dh=img.height*r;ctx.drawImage(img,(cv._w-dw)/2,(cv._h-dh)/2,dw,dh);dirty.current=true;};img.src=ev.target.result;};rd.readAsDataURL(f);e.target.value="";};
  const save=()=>{const cv=ref.current;if(!cv){onCancel();return;}onSave(dirty.current?cv.toDataURL("image/png"):"");};
  return <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.94)",zIndex:4000,display:"flex",flexDirection:"column",justifyContent:"center",padding:18,fontFamily:F0}}>
    <div style={{width:"100%",maxWidth:360,margin:"0 auto"}}>
      <div style={{fontSize:16,fontWeight:700,color:C.accent,textAlign:"center",marginBottom:3}}>{title}</div>
      <div style={{fontSize:12,color:C.muted,textAlign:"center",marginBottom:12}}>Firma con el dedo dentro del recuadro</div>
      <div style={{background:"#fff",borderRadius:10,border:`1.5px solid ${C.border}`,overflow:"hidden"}}>
        <canvas ref={el=>{ref.current=el;setupCanvas(el);}} style={{width:"100%",height:180,display:"block",touchAction:"none",cursor:"crosshair"}}
          onMouseDown={start} onMouseMove={move} onMouseUp={end} onMouseLeave={end}
          onTouchStart={start} onTouchMove={move} onTouchEnd={end}/>
      </div>
      <div style={{display:"flex",gap:8,marginTop:12}}>
        <button onClick={clear} style={sb("#1e2438",C.muted,{border:`1px solid ${C.border}`,marginTop:0,fontSize:12})}>Borrar</button>
        <button onClick={()=>fileRef.current?.click()} style={sb(C.blueBg,C.blue,{border:`1px solid ${C.blue}`,marginTop:0,fontSize:12})}>Subir imagen</button>
      </div>
      <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={upload}/>
      <G2 gap={8}><button onClick={onCancel} style={sb(C.redBg,C.red,{border:`1.5px solid ${C.red}`,marginTop:8,fontSize:12})}>Cancelar</button><button onClick={save} style={sb(C.accent,"#1a1f2e",{marginTop:8})}>Guardar firma</button></G2>
    </div>
  </div>;
}
// Slot de firma en el formulario (miniatura + acciones / placeholder)
const SigSlot=({label,value,onEdit,onClear})=><div style={{marginBottom:12}}>
  <div style={sl()}>{label}</div>
  {value
    ? <div style={{border:`1px solid ${C.border}`,borderRadius:8,padding:8,background:"#fff"}}>
        <img src={value} alt="firma" style={{width:"100%",maxHeight:90,objectFit:"contain",display:"block"}}/>
        <div style={{display:"flex",gap:8,marginTop:8}}>
          <button onClick={onEdit} style={sb(C.blueBg,C.blue,{border:`1px solid ${C.blue}`,marginTop:0,fontSize:12})}>✍️ Volver a firmar</button>
          <button onClick={onClear} style={{flexShrink:0,width:"auto",padding:"10px 14px",background:C.redBg,border:`1px solid ${C.red}`,borderRadius:9,color:C.red,fontFamily:F0,fontSize:12,fontWeight:700,cursor:"pointer"}}>🗑</button>
        </div>
      </div>
    : <button onClick={onEdit} style={{width:"100%",height:70,border:`1.5px dashed ${C.border}`,borderRadius:8,background:"#1e2438",color:C.muted,fontFamily:F0,fontSize:13,fontWeight:600,cursor:"pointer"}}>✍️ Tocar para firmar</button>}
</div>;

export default function App(){
  const [proj,setProj]=useState({version:"",nOferta:"",fecha:new Date().toISOString().slice(0,10),hora:"",ciudad:"",lugar:"",direccion:"",cliente:"",empresa:"",obs:"",equipoMarca:"",equipoRef:"",equipoSerial:"",equipoCertNum:"",equipoCertFecha:"",dirNombre:"",dirCedula:"",dirProfesion:"",dirMatricula:"",dirCertificado:"",inspector:"",cedula:"",profesion:"",matricula:"",certificado:"",firmaInspector:"",firmaDirector:"",estudiosAnt:"No",estudiosRes:"",ilumComp:"",vInt:{},vIntObs:"",ast:blankAst(),mat:blankMat(),ot:blankOt(),evdoc:blankEvdoc(),dd:{}});
  const sp=(k,v)=>setProj(p=>({...p,[k]:v}));
  const sd=(k,v)=>setProj(p=>({...p,dd:{...(p.dd||{}),[k]:v}}));
  // Cambiar de norma a mitad de proyecto (con aviso, porque cambian referencias y tablas)
  const changeVersion=()=>{
    if(areas.length>0){
      if(!confirm("Vas a cambiar la versión del RETILAP del proyecto.\n\nEsto cambia las referencias normativas, las tablas y los formatos que se generan. Las mediciones ya tomadas se conservan.\n\n¿Continuar?")) return;
    }
    sp("version","");setStarted(false);
  };
  const [areas,setAreas]=useState([]);
  const [actId,setActId]=useState(null);
  const [view,setView]=useState("proyecto");
  const [fmt,setFmt]=useState(null); // formato abierto dentro del hub FORMATOS
  const [saved,setSaved]=useState(false);
  const [unlocked,setUnlocked]=useState(()=>{try{return localStorage.getItem("ilumira_pin_remember")==="1"&&!!localStorage.getItem("ilumira_pin");}catch(e){return false;}});
  const [started,setStarted]=useState(false);
  const [sigModal,setSigModal]=useState(null); // {role:"inspector"|"director"} | null
  const impRef=useRef(null);

  useEffect(()=>{try{const d=JSON.parse(localStorage.getItem(KEY)||"null");if(d?.proj)setProj(d.proj);if(d?.areas)setAreas(d.areas);}catch(e){};},[]);
  useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify({proj,areas}));setSaved(true);setTimeout(()=>setSaved(false),1200);}catch(e){};},[proj,areas]);

  // ── Gestión de proyectos guardados ────────────────────────────
  const HIST_KEY = "ilumira_historial";
  const [histModal,setHistModal] = useState(false);
  const [histTick,setHistTick] = useState(0);
  const [loadOpt,setLoadOpt] = useState(null); // proyecto a cargar pendiente

  // Guardar proyecto en historial del navegador
  const saveToHist = (projData, areasData) => {
    try {
      const hist = JSON.parse(localStorage.getItem(HIST_KEY)||"[]");
      const entry = {
        id: Date.now(),
        savedAt: new Date().toISOString(),
        nOferta: projData.nOferta||"Sin número",
        lugar: projData.lugar?.slice(0,50)||"Sin nombre",
        fecha: projData.fecha||"",
        numAreas: areasData.length,
        numPts: areasData.reduce((s,a)=>s+a.readings.length,0),
        data: {proj:projData, areas:areasData}
      };
      // Máximo 10 proyectos en historial, el más reciente primero
      const newHist = [entry, ...hist.filter(h=>h.nOferta!==entry.nOferta||h.lugar!==entry.lugar)].slice(0,10);
      localStorage.setItem(HIST_KEY, JSON.stringify(newHist));
    } catch(e){}
  };

  const getHist = () => {
    try { return JSON.parse(localStorage.getItem(HIST_KEY)||"[]"); } catch(e){ return []; }
  };

  // Exportar JSON + guardar en historial
  const expJ = () => {
    saveToHist(proj, areas);
    const name = `ILUMIRA_${proj.nOferta||proj.lugar?.slice(0,20)||"proyecto"}_${proj.fecha||new Date().toISOString().slice(0,10)}`;
    const b=new Blob([JSON.stringify({proj,areas,savedAt:new Date().toISOString()},null,2)],{type:"application/json"});
    const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name+".json";a.click();
  };

  const impJ=e=>{
    const f=e.target.files[0];if(!f)return;
    const r=new FileReader();
    r.onload=ev=>{
      try{
        const d=JSON.parse(ev.target.result);
        setLoadOpt({data:d, source:"archivo"});
      }catch{alert("❌ Archivo inválido");}
    };
    r.readAsText(f);e.target.value="";
  };

  // Nuevo proyecto seguro: guardar primero si hay datos
  const clr = () => {
    if(areas.length>0||proj.lugar){
      saveToHist(proj,areas);
      if(confirm("¿Guardar el proyecto actual antes de limpiar?\n\nSe guardará en el historial y se descargará el JSON.")){
        expJ();
      }
    }
    setTimeout(()=>{localStorage.removeItem(KEY);window.location.reload();},300);
  };

  // Cargar proyecto desde historial o archivo
  const doLoad = (data, mode) => {
    if(mode==="todo"){
      if(data.proj) setProj(data.proj);
      if(data.areas) setAreas(data.areas);
    } else if(mode==="areas"){
      // Solo cargar áreas sin medidas (pre-carga para campo)
      if(data.areas) setAreas(data.areas.map(a=>({...a,readings:[],atvs:a.atvs?.map(z=>({...z,readings:[]}))||[]})));
    }
    setLoadOpt(null); setHistModal(false);
    setView("proyecto");
  };

  // Cargar un proyecto guardado desde la pantalla de inicio (protege el actual)
  const loadFromStart = (data) => {
    if(areas.length>0||proj.lugar) saveToHist(proj,areas);
    if(data.proj) setProj(data.proj);
    if(data.areas) setAreas(data.areas);
    setStarted(true); setView("proyecto");
  };
  const delHistEntry = (id) => {
    if(!confirm("¿Borrar este proyecto guardado?\n\nSe quita de la lista (no afecta el PDF ya exportado).")) return;
    try{ const h=getHist().filter(x=>x.id!==id); localStorage.setItem(HIST_KEY,JSON.stringify(h)); }catch(e){}
    setHistTick(t=>t+1);
  };

  // Área form
  const [af,setAf]=useState(blankA()); const [tab,setTab]=useState("info");
  const [editAreaId,setEditAreaId]=useState(null); // null = nueva, id = editando existente

  // Cargar área en formulario para editar
  const loadAreaToEdit = (area) => {
    setAf({...area}); // carga todos los datos del área en el form
    setEditAreaId(area.id);
    setTab("info");
    // scroll to form
    setTimeout(()=>document.getElementById("area-form")?.scrollIntoView({behavior:"smooth"}),100);
  };
  const cancelEdit = () => { setAf(blankA()); setEditAreaId(null); setTab("info"); };
  const saveEditArea = () => {
    if(!af.name.trim()) return;
    const t=TBL[af.taskIdx]||{}; const m=t.label==="Otro / Manual";
    const tgt={task:t.label,
      minE:m?parseFloat(af.minE):t.min,
      minUo:m?parseFloat(af.minUo):t.uo,
      medE:m?(af.medE!==""?parseFloat(af.medE):null):(t.med??null),
      maxE:m?(af.maxE!==""?parseFloat(af.maxE):null):(t.max??null),
      ugr:m?(af.ugr!==""?parseFloat(af.ugr):null):(t.ugr??null)};
    setAreas(p=>p.map(a=>a.id===editAreaId?{...af,...tgt}:a));
    setAf(blankA()); setEditAreaId(null); setTab("info");
  };
  const ua=(k,v)=>setAf(p=>({...p,[k]:v}));
  const ui=(k,v)=>setAf(p=>({...p,info:{...(p.info||{}),[k]:v}}));
  const us=(s,patch)=>setAf(p=>({...p,[s]:{...p[s],...patch}}));
  const ul=(id,patch)=>setAf(p=>({...p,luminarias:p.luminarias.map(l=>l.id===id?{...l,...patch}:l)}));
  const addL=()=>setAf(p=>({...p,luminarias:[...p.luminarias,blankL()]}));
  const delL=id=>setAf(p=>({...p,luminarias:p.luminarias.filter(l=>l.id!==id)}));
  const uAtv=(id,patch)=>setAf(p=>({...p,atvs:p.atvs.map(a=>a.id===id?{...a,...patch}:a)}));
  const addAtv=()=>setAf(p=>({...p,atvs:[...p.atvs,blankATV()]}));
  const delAtv=id=>setAf(p=>({...p,atvs:p.atvs.filter(a=>a.id!==id)}));
  const TBL = proj.version==="2010" ? RT2010 : RETILAP;
  const isM=TBL[af.taskIdx]?.label==="Otro / Manual";
  const gs=grid(af.largo,af.ancho,af.hm,af.planoH);
  useEffect(()=>{if(!af.gridLocked&&gs.c&&gs.r)setAf(p=>({...p,gridCols:gs.c,gridRows:gs.r}));},[af.largo,af.ancho,af.hm,af.planoH]);

  const addArea=()=>{
    if(!af.name.trim())return;
    const t=TBL[af.taskIdx]||{};
    const a={...af,id:uid(),task:t.label,
      minE:isM?parseFloat(af.minE):t.min,
      minUo:isM?parseFloat(af.minUo):t.uo,
      medE:isM?(af.medE!==""?parseFloat(af.medE):null):(t.med??null),
      maxE:isM?(af.maxE!==""?parseFloat(af.maxE):null):(t.max??null),
      ugr:isM?(af.ugr!==""?parseFloat(af.ugr):null):(t.ugr??null)};
    setAreas(p=>[...p,a]);setActId(a.id);setAf(blankA());setTab("info");setView("medir");
  };
  const delArea=id=>{setAreas(p=>p.filter(a=>a.id!==id));if(actId===id){setActId(null);}};
  const updArea=(id,patch)=>setAreas(p=>p.map(a=>a.id===id?{...a,...patch}:a));

  // Duplicar
  const [dupId,setDupId]=useState(null); const [dupW,setDupW]=useState({dims:true,lums:true,surf:true,grid:true,plano:false}); const [dupN,setDupN]=useState("");
  const doDup=()=>{const src=areas.find(a=>a.id===dupId);if(!src||!dupN.trim())return;const p={};if(dupW.dims)Object.assign(p,{largo:src.largo,ancho:src.ancho,altura:src.altura,hm:src.hm,planoH:src.planoH,planoPreset:src.planoPreset,planoTipo:src.planoTipo});if(dupW.lums)p.luminarias=src.luminarias.map(l=>({...l,id:uid()}));if(dupW.surf)Object.assign(p,{paredes:{...src.paredes},techo:{...src.techo},piso:{...src.piso},supTrabajo:{...src.supTrabajo},equipo:{...src.equipo}});if(dupW.grid)Object.assign(p,{gridCols:src.gridCols,gridRows:src.gridRows,gridLocked:src.gridLocked});if(dupW.plano)p.plano={elements:[...src.plano.elements]};setAreas(p2=>[...p2,{...src,...p,id:uid(),name:dupN,readings:[],atvs:[]}]);setDupId(null);setDupN("");};

  // Lista de áreas memorizada: solo se recalcula cuando cambian las áreas o el panel de copia,
  // NO al teclear en el formulario (af/tab). Evita recalcular stats de todas las áreas en cada tecla.
  const areaCards = useMemo(()=>areas.map(area=>{
      const st=stats(area.readings),ok=areaOk(area,st);
      const disPend=!(area.info?.nivelDiseno||area.info?.cu||area.info?.bombFab||area.info?.numLum);
      return <div key={area.id} style={sc({borderLeft:`4px solid ${st?(ok?C.green:C.red):C.border}`,background:C.card2,padding:"14px 16px"})}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div style={{flex:1,minWidth:0}}>
            <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:2,flexWrap:"wrap"}}>
              <div style={{fontWeight:700,fontSize:15,color:C.text}}>{area.name}</div>
              {checkArea(area).length===0
                ?<span style={{fontSize:9,background:C.greenBg,color:C.green,border:`1px solid ${C.green}`,borderRadius:99,padding:"1px 7px",fontWeight:700}}>✓ LISTO</span>
                :<span style={{fontSize:9,background:"#2a1a0a",color:"#fb923c",border:"1px solid #fb923c",borderRadius:99,padding:"1px 7px",fontWeight:700}}>⚠ {checkArea(area).length} pendiente{checkArea(area).length>1?"s":""}</span>
              }
              {disPend&&<span style={{fontSize:9,background:"#2a230a",color:"#facc15",border:"1px solid #facc15",borderRadius:99,padding:"1px 7px",fontWeight:700}}>📝 diseño</span>}
            </div>
            <div style={{fontSize:11,color:C.muted,marginBottom:4}}>{area.task} · {area.fecha}</div>
            {checkArea(area).length>0&&<div style={{fontSize:10,color:"#fb923c",marginBottom:4,background:"#2a1a0a",borderRadius:5,padding:"3px 8px",display:"inline-block"}}>Pendiente: {checkArea(area).join(" · ")}</div>}
            {area.luminarias?.map((l,i)=><div key={l.id} style={{fontSize:11,color:C.muted,marginBottom:2,display:"flex",alignItems:"center",gap:5}}><span style={{background:C.purpleBg,color:C.purple,borderRadius:99,width:16,height:16,display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700}}>{i+1}</span>💡 {l.fuente} · {l.marca||"—"} {l.ref} {l.w&&`${l.w}W`} {l.cant&&`×${l.cant}`}</div>)}
            {area.atvs?.length>0&&<div style={{fontSize:11,color:C.teal,marginTop:2}}>🔍 {area.atvs.length} puesto{area.atvs.length>1?"s":""} de trabajo</div>}
            {area.plano?.elements?.length>0&&<div style={{fontSize:11,color:C.purple,marginTop:2}}>📐 Plano: {area.plano.elements.filter(e=>e.type==="lum").length} lum · {area.plano.elements.filter(e=>e.type==="zona").length} zonas</div>}
            {st?<div style={{fontSize:12,marginTop:4}}>Ē <strong style={{color:C.accentL}}>{st.avg.toFixed(1)}</strong> · Uo <strong style={{color:C.accentL}}>{st.uo.toFixed(3)}</strong> &nbsp;<Badge pass={ok}/></div>:<div style={{fontSize:11,color:C.muted,fontStyle:"italic",marginTop:3}}>Sin medidas</div>}
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:5,marginLeft:8,flexShrink:0}}>
            <button onClick={()=>{setActId(area.id);setView("medir");}} style={sb(C.accent,"#1a1f2e",{width:"auto",padding:"6px 12px",marginTop:0,fontSize:11})}>MEDIR</button>
            <button onClick={()=>loadAreaToEdit(area)} style={{background:C.blueBg,border:`1.5px solid ${C.blue}`,borderRadius:7,padding:"5px 10px",fontSize:11,color:C.blue,cursor:"pointer",fontFamily:F0,fontWeight:600}}>✏️ EDITAR</button>
            <button onClick={()=>{setDupId(dupId===area.id?null:area.id);setDupN(`${area.name} — copia`);}} style={{background:C.purpleBg,border:`1.5px solid ${C.purple}`,borderRadius:7,padding:"5px 10px",fontSize:11,color:C.purple,cursor:"pointer",fontFamily:F0,fontWeight:600}}>⧉ COPIA</button>
            <button onClick={()=>delArea(area.id)} style={{background:C.redBg,border:`1.5px solid ${C.red}`,borderRadius:7,padding:"5px 10px",fontSize:11,color:C.red,cursor:"pointer",fontFamily:F0,fontWeight:600}}>✕</button>
          </div>
        </div>
        {dupId===area.id&&<div style={{marginTop:12,background:"#1e2438",borderRadius:9,padding:"12px",border:`1.5px solid ${C.purple}55`}}>
          <div style={{fontSize:12,color:C.purple,fontWeight:700,marginBottom:10}}>⧉ ¿Qué copiar?</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:10}}>
            {[["dims","📐 Dimensiones"],["lums","💡 Luminarias"],["surf","🎨 Superficies"],["grid","🔢 Grilla"],["plano","📐 Plano"]].map(([k,l])=><button key={k} onClick={()=>setDupW(p=>({...p,[k]:!p[k]}))} style={{padding:"8px 6px",background:dupW[k]?C.purpleBg:"#161b2a",border:`1.5px solid ${dupW[k]?C.purple:C.border}`,borderRadius:7,color:dupW[k]?C.purple:C.muted,fontFamily:F0,fontSize:11,cursor:"pointer",fontWeight:dupW[k]?700:400,textAlign:"left"}}>{dupW[k]?"☑":"☐"} {l}</button>)}
          </div>
          <F label="Nombre del área nueva"><input style={si()} value={dupN} onChange={e=>setDupN(e.target.value)}/></F>
          <G2 gap={8}><button onClick={()=>setDupId(null)} style={sb("#1e2438",C.muted,{border:`1px solid ${C.border}`,marginTop:0,fontSize:12})}>Cancelar</button><button onClick={doDup} style={sb(C.purpleBg,C.purple,{border:`1.5px solid ${C.purple}`,marginTop:0,fontSize:12})}>⧉ Crear copia</button></G2>
        </div>}
      </div>;
    }),[areas,dupId,dupN,dupW,actId,proj.version]);

  // Cámara
  const [modal,setModal]=useState(null); const [luxIn,setLuxIn]=useState(""); const [obsIn,setObsIn]=useState(""); const [editLux,setEditLux]=useState(""); const [editObs,setEditObs]=useState(""); const [proc,setProc]=useState(false);
  const [atvCapture,setAtvCapture]=useState(null); // {atvId, atvUp, readings, minE}
  const [atvEdit,setAtvEdit]=useState(null); // {atvId, reading, idx}
  const [atvLux,setAtvLux]=useState(""); const [atvObs,setAtvObs]=useState(""); const [atvPhoto,setAtvPhoto]=useState(null);
  const vRef=useRef(null),stRef=useRef(null),fRef=useRef(null);
  const actArea=areas.find(a=>a.id===actId);
  const startCam=async()=>{try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});stRef.current=s;if(vRef.current){vRef.current.srcObject=s;vRef.current.play();}}catch{alert("Sin cámara. Usa 🖼️");}};
  const stopCam=()=>{stRef.current?.getTracks().forEach(t=>t.stop());stRef.current=null;};
  const openCap=()=>{setModal({type:"cap",step:"cam"});setLuxIn("");setObsIn("");setTimeout(startCam,80);};
  const takePic=()=>{const v=vRef.current;if(!v)return;const c=document.createElement("canvas");c.width=v.videoWidth||1280;c.height=v.videoHeight||720;c.getContext("2d").drawImage(v,0,0,c.width,c.height);stopCam();setModal(m=>({...m,step:"lux",photo:c.toDataURL("image/jpeg",0.9)}));};
  const cancelM=()=>{stopCam();setModal(null);setLuxIn("");setObsIn("");setEditLux("");setEditObs("");};
  const hFile=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>{stopCam();setModal(m=>({...m,step:"lux",photo:ev.target.result}));};r.readAsDataURL(f);e.target.value="";};
  const confR=async()=>{const lux=parseFloat(luxIn);if(isNaN(lux)||lux<0)return;setProc(true);const area=areas.find(a=>a.id===actId);const pn=(area?.readings.length??0)+1;const sp2=await stamp(modal.photo,pn,lux);setAreas(p=>p.map(a=>a.id===actId?{...a,readings:[...a.readings,{id:uid(),pointNum:pn,lux,obs:obsIn,planoTipo:a.planoTipo,altH:a.planoH,photo:sp2,origPhoto:modal.photo,ts:new Date().toLocaleString("es-CO")}]}:a));setProc(false);cancelM();};
  const openEdit=r=>{setEditLux(String(r.lux));setEditObs(r.obs||"");setModal({type:"edit",reading:r});};
  const saveEdit=async()=>{const lux=parseFloat(editLux);if(isNaN(lux)||lux<0)return;setProc(true);const r=modal.reading;const sp2=await stamp(r.origPhoto||r.photo,r.pointNum,lux);setAreas(p=>p.map(a=>({...a,readings:a.readings.map(rd=>rd.id===r.id?{...rd,lux,obs:editObs,photo:sp2}:rd)})));setProc(false);cancelM();};
  const delR=(aId,rId)=>setAreas(p=>p.map(a=>a.id===aId?{...a,readings:a.readings.filter(r=>r.id!==rId)}:a));
  const repPhoto=async(rId,url)=>{const area=areas.find(a=>a.readings.some(r=>r.id===rId));const rd=area?.readings.find(r=>r.id===rId);if(!rd)return;const sp2=await stamp(url,rd.pointNum,rd.lux);setAreas(p=>p.map(a=>({...a,readings:a.readings.map(r=>r.id===rId?{...r,photo:sp2,origPhoto:url}:r)})));};

  // ── PROYECTO ────────────────────────────────────────────────
  const vProy=()=><div style={{padding:"18px 16px 90px"}}>
    <div style={sc({border:`1.5px solid ${NORMAS[proj.version].color}66`,background:NORMAS[proj.version].bg,marginBottom:14})}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div>
          <div style={{fontSize:11,color:C.muted,letterSpacing:1,textTransform:"uppercase",fontWeight:600}}>Norma de evaluación</div>
          <div style={{fontSize:15,fontWeight:800,color:NORMAS[proj.version].color,marginTop:3}}>{NORMAS[proj.version].label}</div>
          <div style={{fontSize:12,color:C.text2,marginTop:1}}>{NORMAS[proj.version].res}</div>
        </div>
        <button onClick={changeVersion} style={{background:"none",border:`1.5px solid ${NORMAS[proj.version].color}`,borderRadius:8,color:NORMAS[proj.version].color,padding:"8px 12px",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:F0}}>Cambiar ⇄</button>
      </div>
    </div>
    <div style={sc({border:`1.5px solid ${C.blue}44`,background:C.blueBg,marginBottom:14})}>
      <div style={{fontSize:13,color:C.blue,marginBottom:10,fontWeight:700}}>💾 Gestión del proyecto</div>
      <G2>
        <button onClick={expJ} style={sb(C.blueBg,C.blue,{border:`1.5px solid ${C.blue}`,marginTop:0,fontSize:12})}>⬇ Guardar JSON</button>
        <button onClick={()=>setHistModal(true)} style={sb("#1a2535","#7dd3fc",{border:`1.5px solid #7dd3fc55`,marginTop:0,fontSize:12})}>📂 Mis proyectos</button>
      </G2>
      <G2 gap={8}>
        <button onClick={()=>impRef.current?.click()} style={sb("#1e2438",C.muted,{border:`1.5px solid ${C.border}`,marginTop:8,fontSize:12})}>⬆ Cargar archivo</button>
        <button onClick={clr} style={sb(C.redBg,C.red,{border:`1.5px solid ${C.red}44`,marginTop:8,fontSize:12})}>🗑 Nuevo proyecto</button>
      </G2>
      <input ref={impRef} type="file" accept=".json" style={{display:"none"}} onChange={impJ}/>
    </div>
    <Div label="Hoja 1 — Identificación"/>
    <G2><Inp label="N° Oferta" value={proj.nOferta} onChange={v=>sp("nOferta",v)} placeholder="OFE-001"/><Inp label="Fecha" value={proj.fecha} onChange={v=>sp("fecha",v)} type="date"/></G2>
    <G2><Inp label="Hora de inicio" value={proj.hora} onChange={v=>sp("hora",v)} placeholder="08:00"/><Inp label="Ciudad" value={proj.ciudad} onChange={v=>sp("ciudad",v)} placeholder="Bogotá"/></G2>
    <F label="Lugar de la inspección (nombre del proyecto / sitio)"><textarea style={{...si(),resize:"vertical",minHeight:55}} value={proj.lugar} onChange={e=>sp("lugar",e.target.value)} placeholder="Ej: Inspección RETILAP — Planta de producción Empresa XYZ, sede norte, piso 2..."/></F>
    <Inp label="Dirección" value={proj.direccion} onChange={v=>sp("direccion",v)} placeholder="Calle 123 # 45-67"/>
    <G2><Inp label="Cliente" value={proj.cliente} onChange={v=>sp("cliente",v)} placeholder="Empresa o persona"/><Inp label="Empresa inspectora" value={proj.empresa} onChange={v=>sp("empresa",v)} placeholder="Su empresa"/></G2>
    <Div label="Sección 6 — Equipo de medida"/>
    <G2><Inp label="Marca luxómetro" value={proj.equipoMarca} onChange={v=>sp("equipoMarca",v)} placeholder="Extech"/><Inp label="Referencia" value={proj.equipoRef} onChange={v=>sp("equipoRef",v)} placeholder="HD450"/></G2>
    <G2><Inp label="N° Serial" value={proj.equipoSerial} onChange={v=>sp("equipoSerial",v)}/><Inp label="N° Cert. calibración" value={proj.equipoCertNum} onChange={v=>sp("equipoCertNum",v)}/></G2>
    <Inp label="Fecha última calibración" value={proj.equipoCertFecha} onChange={v=>sp("equipoCertFecha",v)} type="date"/>
    <Div label="Sección 11 — Director técnico"/>
    <Inp label="Nombres y apellidos" value={proj.dirNombre} onChange={v=>sp("dirNombre",v)}/>
    <G2><Inp label="N° documento" value={proj.dirCedula} onChange={v=>sp("dirCedula",v)}/><Inp label="Profesión" value={proj.dirProfesion} onChange={v=>sp("dirProfesion",v)} placeholder="Ing. Eléctrico"/></G2>
    <G2><Inp label="Certificado competencias" value={proj.dirCertificado} onChange={v=>sp("dirCertificado",v)}/><Inp label="Matrícula profesional" value={proj.dirMatricula} onChange={v=>sp("dirMatricula",v)}/></G2>
    <SigSlot label="Firma del director técnico" value={proj.firmaDirector} onEdit={()=>setSigModal({role:"director"})} onClear={()=>sp("firmaDirector","")}/>
    <Div label="Sección 11 — Inspector"/>
    <Inp label="Nombres y apellidos" value={proj.inspector} onChange={v=>sp("inspector",v)}/>
    <G2><Inp label="N° documento" value={proj.cedula} onChange={v=>sp("cedula",v)}/><Inp label="Profesión" value={proj.profesion} onChange={v=>sp("profesion",v)} placeholder="Ing. Eléctrico"/></G2>
    <G2><Inp label="Certificado competencias" value={proj.certificado} onChange={v=>sp("certificado",v)}/><Inp label="Matrícula profesional" value={proj.matricula} onChange={v=>sp("matricula",v)}/></G2>
    <SigSlot label="Firma del inspector" value={proj.firmaInspector} onEdit={()=>setSigModal({role:"inspector"})} onClear={()=>sp("firmaInspector","")}/>
    <Div label="Estudios e iluminación"/>
    <F label="¿Estudios realizados anteriormente?"><div style={{display:"flex",gap:8}}>{["Sí","No"].map(o=><button key={o} onClick={()=>sp("estudiosAnt",o)} style={{flex:1,padding:"11px",background:proj.estudiosAnt===o?C.accent:"#1e2438",border:`1.5px solid ${proj.estudiosAnt===o?C.accent:C.border}`,borderRadius:8,color:proj.estudiosAnt===o?"#1a1f2e":C.muted,fontFamily:F0,fontSize:14,fontWeight:700,cursor:"pointer"}}>{o}</button>)}</div></F>
    {proj.estudiosAnt==="Sí"&&<F label="Resultados"><textarea style={{...si(),resize:"vertical",minHeight:50}} value={proj.estudiosRes} onChange={e=>sp("estudiosRes",e.target.value)}/></F>}
    <F label="Iluminación local / complementaria"><textarea style={{...si(),resize:"vertical",minHeight:45}} value={proj.ilumComp} onChange={e=>sp("ilumComp",e.target.value)} placeholder="Lámparas de escritorio, luz natural..."/></F>
    <F label="Observaciones generales"><textarea style={{...si(),resize:"vertical",minHeight:60}} value={proj.obs} onChange={e=>sp("obs",e.target.value)} placeholder="Condiciones del sitio, alcance..."/></F>
    <Div label="Diseño por defecto (F-OI-06-06)"/>
    <div style={{background:C.card2,borderRadius:8,padding:"10px 12px",marginBottom:12,fontSize:11.5,color:C.muted,lineHeight:1.45,border:`1px solid ${C.border}`}}>Define una vez lo que se repite entre áreas. Luego, en cada área (pestaña Diseño) tocas <span style={{color:C.green}}>"Heredar del proyecto"</span> y se llenan solos los campos vacíos. Opcional.</div>
    <G2><Inp label="Nivel de iluminancia de diseño (lux)" value={proj.dd?.nivelDiseno||""} onChange={v=>sd("nivelDiseno",v)} type="number"/><Inp label="Coeficiente de uniformidad CU" value={proj.dd?.cu||""} onChange={v=>sd("cu",v)} type="number"/></G2>
    <Div label="Bombillas / lámparas (por defecto)"/>
    <Inp label="Fabricante y referencia" value={proj.dd?.bombFab||""} onChange={v=>sd("bombFab",v)}/>
    <G2><Inp label="Tipo de bombilla" value={proj.dd?.bombTipo||""} onChange={v=>sd("bombTipo",v)}/><Inp label="Potencia (W)" value={proj.dd?.bombW||""} onChange={v=>sd("bombW",v)} type="number"/></G2>
    <Div label="Luminaria (por defecto)"/>
    <Inp label="Fabricante y referencia" value={proj.dd?.lumFab||""} onChange={v=>sd("lumFab",v)}/>
    <Div label="Mantenimiento por defecto (meses)"/>
    <G2><Inp label="Limpieza de luminarias" value={proj.dd?.mantLuminarias||""} onChange={v=>sd("mantLuminarias",v)} type="number"/><Inp label="Factor de mantenimiento" value={proj.dd?.factorMant||""} onChange={v=>sd("factorMant",v)} type="number"/></G2>
    <button style={sb()} onClick={()=>setView("areas")}>Continuar → Registrar Áreas</button>
  </div>;

  // ── ÁREAS ────────────────────────────────────────────────────
  const vAreas=()=><div style={{padding:"18px 16px 90px"}}>
    {areaCards}

    <div id="area-form" style={sc({border:`1.5px solid ${editAreaId?C.blue:C.accent}44`})}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <div style={{fontSize:13,color:editAreaId?C.blue:C.accent,fontWeight:700,textTransform:"uppercase",letterSpacing:1}}>{editAreaId?"✏️ Editando área":"+ Nueva área"}</div>
        {editAreaId&&<button onClick={cancelEdit} style={{background:"none",border:`1px solid ${C.border}`,borderRadius:5,color:C.muted,padding:"3px 10px",fontSize:11,cursor:"pointer",fontFamily:F0}}>Cancelar</button>}
      </div>
      <div style={{display:"flex",gap:4,marginBottom:14,background:"#1e2438",borderRadius:8,padding:4}}>
        {[["info","📋 Info"],...(proj.version==="2010"?[["diseno","🏗️ Diseño"]]:[]),["plano","📐 Plano"],["atv","🔍 Puestos"]].map(([t,l])=><button key={t} onClick={()=>setTab(t)} style={{flex:1,padding:"8px 4px",background:tab===t?C.accent:"transparent",border:"none",borderRadius:6,color:tab===t?"#1a1f2e":C.muted,fontFamily:F0,fontSize:10.5,cursor:"pointer",fontWeight:tab===t?700:400}}>{l}</button>)}
      </div>

      {tab==="info"&&<>
        <Inp label="5. Nombre del área" value={af.name} onChange={v=>ua("name",v)} placeholder="Oficina 201, Bodega A..."/>
        <F label={`Tipo de tarea visual (${NORMAS[proj.version].label})`}>
          {proj.version==="2010"
            ? <select style={si()} value={af.taskIdx} onChange={e=>ua("taskIdx",Number(e.target.value))}>
                {RT2010_GRUPOS.map((grp,gi)=>grp.g
                  ? <optgroup key={gi} label={grp.g}>{grp.o.map(t=>{const i=RT2010.indexOf(RT2010.find(x=>x.label===t.label));return <option key={i} value={i}>{t.label}{t.med?` — ${t.min}/${t.med}/${t.max} lux`:""}</option>;})}</optgroup>
                  : grp.o.map(t=>{const i=RT2010.indexOf(RT2010.find(x=>x.label===t.label));return <option key={i} value={i}>{t.label}</option>;}))}
              </select>
            : <select style={si()} value={af.taskIdx} onChange={e=>ua("taskIdx",Number(e.target.value))}>{RETILAP.map((t,i)=><option key={i} value={i}>{t.label}{t.min?` — ≥${t.min} lux`:""}</option>)}</select>}
        </F>
        {proj.version==="2010"&&!isM&&TBL[af.taskIdx]?.med&&<div style={{background:C.blueBg,border:`1px solid ${C.blue}44`,borderRadius:8,padding:"9px 12px",marginBottom:12,fontSize:12,color:C.text2}}>
          Objetivo de diseño (medio): <strong style={{color:C.blue}}>{TBL[af.taskIdx].med} lux</strong> · Rango válido: <strong style={{color:C.blue}}>{TBL[af.taskIdx].min}–{TBL[af.taskIdx].max} lux</strong> · UGR máx: <strong style={{color:C.blue}}>{TBL[af.taskIdx].ugr}</strong>
        </div>}
        {isM&&proj.version==="2010"&&<><G2><Inp label="E mínima (lux)" value={af.minE} onChange={v=>ua("minE",v)} type="number"/><Inp label="E media / objetivo (lux)" value={af.medE} onChange={v=>ua("medE",v)} type="number"/></G2><G2><Inp label="E máxima (lux)" value={af.maxE} onChange={v=>ua("maxE",v)} type="number"/><Inp label="UGR máximo" value={af.ugr} onChange={v=>ua("ugr",v)} type="number"/></G2><Inp label="Uo mínima" value={af.minUo} onChange={v=>ua("minUo",v)} type="number"/></>}
        {isM&&proj.version!=="2010"&&<G2><Inp label="E mínima (lux)" value={af.minE} onChange={v=>ua("minE",v)} type="number"/><Inp label="Uo mínima" value={af.minUo} onChange={v=>ua("minUo",v)} type="number"/></G2>}
        <G2><Inp label="Fecha" value={af.fecha} onChange={v=>ua("fecha",v)} type="date"/><Inp label="Hora" value={af.hora} onChange={v=>ua("hora",v)} placeholder="08:00"/></G2>
        <Div label="Dimensiones"/>
        <G3><Inp label="Largo (m)" value={af.largo} onChange={v=>ua("largo",v)} type="number" placeholder="10"/><Inp label="Ancho (m)" value={af.ancho} onChange={v=>ua("ancho",v)} type="number" placeholder="6"/><Inp label="Altura (m)" value={af.altura} onChange={v=>ua("altura",v)} type="number" placeholder="3"/></G3>
        {af.largo&&af.ancho&&<div style={{fontSize:13,color:C.blue,background:C.blueBg,borderRadius:7,padding:"7px 12px",fontWeight:600,marginBottom:8}}>📐 Área: {(parseFloat(af.largo)*parseFloat(af.ancho)).toFixed(1)} m²</div>}
        <Inp label="Altura montaje luminaria desde piso (m)" value={af.hm} onChange={v=>ua("hm",v)} type="number"/>
        <F label="Plano de trabajo"><select style={si({marginBottom:6})} value={af.planoPreset} onChange={e=>{const v=e.target.value;ua("planoPreset",v);if(v!=="")ua("planoH",v);}}>{PLANOS_H.map(p=><option key={p.label} value={p.val}>{p.label}</option>)}</select>{af.planoPreset===""&&<input style={si()} type="number" step="0.01" placeholder="Metros" value={af.planoH} onChange={e=>ua("planoH",e.target.value)}/>}</F>
        <Sel label="Tipo de plano de medición" value={af.planoTipo} onChange={v=>ua("planoTipo",v)} options={["Horizontal","Vertical","Inclinado"]}/>
        {gs.k&&<div style={{fontSize:13,color:C.green,background:C.greenBg,borderRadius:7,padding:"7px 12px",fontWeight:600,marginBottom:8}}>📊 K={gs.k} → Grilla: {gs.c}×{gs.r} ({gs.c*gs.r} pts)</div>}
        <Div label="Grilla"/>
        <div style={{background:"#1e2438",borderRadius:9,padding:"12px",marginBottom:10,border:`1px solid ${C.border}`}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}><span style={{fontSize:12,color:C.text2}}>Columnas × Filas</span><label style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:C.muted,cursor:"pointer"}}><input type="checkbox" checked={af.gridLocked} onChange={e=>ua("gridLocked",e.target.checked)} style={{accentColor:C.accent}}/>Fijar</label></div>
          <G2><div><div style={sl()}>Columnas</div><input style={si({textAlign:"center",fontSize:22,fontWeight:700,color:C.accent})} type="number" min={1} max={20} value={af.gridCols} onChange={e=>{ua("gridCols",Number(e.target.value));ua("gridLocked",true);}}/></div><div><div style={sl()}>Filas</div><input style={si({textAlign:"center",fontSize:22,fontWeight:700,color:C.accent})} type="number" min={1} max={20} value={af.gridRows} onChange={e=>{ua("gridRows",Number(e.target.value));ua("gridLocked",true);}}/></div></G2>
          <div style={{textAlign:"center",fontSize:13,color:C.text2,marginTop:7}}>Total: <strong style={{color:C.accent,fontSize:17}}>{af.gridCols*af.gridRows}</strong> puntos</div>
          <div style={{marginTop:10,display:"flex",justifyContent:"center"}}><div style={{display:"inline-grid",gridTemplateColumns:`repeat(${Math.min(af.gridCols,10)},1fr)`,gap:3}}>{Array.from({length:Math.min(af.gridCols,10)*Math.min(af.gridRows,6)},(_,i)=><div key={i} style={{width:18,height:18,borderRadius:3,background:`${C.accent}28`,border:`1.5px solid ${C.accent}70`}}/>)}</div></div>
        </div>
        <Div label="Superficies"/>
        {[["🧱 Paredes","paredes"],["🏠 Techo","techo"],["🔲 Piso","piso"],["🖥️ Sup. trabajo","supTrabajo"],["⚙️ Equipo","equipo"]].map(([label,key])=><div key={key} style={sc({padding:"11px 13px",marginBottom:7,background:C.card2})}>
          <div style={{fontWeight:700,fontSize:12,color:C.accentL,marginBottom:8}}>{label}</div>
          <G2><Sel label="Material" value={af[key].material} onChange={v=>us(key,{material:v})} options={MATS}/><Sel label="Color" value={af[key].color} onChange={v=>us(key,{color:v})} options={COLS}/></G2>
          <Sel label="Textura" value={af[key].textura} onChange={v=>us(key,{textura:v})} options={TEXS}/>
          <F label="Limpieza"><Tog val={af[key].limpieza} on={v=>us(key,{limpieza:v})}/></F>
        </div>)}
        <Div label="Luminarias" color={C.purple}/>
        <div style={{background:C.purpleBg,borderRadius:7,padding:"8px 12px",marginBottom:10,border:`1px solid ${C.purple}44`,fontSize:12,color:C.purple,fontWeight:600}}>💡 Agrega una tarjeta por cada tipo de luminaria diferente</div>
        {af.luminarias.map((lum,i)=><div key={lum.id} style={sc({border:`1.5px solid ${C.purple}44`,background:C.card2,padding:"12px"})}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <div style={{display:"flex",alignItems:"center",gap:7}}><div style={{background:C.purpleBg,border:`1.5px solid ${C.purple}`,borderRadius:99,width:24,height:24,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:C.purple}}>{i+1}</div><span style={{fontSize:12,fontWeight:700,color:C.purple}}>Luminaria {i+1}</span></div>
            {af.luminarias.length>1&&<button onClick={()=>delL(lum.id)} style={{background:C.redBg,border:`1px solid ${C.red}`,borderRadius:5,color:C.red,padding:"3px 8px",fontSize:11,cursor:"pointer",fontFamily:F0}}>✕</button>}
          </div>
          <G2><Sel label="Tipo forma" value={lum.forma} onChange={v=>ul(lum.id,{forma:v})} options={LF}/><Sel label="Fuente" value={lum.fuente} onChange={v=>ul(lum.id,{fuente:v})} options={LS}/></G2>
          <G2><Inp label="Marca" value={lum.marca} onChange={v=>ul(lum.id,{marca:v})} placeholder="Philips"/><Inp label="Referencia" value={lum.ref} onChange={v=>ul(lum.id,{ref:v})} placeholder="RC120B"/></G2>
          <G2><Inp label="Potencia (W)" value={lum.w} onChange={v=>ul(lum.id,{w:v})} type="number"/><Inp label="Flujo (lm)" value={lum.lm} onChange={v=>ul(lum.id,{lm:v})} type="number"/></G2>
          <G2><Inp label="Temp. color (K)" value={lum.k} onChange={v=>ul(lum.id,{k:v})} placeholder="4000"/><Inp label="Cantidad" value={lum.cant} onChange={v=>ul(lum.id,{cant:v})} type="number"/></G2>
          <F label="Condición"><Tog val={lum.condicion} on={v=>ul(lum.id,{condicion:v})}/></F>
          <F label="Observaciones"><input style={si()} value={lum.obs} onChange={e=>ul(lum.id,{obs:e.target.value})} placeholder="Estado, driver..."/></F>
        </div>)}
        <button onClick={addL} style={sb(C.purpleBg,C.purple,{border:`1.5px solid ${C.purple}`,fontSize:12,marginTop:4})}>+ Agregar otra luminaria</button>
        <F label="Observaciones del área" style={{marginTop:12}}><textarea style={{...si(),resize:"vertical",minHeight:48}} value={af.obsArea} onChange={e=>ua("obsArea",e.target.value)} placeholder="Descripción, condiciones especiales..."/></F>
      </>}

      {tab==="diseno"&&(()=>{
        const I=af.info||{};
        const natNA=I.natNoAplica===true;
        const ddHas=Object.values(proj.dd||{}).some(v=>String(v||"").trim()!=="");
        const otras=areas.filter(a=>a.id!==af.id&&Object.keys(a.info||{}).length>0);
        const heredar=()=>{const d=proj.dd||{};const ni={...I};Object.keys(d).forEach(k=>{if(String(d[k]||"").trim()!==""&&!String(ni[k]||"").trim())ni[k]=d[k];});setAreas(p=>p.map(a=>a.id===af.id?{...a,info:ni}:a));};
        const copiarDe=(srcId)=>{const src=areas.find(a=>a.id===srcId);if(!src)return;setAreas(p=>p.map(a=>a.id===af.id?{...a,info:{...src.info,emergTiene:a.info?.emergTiene,emergTipo:a.info?.emergTipo,emergNum:a.info?.emergNum,emergCond:a.info?.emergCond,emergObs:a.info?.emergObs}}:a));};
        return <>
        <div style={{background:"#1a2a1a",borderRadius:7,padding:"9px 12px",marginBottom:10,border:`1px solid ${C.green}44`,fontSize:12,color:C.green}}>🏗️ <strong>Información de diseño — F-OI-06-06</strong><br/><span style={{fontSize:11,opacity:0.85}}>Documental. Diligéncialo cuando quieras (oficina antes/después o en campo). Se imprime un formato por área.</span></div>
        <div style={{display:"flex",gap:8,marginBottom:14,flexWrap:"wrap"}}>
          {ddHas&&<button onClick={heredar} style={{...sb(C.greenBg,C.green,{flex:1,minWidth:140,border:`1px solid ${C.green}66`}),fontSize:12.5,padding:"9px"}}>⬇️ Heredar del proyecto</button>}
          {otras.length>0&&<select style={{...si(),flex:1,minWidth:140}} value="" onChange={e=>{if(e.target.value)copiarDe(e.target.value);}}><option value="">📋 Copiar diseño de otra área…</option>{otras.map(a=><option key={a.id} value={a.id}>{a.name||"(sin nombre)"}</option>)}</select>}
        </div>

        <Acc title="Objetivos" open={true}>
          <G2><Inp label="Nivel de iluminancia de diseño (lux)" value={I.nivelDiseno||""} onChange={v=>ui("nivelDiseno",v)} type="number"/><Inp label="Coeficiente de uniformidad CU" value={I.cu||""} onChange={v=>ui("cu",v)} type="number"/></G2>
          <Inp label="Grado de deslumbramiento (UGR) — siempre requerido" value={I.deslumbramiento||""} onChange={v=>ui("deslumbramiento",v)}/>
          <Inp label="Otros" value={I.otros||""} onChange={v=>ui("otros",v)}/>
        </Acc>

        <Acc title="Aprovechamiento de luz natural" sub={natNA?"No aplica":undefined}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,padding:"8px 10px",background:natNA?C.greenBg:"#1e2438",border:`1px solid ${natNA?C.green:C.border}`,borderRadius:7,marginBottom:natNA?2:12}}>
            <span style={{fontSize:12.5,color:natNA?C.green:C.text2}}>Esta área no aprovecha luz natural</span>
            <button onClick={()=>ui("natNoAplica",!natNA)} style={{width:46,height:24,borderRadius:14,border:"none",background:natNA?C.green:C.border,position:"relative",cursor:"pointer",flexShrink:0}}><span style={{position:"absolute",top:2,left:natNA?24:2,width:20,height:20,borderRadius:"50%",background:"#fff",transition:"left .15s"}}/></button>
          </div>
          {natNA
            ? <div style={{fontSize:11.5,color:C.muted,lineHeight:1.5,padding:"2px 2px 4px"}}>En el PDF, cada campo de luz natural y el tipo de instalación natural saldrán como <span style={{color:C.green}}>"No aplica"</span>. El grado de deslumbramiento (UGR) sí se sigue diligenciando arriba.</div>
            : <>
              <G2><Inp label="Iluminancia exterior por luz natural (lux)" value={I.luxNatExt||""} onChange={v=>ui("luxNatExt",v)} type="number"/><Inp label="Iluminancia interior por luz natural (lux)" value={I.luxNatInt||""} onChange={v=>ui("luxNatInt",v)} type="number"/></G2>
              <G2><Inp label="Coeficiente de luz diurna CLD (%)" value={I.cld||""} onChange={v=>ui("cld",v)} type="number"/><Inp label="CLD mínimo exigido (%)" value={I.cldMin||""} onChange={v=>ui("cldMin",v)} type="number"/></G2>
              <div style={{fontSize:11,color:C.muted,marginBottom:10,lineHeight:1.4}}>Valores mínimos de CLD: ver Tabla 415-1.c, Capítulo 4 del RETILAP.</div>
              <Sel label="Tipo instalación iluminación natural (Techo / Ventanas / Ambas)" value={I.instNat||"—"} onChange={v=>ui("instNat",v)} options={["—","Techo","Ventanas","Ambas","No aplica"]}/>
              <Inp label="Observación (tipo instalación natural)" value={I.instNatObs||""} onChange={v=>ui("instNatObs",v)} placeholder="Ej: ventanal lateral oriente"/>
            </>}
        </Acc>

        <Acc title="Bombillas / lámparas">
          <Inp label="Fabricante y referencia" value={I.bombFab||""} onChange={v=>ui("bombFab",v)}/>
          <G2><Inp label="Tipo de bombilla" value={I.bombTipo||""} onChange={v=>ui("bombTipo",v)}/><Inp label="Potencia (W)" value={I.bombW||""} onChange={v=>ui("bombW",v)} type="number"/></G2>
          <G2><Inp label="Lúmenes iniciales 100h (lm)" value={I.bombLm||""} onChange={v=>ui("bombLm",v)} type="number"/><Inp label="Período reemplazo bombillas (horas)" value={I.bombReemplazoH||""} onChange={v=>ui("bombReemplazoH",v)} type="number"/></G2>
          <Inp label="Factor de depreciación de lúmenes" value={I.bombDeprec||""} onChange={v=>ui("bombDeprec",v)}/>
        </Acc>

        <Acc title="Luminaria">
          <Inp label="Fabricante y referencia" value={I.lumFab||""} onChange={v=>ui("lumFab",v)}/>
          <G2><Inp label="Bombillas por luminaria" value={I.lumBombPor||""} onChange={v=>ui("lumBombPor",v)} type="number"/><Inp label="Potencia total por luminaria (W)" value={I.lumPotTotal||""} onChange={v=>ui("lumPotTotal",v)} type="number"/></G2>
        </Acc>

        <Acc title="Controles">
          <G2><Inp label="Tipo manual (switches)" value={I.ctrlManual||""} onChange={v=>ui("ctrlManual",v)}/><Inp label="Tipo de control automático" value={I.ctrlAuto||""} onChange={v=>ui("ctrlAuto",v)}/></G2>
        </Acc>

        <Acc title="Iluminación artificial">
          <G2><Inp label="Número de luminarias" value={I.numLum||""} onChange={v=>ui("numLum",v)} type="number"/><Inp label="Cálculo inicial iluminancia prom. (lux)" value={I.calcIlumProm||""} onChange={v=>ui("calcIlumProm",v)} type="number"/></G2>
          <G2><Inp label="Factor de mantenimiento estimado" value={I.factorMant||""} onChange={v=>ui("factorMant",v)} type="number"/><Inp label="Iluminancia prom. mínima mantenida (lux)" value={I.calcIlumMant||""} onChange={v=>ui("calcIlumMant",v)} type="number"/></G2>
          <G2><Inp label="Altura plano de trabajo sobre piso (m)" value={I.hPlano||""} onChange={v=>ui("hPlano",v)} type="number"/><Inp label="Altura luminarias sobre plano (m)" value={I.hLumPlano||""} onChange={v=>ui("hLumPlano",v)} type="number"/></G2>
          <Inp label="Altura suspensión de luminarias desde el techo (m)" value={I.hSusp||""} onChange={v=>ui("hSusp",v)} type="number"/>
          <G2><Inp label="Distancia entre centros — largo (m)" value={I.distLargo||""} onChange={v=>ui("distLargo",v)} type="number"/><Inp label="Distancia entre centros — ancho (m)" value={I.distAncho||""} onChange={v=>ui("distAncho",v)} type="number"/></G2>
          <G2><Inp label="Carga eléctrica instalada (kW)" value={I.cargaKw||""} onChange={v=>ui("cargaKw",v)} type="number"/><Inp label="Factor de potencia" value={I.factorPot||""} onChange={v=>ui("factorPot",v)} type="number"/></G2>
          <Inp label="VEEI — W/m² por cada 100 lux" value={I.veei||""} onChange={v=>ui("veei",v)} type="number"/>
        </Acc>

        <Acc title="Mantenimiento (meses)">
          <G2><Inp label="Limpieza de ventanas" value={I.mantVentanas||""} onChange={v=>ui("mantVentanas",v)} type="number"/><Inp label="Limpieza de techos" value={I.mantTechos||""} onChange={v=>ui("mantTechos",v)} type="number"/></G2>
          <G2><Inp label="Limpieza de luminarias" value={I.mantLuminarias||""} onChange={v=>ui("mantLuminarias",v)} type="number"/><Inp label="Reemplazo de bombillas" value={I.mantBombillas||""} onChange={v=>ui("mantBombillas",v)} type="number"/></G2>
          <Inp label="Limpieza/mantenimiento de techo, paredes y pisos" value={I.mantTPP||""} onChange={v=>ui("mantTPP",v)} type="number"/>
        </Acc>

        <Acc title="Inspección general (F-OI-06-02)">
          <F label="Descripción del área"><textarea style={{...si(),resize:"vertical",minHeight:42}} value={I.descripcion||""} onChange={e=>ui("descripcion",e.target.value)}/></F>
          <Inp label="Clasificación del equipo" value={I.claseEquipo||""} onChange={v=>ui("claseEquipo",v)}/>
          <Inp label="Especificación de las bombillas" value={I.especBombillas||""} onChange={v=>ui("especBombillas",v)}/>
          <G2><Inp label="Número de filas" value={I.numFilas||""} onChange={v=>ui("numFilas",v)} type="number"/><Inp label="Luminarias por fila" value={I.lumPorFila||""} onChange={v=>ui("lumPorFila",v)} type="number"/></G2>
          <Inp label="Espacios entre luminarias (m)" value={I.espacios||""} onChange={v=>ui("espacios",v)}/>
          <F label="Iluminación local o complementaria"><textarea style={{...si(),resize:"vertical",minHeight:42}} value={I.ilumLocal||""} onChange={e=>ui("ilumLocal",e.target.value)}/></F>
        </Acc>

        <Acc title="Responsables">
          <G2><Inp label="Diseñador del sistema" value={I.disenador||""} onChange={v=>ui("disenador",v)}/><Inp label="Fecha" value={I.disenadorFecha||""} onChange={v=>ui("disenadorFecha",v)} type="date"/></G2>
          <G2><Inp label="Responsable" value={I.responsable||""} onChange={v=>ui("responsable",v)}/><Inp label="Matrícula profesional N°" value={I.matricula||""} onChange={v=>ui("matricula",v)}/></G2>
        </Acc>

        <Div label="Alumbrado de emergencia (F-OI-06-05)"/>
        <F label="¿El área tiene alumbrado de emergencia?"><div style={{display:"flex",gap:8}}>{["Sí","No"].map(o=><button key={o} onClick={()=>ui("emergTiene",o)} style={{flex:1,padding:"10px",background:(af.info?.emergTiene||"No")===o?C.accent:"#1e2438",border:`1.5px solid ${(af.info?.emergTiene||"No")===o?C.accent:C.border}`,borderRadius:8,color:(af.info?.emergTiene||"No")===o?"#1a1f2e":C.muted,fontFamily:F0,fontSize:14,fontWeight:700,cursor:"pointer"}}>{o}</button>)}</div></F>
        {af.info?.emergTiene==="Sí"&&<>
          <G2><Inp label="Luminarias, tipo" value={af.info?.emergTipo||""} onChange={v=>ui("emergTipo",v)} placeholder="Ej: LED autónoma 90 min"/><Inp label="Número de luminarias" value={af.info?.emergNum||""} onChange={v=>ui("emergNum",v)} type="number"/></G2>
          <Sel label="Condición de las luminarias" value={af.info?.emergCond||"Limpio"} onChange={v=>ui("emergCond",v)} options={["Limpio","Medio","Sucio"]}/>
          <F label="Observaciones (alumbrado de emergencia)"><textarea style={{...si(),resize:"vertical",minHeight:42}} value={af.info?.emergObs||""} onChange={e=>ui("emergObs",e.target.value)} placeholder="Hallazgos, tiempo de autonomía, señalización..."/></F>
          <div style={{fontSize:11,color:C.muted,marginTop:4,lineHeight:1.4}}>El esquema de distribución y la tabla de mediciones (puntos / lux a nivel del suelo) se imprimen en blanco para diligenciar en campo.</div>
        </>}
      </>;})()}

      {tab==="plano"&&<>
        <div style={{background:C.blueBg,borderRadius:7,padding:"9px 12px",marginBottom:12,border:`1px solid ${C.blue}44`,fontSize:12,color:C.blue}}>📐 Dibuja el plano, coloca las luminarias y delimita las zonas de tarea visual</div>
        {af.largo&&af.ancho?<Plano largo={af.largo} ancho={af.ancho} lums={af.luminarias} plano={af.plano} onChange={p=>ua("plano",p)}/>:<div style={{background:"#2a1a0a",borderRadius:7,padding:"10px 12px",border:`1px solid #fb923c`,fontSize:12,color:"#fb923c"}}>⚠️ Ingresa las dimensiones en 📋 Info para generar el plano</div>}
      </>}

      {tab==="atv"&&<>
        <div style={{background:C.tealBg,borderRadius:7,padding:"9px 12px",marginBottom:12,border:`1px solid ${C.teal}44`,fontSize:12,color:C.teal}}>🔍 <strong>Puestos de trabajo</strong><br/><span style={{fontSize:11,opacity:0.85}}>Registra aquí cada puesto de trabajo o área de tarea visual del espacio</span></div>
        <F label="¿El área contiene puestos de trabajo?"><div style={{display:"flex",gap:8}}>{["Sí","No"].map(o=><button key={o} onClick={()=>{ua("tieneATV",o==="Sí");if(o==="Sí"&&af.atvs.length===0)addAtv();}} style={{flex:1,padding:"10px",background:af.tieneATV===(o==="Sí")?C.teal:"#1e2438",border:`1.5px solid ${af.tieneATV===(o==="Sí")?C.teal:C.border}`,borderRadius:8,color:af.tieneATV===(o==="Sí")?"#0a2525":C.muted,fontFamily:F0,fontSize:14,fontWeight:700,cursor:"pointer"}}>{o}</button>)}</div></F>
        {af.tieneATV&&<>{af.atvs.map(atv=><ATVCard key={atv.id} atv={atv} version={proj.version} zonas={(af.plano?.elements||[]).filter(e=>e.type==="zona").map(e=>e.name).filter(Boolean)} onUpdate={p=>uAtv(atv.id,p)} onDelete={()=>delAtv(atv.id)}
              onCapture={(atvId,minE,editInfo)=>{
                // Save directly to af.atvs (form not yet saved to areas)
                if(editInfo){
                  setAtvEdit({atvId,reading:editInfo.reading,idx:editInfo.idx,inForm:true});
                  setAtvLux(String(editInfo.reading.lux));
                  setAtvObs(editInfo.reading.obs||"");
                  setAtvPhoto(editInfo.reading.photo||"nophoto");
                } else {
                  setAtvCapture({atvId,minE,inForm:true});
                  setAtvPhoto(null); setAtvLux(""); setAtvObs("");
                }
              }}/>)}<button onClick={addAtv} style={sb(C.tealBg,C.teal,{border:`1.5px solid ${C.teal}`,fontSize:12,marginTop:4})}>+ Agregar puesto de trabajo</button></>}
      </>}

      {editAreaId
        ?<G2 gap={8}>
          <button style={sb("#1e2438",C.muted,{border:`1px solid ${C.border}`,marginTop:14,fontSize:12})} onClick={cancelEdit}>Cancelar</button>
          <button style={sb(C.blue,"#0a1020",{marginTop:14,border:`1.5px solid ${C.blue}`})} onClick={saveEditArea}>✓ Guardar cambios</button>
        </G2>
        :<button style={sb(C.accent,"#1a1f2e",{marginTop:14})} onClick={addArea}>+ Agregar área y comenzar medición</button>
      }
    </div>
  </div>;

  // ── MEDIR ─────────────────────────────────────────────────────
  const vMedir=()=>{
    if(!actArea)return <div style={{padding:28,textAlign:"center",color:C.muted}}><div style={{fontSize:38,marginBottom:10}}>📍</div><div style={{fontSize:14,marginBottom:14,color:C.text2}}>Selecciona un área</div>{areas.map(a=><button key={a.id} onClick={()=>setActId(a.id)} style={sb(C.card2,C.accent,{border:`1.5px solid ${C.accent}`,marginBottom:7})}>{a.name}</button>)}{!areas.length&&<button style={sb()} onClick={()=>setView("areas")}>Crear primera área</button>}</div>;
    const st=stats(actArea.readings),total=actArea.gridCols*actArea.gridRows,prog=actArea.readings.length/total;
    return <div>
      <div style={{padding:"14px 16px 0"}}>
        <F label="Área activa"><select style={si()} value={actId} onChange={e=>setActId(Number(e.target.value))}>{areas.map(a=><option key={a.id} value={a.id}>{a.name} ({a.readings.length}/{a.gridCols*a.gridRows})</option>)}</select></F>
        <div style={{background:C.border,borderRadius:99,height:7,marginBottom:6,overflow:"hidden"}}><div style={{height:"100%",borderRadius:99,background:prog>=1?C.green:C.accent,width:`${Math.min(prog,1)*100}%`,transition:"width 0.3s"}}/></div>
        <div style={{fontSize:11,color:C.muted,textAlign:"center",marginBottom:12}}>{actArea.readings.length}/{total} puntos · plano: {actArea.planoH}m ({actArea.planoTipo})</div>
        <div style={{marginBottom:14}}>
          <div style={sl()}>Plano {actArea.gridCols}×{actArea.gridRows}</div>
          <div style={{background:"#1e2438",border:`1px solid ${C.border}`,borderRadius:9,padding:10,overflowX:"auto"}}>
            <div style={{display:"inline-grid",gridTemplateColumns:`repeat(${actArea.gridCols},1fr)`,gap:5,minWidth:actArea.gridCols*44}}>
              {Array.from({length:actArea.gridRows*actArea.gridCols},(_,i)=>{const r=actArea.readings[i];const isCur=actArea.readings.length===i;return <div key={i} onClick={()=>r&&openEdit(r)} style={{width:40,height:40,borderRadius:7,border:`2px solid ${isCur?C.accent:r?C.green+"90":C.border}`,background:isCur?`${C.accent}22`:r?`${C.green}18`:"#161b2a",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",cursor:r?"pointer":"default"}}><span style={{fontWeight:700,fontSize:11,color:r?C.green:C.muted,fontFamily:M0}}>{i+1}</span>{r&&<span style={{fontSize:10,color:C.green,fontWeight:700}}>{r.lux}</span>}</div>;})}
            </div>
            <div style={{fontSize:10,color:C.muted,marginTop:6,textAlign:"center"}}>Toca un punto para editarlo</div>
          </div>
        </div>
        <button onClick={openCap} style={sb("#1a3528",C.green,{border:`2px solid ${C.green}`,fontSize:15,padding:"17px",marginBottom:4})}>📷 FOTOGRAFIAR + REGISTRAR</button>
        <div style={{fontSize:10,color:C.muted,textAlign:"center",marginBottom:12,background:"#1e2438",borderRadius:6,padding:"5px 10px"}}>📱 Cámara activa en iPhone (Vercel) · En preview usa 🖼️ para subir foto</div>
      </div>
      {st&&<div style={{padding:"0 16px"}}>
        <div style={sl()}>Resultados en tiempo real</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:13}}>
          {[{v:st.avg.toFixed(1),u:"lux",l:"Ē Promedio",pass:st.avg>=actArea.minE&&okMax(actArea,st),req:hasMax(actArea)?`${actArea.minE}–${actArea.maxE}`:`≥${actArea.minE}`},{v:st.uo.toFixed(3),u:"",l:"Uniformidad Uo",pass:st.uo>=actArea.minUo,req:`≥${actArea.minUo}`},{v:st.min.toFixed(0),u:"lux",l:"E Mínima",pass:null},{v:st.max.toFixed(0),u:"lux",l:"E Máxima",pass:null}].map((x,i)=><div key={i} style={{background:C.card2,border:`1.5px solid ${x.pass===null?C.border:x.pass?C.green+"60":C.red+"60"}`,borderRadius:9,padding:"11px 7px",textAlign:"center"}}><div style={{fontSize:26,fontWeight:700,lineHeight:1.1,color:x.pass===null?C.accentL:x.pass?C.green:C.red}}>{x.v}<span style={{fontSize:11,color:C.muted,marginLeft:2}}>{x.u}</span></div><div style={{fontSize:11,color:C.text2,marginTop:3,fontWeight:600}}>{x.l}</div>{x.pass!==null&&<div style={{marginTop:5}}><Badge pass={x.pass}/></div>}{x.req&&<div style={{fontSize:10,color:C.muted,marginTop:3}}>{x.req} lux</div>}</div>)}
        </div>
      </div>}
      <div style={{padding:"0 16px 90px"}}>
        <div style={sl()}>{actArea.readings.length} pts · toca ✏️ para editar</div>
        {!actArea.readings.length&&<div style={{color:C.muted,fontSize:13,textAlign:"center",padding:"14px 0"}}>Toma la primera foto 👆</div>}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
          {actArea.readings.map(r=><div key={r.id} style={{borderRadius:9,overflow:"hidden",border:`1.5px solid ${r.lux>=actArea.minE?C.green+"60":C.red+"60"}`,background:C.card2}}>
            <img src={r.photo} alt="" style={{width:"100%",display:"block"}}/>
            <div style={{padding:"7px 9px"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:2}}><span style={{fontSize:12,fontWeight:700,color:C.accentL,fontFamily:M0}}>P{r.pointNum}</span><span style={{fontSize:15,fontWeight:700,color:r.lux>=actArea.minE?C.green:C.red,fontFamily:M0}}>{r.lux}<span style={{fontSize:9,marginLeft:2}}>lux</span></span></div>{r.obs&&<div style={{fontSize:10,color:C.muted}}>{r.obs}</div>}</div>
            <div style={{display:"flex",borderTop:`1px solid ${C.border}`}}>
              <button onClick={()=>openEdit(r)} style={{flex:1,padding:"7px",background:"none",border:"none",color:C.accentL,cursor:"pointer",fontSize:12,fontFamily:F0,fontWeight:600}}>✏️</button>
              <div style={{width:1,background:C.border}}/>
              <button onClick={()=>delR(actArea.id,r.id)} style={{flex:1,padding:"7px",background:"none",border:"none",color:C.red,cursor:"pointer",fontSize:12,fontFamily:F0,fontWeight:600}}>✕</button>
            </div>
          </div>)}
        </div>
      </div>
    </div>;
  };

  // ── RESUMEN ───────────────────────────────────────────────────
  // ── PDF/ZIP export ────────────────────────────────────────────
  const [libsOk,setLibsOk]=useState(false);
  const [expMsg,setExpMsg]=useState("");
  useEffect(()=>{
    let n=0;
    const urls=["https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js","https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"];
    const chk=()=>{n++;if(n===urls.length)setLibsOk(true);};
    urls.forEach(url=>{if(document.querySelector(`script[src="${url}"]`)){chk();return;}const s=document.createElement("script");s.src=url;s.onload=chk;document.head.appendChild(s);});
  },[]);

  const exportZip=async()=>{
    if(!window.JSZip)return;setExpMsg("Generando ZIP...");
    const zip=new window.JSZip();
    areas.forEach(a=>{
      const folderName=a.name.replace(/[^a-zA-Z0-9_\-]/g,"_");
      const f=zip.folder(folderName);
      // Fotos medición general
      a.readings.forEach(r=>{
        if(r.photo)f.file(`General_P${r.pointNum}_${r.lux}lux.jpg`,r.photo.replace(/^data:image\/jpeg;base64,/,""),{base64:true});
      });
      // Fotos zonas de tarea visual
      if(a.tieneATV&&a.atvs?.length){
        a.atvs.forEach(atv=>{
          if(!atv.readings.length)return;
          const atvFolder=f.folder(`ATV_${(atv.nombre||"zona").replace(/[^a-zA-Z0-9_\-]/g,"_")}`);
          atv.readings.forEach(r=>{
            if(r.photo)atvFolder.file(`ATV_P${r.punto}_${r.lux}lux.jpg`,r.photo.replace(/^data:image\/jpeg;base64,/,""),{base64:true});
          });
        });
      }
    });
    const blob=await zip.generateAsync({type:"blob"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`ILUMIRA_${proj.nOferta||"Fotos"}.zip`;a.click();
    setExpMsg("");
  };

  const exportPdf=async()=>{
    if(!window.jspdf){setExpMsg("Cargando librerías, espera...");return;}
    setExpMsg("Generando PDF...");
    try{
      const {jsPDF}=window.jspdf;
      const doc=new jsPDF({orientation:"portrait",unit:"mm",format:"a4"});
      const W=210,M=14;let y=0,tx=0;

      const bg=()=>{doc.setFillColor(255,255,255);doc.rect(0,0,W,297,"F");};
      const drawPlano=(x0,y0,bw,bh,ar,showPts)=>{
        const els=ar.plano?.elements||[];
        if(!els.length&&!showPts)return false;
        const L=parseFloat(ar.largo)||5,A=parseFloat(ar.ancho)||4,pad=6;
        const sc=Math.min((bw-pad*2)/L,(bh-pad*2)/A);
        const rw=L*sc,rh=A*sc,ox=x0+(bw-rw)/2,oy=y0+(bh-rh)/2;
        const mx=v=>ox+v*sc,my=v=>oy+v*sc;
        doc.setDrawColor(70,70,70);doc.setLineWidth(0.5);doc.rect(ox,oy,rw,rh);
        doc.setFont("helvetica","normal");doc.setFontSize(5.5);doc.setTextColor(110,110,110);
        doc.text(`${L} m`,ox+rw/2,oy-1.4,{align:"center"});
        doc.text(`${L} m`,ox+rw/2,oy+rh+3.2,{align:"center"});
        doc.text(`${A} m`,ox-3.2,oy+rh/2,{align:"center",angle:90});
        doc.text(`${A} m`,ox+rw+3.4,oy+rh/2,{align:"center",angle:90});
        doc.setDrawColor(130,130,130);doc.setLineWidth(0.3);
        els.filter(e=>e.type==="free"&&e.path?.length>1).forEach(e=>{for(let i=1;i<e.path.length;i++)doc.line(mx(e.path[i-1].x),my(e.path[i-1].y),mx(e.path[i].x),my(e.path[i].y));});
        els.filter(e=>e.type==="zona"&&e.path?.length>2).forEach(e=>{
          doc.setDrawColor(170,130,30);doc.setLineWidth(0.5);doc.setLineDashPattern([1.2,1],0);
          const p=e.path;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];doc.line(mx(a.x),my(a.y),mx(b.x),my(b.y));}
          doc.setLineDashPattern([],0);
          const cx=p.reduce((s,q)=>s+q.x,0)/p.length,cy=p.reduce((s,q)=>s+q.y,0)/p.length;
          doc.setFont("helvetica","bold");doc.setFontSize(6);doc.setTextColor(150,110,20);doc.text(String(e.name||"Zona"),mx(cx),my(cy),{align:"center"});
        });
        els.filter(e=>e.type==="lum").forEach(e=>{
          const cx=mx(e.x),cy=my(e.y);doc.setDrawColor(60,60,60);doc.setFillColor(250,205,70);doc.setLineWidth(0.4);doc.circle(cx,cy,1.5,"FD");
          doc.setFont("helvetica","normal");doc.setFontSize(4.6);doc.setTextColor(90,90,90);doc.text(`L${(e.li||0)+1}`,cx,cy+2.9,{align:"center"});
        });
        // Puntos de medición numerados (cuadrícula automática dentro del área)
        if(showPts){
          const cols=ar.gridCols||1,rows=ar.gridRows||1;
          for(let r=0;r<rows;r++)for(let cc=0;cc<cols;cc++){
            const idx=r*cols+cc,hasR=!!(ar.readings&&ar.readings[idx]);
            const px=ox+(cc+0.5)*(rw/cols),py=oy+(r+0.5)*(rh/rows);
            doc.setDrawColor(30,40,70);doc.setFillColor(hasR?40:210,hasR?55:210,hasR?95:210);doc.setLineWidth(0.3);doc.circle(px,py,1.7,"FD");
            doc.setFont("helvetica","bold");doc.setFontSize(6);doc.setTextColor(0,0,0);doc.text(String(idx+1),px+2.4,py+1.1);
          }
        }
        doc.setTextColor(0,0,0);doc.setLineDashPattern([],0);
        return true;
      };
      const ln=(yy,x1=M,x2=W-M,lw=0.3)=>{doc.setDrawColor(0,0,0);doc.setLineWidth(lw);doc.line(x1,yy,x2,yy);};
      const bx=(x,yy,w,h,fr=[255,255,255],drw=true)=>{doc.setFillColor(...fr);if(drw){doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(x,yy,w,h,"FD");}else{doc.rect(x,yy,w,h,"F");}};
      const t=(str,x,yy,sz=8,bold=false,col=[0,0,0])=>{doc.setFontSize(sz);doc.setFont("helvetica",bold?"bold":"normal");doc.setTextColor(...col);doc.text(String(str||""),x,yy);};
      const tc=(str,x,yy,sz=8,bold=false,col=[0,0,0])=>{doc.setFontSize(sz);doc.setFont("helvetica",bold?"bold":"normal");doc.setTextColor(...col);doc.text(String(str||""),x,yy,{align:"center"});};
      // Estampa una firma (dataURL PNG) ajustada a maxW×maxH, con su base apoyada en la línea yy
      const placeSig=(img,x,yy,maxW=42,maxH=15)=>{if(!img)return;try{const p=doc.getImageProperties(img);const r=Math.min(maxW/p.width,maxH/p.height);const w=p.width*r,h=p.height*r;doc.addImage(img,"PNG",x,yy-h,w,h);}catch(e){}};
      const newPage=()=>{doc.addPage();bg();y=M;};
      const checkPage=(needed=20)=>{if(y+needed>282){newPage();}};
      // Encabezado oficial de formato (título + código/versión/fecha)
      const fmtHead=(titulo,codigo,version,fecha,pagina="1 de 1")=>{
        newPage();
        const hW=W-M*2,hH=18,rW=46,rx=M+hW-rW;
        doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);
        doc.rect(M,M,hW,hH); doc.line(rx,M,rx,M+hH);
        const lW=26,lH=lW/2.835; try{doc.addImage(LOGO_ASIK,"JPEG",M+3,M+(hH-lH)/2,lW,lH);}catch(e){}
        const tX=M+lW+8; doc.line(tX-4,M,tX-4,M+hH);
        doc.setFont("helvetica","bold");doc.setFontSize(11);doc.setTextColor(0,0,0);
        const midX=(tX-4+rx)/2;
        const tl=doc.splitTextToSize(String(titulo).toUpperCase(),rx-(tX-4)-6);
        let ty=M+hH/2-(tl.length-1)*2.4+1.6; tl.forEach(l=>{doc.text(l,midX,ty,{align:"center"});ty+=4.8;});
        const rrH=hH/4;
        for(let i=1;i<4;i++) doc.line(rx,M+rrH*i,M+hW,M+rrH*i);
        doc.setFontSize(6.8);doc.setFont("helvetica","normal");
        doc.text(`Código: ${codigo}`,rx+1.5,M+rrH-1.5);
        doc.text(`Versión: ${version}`,rx+1.5,M+rrH*2-1.5);
        doc.text(`Fecha: ${fecha}`,rx+1.5,M+rrH*3-1.5);
        doc.text(`Página: ${pagina}`,rx+1.5,M+rrH*4-1.5);
        y=M+hH+7;
      };
      const kv=(label,val,lw=44)=>{checkPage(8);t(label,M,y,8,true);const ls=doc.splitTextToSize(String(val||"—"),W-M*2-lw);doc.setFontSize(8);doc.setFont("helvetica","normal");doc.setTextColor(0,0,0);doc.text(ls,M+lw,y);y+=Math.max(ls.length*4.2,5.6);};
      const para=(label,val)=>{checkPage(14);t(label,M,y,8,true);y+=4.6;const ls=doc.splitTextToSize(String(val||"—"),W-M*2);doc.setFontSize(8);doc.setFont("helvetica","normal");doc.setTextColor(0,0,0);ls.forEach(l=>{checkPage(6);doc.text(l,M,y);y+=4.2;});y+=2.5;};
      const secTitle=(txt)=>{checkPage(12);doc.setFillColor(220,225,235);doc.rect(M-1,y-4,W-M*2+2,7,"F");t(txt,M,y,8.5,true);y+=8;};

      // ══ PORTADA ══
      bg();
      doc.setFillColor(26,31,46);doc.rect(0,0,W,50,"F");
      t("ILUMIRA",M,20,22,true,[240,165,0]);
      t(`Gestión y Medición de Iluminación · ${NORMAS[proj.version].res}`,M,28,8,false,[180,185,200]);
      t("INFORME TÉCNICO DE INSPECCIÓN ILUMINARIA",M,35,7.5,false,[100,110,140]);
      {const plW=34,plH=plW/2.835; try{doc.addImage(LOGO_ASIK,"JPEG",W-M-plW,11,plW,plH);}catch(e){t("ASIK",W-M,18,11,true,[240,165,0]);}}
      doc.setFontSize(7);doc.setFont("helvetica","normal");doc.setTextColor(140,150,170);
      doc.text("Inspección y Certificaciones",W-M,28,{align:"right"});
      y=58;
      [["Lugar de la inspección:",proj.lugar||"—"],
       ["Norma evaluada:",NORMAS[proj.version].res],
       ["Dirección:",`${proj.direccion||"—"}, ${proj.ciudad||"—"}`],
       ["N° Oferta:",proj.nOferta||"—"],
       ["Fecha:",proj.fecha||"—"],
       ["Cliente:",proj.cliente||"—"],
       ["Empresa inspectora:",proj.empresa||"—"]
      ].forEach(([k,v])=>{t(k,M,y,8,true);const ls=doc.splitTextToSize(v,W-M*2-40);doc.setFontSize(8);doc.setFont("helvetica","normal");doc.setTextColor(0,0,0);doc.text(ls,M+42,y);y+=ls.length>1?ls.length*5:7;});
      y+=4;ln(y);y+=8;
      t("EQUIPO DE MEDIDA",M,y,9,true);y+=7;
      [["Marca/Ref.",`${proj.equipoMarca||"—"} ${proj.equipoRef||""}`],
       ["N° Serial",proj.equipoSerial||"—"],
       ["N° Cert. Calibración",proj.equipoCertNum||"—"],
       ["Fecha calibración",proj.equipoCertFecha||"—"]
      ].forEach(([k,v])=>{t(k+":",M,y,7.5,false,[80,80,100]);t(v,M+38,y,8);y+=6;});
      y+=4;ln(y);y+=8;
      t("RESPONSABLES",M,y,9,true);y+=7;
      [["Director Técnico",proj.dirNombre,proj.dirCedula,proj.dirProfesion,proj.dirMatricula,proj.dirCertificado],
       ["Inspector",proj.inspector,proj.cedula,proj.profesion,proj.matricula,proj.certificado]
      ].forEach(([rol,nom,cc,pro,mat,cert])=>{
        doc.setFillColor(220,225,235);doc.rect(M-1,y-5,W-M*2+2,8,"F");
        t(rol,M,y,8.5,true);y+=6;
        t(`Nombre: ${nom||"—"}  |  Doc: ${cc||"—"}  |  Profesión: ${pro||"—"}`,M+2,y,7.5);y+=5;
        t(`Matrícula: ${mat||"—"}  |  Certificado: ${cert||"—"}`,M+2,y,7.5);y+=8;
      });

      // ══ FORMATOS DE INSPECCIÓN (una vez por inspección) — solo 2010 ══
      if(proj.version==="2010"){
        // ── F-OI-01-07 Orden de Trabajo (estructura de recuadros) ──
        const ot=proj.ot||{};
        fmtHead("Orden de Trabajo","F-OI-01-07","5","2017-02-01","1 de 1");
        const fullW=W-M*2;
        const box=(x,yy,w,h)=>{doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(x,yy,w,h);};
        const fld=(label,val,x,w,lblW)=>{t(label,x,y+4.7,8,true);box(x+lblW,y,w-lblW,7);doc.setFont("helvetica","normal");doc.setFontSize(8);doc.setTextColor(0,0,0);doc.text(doc.splitTextToSize(String(val||""),w-lblW-3)[0]||"",x+lblW+2,y+4.7);};
        fld("OT N°:",ot.otNum,M,fullW/2-2,16); fld("Fecha:",ot.fecha,M+fullW/2+2,fullW/2-2,14); y+=9;
        fld("Oferta N°:",ot.ofertaNum,M,fullW/2-2,18); fld("Tel / Cel:",ot.telCel,M+fullW/2+2,fullW/2-2,16); y+=9;
        fld("Cliente:",ot.cliente,M,fullW,16); y+=9;
        fld("Contacto:",ot.contacto,M,fullW,18); y+=10;
        const bigBox=(title,val,h)=>{checkPage(h+3);box(M,y,fullW,h);doc.setFont("helvetica","bold");doc.setFontSize(8);doc.setTextColor(0,0,0);doc.text(title,W/2,y+4.5,{align:"center"});doc.setFont("helvetica","normal");doc.setFontSize(8);const ls=doc.splitTextToSize(String(val||""),fullW-6);let ty=y+9.5;ls.forEach(l=>{if(ty<y+h-1){doc.text(l,M+3,ty);ty+=4.1;}});y+=h+2;};
        bigBox("Ubicación y nombre del proyecto:",ot.ubicacion,18);
        bigBox("Alcance:",ot.alcance,18);
        bigBox("Inspectores:",ot.inspectores,15);
        bigBox("Actividades a desarrollar",ot.actividades,18);
        bigBox("Procedimientos internos a utilizar:",ot.procedimientos,15);
        bigBox("Observaciones:",ot.obs,15);
        checkPage(18); doc.setDrawColor(200,40,40);doc.setLineWidth(0.4);doc.rect(M,y,fullW,13);
        doc.setTextColor(200,40,40);doc.setFontSize(6.8);doc.setFont("helvetica","normal");
        {const nota=doc.splitTextToSize("NOTA: En caso de presentar conflicto de intereses, absténgase de firmar esta orden, informe inmediatamente al Director Técnico o al Coordinador de Calidad y declare que está impedido para aceptar esta orden de trabajo en el formato F-RH-01-14 Conflicto de Interés.",fullW-4);let ny=y+3.2;nota.forEach(l=>{doc.text(l,M+2,ny);ny+=3.1;});}
        y+=26; doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);
        checkPage(16); const sigW=70;
        ln(y,M,M+sigW); ln(y,W-M-sigW,W-M);
        placeSig(proj.firmaDirector,M+4,y-0.6,sigW-8,14); placeSig(proj.firmaInspector,W-M-sigW+4,y-0.6,sigW-8,14);
        t("Firma Director Técnico",M,y+4,7.5); t("Firma de Inspectores",W-M-sigW,y+4,7.5); y+=10;

        // ── F-OI-01-06 Análisis Seguro de Trabajo (estructura oficial) ──
        const a=proj.ast||{};
        fmtHead("Análisis Seguro de Trabajo","F-OI-01-06","5","2019-12-10","1 de 1");
        const aW=W-M*2;
        const abox=(x,yy,w,h)=>{doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(x,yy,w,h);};
        const afld=(label,val,x,w,lblW,h=6.5)=>{t(label,x,y+4.4,7.5,true);abox(x+lblW,y,w-lblW,h);doc.setFont("helvetica","normal");doc.setFontSize(7.5);doc.setTextColor(0,0,0);doc.text((doc.splitTextToSize(String(val||""),w-lblW-3)[0]||""),x+lblW+2,y+4.4);};
        const cbox=(x,yy,on)=>{const s=3.6,by=yy-3.3;doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(x,by,s,s);if(on){doc.setFont("helvetica","bold");doc.setFontSize(7.5);doc.setTextColor(0,0,0);doc.text("X",x+s/2,by+s-0.85,{align:"center"});}};
        const abar=(txt5)=>{checkPage(9);doc.setFillColor(225,228,235);doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,aW,6,"FD");doc.setFont("helvetica","bold");doc.setFontSize(7.2);doc.setTextColor(0,0,0);doc.text(txt5,W/2,y+4,{align:"center"});y+=6;};
        afld("FECHA:",a.fecha,M,aW/2-2,16);afld("TIEMPO ESTIMADO (Hrs):",a.tiempoHrs,M+aW/2+2,aW/2-2,40);y+=8;
        afld("PROYECTO:",a.proyecto,M,aW/2-2,22);afld("CLIENTE:",a.cliente,M+aW/2+2,aW/2-2,18);y+=8;
        afld("DIRECCIÓN:",a.direccion,M,aW/2-2,22);afld("CIUDAD:",a.ciudad,M+aW/2+2,aW/2-2,18);y+=9;
        // Cajas inspector / trabajo
        {const bw=aW/2-2,bh=13;abox(M,y,bw,bh);abox(M+aW/2+2,y,bw,bh);
         doc.setFont("helvetica","bold");doc.setFontSize(6.8);doc.setTextColor(0,0,0);
         doc.text("NOMBRE DEL INSPECTOR(ES)",M+bw/2,y+3.4,{align:"center"});doc.text("TRABAJO A REALIZAR",M+aW/2+2+bw/2,y+3.4,{align:"center"});
         doc.setFont("helvetica","normal");doc.setFontSize(7.2);
         let iy=y+7;doc.splitTextToSize(String(a.inspectores||""),bw-4).forEach(l=>{if(iy<y+bh-1){doc.text(l,M+2,iy);iy+=3.4;}});
         let ty=y+7;doc.splitTextToSize(String(a.trabajo||""),bw-4).forEach(l=>{if(ty<y+bh-1){doc.text(l,M+aW/2+4,ty);ty+=3.4;}});
         y+=bh+2;}
        // Equipos a utilizar
        {const bh=10;doc.setFont("helvetica","bold");doc.setFontSize(6.8);doc.setTextColor(0,0,0);doc.text("EQUIPOS A UTILIZAR (Herramientas o equipos de trabajo):",M+1,y+3);abox(M,y,aW,bh);
         doc.setFont("helvetica","normal");doc.setFontSize(7.2);let ey=y+7;doc.splitTextToSize(String(a.equipos||""),aW-4).forEach(l=>{if(ey<y+bh-1){doc.text(l,M+2,ey);ey+=3.4;}});y+=bh+3;}
        // Condiciones
        abar('CONDICIONES DE SEGURIDAD DEL LUGAR DE TRABAJO Y EQUIPOS  ( MARQUE CON "X" )');
        AST_COND.forEach((c,i)=>{const v=(a.cond||{})[i]||"";const ls=doc.splitTextToSize(`${i+1}. ${c}`,aW-30);const rh=Math.max(ls.length*3.0,4.6)+1.2;
          if(y+rh>284){newPage();}
          abox(M,y,aW,rh);doc.line(M+aW-30,y,M+aW-30,y+rh);doc.line(M+aW-15,y,M+aW-15,y+rh);
          doc.setFont("helvetica","normal");doc.setFontSize(6.9);doc.setTextColor(0,0,0);let ty=y+3.4;ls.forEach(l=>{doc.text(l,M+2,ty);ty+=3.2;});
          const mY=y+rh/2+1;t("SI",M+aW-28,mY,6.8,true);cbox(M+aW-21,mY,v==="SI");t("NO",M+aW-13,mY,6.8,true);cbox(M+aW-6,mY,v==="NO");y+=rh;});
        {const rh=6.5;abox(M,y,aW,rh);doc.setFont("helvetica","bold");doc.setFontSize(6.9);doc.setTextColor(0,0,0);doc.text("7. El punto de encuentro es:",M+2,y+4.2);doc.setFont("helvetica","normal");doc.text(String(a.puntoEncuentro||""),M+52,y+4.2);y+=rh+3;}
        // Riesgos + EPP (dos columnas)
        checkPage(70);
        {const colW=aW/2-1,lx=M,rx=M+aW/2+1;
         doc.setFillColor(225,228,235);doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);
         doc.rect(lx,y,colW,9,"FD");doc.rect(rx,y,colW,9,"FD");
         doc.setFont("helvetica","bold");doc.setFontSize(6.6);doc.setTextColor(0,0,0);
         doc.text("RIESGOS PREVISTOS MÁS SIGNIFICATIVOS",lx+colW/2,y+3.6,{align:"center"});doc.text("(Marque con una X)",lx+colW/2,y+6.8,{align:"center"});
         doc.text("ELEMENTOS DE PROTECCIÓN PERSONAL",rx+colW/2,y+3.6,{align:"center"});doc.text("(Marque con una X los EPP a utilizar)",rx+colW/2,y+6.8,{align:"center"});
         const top=y+9;
         // Riesgos: 2 subcolumnas (9+9)
         const rTop=top+1;const half=colW/2;
         doc.setFont("helvetica","normal");doc.setFontSize(6.2);
         AST_RIESGOS.forEach((r,i)=>{const col=i<9?0:1;const yy=rTop+3+(i%9)*4.0;const cx=lx+2+col*half;cbox(cx,yy,(a.riesgos||{})[r]);doc.text(doc.splitTextToSize(r,half-7)[0]||r,cx+5,yy);});
         let rEnd=rTop+3+9*4.0;
         doc.text("Otros, ¿cuáles?: "+(a.riesgosOtros||""),lx+2,rEnd+1);
         // EPP
         doc.setFont("helvetica","italic");doc.setFontSize(6);doc.text("Los trabajadores poseen los siguientes EPP:",rx+2,top+4);
         doc.setFont("helvetica","normal");doc.setFontSize(6.2);const eTop=top+6;const ehalf=colW/2;
         AST_EPP.forEach((e,i)=>{const col=i<4?0:1;const yy=eTop+3+(i%4)*4.0;const cx=rx+2+col*ehalf;cbox(cx,yy,(a.epp||{})[e]);doc.text(doc.splitTextToSize(e,ehalf-7)[0]||e,cx+5,yy);});
         doc.text("Otros, ¿cuáles?: "+(a.eppOtros||""),rx+2,eTop+3+4*4.0+1);
         const bh=Math.max(rEnd+4,eTop+3+4*4.0+4)-y;
         doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(lx,top,colW,bh-9);doc.rect(rx,top,colW,bh-9);
         doc.line(lx+half,top,lx+half,top+(bh-9));doc.line(rx+ehalf,top+5,rx+ehalf,top+(bh-9));
         y=y+bh+2;}
        // Paso a paso (tabla, con encabezado repetible al saltar página)
        checkPage(20);
        {const p1=M,p2=M+72,p3=M+128,pe=W-M;
         const pasoHead=(cont)=>{doc.setFillColor(225,228,235);doc.rect(M,y,aW,8,"F");doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,aW,8);[p2,p3].forEach(x=>doc.line(x,y,x,y+8));
           doc.setFont("helvetica","bold");doc.setFontSize(6.6);doc.setTextColor(0,0,0);
           doc.text("PASO A PASO DE LA ACTIVIDAD"+(cont?" (cont.)":""),((p1+p2)/2),y+3.4,{align:"center"});doc.text("(Procedimiento)",((p1+p2)/2),y+6.4,{align:"center"});
           doc.text("LISTA DE RIESGOS / PELIGROS",((p2+p3)/2),y+5,{align:"center"});doc.text("CONTROLES",((p3+pe)/2),y+5,{align:"center"});y+=8;};
         pasoHead(false);
         (a.pasos||[]).forEach((p,i)=>{if(!p.paso&&!p.riesgo&&!p.control)return;
           const l1=doc.splitTextToSize(`${i+1}. ${p.paso||""}`,p2-p1-3),l2=doc.splitTextToSize(p.riesgo||"",p3-p2-3),l3=doc.splitTextToSize(p.control||"",pe-p3-3);
           const rh=Math.max(l1.length,l2.length,l3.length)*3.2+2;
           if(y+rh>284){newPage();pasoHead(true);}
           doc.setDrawColor(0,0,0);doc.setLineWidth(0.25);doc.rect(M,y,aW,rh);[p2,p3].forEach(x=>doc.line(x,y,x,y+rh));
           doc.setFont("helvetica","normal");doc.setFontSize(6.6);doc.setTextColor(0,0,0);
           let yy=y+3.2;l1.forEach(l=>{doc.text(l,p1+2,yy);yy+=3.2;});yy=y+3.2;l2.forEach(l=>{doc.text(l,p2+2,yy);yy+=3.2;});yy=y+3.2;l3.forEach(l=>{doc.text(l,p3+2,yy);yy+=3.2;});y+=rh;});
         y+=2;}
        // Observaciones
        {checkPage(14);doc.setFont("helvetica","bold");doc.setFontSize(7);doc.setTextColor(0,0,0);doc.text("OBSERVACIONES:",M+1,y+3);abox(M,y,aW,9);doc.setFont("helvetica","normal");let oy=y+7;doc.splitTextToSize(String(a.obs||""),aW-4).forEach(l=>{if(oy<y+8){doc.text(l,M+2,oy);oy+=3.4;}});y+=11;}
        // Elaboró / Divulgado
        const firmaTabla=(titulo,arr,labelNombre)=>{
          const rows=(arr&&arr.length?arr:[{}]);
          checkPage(6+5.5+rows.length*6+4);
          abar(titulo);
          const f1=M,f2=M+108,f3=M+150;
          doc.setFillColor(240,242,246);doc.rect(M,y,aW,5.5,"F");doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,aW,5.5);[f2,f3].forEach(x=>doc.line(x,y,x,y+5.5));
          doc.setFont("helvetica","bold");doc.setFontSize(6.3);doc.setTextColor(0,0,0);doc.text(labelNombre,f1+2,y+3.7);doc.text("C.C.",f2+2,y+3.7);doc.text("FIRMA",f3+2,y+3.7);y+=5.5;
          rows.forEach(m=>{const rh=6;if(y+rh>288){newPage();}doc.setDrawColor(0,0,0);doc.setLineWidth(0.25);doc.rect(M,y,aW,rh);[f2,f3].forEach(x=>doc.line(x,y,x,y+rh));doc.setFont("helvetica","normal");doc.setFontSize(6.8);doc.setTextColor(0,0,0);doc.text(String(m.nombre||""),f1+2,y+4);doc.text(String(m.cc||""),f2+2,y+4);y+=rh;});
          y+=2.5;};
        firmaTabla("EQUIPO QUE ELABORÓ EL AST",a.elaboro,"NOMBRE Y APELLIDOS DE INSPECTORES");
        firmaTabla("DIVULGADO A",a.divulgado,"NOMBRE Y APELLIDOS");

        // ── F-OI-01-10 Evaluación Documental (tabla oficial) ──
        const ev=proj.evdoc||{},eit=ev.items||{};
        fmtHead("Evaluación Documental RETILAP Internas","F-OI-01-10","3","2021-03-16","1 de 1");
        kv("Cliente:",proj.cliente,28);kv("Ciudad:",proj.ciudad,28);kv("Nombre del proyecto:",proj.lugar,42);
        kv("Fecha de entrega:",ev.fechaEntrega,42);kv("Revisión N°:",ev.revision,28);kv("Alcance:",ev.alcance,28);y+=1;
        // columnas (mm)
        const eSI=120,eNA=132,cSI=145,cNO=156,obsX=168,endX=W-M;
        const docW=eSI-M-3;
        const center=(txt5,x1,x2,yy)=>{doc.text(txt5,(x1+x2)/2,yy,{align:"center"});};
        const evHead=()=>{const h1=5.5,h2=5,H2=h1+h2;
          doc.setFillColor(225,228,235);doc.rect(M,y,endX-M,H2,"F");
          doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,endX-M,H2);
          [eSI,cSI,obsX].forEach(x=>doc.line(x,y,x,y+H2));
          doc.line(eSI,y+h1,obsX,y+h1);
          doc.line(eNA,y+h1,eNA,y+H2);doc.line(cNO,y+h1,cNO,y+H2);
          doc.setFont("helvetica","bold");doc.setFontSize(6.8);doc.setTextColor(0,0,0);
          doc.text("DOCUMENTOS",M+2,y+H2/2+1);
          center("ENTREGA",eSI,cSI,y+3.7);center("CUMPLE",cSI,obsX,y+3.7);
          doc.setFontSize(6.2);
          center("SI",eSI,eNA,y+h1+3.4);center("N.A.",eNA,cSI,y+h1+3.4);
          center("SI",cSI,cNO,y+h1+3.4);center("NO",cNO,obsX,y+h1+3.4);
          center("OBSERVAC.",obsX,endX,y+H2/2+1);
          y+=H2;};
        evHead();
        const mark=(x1,x2,yy,on)=>{if(on){doc.setFont("helvetica","bold");doc.setFontSize(8);doc.setTextColor(0,0,0);doc.text("X",(x1+x2)/2,yy,{align:"center"});}};
        const secBar=(sec,cont)=>{doc.setFillColor(235,237,242);doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,endX-M,6,"FD");doc.setFont("helvetica","bold");doc.setFontSize(7);doc.setTextColor(0,0,0);doc.text(`${sec.rom}.  ${sec.titulo.toUpperCase()}${cont?"  (continuación)":""}`,M+2,y+4);y+=6;};
        EVDOC_SECCIONES.forEach((sec,si2)=>{
          checkPage(18);
          secBar(sec,false);
          sec.docs.forEach((docu,di)=>{
            const r=eit[`s${si2}d${di}`]||{};
            if(docu.startsWith("§")){ // subtítulo (no se evalúa)
              const sub=docu.slice(1); const ls0=doc.splitTextToSize(sub,endX-M-4);
              const rh=Math.max(ls0.length*3.3,5.5)+1.5;
              if(y+rh>282){newPage();evHead();secBar(sec,true);}
              doc.setFillColor(245,246,249);doc.setDrawColor(0,0,0);doc.setLineWidth(0.25);doc.rect(M,y,endX-M,rh,"FD");
              doc.setFont("helvetica","bold");doc.setFontSize(6.8);doc.setTextColor(0,0,0);
              let sy=y+3.6;ls0.forEach(l=>{doc.text(l,M+2,sy);sy+=3.3;}); y+=rh; return;
            }
            const ls=doc.splitTextToSize(docu,docW);
            const ols=r.obs?doc.splitTextToSize(r.obs,endX-obsX-3):[];
            const rowH=Math.max(ls.length*3.3,ols.length*3.3,5.5)+1.5;
            if(y+rowH>282){newPage();evHead();secBar(sec,true);}
            doc.setDrawColor(0,0,0);doc.setLineWidth(0.25);doc.rect(M,y,endX-M,rowH);
            [eSI,eNA,cSI,cNO,obsX].forEach(x=>doc.line(x,y,x,y+rowH));
            doc.setFont("helvetica","normal");doc.setFontSize(6.8);doc.setTextColor(0,0,0);
            let ty=y+3.6;ls.forEach(l=>{doc.text(l,M+2,ty);ty+=3.3;});
            const midY=y+rowH/2+1.2;
            mark(eSI,eNA,midY,r.entrega==="SI");mark(eNA,cSI,midY,r.entrega==="NA");
            mark(cSI,cNO,midY,r.cumple==="SI");mark(cNO,obsX,midY,r.cumple==="NO");
            if(ols.length){doc.setFontSize(6.2);doc.setTextColor(60,60,60);let oy=y+3.4;ols.forEach(l=>{doc.text(l,obsX+1.5,oy);oy+=3.2;});}
            y+=rowH;
          });
        });
        y+=3;checkPage(28);doc.setFont("helvetica","italic");doc.setFontSize(7);doc.setTextColor(80,80,80);
        doc.text("Nota: El resultado de esta evaluación determina la conformidad o no de la documentación.",M,y);y+=4;
        doc.setFont("helvetica","bold");doc.setTextColor(0,0,0);doc.text(`Fecha de actualización: ${ev.fechaEntrega||"—"}`,M,y);y+=16;
        // Firma del inspector
        const sigW2=72; ln(y,M,M+sigW2);
        placeSig(proj.firmaInspector,M+3,y-0.6,sigW2-6,14);
        t("Inspector",M,y+4,7.5);
        t(ev.inspector||proj.inspector||"",M,y-1.5,8);
        t(`Mat. profesional: ${ev.matricula||proj.matricula||"—"}`,M,y+8,7.5); y+=12;

        // ── F-OI-06-07 Verificación en Campo RETILAP — Interior (tabla oficial) ──
        const vi=proj.vInt||{};
        fmtHead("Verificación en Campo RETILAP — Interior","F-OI-06-07","1","2021-03-16","1 de 1");
        kv("Cliente:",proj.cliente,28);kv("Fecha:",proj.fecha,28);kv("Nombre de la instalación:",proj.lugar,42);kv("Hora:",proj.hora,28);y+=1;
        const viIt=M,viAct=22,viRef=118,viObs=140,viSI=168,viNO=176,viNA=184,viEnd=W-M;
        const viC=(s,x1,x2,yy,sz,b)=>{doc.setFont("helvetica",b?"bold":"normal");doc.setFontSize(sz);doc.setTextColor(0,0,0);doc.text(String(s),(x1+x2)/2,yy,{align:"center"});};
        const viHead=()=>{const h1=5.5,h2=4.5,HH=h1+h2;
          doc.setFillColor(225,228,235);doc.rect(M,y,viEnd-M,HH,"F");doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,viEnd-M,HH);
          [viAct,viRef,viObs,viSI].forEach(x=>doc.line(x,y,x,y+HH));
          doc.line(viSI,y+h1,viEnd,y+h1);doc.line(viNO,y+h1,viNO,y+HH);doc.line(viNA,y+h1,viNA,y+HH);
          const vc=y+HH/2+1;
          viC("ITEM",viIt,viAct,vc,5.6,true);viC("ACTIVIDAD DE LA VERIFICACIÓN",viAct,viRef,vc,6.4,true);
          viC("Referencia",viRef,viObs,vc-1.6,5.6,true);viC("Retilap",viRef,viObs,vc+1.6,5.6,true);
          viC("OBSERVACIONES",viObs,viSI,vc,5.6,true);
          viC("CONFORME",viSI,viEnd,y+3.6,6,true);
          viC("SI",viSI,viNO,y+h1+3.2,5.6,true);viC("NO",viNO,viNA,y+h1+3.2,5.6,true);viC("No Aplica",viNA,viEnd,y+h1+3.2,5.2,true);
          y+=HH;};
        viHead();
        const viMark=(x1,x2,yy,on)=>{if(on){doc.setFont("helvetica","bold");doc.setFontSize(7.5);doc.setTextColor(0,0,0);doc.text("X",(x1+x2)/2,yy,{align:"center"});}};
        const viSec=(s,cont)=>{doc.setFillColor(235,237,242);doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,viEnd-M,6,"FD");doc.setFont("helvetica","bold");doc.setFontSize(6.4);doc.setTextColor(0,0,0);doc.text(doc.splitTextToSize(s.toUpperCase()+(cont?" (continuación)":""),viEnd-M-4)[0],M+2,y+4);y+=6;};
        let curSec="";
        VERIF_INT_2010.forEach(x=>{
          if(x.sec){checkPage(14);curSec=x.sec;viSec(curSec,false);return;}
          const r=vi[x.n]||{};
          const la=doc.splitTextToSize(x.t,viRef-viAct-3);
          const lr=doc.splitTextToSize("Art. "+x.r,viObs-viRef-2);
          const lo=r.o?doc.splitTextToSize(r.o,viSI-viObs-2):[];
          const rowH=Math.max(la.length*3.0,lr.length*3.0,lo.length*3.0,5)+1.6;
          if(y+rowH>286){newPage();viHead();viSec(curSec,true);}
          doc.setDrawColor(0,0,0);doc.setLineWidth(0.22);doc.rect(M,y,viEnd-M,rowH);
          [viAct,viRef,viObs,viSI,viNO,viNA].forEach(xx=>doc.line(xx,y,xx,y+rowH));
          viC(x.n,viIt,viAct,y+rowH/2+1,6.4,false);
          doc.setFont("helvetica","normal");doc.setFontSize(6.3);doc.setTextColor(0,0,0);
          let ty=y+3.3;la.forEach(l=>{doc.text(l,viAct+1.5,ty);ty+=3.0;});
          doc.setFontSize(6);doc.setTextColor(70,70,70);let ry2=y+3.3;lr.forEach(l=>{doc.text(l,viRef+1.5,ry2);ry2+=3.0;});
          if(lo.length){doc.setFontSize(6);doc.setTextColor(60,60,60);let oy=y+3.3;lo.forEach(l=>{doc.text(l,viObs+1.5,oy);oy+=3.0;});}
          const mY=y+rowH/2+1.2;
          viMark(viSI,viNO,mY,r.e==="SI");viMark(viNO,viNA,mY,r.e==="NO");viMark(viNA,viEnd,mY,r.e==="NA");
          y+=rowH;
        });
        // Observaciones generales + firma
        y+=2;checkPage(30);doc.setFont("helvetica","bold");doc.setFontSize(7);doc.setTextColor(0,0,0);doc.text("OBSERVACIONES GENERALES:",M+1,y+3);
        {const bh=11;doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,viEnd-M,bh);doc.setFont("helvetica","normal");doc.setFontSize(7);let oy=y+7;doc.splitTextToSize(String(proj.vIntObs||""),viEnd-M-4).forEach(l=>{if(oy<y+bh-0.5){doc.text(l,M+2,oy);oy+=3.4;}});y+=bh+10;}
        const sigWv=70;ln(y,M,M+sigWv);
        t(proj.inspector||"",M,y-1.5,8);t("Inspector",M,y+4,7.5);
        t(`Matrícula profesional: ${proj.matricula||"—"}`,M,y+8,7.5);
        t("Firma:",W-M-50,y+4,7.5);ln(y,W-M-44,W-M);placeSig(proj.firmaInspector,W-M-42,y-0.6,40,13);y+=12;
      }

      // ══ PÁGINA POR ÁREA ══
      areas.forEach(area=>{
        const aM2=(parseFloat(area.largo||0)*parseFloat(area.ancho||0)).toFixed(1);
        const st=stats(area.readings);

        // ── F-OI-06-06 Información del proyecto (por área, dos columnas) — solo 2010 ──
        if(proj.version==="2010"){
          const I=area.info||{};
          const vv=(x,suf)=>((x!==undefined&&x!==null&&String(x).trim()!=="")?String(x):"__________")+(suf?(" "+suf):"");
          fmtHead("Información del Proyecto Iluminación Interior","F-OI-06-06","1","2021-03-16","1 de 1");
          const X0=M,Xend=W-M,midX=M+(Xend-M)/2,topY=y;
          const tf=(label,val,x,wlbl)=>{doc.setFont("helvetica","bold");doc.setFontSize(6.8);doc.setTextColor(0,0,0);doc.text(label,x,y+3.3);doc.setFont("helvetica","normal");doc.text(String(val||""),x+wlbl,y+3.3);};
          tf("EMPRESA CLIENTE:",proj.cliente,X0+1.5,30);tf("FECHA:",proj.fecha,X0+96,12);tf("HORA INICIO:",proj.hora,X0+135,22);y+=5;
          tf("INSTALADORA:",proj.empresa,X0+1.5,24);tf("Dirección:",proj.direccion,X0+95,16);y+=5;
          tf("EQUIPO DE MEDIDA:",`${proj.equipoMarca||""} ${proj.equipoRef||""}`.trim(),X0+1.5,32);y+=5;
          tf("ÁREA:",area.name,X0+1.5,12);y+=5.2;
          doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.line(X0,y,Xend,y);
          const colTop=y+1.5,colW=(midX-X0)-4;const cur={L:colTop,R:colTop};
          const sec=(side,title)=>{const x=side==="L"?X0:midX;const w=side==="L"?(midX-X0):(Xend-midX);let yy=cur[side]+0.5;doc.setFillColor(225,228,235);doc.rect(x,yy,w,4.8,"F");doc.setFont("helvetica","bold");doc.setFontSize(6.8);doc.setTextColor(0,0,0);doc.text(title,x+2,yy+3.4);cur[side]=yy+5.6;};
          const fld=(side,label,val,suf)=>{const x=(side==="L"?X0:midX)+2.5;doc.setFont("helvetica","bold");doc.setFontSize(6.4);doc.setTextColor(0,0,0);const ll=doc.splitTextToSize(label,colW);let yy=cur[side];for(let i=0;i<ll.length;i++){doc.text(ll[i],x,yy+3);if(i<ll.length-1)yy+=3.1;}const lastW=doc.getTextWidth(ll[ll.length-1]);const vs=vv(val,suf);doc.setFont("helvetica","normal");doc.setFontSize(6.4);if(lastW+2.5+doc.getTextWidth(vs)<=colW){doc.text(vs,x+lastW+2.5,yy+3);yy+=4.3;}else{yy+=3.3;const vl=doc.splitTextToSize(vs,colW);for(let i=0;i<vl.length;i++){doc.text(vl[i],x,yy+3);yy+=3.1;}yy+=1.1;}cur[side]=yy;};
          const note=(side,txt)=>{const x=(side==="L"?X0:midX)+2.5;doc.setFont("helvetica","italic");doc.setFontSize(5.6);doc.setTextColor(90,90,90);let yy=cur[side];doc.splitTextToSize(txt,colW).forEach(l=>{doc.text(l,x,yy+2.6);yy+=2.9;});cur[side]=yy+1;};
          // Columna izquierda
          sec("L","OBJETIVOS:");
          fld("L","Nivel de iluminancia de diseño:",I.nivelDiseno,"Lux");
          fld("L","Coeficiente de uniformidad CU:",I.cu);
          fld("L","Otros:",I.otros);
          sec("L","APROVECHAMIENTO DE LA LUZ NATURAL:");
          const naNA=I.natNoAplica===true;
          fld("L","Iluminancia exterior producida por la luz natural:",naNA?"No aplica":I.luxNatExt,naNA?"":"Lux");
          fld("L","Iluminancia interior producida por la luz natural:",naNA?"No aplica":I.luxNatInt,naNA?"":"Lux");
          fld("L","Coeficiente de luz diurna (CLD):",naNA?"No aplica":I.cld,naNA?"":"%");
          fld("L","Coeficiente mínimo promedio exigido de luz diurna:",naNA?"No aplica":I.cldMin);
          note("L","(Valores mínimos del CLD que deben cumplir las edificaciones: ver Tabla 415-1.c del RETILAP).");
          fld("L","Grado de deslumbramiento:",I.deslumbramiento);
          sec("L","TIPO INSTALACIÓN ILUMINACIÓN NATURAL:");
          fld("L","Instalación luz día (Techo / Ventanas / Ambas):",naNA?"No aplica":(I.instNat&&I.instNat!=="—"?I.instNat:""));
          if(!naNA&&I.instNatObs)fld("L","Observación:",I.instNatObs);
          sec("L","ILUMINACIÓN ARTIFICIAL:");
          fld("L","Número de luminarias:",I.numLum);
          fld("L","Área de trabajo (Largo × Ancho):",`${area.largo||"__"} × ${area.ancho||"__"} m`);
          fld("L","Altura del plano de trabajo sobre el piso:",I.hPlano||area.planoH,"m");
          fld("L","Altura de las luminarias sobre el plano:",I.hLumPlano,"m");
          fld("L","Altura de suspensión de luminarias desde el techo:",I.hSusp,"m");
          fld("L","Distancia entre centro de luminarias a lo Largo:",I.distLargo,"m");
          fld("L","Distancia entre centro de luminarias a lo Ancho:",I.distAncho,"m");
          sec("L","MANTENIMIENTO:");
          fld("L","Período limpieza de ventanas:",I.mantVentanas,"meses");
          fld("L","Período de limpieza de techos:",I.mantTechos,"meses");
          fld("L","Período limpieza de luminarias:",I.mantLuminarias,"meses");
          // Columna derecha
          sec("R","BOMBILLAS O LÁMPARAS:");
          fld("R","Fabricante y referencia:",I.bombFab);
          fld("R","Tipo de Bombilla:",I.bombTipo);
          fld("R","Potencia de la bombilla:",I.bombW,"W");
          fld("R","Lúmenes iniciales (100h):",I.bombLm,"lm");
          fld("R","Período de reemplazo de las bombillas:",I.bombReemplazoH,"horas");
          fld("R","Factor de depreciación de lúmenes de las bombillas:",I.bombDeprec);
          sec("R","LUMINARIA:");
          fld("R","Fabricante y referencia:",I.lumFab);
          fld("R","Bombillas por luminaria:",I.lumBombPor);
          fld("R","Potencia Total por luminaria:",I.lumPotTotal,"W");
          sec("R","CONTROLES:");
          fld("R","Tipo Manual (Switches):",I.ctrlManual);
          fld("R","Tipo de control automático:",I.ctrlAuto);
          sec("R","ESQUEMA:");
          fld("R","Cálculo inicial de iluminancia promedio:",I.calcIlumProm,"lux");
          fld("R","Factor de mantenimiento estimado:",I.factorMant);
          fld("R","Cálculo de iluminancia promedio mínima mantenida:",I.calcIlumMant,"lux");
          fld("R","Carga eléctrica instalada en alumbrado:",I.cargaKw,"kW");
          fld("R","Factor de potencia:",I.factorPot);
          fld("R","Eficiencia energética W/m² por cada 100 luxes (VEEI):",I.veei);
          sec("R","MANTENIMIENTO:");
          fld("R","Período de reemplazo de las bombillas:",I.mantBombillas,"meses");
          fld("R","Período de limpieza/mantenimiento de techo, paredes y pisos:",I.mantTPP,"meses");
          // Pie (fuera de las columnas): Diseñador / Fecha / Responsable / Matrícula
          const footY=Math.max(cur.L,cur.R)+1;
          doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.line(X0,footY,Xend,footY);
          let fy=footY+1.5;
          const ffld=(label,val,x,wlbl)=>{doc.setFont("helvetica","bold");doc.setFontSize(6.8);doc.setTextColor(0,0,0);doc.text(label,x,fy+3.3);doc.setFont("helvetica","normal");doc.text(vv(val),x+wlbl,fy+3.3);};
          ffld("Diseñador del sistema:",I.disenador,X0+2,34);fy+=6.4;
          ffld("Fecha:",I.disenadorFecha,X0+2,14);fy+=6.4;
          ffld("Nombre del inspector:",I.responsable||proj.inspector,X0+2,36);ffld("Matrícula profesional Nº:",I.matricula||proj.matricula,midX+2,42);fy+=6.4;
          // Recuadro exterior y divisores
          const boxBot=fy;
          doc.setDrawColor(0,0,0);doc.setLineWidth(0.35);doc.rect(X0,topY,Xend-X0,boxBot-topY);
          doc.line(X0,colTop-1.5,Xend,colTop-1.5);
          doc.line(midX,colTop-1.5,midX,footY);
          y=boxBot+4;
        }

        // ── HOJA 1 DE 3 (2024) — en 2010 se reemplaza por F-OI-06-02 ──
        if(proj.version!=="2010"){
        newPage();
        // Título oficial
        doc.setFillColor(240,240,240);doc.rect(0,0,W,16,"F");
        doc.setDrawColor(0,0,0);doc.setLineWidth(0.6);doc.line(0,16,W,16);
        tc("INSPECCIÓN GENERAL DEL ESPACIO Y DE LAS ÁREAS DE TAREA VISUAL",W/2,7,9,true);
        tc("(HOJA 1 DE 3)",W/2,13,8,false);
        y=22;

        // Lugar
        t("LUGAR DE LA INSPECCIÓN:",M,y,8,true);y+=5;
        ln(y,M,W-M,0.4);t(proj.lugar||"",M,y-1,8);y+=7;
        // Dirección
        t("DIRECCIÓN DEL ESPACIO A VERIFICAR (INCLUIR CIUDAD):",M,y,8,true);y+=5;
        ln(y,M,W-M,0.4);t(`${proj.direccion||""}, ${proj.ciudad||""}`,M,y-1,8);y+=8;
        // Área Fecha Hora
        t("ÁREA DEL ESPACIO (m²):",M,y,8,true);t(aM2,M+44,y,8);
        t("FECHA:",M+100,y,8,true);t(area.fecha||"",M+114,y,8);
        t("HORA:",M+150,y,8,true);t(area.hora||"",M+162,y,8);
        y+=9;
        // Sección 1
        t("1.  CONDICIONES DEL ÁREA:",M,y,8.5,true);y+=6;
        t("a. DESCRIPCIÓN DEL ÁREA:",M,y,8,true);y+=5;
        const descLines=doc.splitTextToSize(area.obsArea||"",W-M*2);
        ln(y,M,W-M,0.3);if(area.obsArea)doc.text(descLines,M,y-1);y+=5;
        ln(y,M,W-M,0.3);y+=5;ln(y,M,W-M,0.3);y+=8;
        // b. Dimensiones
        t("b. DIMENSIONES DEL ESPACIO O SALÓN:",M,y,8,true);y+=7;
        t("LONGITUD:",M+8,y,8,true);t(area.largo?(area.largo+"m"):"__________",M+28,y,8);
        t("ANCHO:",M+70,y,8,true);t(area.ancho?(area.ancho+"m"):"__________",M+86,y,8);
        t("ALTURA:",M+118,y,8,true);t(area.altura?(area.altura+"m"):"__________",M+133,y,8);
        y+=10;

        // Sección 2 - Plano
        t("2. PLANO DEL ÁREA CON DISTRIBUCIÓN DE LUMINARIAS",M,y,8.5,true);y+=5;
        t("Se deben acotar dimensiones del área, interdistancias entre luminarias, referenciar la",M,y,7);y+=4;
        t("altura de las luminarias con respecto al piso y demás información pertinente.",M,y,7);y+=4;
        t("Adicionalmente, se deben ubicar e identificar las áreas de tarea visual.",M,y,7);y+=5;
        // Caja del plano
        const planoH=48;
        bx(M,y,W-M*2,planoH,[250,250,252]);
        if(area.plano?.elements?.length>0){
          const L2=parseFloat(area.largo)||8,A2=parseFloat(area.ancho)||6;
          const pW=W-M*2-8,pH=planoH-6,pX=M+4,pY=y+3;
          const sc2=Math.min(pW/L2,pH/A2);
          const oX=pX+(pW-L2*sc2)/2,oY=pY+(pH-A2*sc2)/2;
          // Grid
          doc.setDrawColor(200,205,215);doc.setLineWidth(0.15);
          for(let gx=0;gx<=Math.floor(L2);gx++){doc.line(oX+gx*sc2,oY,oX+gx*sc2,oY+A2*sc2);}
          for(let gy=0;gy<=Math.floor(A2);gy++){doc.line(oX,oY+gy*sc2,oX+L2*sc2,oY+gy*sc2);}
          doc.setDrawColor(0,0,0);doc.setLineWidth(1);doc.rect(oX,oY,L2*sc2,A2*sc2);
          doc.setTextColor(0,0,0);doc.setFontSize(6);
          doc.text(`${L2}m`,oX+L2*sc2/2,oY-1.5,{align:"center"});
          // Luminarias y zonas
          area.plano.elements.forEach(el=>{
            if(el.type==="lum"){
              const cx=oX+el.x*sc2,cy2=oY+el.y*sc2;
              doc.setFillColor(240,165,0);doc.setDrawColor(200,120,0);doc.setLineWidth(0.5);
              doc.rect(cx-2,cy2-2,4,4,"FD");
              doc.setTextColor(0,0,0);doc.setFontSize(5);doc.text(`L${(el.li||0)+1}`,cx,cy2+5,{align:"center"});
            }
            if(el.type==="zona"&&el.path?.length>2){
              doc.setDrawColor(60,100,200);doc.setLineWidth(0.5);
              const pts=el.path.map(p=>({x:oX+p.x*sc2,y:oY+p.y*sc2}));
              for(let i=1;i<pts.length;i++){doc.line(pts[i-1].x,pts[i-1].y,pts[i].x,pts[i].y);}
              doc.line(pts[pts.length-1].x,pts[pts.length-1].y,pts[0].x,pts[0].y);
              const cx=pts.reduce((s,p)=>s+p.x,0)/pts.length,cy2=pts.reduce((s,p)=>s+p.y,0)/pts.length;
              doc.setTextColor(60,100,200);doc.setFontSize(5.5);doc.text(el.name||"Zona",cx,cy2,{align:"center"});
            }
          });
          doc.setTextColor(100,100,120);doc.setFontSize(6);
          doc.text(`${area.largo}m × ${area.ancho}m · Alt.montaje: ${area.hm||"?"}m`,M+(W-M*2)/2,y+planoH-2,{align:"center"});
        } else {
          doc.setTextColor(160,160,170);doc.setFontSize(7);
          doc.text("[ Espacio para plano del área ]",M+(W-M*2)/2,y+planoH/2,{align:"center"});
        }
        y+=planoH+6;

        // Sección 3 - Tabla superficies
        checkPage(50);
        t("3. DESCRIPCIÓN DE PAREDES, PISOS Y TECHOS",M,y,8.5,true);y+=5;
        const sfC=[M,M+32,M+60,M+84,M+108,M+123,M+138,W-M];
        // Header rojo
        doc.setFillColor(200,50,40);doc.rect(M,y,W-M*2,6,"F");
        t("DESCRIPCIÓN",M+1,y+4,6,true,[255,255,255]);
        t("CONDICIÓN DE LA SUPERFICIE",M+70,y+4,6,true,[255,255,255]);
        y+=6;
        doc.setFillColor(230,230,235);doc.rect(M+32,y,W-M*2-32,5,"F");
        ["MATERIAL","COLOR","TEXTURA","LIMPIA","MEDIA","SUCIA"].forEach((h,i)=>{
          doc.setDrawColor(180,180,180);doc.setLineWidth(0.2);doc.line(sfC[i+1],y,sfC[i+1],y+5);
          t(h,sfC[i+1]+1,y+3.5,5.5,true);
        });
        doc.line(W-M,y,W-M,y+5);ln(y+5,M,W-M,0.2);y+=5;
        [["Paredes",area.paredes],["Techo",area.techo],["Piso",area.piso],["Superficie de trabajo",area.supTrabajo],["Equipo o Máquina",area.equipo]].forEach(([nm,sf],i)=>{
          i%2===0?doc.setFillColor(252,252,252):doc.setFillColor(245,245,248);
          doc.rect(M,y,W-M*2,6,"F");
          sfC.forEach((x,j)=>{doc.setDrawColor(180,180,180);doc.setLineWidth(0.2);doc.line(x,y,x,y+6);});
          t(nm,M+1,y+4,7);
          if(sf){
            t(sf.material||"",sfC[1]+1,y+4,7);t(sf.color||"",sfC[2]+1,y+4,7);t(sf.textura||"",sfC[3]+1,y+4,7);
            const lim=sf.limpieza||"";
            if(lim==="Limpia")t("X",sfC[4]+4,y+4,8,true);
            else if(lim==="Media")t("X",sfC[5]+4,y+4,8,true);
            else if(lim==="Sucia")t("X",sfC[6]+3,y+4,8,true);
          }
          ln(y+6,M,W-M,0.2);y+=6;
        });
        y+=4;

        // Sección 4 - Condiciones generales
        checkPage(60);
        t("4. CONDICIONES GENERALES:",M,y,8.5,true);y+=6;
        const condRows=[
          ["Clasificación del equipo (RETILAP)",area.clasificacion||"—"],
          ["Tipo de luminarias (forma)",area.luminarias?.map(l=>l.forma||"").join(" / ")||"—"],
          ["Tipo de fuente luminosa",area.luminarias?.map(l=>l.fuente||"").join(" / ")||"—"],
          ["Especificación de las bombillas",area.luminarias?.map(l=>l.bombEspec||"—").join(" / ")],
          ["Bombillas por luminaria",area.luminarias?.map(l=>l.bombCant||"—").join(" / ")],
          ["Número de luminarias",area.luminarias?.map(l=>l.cant||"—").join(" / ")],
          ["Altura del montaje (m)",area.hm||"—"],
          ["Espacios entre luminarias (m)",area.luminarias?.map(l=>l.espaciado||"—").join(" / ")],
        ];
        condRows.forEach(([k,v],i)=>{
          i%2===0?doc.setFillColor(252,252,252):doc.setFillColor(245,245,248);
          doc.rect(M,y,W-M*2,6,"F");
          doc.setDrawColor(180,180,180);doc.setLineWidth(0.2);doc.rect(M,y,W-M*2,6);
          doc.line(M+90,y,M+90,y+6);
          t(k,M+1,y+4,7);t(v,M+91,y+4,7);y+=6;
        });
        // Condición luminarias (con checkboxes)
        doc.setFillColor(252,252,252);doc.rect(M,y,W-M*2,6,"F");
        doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,W-M*2,6);
        doc.line(M+90,y,M+90,y+6);
        t("Condición de las luminarias",M+1,y+4,7,true);
        doc.setFillColor(200,50,40);doc.rect(M+90,y,25,6,"F");doc.rect(M+115,y,22,6,"F");doc.rect(M+137,y,W-M-137,6,"F");
        t("Limpio",M+91,y+4,6.5,true,[255,255,255]);t("Medio",M+116,y+4,6.5,true,[255,255,255]);t("Sucio",M+138,y+4,6.5,true,[255,255,255]);
        const condL=area.luminarias?.[0]?.condicion||"";
        if(condL==="Limpia")t("X",M+100,y+4,9,true,[255,255,255]);
        else if(condL==="Media")t("X",M+122,y+4,9,true,[255,255,255]);
        else if(condL==="Sucia")t("X",M+144,y+4,9,true,[255,255,255]);
        y+=8;
        // Iluminación complementaria
        t("Descripción de la iluminación local o complementaria",M,y,8,true);y+=5;
        ln(y,M,W-M,0.3);t(proj.ilumComp||"",M,y-1,7.5);y+=5;
        ln(y,M,W-M,0.3);y+=7;
        // Estudios anteriores
        t("Estudios realizados anteriormente:",M,y,8,true);
        t("Sí",M+64,y,8);bx(M+71,y-4,5,5);if(proj.estudiosAnt==="Sí")t("X",M+72,y,8,true);
        t("No",M+82,y,8);bx(M+88,y-4,5,5);if(proj.estudiosAnt==="No")t("X",M+89,y,8,true);
        y+=7;
        t("Resultados obtenidos:",M,y,8,true);y+=5;
        ln(y,M,W-M,0.3);t(proj.estudiosRes||"",M,y-1,7.5);y+=5;
        ln(y,M,W-M,0.3);y+=5;ln(y,M,W-M,0.3);y+=5;
        } // fin Hoja 1 (2024)

        // ── F-OI-06-02 Inspección General Área o Puesto de Trabajo (2010) ──
        if(proj.version==="2010"){
          const I=area.info||{};
          const surf=[["Paredes",area.paredes],["Techo",area.techo],["Piso",area.piso],["Superficie de trabajo",area.supTrabajo],["Equipo o Máquina",area.equipo]];
          const lums=area.luminarias||[]; const lum0=lums[0]||{};
          const totLum=lums.reduce((s,l)=>s+(parseFloat(l.cant)||0),0);
          fmtHead("Inspección General Área o Puesto de Trabajo","F-OI-06-02","2","2015-09-10","1 de 2");
          const fW=W-M*2;
          const gbox=(x,yy,w,h)=>{doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(x,yy,w,h);};
          const cbx=(x,yy,on)=>{const s=3.4;doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(x,yy-3,s,s);if(on){doc.setFont("helvetica","bold");doc.setFontSize(7);doc.setTextColor(0,0,0);doc.text("X",x+s/2,yy-0.4,{align:"center"});}};
          const bar=(txt5,h=6)=>{checkPage(h+3);doc.setFillColor(225,228,235);doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,fW,h,"FD");doc.setFont("helvetica","bold");doc.setFontSize(7.2);doc.setTextColor(0,0,0);doc.text(txt5,M+2,y+h/2+1.4);y+=h;};
          const rowKV=(label,val,h=6)=>{checkPage(h+2);gbox(M,y,fW,h);const lw=70;doc.line(M+lw,y,M+lw,y+h);doc.setFont("helvetica","bold");doc.setFontSize(6.8);doc.setTextColor(0,0,0);doc.splitTextToSize(label,lw-3).forEach((l,i)=>doc.text(l,M+2,y+4+i*3.1));doc.setFont("helvetica","normal");doc.setFontSize(7);doc.text(String(val!==undefined&&val!==null&&String(val).trim()!==""?val:""),M+lw+2,y+4);y+=h;};
          const txtBox=(label,val,bh)=>{checkPage(bh+6);doc.setFont("helvetica","bold");doc.setFontSize(6.9);doc.setTextColor(0,0,0);doc.text(label,M+1,y+3.4);y+=4.4;gbox(M,y,fW,bh);doc.setFont("helvetica","normal");doc.setFontSize(7);let oy=y+4;doc.splitTextToSize(String(val||""),fW-4).forEach(l=>{if(oy<y+bh-1){doc.text(l,M+2,oy);oy+=3.6;}});y+=bh+1.5;};
          // Datos superiores
          gbox(M,y,fW,6);doc.setFont("helvetica","bold");doc.setFontSize(7.2);doc.setTextColor(0,0,0);doc.text("FECHA:",M+2,y+4);doc.setFont("helvetica","normal");doc.text(String(area.fecha||proj.fecha||""),M+18,y+4);y+=6;
          gbox(M,y,fW,6);doc.setFont("helvetica","bold");doc.text("Nombre de la Instalación:",M+2,y+4);doc.setFont("helvetica","normal");doc.text(String(proj.lugar||""),M+44,y+4);y+=6;
          gbox(M,y,fW/2,6);gbox(M+fW/2,y,fW/2,6);doc.setFont("helvetica","bold");doc.text("Hora:",M+2,y+4);doc.setFont("helvetica","normal");doc.text(String(area.hora||proj.hora||""),M+15,y+4);doc.setFont("helvetica","bold");doc.text("HOJA ____ DE ____",M+fW/2+2,y+4);y+=8;
          bar("INSPECCIÓN GENERAL DEL ÁREA O PUESTO DE TRABAJO");
          bar("1. CONDICIONES DEL ÁREA DE TRABAJO");
          txtBox("Descripción del área:",I.descripcion||area.name,13);
          gbox(M,y,fW,6);doc.setFont("helvetica","bold");doc.setFontSize(6.9);doc.setTextColor(0,0,0);doc.text("DIMENSIONES:",M+2,y+4);doc.setFont("helvetica","normal");doc.text(`LONGITUD: ${area.largo||"____"} m`,M+30,y+4);doc.text(`ANCHO: ${area.ancho||"____"} m`,M+84,y+4);doc.text(`ALTO: ${area.altura||"____"} m`,M+132,y+4);y+=7;
          doc.setFont("helvetica","bold");doc.setFontSize(6.9);doc.setTextColor(0,0,0);doc.text("Plano del área con distribución de luminarias:",M+1,y+3.4);y+=4.4;
          {const bh=78;checkPage(bh+4);gbox(M,y,fW,bh);const drawn=drawPlano(M,y,fW,bh,area);if(!drawn){doc.setFont("helvetica","italic");doc.setFontSize(7);doc.setTextColor(150,150,150);doc.text("(Dibuja aquí el plano del área y la distribución de luminarias)",M+3,y+6);}y+=bh+2;}
          // 2. Paredes, pisos y techos
          bar("2. DESCRIPCIÓN DE PAREDES, PISOS Y TECHOS");
          const cD=M,cMat=M+40,cCol=M+74,cTex=M+102,cLim=M+128,cMed=M+146,cSuc=M+164,cEnd=W-M;
          {const h1=5,h2=4.5,HH=h1+h2;checkPage(HH+30);
           doc.setFillColor(235,237,242);doc.rect(M,y,fW,HH,"F");doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,fW,HH);
           [cMat,cCol,cTex,cLim,cMed,cSuc].forEach(x=>doc.line(x,y,x,y+HH));
           doc.line(cMat,y+h1,cEnd,y+h1);
           const ctr=(s,x1,x2,yy,sz)=>{doc.setFont("helvetica","bold");doc.setFontSize(sz);doc.setTextColor(0,0,0);doc.text(s,(x1+x2)/2,yy,{align:"center"});};
           ctr("DESCRIPCIÓN",cD,cMat,y+HH/2+1,6.2);ctr("CONDICIÓN DE LA SUPERFICIE",cMat,cEnd,y+3.4,6.2);
           ctr("MATERIAL",cMat,cCol,y+h1+3.2,5.8);ctr("COLOR",cCol,cTex,y+h1+3.2,5.8);ctr("TEXTURA",cTex,cLim,y+h1+3.2,5.8);
           ctr("LIMPIA",cLim,cMed,y+h1+3.2,5.6);ctr("MEDIA",cMed,cSuc,y+h1+3.2,5.6);ctr("SUCIA",cSuc,cEnd,y+h1+3.2,5.6);
           y+=HH;
           surf.forEach(([lab,s])=>{s=s||{};const rh=6;gbox(M,y,fW,rh);[cMat,cCol,cTex,cLim,cMed,cSuc].forEach(x=>doc.line(x,y,x,y+rh));
             doc.setFont("helvetica","bold");doc.setFontSize(6.3);doc.setTextColor(0,0,0);doc.text(doc.splitTextToSize(lab,cMat-cD-3)[0]||lab,cD+1.5,y+4);
             doc.setFont("helvetica","normal");doc.setFontSize(6.3);doc.text(doc.splitTextToSize(s.material||"",cCol-cMat-2)[0]||"",cMat+1.5,y+4);doc.text(doc.splitTextToSize(s.color||"",cTex-cCol-2)[0]||"",cCol+1.5,y+4);doc.text(doc.splitTextToSize(s.textura||"",cLim-cTex-2)[0]||"",cTex+1.5,y+4);
             const lp=(s.limpieza||"").toLowerCase();const mY=y+4.4;cbx((cLim+cMed)/2-1.7,mY,lp.startsWith("limp"));cbx((cMed+cSuc)/2-1.7,mY,lp.startsWith("med"));cbx((cSuc+cEnd)/2-1.7,mY,lp.startsWith("suc"));
             y+=rh;});}
          y+=2;
          // 3. Condiciones generales
          bar("3. CONDICIONES GENERALES:");
          rowKV("Clasificación del equipo",I.claseEquipo);
          rowKV("Luminarias, tipo",lums.map(l=>`${l.forma||""} ${l.fuente||""}`.trim()).filter(Boolean).join(" / "));
          rowKV("Especificación de las bombillas",I.especBombillas||`${lum0.fuente||""} ${lum0.marca||""} ${lum0.ref||""} ${lum0.w?lum0.w+"W":""}`.trim());
          rowKV("bombillas por luminaria",I.lumBombPor);
          rowKV("Número de luminarias",totLum||I.numLum);
          rowKV("Número de filas",I.numFilas);
          rowKV("Luminarias por fila",I.lumPorFila);
          rowKV("Altura del montaje",area.hm?area.hm+" m":"");
          rowKV("Espacios entre luminarias",I.espacios?I.espacios+" m":"");
          // Condición de las luminarias con casillas
          {const h=6;checkPage(h+2);gbox(M,y,fW,h);const lw=70;doc.line(M+lw,y,M+lw,y+h);doc.setFont("helvetica","bold");doc.setFontSize(6.8);doc.setTextColor(0,0,0);doc.text("Condición de las luminarias",M+2,y+4);
           const cond=(lum0.condicion||"").toLowerCase();doc.setFont("helvetica","normal");let cx=M+lw+4;
           [["LIMPIO","limp"],["MEDIO","med"],["SUCIO","suc"]].forEach(([lab,a])=>{doc.text(lab,cx,y+4);cbx(cx+13,y+4.4,cond.startsWith(a));cx+=38;});y+=h;}
          txtBox("Descripción de la iluminación local o complementaria:",I.ilumLocal,12);
          // Estudios anteriores
          {const h=6;checkPage(h+2);gbox(M,y,fW,h);const lw=70;doc.line(M+lw,y,M+lw,y+h);doc.setFont("helvetica","bold");doc.setFontSize(6.8);doc.setTextColor(0,0,0);doc.text("Estudios realizados anteriormente:",M+2,y+4);
           const ea=(proj.estudiosAnt||"").toLowerCase();doc.setFont("helvetica","normal");doc.text("SI",M+lw+4,y+4);cbx(M+lw+11,y+4.4,ea.startsWith("s")||ea==="sí");doc.text("NO",M+lw+26,y+4);cbx(M+lw+34,y+4.4,ea.startsWith("n"));y+=h;}
          txtBox("Resultados obtenidos:",proj.estudiosRes,12);
          // Observaciones + firma (se mantienen juntas; pasan a la hoja 2 si no caben)
          checkPage(44);
          bar("OBSERVACIONES GENERALES:");
          {const bh=14;checkPage(bh+2);gbox(M,y,fW,bh);doc.setFont("helvetica","normal");doc.setFontSize(7);doc.setTextColor(0,0,0);let oy=y+4;doc.splitTextToSize(String(area.obsArea||""),fW-4).forEach(l=>{if(oy<y+bh-1){doc.text(l,M+2,oy);oy+=3.6;}});y+=bh+2;}
          // Firma
          checkPage(14);
          {const h=6;gbox(M,y,fW,h);doc.line(M+118,y,M+118,y+h);doc.setFont("helvetica","bold");doc.setFontSize(7);doc.setTextColor(0,0,0);doc.text("INSPECTOR:",M+2,y+4);doc.setFont("helvetica","normal");doc.text(String(proj.inspector||""),M+24,y+4);doc.setFont("helvetica","bold");doc.text("Firma:",M+120,y+4);placeSig(proj.firmaInspector,M+136,y+5.2,44,4.6);y+=h;}
          {const h=6;gbox(M,y,fW,h);doc.setFont("helvetica","bold");doc.setFontSize(7);doc.setTextColor(0,0,0);doc.text("MAT. PROFESIONAL:",M+2,y+4);doc.setFont("helvetica","normal");doc.text(String(proj.matricula||""),M+40,y+4);y+=h+2;}
        }

        // ── HOJA 2 DE 3 (2024) / F-OI-06-04 medición (2010) ──
        if(proj.version==="2010"){
          // ── F-OI-06-04 Medidas de Iluminancia en los Puestos de Trabajo (tabla oficial) ──
          const fW=W-M*2;
          const pBox=(x,yy,w,h)=>{doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(x,yy,w,h);};
          const pCb=(x,yy,on)=>{const s=3;doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(x,yy-2.6,s,s);if(on){doc.setFont("helvetica","bold");doc.setFontSize(6.5);doc.setTextColor(0,0,0);doc.text("X",x+s/2,yy-0.2,{align:"center"});}};
          const tfp=(label,val,x,wl)=>{doc.setFont("helvetica","bold");doc.setFontSize(7.2);doc.setTextColor(0,0,0);doc.text(label,x,y+4);doc.setFont("helvetica","normal");doc.text(String(val||""),x+wl,y+4);};
          const ctr=(s,x1,x2,yy,sz)=>{doc.setFont("helvetica","bold");doc.setFontSize(sz);doc.setTextColor(0,0,0);doc.text(String(s),(x1+x2)/2,yy,{align:"center"});};
          fmtHead("Medidas de Iluminancia en los Puestos de Trabajo","F-OI-06-04","2","2015-09-22","1 de 1");
          pBox(M,y,fW,6);tfp("FECHA:",area.fecha||proj.fecha,M+2,18);y+=6;
          pBox(M,y,fW,6);tfp("Nombre de la Instalación:",proj.lugar,M+2,44);y+=6;
          pBox(M,y,fW/2,6);pBox(M+fW/2,y,fW/2,6);tfp("Hora:",area.hora||proj.hora,M+2,14);doc.setFont("helvetica","bold");doc.setFontSize(7.2);doc.text("HOJA ____ DE ____",M+fW/2+2,y+4);y+=6;
          pBox(M,y,fW,6);tfp("Oficio u Ocupación:",area.name,M+2,38);y+=6;
          pBox(M,y,fW,6);tfp("EQUIPO MEDICIÓN:",`${proj.equipoMarca||""} ${proj.equipoRef||""}`.trim(),M+2,36);y+=8;
          doc.setFont("helvetica","bold");doc.setFontSize(7);doc.setTextColor(0,0,0);doc.text("Tabla de datos",M+1,y+3);y+=4;
          const cP=14,cLec=25,cAlt=70,cVer=88,cHor=101,cInc=114,cGP=127,cGR=144,cSP=170,cSR=183,cEnd=W-M;
          const h1=4.5,h2=4,h3=5,HH=h1+h2+h3;checkPage(HH+44);
          doc.setFillColor(232,234,240);doc.rect(M,y,fW,HH,"F");doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,fW,HH);
          [cLec,cAlt,cVer].forEach(x=>doc.line(x,y,x,y+HH));
          doc.line(cVer,y+h1,cEnd,y+h1);
          ctr("Puesto",cP,cLec,y+HH/2+1,5.8);ctr("Lectura puesto",cLec,cAlt,y+HH/2-0.6,5.6);ctr("de trabajo",cLec,cAlt,y+HH/2+2.6,5.6);
          ctr("Altura sobre",cAlt,cVer,y+HH/2-0.6,5.2);ctr("el piso",cAlt,cVer,y+HH/2+2.6,5.2);
          ctr("NIVEL DE ILUMINANCIA",cVer,cEnd,y+3,6.2);
          doc.line(cGP,y+h1,cGP,y+HH);doc.line(cSP,y+h1,cSP,y+HH);
          doc.line(cVer,y+h1+h2,cEnd,y+h1+h2);
          ctr("Plano",cVer,cGP,y+h1+3,5.4);ctr("General únicamente",cGP,cSP,y+h1+3,5.4);ctr("General + suplem.",cSP,cEnd,y+h1+3,4.8);
          doc.line(cHor,y+h1+h2,cHor,y+HH);doc.line(cInc,y+h1+h2,cInc,y+HH);doc.line(cGR,y+h1+h2,cGR,y+HH);doc.line(cSR,y+h1+h2,cSR,y+HH);
          ctr("Vert.",cVer,cHor,y+h1+h2+3.4,5);ctr("Horiz.",cHor,cInc,y+h1+h2+3.4,5);ctr("Inclin.",cInc,cGP,y+h1+h2+3.4,5);
          ctr("Prom.",cGP,cGR,y+h1+h2+3.4,5);ctr("Rango rec.",cGR,cSP,y+h1+h2+3.4,4.8);
          ctr("Prom.",cSP,cSR,y+h1+h2+3.4,4.8);ctr("Rango rec.",cSR,cEnd,y+h1+h2+3.4,4.4);
          y+=HH;
          const pAtvs=area.atvs||[];const nRows=Math.max(pAtvs.length,12);
          for(let i=0;i<nRows;i++){
            const atv=pAtvs[i];const rh=5.6;checkPage(rh+1);
            pBox(M,y,fW,rh);[cLec,cAlt,cVer,cHor,cInc,cGP,cGR,cSP,cSR].forEach(x=>doc.line(x,y,x,y+rh));
            ctr(i+1,cP,cLec,y+3.8,6.2);
            if(atv){
              const tk=ATV_TIPOS[atv.tipoIdx]||{};const sa=stats(atv.readings);
              doc.setFont("helvetica","normal");doc.setFontSize(6);doc.setTextColor(0,0,0);
              doc.text(doc.splitTextToSize(atv.nombre||"",cAlt-cLec-3)[0]||"",cLec+1.5,y+3.8);
              ctr(atv.planoH?atv.planoH+" m":"",cAlt,cVer,y+3.8,6);
              const pt=(atv.planoTipo||"").toLowerCase();
              pCb((cVer+cHor)/2-1.5,y+3.9,pt.startsWith("vert"));pCb((cHor+cInc)/2-1.5,y+3.9,pt.startsWith("horiz"));pCb((cInc+cGP)/2-1.5,y+3.9,pt.startsWith("inclin"));
              ctr(sa?sa.avg.toFixed(0):"",cGP,cGR,y+3.8,6);
              const rng=tk.min&&tk.max?`${tk.min}-${tk.max}`:(atv.minE?`>= ${atv.minE}`:(tk.min?`>= ${tk.min}`:""));
              ctr(rng,cGR,cSP,y+3.8,5.4);
            }
            y+=rh;
          }
          y+=3;
          // Esquema de distribución (plano dibujado), si existe
          if(area.plano?.elements?.length){
            checkPage(60);
            doc.setFont("helvetica","bold");doc.setFontSize(7);doc.setTextColor(0,0,0);doc.text("Esquema de distribución de luminarias y puestos de trabajo:",M+1,y+3);y+=4;
            const bh=54;pBox(M,y,fW,bh);drawPlano(M,y,fW,bh,area);y+=bh+3;
          }
          // Observaciones + firma
          checkPage(40);
          doc.setFillColor(225,228,235);doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,fW,6,"FD");doc.setFont("helvetica","bold");doc.setFontSize(7.2);doc.setTextColor(0,0,0);doc.text("OBSERVACIONES GENERALES:",M+2,y+4);y+=6;
          {const bh=14;pBox(M,y,fW,bh);doc.setFont("helvetica","normal");doc.setFontSize(7);let oy=y+4;doc.splitTextToSize(String(area.obsArea||""),fW-4).forEach(l=>{if(oy<y+bh-1){doc.text(l,M+2,oy);oy+=3.6;}});y+=bh+2;}
          {const h=6;pBox(M,y,fW,h);doc.line(M+118,y,M+118,y+h);doc.setFont("helvetica","bold");doc.setFontSize(7);doc.setTextColor(0,0,0);doc.text("INSPECTOR:",M+2,y+4);doc.setFont("helvetica","normal");doc.text(String(proj.inspector||""),M+24,y+4);doc.setFont("helvetica","bold");doc.text("Firma:",M+120,y+4);placeSig(proj.firmaInspector,M+136,y+5.2,44,4.6);y+=h;}
          {const h=6;pBox(M,y,fW,h);doc.setFont("helvetica","bold");doc.setFontSize(7);doc.setTextColor(0,0,0);doc.text("MAT. PROFESIONAL:",M+2,y+4);doc.setFont("helvetica","normal");doc.text(String(proj.matricula||""),M+40,y+4);y+=h;}
          // Anexo: detalle de mediciones (datos del luxómetro)
          newPage();
          secTitle("ANEXO — DETALLE DE MEDICIONES DEL ESPACIO ("+(area.name||"")+")");
        } else {
          newPage();
          doc.setFillColor(240,240,240);doc.rect(0,0,W,16,"F");
          doc.setDrawColor(0,0,0);doc.setLineWidth(0.6);doc.line(0,16,W,16);
          tc("MEDIDAS DE ILUMINANCIA PROMEDIO DEL ESPACIO GENERAL",W/2,7,9,true);
          tc("(HOJA 2 DE 3)",W/2,13,8,false);
          y=22;
          t("5. NOMBRE DEL ÁREA O DEL ESPACIO GENERAL MEDIDO",M,y,8,true);y+=5;
          ln(y,M,W-M,0.4);t(area.name||"",M,y-1,8);y+=8;
          t("6. EQUIPO DE MEDIDA:",M,y,8,true);y+=6;
          t("Marca:",M,y,8,true);t(proj.equipoMarca||"",M+14,y,8);
          t("Referencia:",M+70,y,8,true);t(proj.equipoRef||"",M+90,y,8);
          t("Serial:",M+140,y,8,true);t(proj.equipoSerial||"",M+154,y,8);
          y+=6;
          t("N° Cert. calibración:",M,y,8,true);t(proj.equipoCertNum||"",M+40,y,8);
          t("Fecha calibración:",M+100,y,8,true);t(proj.equipoCertFecha||"",M+132,y,8);
          y+=10;
          t("7. TABLA DE DATOS PARA LAS MEDICIONES DEL ESPACIO GENERAL",M,y,8,true);y+=6;
        }
        // Header tabla medidas (azul oscuro)
        const HB=[33,52,90];
        doc.setFillColor(HB[0],HB[1],HB[2]);doc.rect(M,y,W-M*2,12,"F");
        doc.setDrawColor(180,180,180);doc.setLineWidth(0.2);doc.line(M+30,y,M+30,y+12);doc.line(M+130,y,M+130,y+12);
        t("IDENTIFICACIÓN",M+1,y+4,6.5,true,[255,255,255]);
        t("DE LOS PUNTOS",M+1,y+9,5.5,true,[255,255,255]);
        t("VALOR DE ILUMINANCIA MEDIDO (lx)",M+50,y+4,6.5,true,[255,255,255]);
        t("Las mediciones se deben hacer de noche o en ausencia total de luz diurna.",M+31,y+9,5,false,[255,255,255]);
        t("OBSERVACIONES",M+131,y+4,6.5,true,[255,255,255]);
        y+=12;
        const totalPts=area.gridCols*area.gridRows;
        const allPts=Array.from({length:totalPts},(_,i)=>area.readings[i]||null);
        allPts.forEach((r,i)=>{
          checkPage(8);
          i%2===0?doc.setFillColor(252,252,252):doc.setFillColor(245,245,248);
          doc.rect(M,y,W-M*2,7,"F");
          doc.setDrawColor(180,180,180);doc.setLineWidth(0.2);doc.rect(M,y,W-M*2,7);
          doc.line(M+30,y,M+30,y+7);doc.line(M+130,y,M+130,y+7);
          t(String(i+1),M+12,y+4.5,8,true);
          if(r){t(String(r.lux)+" lx",M+65,y+4.5,8);t(r.obs||"",M+131,y+4.5,7);}
          y+=7;
        });
        // Totales (azul oscuro)
        checkPage(16);
        doc.setFillColor(HB[0],HB[1],HB[2]);doc.rect(M,y,W-M*2,7,"F");
        t("Iluminancia promedio (Eprom):",M+1,y+4.5,7.5,true,[255,255,255]);
        t(st?st.avg.toFixed(2)+" lx":"—",M+80,y+4.5,8,true,[255,255,255]);
        y+=7;
        doc.setFillColor(HB[0],HB[1],HB[2]);doc.rect(M,y,W-M*2,7,"F");
        t("Uniformidad (Uo = Emín / Eprom):",M+1,y+4.5,7.5,true,[255,255,255]);
        t(st?st.uo.toFixed(3)+"     (mínimo requerido: "+(area.minUo||"0.4")+")":"—",M+80,y+4.5,8,true,[255,255,255]);
        y+=10;
        // Cumplimiento
        if(st){
          const ok=areaOk(area,st);
          doc.setFillColor(ok?34:190,ok?130:40,ok?60:40);doc.rect(M,y,W-M*2,8,"F");
          tc(ok?"CUMPLE CON RETILAP":"NO CUMPLE CON RETILAP",W/2,y+5.5,10,true,[255,255,255]);
          y+=12;
        }
        // Plano del área con la cuadrícula de puntos de medición dentro
        {
          checkPage(72);
          t("PLANO DEL ÁREA CON PUNTOS DE MEDICIÓN",M,y,8,true);y+=5;
          const bh=66;doc.setDrawColor(180,180,180);doc.setLineWidth(0.3);doc.rect(M,y,W-M*2,bh);
          drawPlano(M,y,W-M*2,bh,area,true);y+=bh+2;
          doc.setFont("helvetica","italic");doc.setFontSize(6);doc.setTextColor(110,110,110);doc.text("Puntos numerados segun la tabla de medicion (azul)  ·  Luminarias (circulo amarillo)  ·  Zonas/puestos (linea punteada naranja)",M,y+2);doc.setTextColor(0,0,0);y+=6;
        }
        // Fotos
        if(area.readings?.some(r=>r.photo)){
          checkPage(20);
          t("REGISTRO FOTOGRÁFICO — ESPACIO GENERAL",M,y,8.5,true);ln(y+3,M,W-M,0.4);y+=8;
          const PW=(W-M*2-6)/2,PH=PW*0.63;let col=0,px=M;
          area.readings?.forEach(r=>{
            if(!r.photo&&!r.origPhoto)return;
            checkPage(PH+12);
            if(col===0)px=M;
            try{doc.addImage(r.origPhoto||r.photo,"JPEG",px,y,PW,PH);}catch(e){}
            doc.setTextColor(0,0,0);doc.setFont("helvetica","bold");doc.setFontSize(7);
            doc.text(`Punto ${r.pointNum} · ${r.lux} lux`,px,y+PH+4);
            col++;if(col===2){px=M;y+=PH+9;col=0;}else{px+=PW+6;}
          });
          if(col===1)y+=PH+9;
        }

        // ── HOJA 3 DE 3 (2024) / Puestos F-OI-06-04 (2010) — si hay ATV con medidas ──
        if(area.tieneATV&&area.atvs?.some(z=>z.readings.length>0)){
          if(proj.version==="2010"){
            checkPage(24);
            secTitle("PUESTOS DE TRABAJO / ÁREAS DE TAREA VISUAL");
          } else {
            newPage();
            doc.setFillColor(240,240,240);doc.rect(0,0,W,16,"F");
            doc.setDrawColor(0,0,0);doc.setLineWidth(0.6);doc.line(0,16,W,16);
            tc("MEDIDAS DE ILUMINANCIA EN LAS ÁREAS DE TAREA VISUAL",W/2,7,9,true);
            tc("(HOJA 3 DE 3)",W/2,13,8,false);
            y=22;
          }
          area.atvs.forEach((atv,ai)=>{
            if(!atv.readings.length)return;
            checkPage(50);
            const task=ATV_TIPOS[atv.tipoIdx]||{};
            const minE2=parseFloat(atv.minE)||task.min||0;
            const minU2=parseFloat(atv.minUo)||(proj.version==="2010"?0.5:task.uo)||0;
            t(`8. NOMBRE DEL ÁREA DE TAREA VISUAL ${ai+1}:`,M,y,8,true);y+=5;
            ln(y,M,W-M,0.4);t(atv.nombre||"",M,y-1,8);y+=8;
            t("Tipo de actividad visual: ",M,y,8,true);t(task.label||"—",M+44,y,8);y+=6;
            t(`Plano de medición: ${atv.planoTipo||"—"}  |  Altura: ${atv.planoH||"—"}m  |  E mín requerida: ${minE2} lux  |  Uo mín: ${minU2}`,M,y,7.5);y+=8;
            // Tabla ATV
            doc.setFillColor(200,50,40);doc.rect(M,y,W-M*2,12,"F");
            const aX=[M,M+25,M+45,M+65,M+85,M+105,W-M];
            doc.setDrawColor(180,180,180);doc.setLineWidth(0.2);
            [M+25,M+45,M+65,M+85,M+105].forEach(x=>doc.line(x,y,x,y+12));
            t("IDENT.",M+1,y+8,5.5,true,[255,255,255]);
            t("Alt.",M+26,y+8,5.5,true,[255,255,255]);
            t("Vertical",M+46,y+5,5.5,true,[255,255,255]);
            t("Horiz.",M+66,y+5,5.5,true,[255,255,255]);
            t("Inclin.",M+86,y+5,5.5,true,[255,255,255]);
            t("PLANO MEDICIÓN",M+48,y+3,6,true,[255,255,255]);
            t("VALOR lux",M+108,y+5,6,true,[255,255,255]);
            y+=12;
            atv.readings.forEach((r,i)=>{
              checkPage(8);
              i%2===0?doc.setFillColor(252,252,252):doc.setFillColor(245,245,248);
              doc.rect(M,y,W-M*2,7,"F");
              doc.setDrawColor(180,180,180);doc.setLineWidth(0.2);doc.rect(M,y,W-M*2,7);
              [M+25,M+45,M+65,M+85,M+105].forEach(x=>doc.line(x,y,x,y+7));
              t(String(r.punto||i+1),M+10,y+4.5,8,true);
              t(atv.planoH+"m",M+26,y+4.5,7);
              const pt=atv.planoTipo||"Horizontal";
              if(pt==="Vertical")t("X",M+51,y+4.5,9,true);
              else if(pt==="Horizontal")t("X",M+71,y+4.5,9,true);
              else t("X",M+91,y+4.5,9,true);
              t(String(r.lux)+" lx",M+107,y+4.5,8);
              y+=7;
            });
            // Totales ATV
            const an=atv.readings.map(r=>r.lux).filter(v=>v>0);
            if(an.length){
              const aAvg=an.reduce((a,b)=>a+b,0)/an.length,aMin=Math.min(...an),aUo=aMin/aAvg;
              const aOk=aAvg>=minE2&&aUo>=minU2;
              doc.setFillColor(200,50,40);doc.rect(M,y,W-M*2,7,"F");
              t(`Eprom: ${aAvg.toFixed(2)} lx  |  Uo: ${aUo.toFixed(3)}  |  ${aOk?"CUMPLE":"NO CUMPLE"}`,M+1,y+4.5,8,true,[255,255,255]);
              y+=7;
            }
            // Fotos ATV
            if(atv.readings.some(r=>r.photo)){
              checkPage(20);y+=4;
              t(`Fotos zona: ${atv.nombre||""}`,M,y,8,true);ln(y+3,M,W-M,0.3);y+=7;
              const PW2=(W-M*2-6)/2,PH2=PW2*0.63;let col2=0,px2=M;
              atv.readings.forEach(r=>{
                if(!r.photo&&!r.origPhoto)return;
                checkPage(PH2+12);
                if(col2===0)px2=M;
                try{doc.addImage(r.origPhoto||r.photo,"JPEG",px2,y,PW2,PH2);}catch(e){}
                doc.setTextColor(0,0,0);doc.setFont("helvetica","bold");doc.setFontSize(7);
                doc.text(`Punto ${r.punto} · ${r.lux} lux`,px2,y+PH2+4);
                col2++;if(col2===2){px2=M;y+=PH2+9;col2=0;}else{px2+=PW2+6;}
              });
              if(col2===1)y+=PH2+9;
            }
            y+=6;
          });
        }

        // ── F-OI-06-05 Medición Alumbrado de Emergencia (por área, si aplica) ──
        if(proj.version==="2010" && area.info?.emergTiene==="Sí"){
          const Ie=area.info||{};
          const fW=W-M*2;
          const eBox=(x,yy,w,h)=>{doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(x,yy,w,h);};
          const eCb=(x,yy,on)=>{const s=3;doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(x,yy-2.6,s,s);if(on){doc.setFont("helvetica","bold");doc.setFontSize(6.5);doc.setTextColor(0,0,0);doc.text("X",x+s/2,yy-0.2,{align:"center"});}};
          const eF=(label,val,x,wl)=>{doc.setFont("helvetica","bold");doc.setFontSize(7.2);doc.setTextColor(0,0,0);doc.text(label,x,y+4);doc.setFont("helvetica","normal");doc.text(String(val||""),x+wl,y+4);};
          const eCtr=(s,x1,x2,yy,sz)=>{doc.setFont("helvetica","bold");doc.setFontSize(sz);doc.setTextColor(0,0,0);doc.text(String(s),(x1+x2)/2,yy,{align:"center"});};
          fmtHead("Medición Alumbrado de Emergencia","F-OI-06-05","1","2015-09-01","1 de 1");
          eBox(M,y,fW,6);eF("FECHA:",area.fecha||proj.fecha,M+2,18);y+=6;
          eBox(M,y,fW,6);eF("Nombre de la Instalación:",proj.lugar,M+2,44);y+=6;
          eBox(M,y,fW/2,6);eBox(M+fW/2,y,fW/2,6);eF("Hora:",area.hora||proj.hora,M+2,14);doc.setFont("helvetica","bold");doc.setFontSize(7.2);doc.text("HOJA ____ DE ____",M+fW/2+2,y+4);y+=8;
          doc.setFont("helvetica","bold");doc.setFontSize(7);doc.setTextColor(0,0,0);doc.text("Esquema con distribución de luminarias:",M+1,y+3);y+=4;
          {const bh=60;eBox(M,y,fW,bh);y+=bh+2;}
          {const h=6;eBox(M,y,fW,h);doc.line(M+60,y,M+60,y+h);doc.setFont("helvetica","bold");doc.setFontSize(6.9);doc.setTextColor(0,0,0);doc.text("Luminarias, tipo",M+2,y+4);doc.setFont("helvetica","normal");doc.text(String(Ie.emergTipo||""),M+62,y+4);y+=h;}
          {const h=6;eBox(M,y,fW,h);doc.line(M+60,y,M+60,y+h);doc.setFont("helvetica","bold");doc.setFontSize(6.9);doc.setTextColor(0,0,0);doc.text("Número de luminarias",M+2,y+4);doc.setFont("helvetica","normal");doc.text(String(Ie.emergNum||""),M+62,y+4);y+=h;}
          {const h=6;eBox(M,y,fW,h);doc.line(M+60,y,M+60,y+h);doc.setFont("helvetica","bold");doc.setFontSize(6.9);doc.setTextColor(0,0,0);doc.text("Condición de las luminarias",M+2,y+4);
           const cd=(Ie.emergCond||"").toLowerCase();doc.setFont("helvetica","normal");let cx=M+64;
           [["LIMPIO","limp"],["MEDIO","med"],["SUCIO","suc"]].forEach(([lab,a])=>{doc.text(lab,cx,y+4);eCb(cx+13,y+4.2,cd.startsWith(a));cx+=38;});y+=h+2;}
          doc.setFillColor(225,228,235);doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,fW,6,"FD");eCtr("RESULTADOS DE LA MEDICIÓN",M,W-M,y+4,7.4);y+=6;
          const cP1=M,cE1=M+18,cP2=M+72,cE2=M+90,cEp=M+144,cEnd=W-M;
          {const hh=8;eBox(M,y,fW,hh);[cE1,cP2,cE2,cEp].forEach(x=>doc.line(x,y,x,y+hh));
           eCtr("PUNTO",cP1,cE1,y+5,5.8);eCtr("E (LUX) Medida",cE1,cP2,y+3.4,5.4);eCtr("a nivel del suelo",cE1,cP2,y+6.4,5.4);
           eCtr("PUNTO",cP2,cE2,y+5,5.8);eCtr("E (LUX) Medida",cE2,cEp,y+3.4,5.4);eCtr("a nivel del suelo",cE2,cEp,y+6.4,5.4);
           eCtr("Eprom (lux)",cEp,cEnd,y+5,6);y+=hh;}
          {const nr=9,rh=5.6,epTop=y;
           for(let i=0;i<nr;i++){eBox(cP1,y,cEp-cP1,rh);[cE1,cP2,cE2].forEach(x=>doc.line(x,y,x,y+rh));y+=rh;}
           eBox(cEp,epTop,cEnd-cEp,nr*rh);}
          y+=3;
          checkPage(32);
          doc.setFillColor(225,228,235);doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,fW,6,"FD");doc.setFont("helvetica","bold");doc.setFontSize(7.2);doc.setTextColor(0,0,0);doc.text("OBSERVACIONES GENERALES:",M+2,y+4);y+=6;
          {const bh=12;eBox(M,y,fW,bh);doc.setFont("helvetica","normal");doc.setFontSize(7);let oy=y+4;doc.splitTextToSize(String(Ie.emergObs||""),fW-4).forEach(l=>{if(oy<y+bh-1){doc.text(l,M+2,oy);oy+=3.6;}});y+=bh+2;}
          {const h=6;eBox(M,y,fW,h);doc.line(M+118,y,M+118,y+h);doc.setFont("helvetica","bold");doc.setFontSize(7);doc.setTextColor(0,0,0);doc.text("INSPECTOR:",M+2,y+4);doc.setFont("helvetica","normal");doc.text(String(proj.inspector||""),M+24,y+4);doc.setFont("helvetica","bold");doc.text("Firma:",M+120,y+4);placeSig(proj.firmaInspector,M+136,y+5.2,44,4.6);y+=h;}
          {const h=6;eBox(M,y,fW,h);doc.setFont("helvetica","bold");doc.setFontSize(7);doc.setTextColor(0,0,0);doc.text("MAT. PROFESIONAL:",M+2,y+4);doc.setFont("helvetica","normal");doc.text(String(proj.matricula||""),M+40,y+4);y+=h;}
        }
      });

      // ══ PÁGINA FINAL: OBSERVACIONES Y RESPONSABLES ══
      newPage();
      doc.setFillColor(240,240,240);doc.rect(0,0,W,12,"F");
      tc("OBSERVACIONES Y RESPONSABLES DE LA INSPECCIÓN",W/2,8,9,true);
      y=18;
      t("10. OBSERVACIONES:",M,y,8.5,true);y+=6;
      const obsG=doc.splitTextToSize(proj.obs||"",W-M*2);
      if(proj.obs)doc.text(obsG,M,y);
      ln(y+4,M,W-M,0.3);y+=8;ln(y,M,W-M,0.3);y+=6;ln(y,M,W-M,0.3);y+=10;
      t("11. RESPONSABLES DE LA INSPECCIÓN:",M,y,8.5,true);y+=8;
      [["Director Técnico del organismo de inspección",
        [["Nombres y apellidos",proj.dirNombre],["No. de documento de identificación",proj.dirCedula],
         ["Profesión",proj.dirProfesion],["Certificado de competencias",proj.dirCertificado],
         ["Matrícula profesional",proj.dirMatricula],["Firma y sello",""]]
       ],
       ["Inspector",
        [["Nombres y apellidos",proj.inspector],["No. de documento de identificación",proj.cedula],
         ["Profesión",proj.profesion],["Certificado de competencias",proj.certificado],
         ["Matrícula profesional",proj.matricula],["Firma y sello",""]]
       ]
      ].forEach(([rol,rows])=>{
        checkPage(60);
        doc.setFillColor(200,50,40);doc.rect(M,y,W-M*2,8,"F");
        tc(rol,W/2,y+5.5,9,true,[255,255,255]);y+=8;
        rows.forEach(([k,v],i)=>{
          i%2===0?doc.setFillColor(252,252,252):doc.setFillColor(245,245,248);
          const rowH=k==="Firma y sello"?18:8;
          doc.rect(M,y,W-M*2,rowH,"F");
          doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,W-M*2,rowH);
          doc.line(M+(W-M*2)/2,y,M+(W-M*2)/2,y+rowH);
          t(k,M+2,y+5,7.5,false);t(v||"",M+(W-M*2)/2+2,y+5,7.5);
          if(k==="Firma y sello"){const fimg=rol.startsWith("Inspector")?proj.firmaInspector:proj.firmaDirector;placeSig(fimg,M+(W-M*2)/2+4,y+rowH-2.5,(W-M*2)/2-8,14);}
          y+=rowH;
        });
        y+=8;
      });
      // ── F-OI-01-04 Lista de Materiales (al final, después de todas las áreas) ──
      if(proj.version==="2010"){
        // ── F-OI-01-04 Lista de Verificación de Materiales (tabla oficial) ──
        const mt=proj.mat||{},mit=mt.items||{};
        fmtHead("Lista de Verificación de Materiales RETILAP","F-OI-01-04","1","2015-01-01","1 de 2");
        kv("Cliente:",proj.cliente,28);kv("Ciudad:",proj.ciudad,28);kv("Nombre del proyecto:",proj.lugar,42);
        kv("Revisión N°:",mt.revision,28);kv("Fecha:",mt.fecha,28);y+=1;
        const mIt=M,mPr=23,mA=118,mNA=127,mMk=139,mCc=176,mNC=186,mEnd=W-M;
        const mCenter=(s,x1,x2,yy,sz,bold)=>{doc.setFont("helvetica",bold?"bold":"normal");doc.setFontSize(sz);doc.setTextColor(0,0,0);doc.text(String(s),(x1+x2)/2,yy,{align:"center"});};
        const matHead=()=>{const h1=5.5,h2=4.5,HH=h1+h2;
          doc.setFillColor(225,228,235);doc.rect(M,y,mEnd-M,HH,"F");
          doc.setDrawColor(0,0,0);doc.setLineWidth(0.3);doc.rect(M,y,mEnd-M,HH);
          [mPr,mA,mNA,mMk,mCc,mNC].forEach(x=>doc.line(x,y,x,y+HH));
          doc.line(mCc,y+h1,mEnd,y+h1);
          const vc=y+HH/2+1;
          mCenter("ITEM",mIt,mPr,vc,6,true);mCenter("PRODUCTO",mPr,mA,vc,6.5,true);
          mCenter("A",mA,mNA,vc,6.2,true);mCenter("N.A.",mNA,mMk,vc,6.2,true);mCenter("MARCA",mMk,mCc,vc,6.2,true);
          mCenter("CERTIFICADO",mCc,mEnd,y+3.6,6,true);
          mCenter("C",mCc,mNC,y+h1+3.2,5.8,true);mCenter("NC",mNC,mEnd,y+h1+3.2,5.8,true);
          y+=HH;};
        matHead();
        const xmark=(x1,x2,yy,on)=>{if(on){doc.setFont("helvetica","bold");doc.setFontSize(7.5);doc.setTextColor(0,0,0);doc.text("X",(x1+x2)/2,yy,{align:"center"});}};
        MAT_PRODUCTOS.forEach((prod,i)=>{
          const r=mit[i]||{};
          const ls=doc.splitTextToSize(prod,mA-mPr-3);
          const mls=r.marca?doc.splitTextToSize(r.marca,mCc-mMk-2):[];
          const rowH=Math.max(ls.length*3.0,mls.length*3.0,5)+1.4;
          if(y+rowH>284){newPage();matHead();}
          doc.setDrawColor(0,0,0);doc.setLineWidth(0.2);doc.rect(M,y,mEnd-M,rowH);
          [mPr,mA,mNA,mMk,mCc,mNC].forEach(x=>doc.line(x,y,x,y+rowH));
          mCenter(i+1,mIt,mPr,y+rowH/2+1,6.4,false);
          doc.setFont("helvetica","normal");doc.setFontSize(6.4);doc.setTextColor(0,0,0);
          let ty=y+3.4;ls.forEach(l=>{doc.text(l,mPr+1.5,ty);ty+=3.0;});
          const vc=y+rowH/2+1;
          xmark(mA,mNA,vc,r.aplica==="A");xmark(mNA,mMk,vc,r.aplica==="N.A."||r.aplica==="NA");
          if(mls.length){let my=y+3.4;doc.setFont("helvetica","normal");doc.setFontSize(6.4);mls.forEach(l=>{doc.text(l,mMk+1.5,my);my+=3.0;});}
          xmark(mCc,mNC,vc,r.cert==="C");xmark(mNC,mEnd,vc,r.cert==="NC");
          y+=rowH;
        });
        y+=3;checkPage(26);
        para("Observaciones generales:",mt.obs);
        y+=8;const sigWm=72;ln(y,M,M+sigWm);
        placeSig(proj.firmaInspector,M+3,y-0.6,sigWm-6,14);
        t(mt.nombre||proj.inspector||"",M,y-1.5,8);
        t("Nombre",M,y+4,7.5);t(`Mat. profesional: ${mt.matricula||proj.matricula||"—"}`,M,y+8,7.5);y+=12;

      }


      doc.save(`ILUMIRA_RETILAP_${proj.nOferta||"Informe"}_${proj.fecha||new Date().toISOString().slice(0,10)}.pdf`);
      saveToHist(proj,areas);
      setExpMsg("");
    } catch(err){
      console.error("PDF error:",err);
      setExpMsg("Error: "+err.message+". Revisa la consola.");
    }
  };

  const vRes=()=>{
    const wd=areas.filter(a=>a.readings.length>0);
    const cum=wd.filter(a=>areaOk(a,stats(a.readings)));
    return <div style={{padding:"18px 16px 90px"}}>
      {wd.length>0&&<div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:9,marginBottom:13}}>
        {[{v:String(areas.length),l:"Áreas registradas",c:C.accentL},{v:String(wd.length),l:"Áreas medidas",c:C.blue},{v:`${cum.length}/${wd.length}`,l:"Cumplen RETILAP",c:cum.length===wd.length&&wd.length>0?C.green:C.red},{v:String(areas.reduce((s,a)=>s+a.readings.length,0)),l:"Puntos totales",c:C.purple}].map((x,i)=><div key={i} style={sc({padding:"11px",textAlign:"center",background:C.card2,marginBottom:0})}><div style={{fontSize:24,fontWeight:800,color:x.c,fontFamily:M0}}>{x.v}</div><div style={{fontSize:11,color:C.text2,fontWeight:600,marginTop:2}}>{x.l}</div></div>)}
      </div>}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:7}}>
        <button onClick={()=>libsOk&&wd.length&&exportPdf()} style={sb(C.greenBg,C.green,{border:`2px solid ${C.green}`,marginTop:0,opacity:libsOk&&wd.length?1:0.4,fontSize:12})}>📄 PDF RETILAP</button>
        <button onClick={()=>libsOk&&wd.length&&exportZip()} style={sb(C.blueBg,C.blue,{border:`2px solid ${C.blue}`,marginTop:0,opacity:libsOk&&wd.length?1:0.4,fontSize:12})}>🗜️ ZIP Fotos</button>
      </div>
      <button onClick={expJ} style={sb("#1e2438",C.muted,{border:`1px solid ${C.border}`,marginTop:0,marginBottom:4,fontSize:11})}>💾 Respaldo JSON</button>
      {expMsg&&<div style={{textAlign:"center",fontSize:12,color:C.accent,marginBottom:10,fontWeight:600,padding:"6px",background:C.card2,borderRadius:6}}>{expMsg}</div>}
      {!wd.length&&<div style={{textAlign:"center",color:C.muted,fontSize:13,marginTop:28}}><div style={{fontSize:34,marginBottom:8}}>📊</div>Sin medidas registradas aún</div>}
      {areas.map(area=>{
        const st=stats(area.readings),ok=areaOk(area,st);
        return <div key={area.id} style={sc({borderLeft:`4px solid ${st?(ok?C.green:C.red):C.border}`,background:C.card2})}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
            <div><div style={{fontWeight:700,fontSize:15,color:C.text,marginBottom:2}}>{area.name}</div><div style={{fontSize:11,color:C.muted}}>{area.task} · {area.readings.length}/{area.gridCols*area.gridRows} pts · {area.fecha}</div>{area.atvs?.length>0&&<div style={{fontSize:11,color:C.teal,marginTop:2}}>🔍 {area.atvs.length} zona{area.atvs.length>1?"s":""} TV</div>}</div>
            {st?<Badge pass={ok}/>:<span style={{fontSize:11,color:C.muted,fontStyle:"italic"}}>Sin medir</span>}
          </div>
          {st&&<div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:6,marginBottom:9}}>
            {[{v:st.avg.toFixed(1),l:"Ē prom",ok:st.avg>=area.minE},{v:st.uo.toFixed(3),l:"Uo",ok:st.uo>=area.minUo},{v:st.min.toFixed(0),l:"E mín",ok:null},{v:st.max.toFixed(0),l:"E máx",ok:null}].map((x,i)=><div key={i} style={{background:"#1e2438",borderRadius:7,padding:"7px 4px",textAlign:"center",border:`1px solid ${C.border}`}}><div style={{fontSize:15,fontWeight:700,color:x.ok===null?C.text2:x.ok?C.green:C.red,fontFamily:M0}}>{x.v}</div><div style={{fontSize:9,color:C.muted,marginTop:2,fontWeight:600}}>{x.l}</div></div>)}
          </div>}
          <div style={{borderTop:`1px solid ${C.border}`,paddingTop:8,marginBottom:st&&area.readings.length?8:0}}>
            {area.luminarias?.map((l,i)=><div key={l.id} style={{display:"flex",alignItems:"center",gap:5,marginBottom:3,fontSize:11,color:C.muted}}><span style={{background:C.purpleBg,color:C.purple,border:`1px solid ${C.purple}`,borderRadius:99,width:16,height:16,display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,flexShrink:0}}>{i+1}</span>{l.fuente} · {l.forma} · {l.marca||"—"} {l.ref} {l.w&&`· ${l.w}W`} {l.cant&&`· ×${l.cant}`} · <span style={{color:l.condicion==="Limpia"?C.green:l.condicion==="Media"?C.accentL:C.red,fontWeight:700}}>{l.condicion}</span></div>)}
          </div>
          {area.readings.length>0&&<div style={{display:"flex",gap:4,overflowX:"auto",marginBottom:4}}>
            {area.readings.map(r=><img key={r.id} src={r.photo} alt="" style={{height:42,width:67,objectFit:"cover",borderRadius:5,flexShrink:0,border:`1px solid ${C.border}`}}/>)}
          </div>}
          {area.tieneATV&&area.atvs?.some(z=>z.readings.some(r=>r.photo))&&(
            <div style={{borderTop:`1px solid ${C.border}`,paddingTop:6,marginTop:4}}>
              <div style={{fontSize:10,color:C.teal,fontWeight:700,marginBottom:5}}>🔍 FOTOS ZONAS TAREA VISUAL</div>
              {area.atvs.map(atv=>atv.readings.some(r=>r.photo)&&(
                <div key={atv.id} style={{marginBottom:6}}>
                  <div style={{fontSize:10,color:C.muted,marginBottom:4}}>{atv.nombre||"Zona"}</div>
                  <div style={{display:"flex",gap:4,overflowX:"auto"}}>
                    {atv.readings.filter(r=>r.photo).map((r,i)=>(
                      <div key={i} style={{flexShrink:0,textAlign:"center"}}>
                        <img src={r.photo} alt="" style={{height:42,width:67,objectFit:"cover",borderRadius:5,border:`1px solid ${C.teal}60`}}/>
                        <div style={{fontSize:8,color:C.teal,marginTop:2}}>{r.lux} lux</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>;
      })}
    </div>;
  };

  // ── VERIFICAR — Checklist F-OI-06-07 (Interior, 2010) ─────────
  const setVI=(n,f,v)=>setProj(p=>({...p,vInt:{...(p.vInt||{}),[n]:{...((p.vInt||{})[n]||{e:"",o:""}),[f]:v}}}));
  const vVerif=()=>{
    const ans=proj.vInt||{};
    const items=VERIF_INT_2010.filter(x=>x.n);
    const total=items.length;
    const cSI=items.filter(i=>ans[i.n]?.e==="SI").length;
    const cNO=items.filter(i=>ans[i.n]?.e==="NO").length;
    const cNA=items.filter(i=>ans[i.n]?.e==="NA").length;
    const done=cSI+cNO+cNA;
    const VBTN=({n})=>{const opts=[["SI","Sí",C.green],["NO","No",C.red],["NA","N.A.",C.muted]];const cur=ans[n]?.e||"";
      return <div style={{display:"flex",gap:6,marginTop:9}}>{opts.map(([k,lb,cl])=><button key={k} onClick={()=>setVI(n,"e",cur===k?"":k)} style={{flex:1,padding:"9px 4px",background:cur===k?cl:"#1e2438",border:`1.5px solid ${cur===k?cl:C.border}`,borderRadius:7,color:cur===k?(k==="NA"?"#fff":"#1a1f2e"):C.muted,fontFamily:F0,fontSize:13,fontWeight:cur===k?700:500,cursor:"pointer"}}>{lb}</button>)}</div>;};
    return <div style={{padding:"18px 16px 90px"}}>
      <div style={sc({border:`1.5px solid ${C.teal}55`,background:C.tealBg,marginBottom:14})}>
        <div style={{fontSize:13,color:C.teal,fontWeight:700,marginBottom:3}}>📋 Verificación en campo · F-OI-06-07 (Interior)</div>
        <div style={{fontSize:12,color:C.text2,lineHeight:1.5}}>Checklist según {NORMAS[proj.version].res}. Marca cada ítem como Sí / No / No aplica y agrega observaciones donde haga falta.</div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:8,marginBottom:14}}>
        {[[`${done}/${total}`,"Respondidos",C.accentL],[String(cSI),"Sí",C.green],[String(cNO),"No",C.red],[String(cNA),"N.A.",C.muted]].map((x,i)=><div key={i} style={sc({padding:"10px 6px",textAlign:"center",background:C.card2,marginBottom:0})}><div style={{fontSize:20,fontWeight:800,color:x[2],fontFamily:M0}}>{x[0]}</div><div style={{fontSize:10,color:C.text2,fontWeight:600,marginTop:2}}>{x[1]}</div></div>)}
      </div>
      {VERIF_INT_2010.map((x,i)=> x.sec
        ? <Div key={"s"+i} label={x.sec} color={C.teal}/>
        : <div key={x.n} style={sc({marginBottom:10,border:`1px solid ${ans[x.n]?.e?(ans[x.n].e==="NO"?C.red+"66":ans[x.n].e==="SI"?C.green+"66":C.border):C.border}`})}>
            <div style={{display:"flex",alignItems:"flex-start",gap:9}}>
              <span style={{flexShrink:0,minWidth:24,height:24,borderRadius:6,background:C.card2,color:C.accent,fontSize:12,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:M0}}>{x.n}</span>
              <div style={{flex:1}}>
                <div style={{fontSize:13,color:C.text,lineHeight:1.45}}>{x.t}</div>
                <div style={{display:"inline-block",marginTop:6,fontSize:10,fontWeight:700,color:C.blue,background:C.blueBg,border:`1px solid ${C.blue}44`,borderRadius:5,padding:"2px 8px",fontFamily:M0}}>RETILAP {x.r}</div>
              </div>
            </div>
            <VBTN n={x.n}/>
            <input style={si({marginTop:8,fontSize:13,padding:"9px 11px"})} placeholder="Observación (opcional)" value={ans[x.n]?.o||""} onChange={e=>setVI(x.n,"o",e.target.value)}/>
          </div>)}
      <Div label="Observaciones generales de la verificación"/>
      <F label="Observaciones generales"><textarea style={{...si(),resize:"vertical",minHeight:70}} value={proj.vIntObs||""} onChange={e=>sp("vIntObs",e.target.value)} placeholder="Hallazgos, no conformidades, comentarios del inspector..."/></F>
    </div>;
  };

  // ── AST — F-OI-01-06 Análisis Seguro de Trabajo (V5) ──────────
  const ast = proj.ast||blankAst();
  const setAst=(k,v)=>setProj(p=>({...p,ast:{...(p.ast||blankAst()),[k]:v}}));
  const astTog=(grp,key)=>setProj(p=>{const a=p.ast||blankAst();const g={...(a[grp]||{})};g[key]=!g[key];return {...p,ast:{...a,[grp]:g}};});
  const astList=(grp,idx,k,v)=>setProj(p=>{const a=p.ast||blankAst();const arr=[...(a[grp]||[])];arr[idx]={...arr[idx],[k]:v};return {...p,ast:{...a,[grp]:arr}};});
  const astAdd=(grp,obj)=>setProj(p=>{const a=p.ast||blankAst();return {...p,ast:{...a,[grp]:[...(a[grp]||[]),obj]}};});
  const astDel=(grp,idx)=>setProj(p=>{const a=p.ast||blankAst();return {...p,ast:{...a,[grp]:(a[grp]||[]).filter((_,i)=>i!==idx)}};});
  const astFromProj=()=>setProj(p=>({...p,ast:{...(p.ast||blankAst()),proyecto:p.lugar||"",cliente:p.cliente||"",direccion:p.direccion||"",ciudad:p.ciudad||"",inspectores:p.inspector||""}}));

  const vAST=()=>{
    const Chip=({grp,label})=>{const on=!!(ast[grp]||{})[label];return <button onClick={()=>astTog(grp,label)} style={{textAlign:"left",padding:"9px 11px",background:on?C.accent+"22":"#1e2438",border:`1.5px solid ${on?C.accent:C.border}`,borderRadius:8,color:on?C.accentL:C.text2,fontFamily:F0,fontSize:12.5,cursor:"pointer",fontWeight:on?700:400,display:"flex",alignItems:"center",gap:7}}><span style={{flexShrink:0,width:16,height:16,borderRadius:4,border:`1.5px solid ${on?C.accent:C.muted}`,background:on?C.accent:"transparent",color:"#1a1f2e",fontSize:11,fontWeight:900,display:"flex",alignItems:"center",justifyContent:"center"}}>{on?"✓":""}</span>{label}</button>;};
    const SiNo=({i})=>{const v=(ast.cond||{})[i]||"";return <div style={{display:"flex",gap:6}}>{["SI","NO"].map(o=><button key={o} onClick={()=>{const c={...(ast.cond||{})};c[i]=c[i]===o?"":o;setAst("cond",c);}} style={{padding:"7px 16px",background:v===o?(o==="SI"?C.green:C.red):"#1e2438",border:`1.5px solid ${v===o?(o==="SI"?C.green:C.red):C.border}`,borderRadius:7,color:v===o?"#1a1f2e":C.muted,fontFamily:F0,fontSize:12,fontWeight:v===o?700:500,cursor:"pointer"}}>{o}</button>)}</div>;};
    return <div style={{padding:"4px 0 0"}}>
      <div style={sc({border:`1.5px solid ${C.purple}55`,background:C.purpleBg,marginBottom:14})}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:10}}>
          <div><div style={{fontSize:13,color:C.purple,fontWeight:700,marginBottom:3}}>🦺 Análisis Seguro de Trabajo · F-OI-01-06 (V5)</div><div style={{fontSize:12,color:C.text2,lineHeight:1.5}}>Diligéncialo antes de iniciar la inspección.</div></div>
          <button onClick={astFromProj} style={{flexShrink:0,background:"none",border:`1.5px solid ${C.purple}`,borderRadius:8,color:C.purple,padding:"8px 10px",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:F0}}>Traer datos del proyecto</button>
        </div>
      </div>
      <Div label="Identificación"/>
      <G2><Inp label="Fecha" value={ast.fecha} onChange={v=>setAst("fecha",v)} type="date"/><Inp label="Tiempo estimado (Hrs)" value={ast.tiempoHrs} onChange={v=>setAst("tiempoHrs",v)} type="number"/></G2>
      <Inp label="Proyecto" value={ast.proyecto} onChange={v=>setAst("proyecto",v)}/>
      <G2><Inp label="Cliente" value={ast.cliente} onChange={v=>setAst("cliente",v)}/><Inp label="Ciudad" value={ast.ciudad} onChange={v=>setAst("ciudad",v)}/></G2>
      <Inp label="Dirección" value={ast.direccion} onChange={v=>setAst("direccion",v)}/>
      <Inp label="Nombre del inspector(es)" value={ast.inspectores} onChange={v=>setAst("inspectores",v)}/>
      <F label="Trabajo a realizar"><textarea style={{...si(),resize:"vertical",minHeight:50}} value={ast.trabajo} onChange={e=>setAst("trabajo",e.target.value)} placeholder="Descripción de la actividad..."/></F>
      <F label="Equipos y herramientas a utilizar"><textarea style={{...si(),resize:"vertical",minHeight:50}} value={ast.equipos} onChange={e=>setAst("equipos",e.target.value)} placeholder="Luxómetro, escalera, multímetro, EPP..."/></F>
      <Div label="Condiciones de seguridad del lugar y equipos"/>
      {AST_COND.map((c,i)=><div key={i} style={sc({padding:"12px 13px",marginBottom:9})}><div style={{fontSize:12.5,color:C.text,lineHeight:1.45,marginBottom:9}}><strong style={{color:C.accent}}>{i+1}.</strong> {c}</div><SiNo i={i}/></div>)}
      <F label="7. El punto de encuentro es:"><input style={si()} value={ast.puntoEncuentro} onChange={e=>setAst("puntoEncuentro",e.target.value)} placeholder="Ubicación del punto de encuentro"/></F>
      <Div label="Riesgos previstos más significativos"/>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginBottom:10}}>{AST_RIESGOS.map(r=><Chip key={r} grp="riesgos" label={r}/>)}</div>
      <Inp label="Otros riesgos, ¿cuáles?" value={ast.riesgosOtros} onChange={v=>setAst("riesgosOtros",v)}/>
      <Div label="Elementos de protección personal (EPP)"/>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginBottom:10}}>{AST_EPP.map(e=><Chip key={e} grp="epp" label={e}/>)}</div>
      <Inp label="Otros EPP, ¿cuáles?" value={ast.eppOtros} onChange={v=>setAst("eppOtros",v)}/>
      <Div label="Paso a paso de la actividad"/>
      {(ast.pasos||[]).map((p,i)=><div key={i} style={sc({padding:"12px 13px",marginBottom:9})}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}><span style={{fontSize:11,color:C.accent,fontWeight:700,letterSpacing:1}}>PASO {i+1}</span>{(ast.pasos.length>1)&&<button onClick={()=>astDel("pasos",i)} style={{background:"none",border:"none",color:C.red,cursor:"pointer",fontSize:14}}>✕</button>}</div>
        <F label="Procedimiento"><textarea style={{...si(),resize:"vertical",minHeight:42,fontSize:13}} value={p.paso} onChange={e=>astList("pasos",i,"paso",e.target.value)}/></F>
        <F label="Riesgos / peligros"><textarea style={{...si(),resize:"vertical",minHeight:42,fontSize:13}} value={p.riesgo} onChange={e=>astList("pasos",i,"riesgo",e.target.value)}/></F>
        <F label="Controles"><textarea style={{...si(),resize:"vertical",minHeight:42,fontSize:13}} value={p.control} onChange={e=>astList("pasos",i,"control",e.target.value)}/></F>
      </div>)}
      <button onClick={()=>astAdd("pasos",{paso:"",riesgo:"",control:""})} style={sb(C.card2,C.accent,{border:`1.5px solid ${C.accent}`,fontSize:12})}>+ Agregar paso</button>
      <Div label="Observaciones"/>
      <F label="Observaciones"><textarea style={{...si(),resize:"vertical",minHeight:55}} value={ast.obs} onChange={e=>setAst("obs",e.target.value)}/></F>
      <Div label="Equipo que elaboró el AST"/>
      {(ast.elaboro||[]).map((m,i)=><div key={i} style={{display:"flex",gap:7,marginBottom:8,alignItems:"flex-end"}}><div style={{flex:2}}><Inp label={i===0?"Nombre y apellidos":""} value={m.nombre} onChange={v=>astList("elaboro",i,"nombre",v)}/></div><div style={{flex:1}}><Inp label={i===0?"C.C.":""} value={m.cc} onChange={v=>astList("elaboro",i,"cc",v)}/></div>{ast.elaboro.length>1&&<button onClick={()=>astDel("elaboro",i)} style={{background:"none",border:"none",color:C.red,cursor:"pointer",fontSize:15,paddingBottom:11}}>✕</button>}</div>)}
      {(ast.elaboro||[]).length<6&&<button onClick={()=>astAdd("elaboro",{nombre:"",cc:""})} style={sb(C.card2,C.muted,{border:`1px solid ${C.border}`,fontSize:11,marginTop:0})}>+ Agregar persona</button>}
      <Div label="Divulgado a"/>
      {(ast.divulgado||[]).map((m,i)=><div key={i} style={{display:"flex",gap:7,marginBottom:8,alignItems:"flex-end"}}><div style={{flex:2}}><Inp label={i===0?"Nombre y apellidos":""} value={m.nombre} onChange={v=>astList("divulgado",i,"nombre",v)}/></div><div style={{flex:1}}><Inp label={i===0?"C.C.":""} value={m.cc} onChange={v=>astList("divulgado",i,"cc",v)}/></div>{ast.divulgado.length>1&&<button onClick={()=>astDel("divulgado",i)} style={{background:"none",border:"none",color:C.red,cursor:"pointer",fontSize:15,paddingBottom:11}}>✕</button>}</div>)}
      {(ast.divulgado||[]).length<6&&<button onClick={()=>astAdd("divulgado",{nombre:"",cc:""})} style={sb(C.card2,C.muted,{border:`1px solid ${C.border}`,fontSize:11,marginTop:0})}>+ Agregar persona</button>}
    </div>;
  };

  // ── F-OI-01-07 Orden de Trabajo ───────────────────────────────
  const vOrdenTrabajo=()=>{
    const ot=proj.ot||blankOt();
    const setOt=(k,v)=>setProj(p=>({...p,ot:{...(p.ot||blankOt()),[k]:v}}));
    const fromProj=()=>setProj(p=>({...p,ot:{...(p.ot||blankOt()),ofertaNum:p.nOferta||"",cliente:p.cliente||"",ubicacion:p.lugar||"",inspectores:p.inspector||""}}));
    return <div style={{padding:"4px 0 0"}}>
      <div style={sc({border:`1.5px solid ${C.blue}55`,background:C.blueBg,marginBottom:14})}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:10}}>
          <div><div style={{fontSize:13,color:C.blue,fontWeight:700,marginBottom:3}}>📝 Orden de Trabajo · F-OI-01-07 (V5)</div><div style={{fontSize:12,color:C.text2,lineHeight:1.5}}>Autorización de la actividad de inspección.</div></div>
          <button onClick={fromProj} style={{flexShrink:0,background:"none",border:`1.5px solid ${C.blue}`,borderRadius:8,color:C.blue,padding:"8px 10px",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:F0}}>Traer del proyecto</button>
        </div>
      </div>
      <G2><Inp label="OT N°" value={ot.otNum} onChange={v=>setOt("otNum",v)}/><Inp label="Fecha" value={ot.fecha} onChange={v=>setOt("fecha",v)} type="date"/></G2>
      <Inp label="Oferta N°" value={ot.ofertaNum} onChange={v=>setOt("ofertaNum",v)}/>
      <Inp label="Cliente" value={ot.cliente} onChange={v=>setOt("cliente",v)}/>
      <G2><Inp label="Contacto" value={ot.contacto} onChange={v=>setOt("contacto",v)}/><Inp label="Tel / Cel" value={ot.telCel} onChange={v=>setOt("telCel",v)}/></G2>
      <F label="Ubicación y nombre del proyecto"><textarea style={{...si(),resize:"vertical",minHeight:48}} value={ot.ubicacion} onChange={e=>setOt("ubicacion",e.target.value)}/></F>
      <F label="Alcance"><textarea style={{...si(),resize:"vertical",minHeight:48}} value={ot.alcance} onChange={e=>setOt("alcance",e.target.value)}/></F>
      <F label="Inspectores"><textarea style={{...si(),resize:"vertical",minHeight:42}} value={ot.inspectores} onChange={e=>setOt("inspectores",e.target.value)} placeholder="Nombres de los inspectores"/></F>
      <F label="Actividades a desarrollar"><textarea style={{...si(),resize:"vertical",minHeight:48}} value={ot.actividades} onChange={e=>setOt("actividades",e.target.value)}/></F>
      <F label="Procedimientos internos a utilizar"><textarea style={{...si(),resize:"vertical",minHeight:42}} value={ot.procedimientos} onChange={e=>setOt("procedimientos",e.target.value)}/></F>
      <F label="Observaciones"><textarea style={{...si(),resize:"vertical",minHeight:42}} value={ot.obs} onChange={e=>setOt("obs",e.target.value)}/></F>
      <div style={{fontSize:11,color:C.muted,lineHeight:1.5,background:C.card2,borderRadius:8,padding:"10px 12px",border:`1px solid ${C.border}`}}>⚠️ Nota: en caso de presentar conflicto de intereses, absténgase de firmar esta orden e informe inmediatamente al Director Técnico o al Coordinador de Calidad.</div>
    </div>;
  };

  // ── F-OI-01-10 Evaluación Documental ──────────────────────────
  const vEvalDoc=()=>{
    const ev=proj.evdoc||blankEvdoc();
    const setEv=(k,v)=>setProj(p=>({...p,evdoc:{...(p.evdoc||blankEvdoc()),[k]:v}}));
    const setIt=(key,k,v)=>setProj(p=>{const e=p.evdoc||blankEvdoc();const items={...e.items};const cur={entrega:"",cumple:"",obs:"",...(items[key]||{})};cur[k]=cur[k]===v?"":v;items[key]=cur;return {...p,evdoc:{...e,items}};});
    const setObs=(key,v)=>setProj(p=>{const e=p.evdoc||blankEvdoc();const items={...e.items};items[key]={entrega:"",cumple:"",...(items[key]||{}),obs:v};return {...p,evdoc:{...e,items}};});
    const it=ev.items||{};
    const Tg=({ik,k,opt,cl,lbl})=>{const v=it[ik]?.[k]||"";const a=v===opt;return <button onClick={()=>setIt(ik,k,opt)} style={{padding:"5px 11px",background:a?cl:"#1e2438",border:`1.5px solid ${a?cl:C.border}`,borderRadius:6,color:a?"#1a1f2e":C.muted,fontFamily:F0,fontSize:11,fontWeight:a?700:500,cursor:"pointer"}}>{lbl||opt}</button>;};
    return <div style={{padding:"4px 0 0"}}>
      <div style={sc({border:`1.5px solid ${C.teal}55`,background:C.tealBg,marginBottom:14})}>
        <div style={{fontSize:13,color:C.teal,fontWeight:700,marginBottom:3}}>🗂️ Evaluación Documental RETILAP · F-OI-01-10 (v3)</div>
        <div style={{fontSize:12,color:C.text2,lineHeight:1.5}}>Por cada documento marca <strong>Entrega</strong> (Sí/No) y <strong>Cumple</strong> (Sí/No). El resultado determina la conformidad de la documentación.</div>
      </div>
      <G2><Inp label="Fecha de entrega" value={ev.fechaEntrega} onChange={v=>setEv("fechaEntrega",v)} type="date"/><Inp label="Revisión N°" value={ev.revision} onChange={v=>setEv("revision",v)}/></G2>
      <Inp label="Alcance" value={ev.alcance} onChange={v=>setEv("alcance",v)}/>
      {EVDOC_SECCIONES.map((sec,si2)=><div key={si2}>
        <Div label={`${sec.rom}. ${sec.titulo}`} color={C.teal}/>
        {sec.docs.map((doc,di)=>{const ik=`s${si2}d${di}`;const row=it[ik]||{};
          if(doc.startsWith("§")) return <div key={di} style={{fontSize:12,color:C.text2,fontWeight:700,padding:"8px 12px 4px",fontStyle:"italic"}}>{doc.slice(1)}</div>;
          const bullet=doc.startsWith("•");return <div key={di} style={sc({padding:"10px 12px",marginBottom:8,marginLeft:bullet?14:0,border:`1px solid ${row.cumple==="NO"?C.red+"55":row.cumple==="SI"?C.green+"44":C.border}`})}>
          <div style={{fontSize:12.5,color:C.text,lineHeight:1.4,marginBottom:8}}>{doc}</div>
          <div style={{display:"flex",gap:6,flexWrap:"wrap",alignItems:"center"}}>
            <span style={{fontSize:10,color:C.muted,fontWeight:600}}>Entrega:</span><Tg ik={ik} k="entrega" opt="SI" cl={C.green}/><Tg ik={ik} k="entrega" opt="NA" cl={C.muted} lbl="N.A."/>
            <span style={{fontSize:10,color:C.muted,fontWeight:600,marginLeft:8}}>Cumple:</span><Tg ik={ik} k="cumple" opt="SI" cl={C.green}/><Tg ik={ik} k="cumple" opt="NO" cl={C.red}/>
          </div>
          <input style={si({marginTop:8,fontSize:13,padding:"8px 11px"})} placeholder="Observación (opcional)" value={row.obs||""} onChange={e=>setObs(ik,e.target.value)}/>
        </div>;})}
      </div>)}
      <Div label="Inspector"/>
      <G2><Inp label="Nombre del inspector" value={ev.inspector||""} onChange={v=>setEv("inspector",v)}/><Inp label="Matrícula profesional" value={ev.matricula||""} onChange={v=>setEv("matricula",v)}/></G2>
      <Div label="Resultado"/>
      <div style={{fontSize:11,color:C.muted,lineHeight:1.5,background:C.card2,borderRadius:8,padding:"10px 12px",border:`1px solid ${C.border}`}}>El resultado de esta evaluación determina la conformidad o no de la documentación entregada.</div>
    </div>;
  };

  // ── F-OI-01-04 Lista de materiales ───────────────────────────
  const vMateriales=()=>{
    const mat=proj.mat||blankMat();
    const setMat=(k,v)=>setProj(p=>({...p,mat:{...(p.mat||blankMat()),[k]:v}}));
    const setItem=(idx,k,v)=>setProj(p=>{const m=p.mat||blankMat();const items={...m.items};const cur={aplica:"",marca:"",cert:"",...(items[idx]||{})};cur[k]=cur[k]===v?"":v;items[idx]=cur;return {...p,mat:{...m,items}};});
    const setMarca=(idx,v)=>setProj(p=>{const m=p.mat||blankMat();const items={...m.items};items[idx]={aplica:"",cert:"",...(items[idx]||{}),marca:v};return {...p,mat:{...m,items}};});
    const it=mat.items||{};
    const nApl=MAT_PRODUCTOS.filter((_,i)=>it[i]?.aplica==="A").length;
    const nC=MAT_PRODUCTOS.filter((_,i)=>it[i]?.cert==="C").length;
    const nNC=MAT_PRODUCTOS.filter((_,i)=>it[i]?.cert==="NC").length;
    const Tg=({idx,k,opt,cl})=>{const v=it[idx]?.[k]||"";const a=v===opt;return <button onClick={()=>setItem(idx,k,opt)} style={{padding:"6px 10px",background:a?cl:"#1e2438",border:`1.5px solid ${a?cl:C.border}`,borderRadius:6,color:a?(opt==="NC"?"#fff":"#1a1f2e"):C.muted,fontFamily:F0,fontSize:11,fontWeight:a?700:500,cursor:"pointer"}}>{opt}</button>;};
    return <div style={{padding:"4px 0 0"}}>
      <div style={sc({border:`1.5px solid ${C.accent}55`,background:"#2a2410",marginBottom:14})}>
        <div style={{fontSize:13,color:C.accentL,fontWeight:700,marginBottom:3}}>📦 Lista de verificación de materiales · F-OI-01-04</div>
        <div style={{fontSize:12,color:C.text2,lineHeight:1.5}}>Marca cada producto: <strong>A</strong> (aplica) / <strong>N.A.</strong>, la marca, y si el certificado es <strong>C</strong> (conforme) o <strong>NC</strong> (no conforme).</div>
      </div>
      <G2><Inp label="Revisión N°" value={mat.revision} onChange={v=>setMat("revision",v)}/><Inp label="Fecha" value={mat.fecha} onChange={v=>setMat("fecha",v)} type="date"/></G2>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,margin:"10px 0 14px"}}>
        {[[String(nApl),"Aplican",C.accentL],[String(nC),"Conforme",C.green],[String(nNC),"No conforme",C.red]].map((x,i)=><div key={i} style={sc({padding:"10px 6px",textAlign:"center",background:C.card2,marginBottom:0})}><div style={{fontSize:20,fontWeight:800,color:x[2],fontFamily:M0}}>{x[0]}</div><div style={{fontSize:10,color:C.text2,fontWeight:600,marginTop:2}}>{x[1]}</div></div>)}
      </div>
      {MAT_PRODUCTOS.map((prod,i)=>{const row=it[i]||{};const na=row.aplica==="N.A."||row.aplica==="NA";return <div key={i} style={sc({padding:"11px 12px",marginBottom:9,opacity:na?0.6:1,border:`1px solid ${row.cert==="NC"?C.red+"66":row.cert==="C"?C.green+"55":C.border}`})}>
        <div style={{display:"flex",gap:9,alignItems:"flex-start",marginBottom:9}}>
          <span style={{flexShrink:0,minWidth:24,height:24,borderRadius:6,background:C.card2,color:C.accent,fontSize:12,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:M0}}>{i+1}</span>
          <div style={{fontSize:12.5,color:C.text,lineHeight:1.4}}>{prod}</div>
        </div>
        <div style={{display:"flex",gap:6,flexWrap:"wrap",alignItems:"center"}}>
          <span style={{fontSize:10,color:C.muted,fontWeight:600}}>Aplica:</span>
          <Tg idx={i} k="aplica" opt="A" cl={C.accent}/><Tg idx={i} k="aplica" opt="N.A." cl={C.muted}/>
          <span style={{fontSize:10,color:C.muted,fontWeight:600,marginLeft:6}}>Cert:</span>
          <Tg idx={i} k="cert" opt="C" cl={C.green}/><Tg idx={i} k="cert" opt="NC" cl={C.red}/>
        </div>
        {!na&&<input style={si({marginTop:8,fontSize:13,padding:"8px 11px"})} placeholder="Marca / referencia" value={row.marca||""} onChange={e=>setMarca(i,e.target.value)}/>}
      </div>;})}
      <Div label="Cierre"/>
      <F label="Observaciones generales"><textarea style={{...si(),resize:"vertical",minHeight:60}} value={mat.obs} onChange={e=>setMat("obs",e.target.value)}/></F>
      <G2><Inp label="Nombre" value={mat.nombre} onChange={v=>setMat("nombre",v)}/><Inp label="Matrícula profesional" value={mat.matricula} onChange={v=>setMat("matricula",v)}/></G2>
    </div>;
  };

  // ── FORMATOS (hub 2010) ───────────────────────────────────────
  const vFormatos=()=>{
    const FORMS=[
      {k:"ot",ic:"📝",t:"Orden de Trabajo",sub:"F-OI-01-07 · V5",ready:true},
      {k:"ast",ic:"🦺",t:"Análisis Seguro de Trabajo",sub:"F-OI-01-06 · AST V5",ready:true},
      {k:"evdoc",ic:"🗂️",t:"Evaluación Documental RETILAP",sub:"F-OI-01-10 · v3",ready:true},
      {k:"verif",ic:"📋",t:"Verificación en campo",sub:"F-OI-06-07 · Interior (34 ítems)",ready:true},
      {k:"materiales",ic:"📦",t:"Lista de verificación de materiales",sub:"F-OI-01-04 · 38 ítems",ready:true},
    ];
    if(fmt){
      const f=FORMS.find(x=>x.k===fmt);
      return <div style={{padding:"12px 16px 90px"}}>
        <button onClick={()=>setFmt(null)} style={{background:"none",border:`1px solid ${C.border}`,borderRadius:8,color:C.text2,padding:"7px 12px",fontSize:12,cursor:"pointer",fontFamily:F0,marginBottom:12}}>← Formatos</button>
        <div style={{fontSize:16,fontWeight:800,color:C.text,marginBottom:2}}>{f?.ic} {f?.t}</div>
        <div style={{fontSize:11,color:C.muted,marginBottom:14}}>{f?.sub}</div>
        {fmt==="ot"&&vOrdenTrabajo()}
        {fmt==="evdoc"&&vEvalDoc()}
        {fmt==="verif"&&vVerif()}
        {fmt==="ast"&&vAST()}
        {fmt==="materiales"&&vMateriales()}
      </div>;
    }
    return <div style={{padding:"18px 16px 90px"}}>
      <div style={{fontSize:18,fontWeight:800,color:C.text,marginBottom:4}}>Formatos · {NORMAS[proj.version].label}</div>
      <div style={{fontSize:12,color:C.muted,marginBottom:16}}>Diligencia los formatos de la inspección. Todo se guarda con el proyecto.</div>
      {FORMS.map(f=><button key={f.k} disabled={!f.ready} onClick={()=>f.ready&&setFmt(f.k)} style={{textAlign:"left",width:"100%",background:f.ready?C.card:C.card+"66",border:`1.5px solid ${f.ready?C.border:C.border+"55"}`,borderRadius:12,padding:"15px 16px",marginBottom:11,cursor:f.ready?"pointer":"default",display:"flex",alignItems:"center",gap:13,opacity:f.ready?1:0.55}}>
        <span style={{fontSize:24}}>{f.ic}</span>
        <div style={{flex:1}}><div style={{fontSize:14.5,fontWeight:700,color:C.text}}>{f.t}</div><div style={{fontSize:11.5,color:C.muted,marginTop:2}}>{f.sub}</div></div>
        {f.ready?<span style={{fontSize:18,color:C.accent}}>›</span>:<span style={{fontSize:9,color:C.muted,border:`1px solid ${C.border}`,borderRadius:5,padding:"2px 7px",fontWeight:700}}>PRÓXIMO</span>}
      </button>)}
      <div style={{fontSize:11.5,color:C.muted,lineHeight:1.5,background:C.card2,borderRadius:9,padding:"11px 13px",border:`1px solid ${C.border}`,marginTop:4}}>🚨 El formato <strong style={{color:C.text2}}>Medición alumbrado de emergencia (F-OI-06-05)</strong> se diligencia por área: ve a <strong style={{color:C.text2}}>ÁREAS → editar área → 🏗️ Diseño</strong> y marca que el área tiene alumbrado de emergencia. Se incluye en el PDF de esa área.</div>
    </div>;
  };

  // ── MODALES ───────────────────────────────────────────────────
  const renderM=()=>{
    if(!modal)return null;
    if(modal.type==="edit")return <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.95)",zIndex:1000,display:"flex",flexDirection:"column",justifyContent:"center",padding:16,overflowY:"auto"}}>
      <img src={modal.reading.photo} alt="" style={{width:"100%",maxHeight:"36vh",objectFit:"cover",borderRadius:9,marginBottom:12}}/>
      <div style={sl({textAlign:"center",marginBottom:7})}>Punto {modal.reading.pointNum} — Editar</div>
      <input style={si({fontSize:30,fontWeight:700,textAlign:"center",color:C.accentL,border:`2px solid ${C.accent}`,background:"#1e2438",marginBottom:9})} type="number" inputMode="decimal" value={editLux} onChange={e=>setEditLux(e.target.value)} autoFocus/>
      <F label="Observaciones"><input style={si()} value={editObs} onChange={e=>setEditObs(e.target.value)} placeholder="Observación..."/></F>
      <button onClick={()=>{const i=document.createElement("input");i.type="file";i.accept="image/*";i.onchange=async e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=async ev=>{await repPhoto(modal.reading.id,ev.target.result);cancelM();};r.readAsDataURL(f);};i.click();}} style={sb(C.blueBg,C.blue,{border:`1.5px solid ${C.blue}`,marginTop:7})}>🖼️ Reemplazar foto</button>
      <G2 gap={8}><button onClick={cancelM} style={sb(C.redBg,C.red,{border:`1.5px solid ${C.red}`,marginTop:7})}>Cancelar</button><button onClick={saveEdit} disabled={proc} style={sb(C.accent,"#1a1f2e",{marginTop:7})}>{proc?"...":"✓ Guardar"}</button></G2>
    </div>;
    return <div style={{position:"fixed",inset:0,background:"#000",zIndex:1000,display:"flex",flexDirection:"column"}}>
      {modal.step==="cam"&&<>
        <div style={{flex:1,position:"relative",display:"flex",alignItems:"center",justifyContent:"center"}}>
          <video ref={vRef} style={{width:"100%",maxHeight:"82vh",objectFit:"cover"}} playsInline muted/>
          <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",pointerEvents:"none"}}><div style={{width:62,height:62,border:`2px solid ${C.accent}80`,borderRadius:8}}/></div>
          <div style={{position:"absolute",top:13,left:13,background:"rgba(0,0,0,0.75)",borderRadius:7,padding:"5px 11px",fontSize:12,color:C.accentL,fontFamily:F0,fontWeight:700}}>Punto {(actArea?.readings.length??0)+1} · {actArea?.name}</div>
        </div>
        <div style={{padding:"12px 14px",display:"grid",gridTemplateColumns:"1fr 2fr 1fr",gap:9,background:C.bg}}>
          <button onClick={cancelM} style={sb(C.redBg,C.red,{border:`1.5px solid ${C.red}`,marginTop:0,padding:"11px"})}>✕</button>
          <button onClick={takePic} style={sb(C.accent,"#1a1f2e",{marginTop:0,fontSize:19})}>📷</button>
          <button onClick={()=>fRef.current?.click()} style={sb(C.blueBg,C.blue,{border:`1.5px solid ${C.blue}`,marginTop:0,padding:"11px",fontSize:14})}>🖼️</button>
        </div>
        <input ref={fRef} type="file" accept="image/*" style={{display:"none"}} onChange={hFile}/>
      </>}
      {modal.step==="lux"&&<>
        <img src={modal.photo} alt="" style={{width:"100%",maxHeight:"47vh",objectFit:"cover"}}/>
        <div style={{flex:1,padding:16,display:"flex",flexDirection:"column",justifyContent:"center",background:C.bg}}>
          <div style={sl({textAlign:"center",marginBottom:9})}>Punto {(actArea?.readings.length??0)+1} de {actArea?.gridCols*actArea?.gridRows}</div>
          <input style={si({fontSize:38,fontWeight:700,textAlign:"center",color:C.accentL,border:`2px solid ${C.accent}`,background:"#1e2438",padding:"13px",marginBottom:11})} type="number" inputMode="decimal" placeholder="0 lux" value={luxIn} onChange={e=>setLuxIn(e.target.value)} onKeyDown={e=>e.key==="Enter"&&confR()} autoFocus/>
          <F label="Observaciones"><input style={si()} placeholder="Ej: cerca ventana..." value={obsIn} onChange={e=>setObsIn(e.target.value)}/></F>
          <G2 gap={9}><button onClick={cancelM} style={sb(C.redBg,C.red,{border:`1.5px solid ${C.red}`,marginTop:7})}>Cancelar</button><button onClick={confR} disabled={proc} style={sb(C.accent,"#1a1f2e",{marginTop:7})}>{proc?"...":"✓ Guardar"}</button></G2>
        </div>
      </>}
    </div>;
  };

  // ── Modal historial de proyectos ──────────────────────────────
  const renderHistModal = () => {
    if(!histModal && !loadOpt) return null;

    // Confirmación de carga
    if(loadOpt) return (
      <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",zIndex:3000,display:"flex",flexDirection:"column",justifyContent:"center",padding:20}}>
        <div style={sc({border:`1.5px solid ${C.blue}`,background:C.card2})}>
          <div style={{fontSize:14,color:C.blue,fontWeight:700,marginBottom:4}}>📂 Cargar proyecto</div>
          <div style={{fontSize:12,color:C.text2,marginBottom:14}}>
            <strong style={{color:C.accentL}}>{loadOpt.data.proj?.lugar?.slice(0,40)||"Proyecto"}</strong><br/>
            {loadOpt.data.areas?.length||0} áreas · {loadOpt.data.areas?.reduce((s,a)=>s+a.readings.length,0)||0} puntos medidos
          </div>
          <div style={{fontSize:12,color:C.muted,marginBottom:10}}>¿Cómo quieres cargarlo?</div>
          <button onClick={()=>doLoad(loadOpt.data,"todo")}
            style={sb(C.blueBg,C.blue,{border:`1.5px solid ${C.blue}`,marginTop:0})}>
            📋 Cargar todo — proyecto completo con medidas
          </button>
          <button onClick={()=>doLoad(loadOpt.data,"areas")}
            style={sb(C.greenBg,C.green,{border:`1.5px solid ${C.green}`,marginTop:8})}>
            🏗️ Solo pre-cargar áreas — sin medidas (para ir a campo)
          </button>
          <button onClick={()=>setLoadOpt(null)}
            style={sb("#1e2438",C.muted,{border:`1px solid ${C.border}`,marginTop:8,fontSize:12})}>
            Cancelar
          </button>
        </div>
      </div>
    );

    // Historial
    const hist = getHist();
    return (
      <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",zIndex:3000,display:"flex",flexDirection:"column"}}>
        <div style={{background:"#141929",borderBottom:`1px solid ${C.border}`,padding:"14px 16px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{fontSize:15,fontWeight:700,color:C.blue}}>📂 Mis proyectos guardados</div>
          <button onClick={()=>setHistModal(false)} style={{background:"none",border:`1px solid ${C.border}`,borderRadius:6,color:C.muted,padding:"4px 12px",fontSize:13,cursor:"pointer",fontFamily:F0}}>✕</button>
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"14px 16px 30px"}}>
          {hist.length===0&&(
            <div style={{textAlign:"center",color:C.muted,fontSize:13,marginTop:40}}>
              <div style={{fontSize:36,marginBottom:10}}>📭</div>
              No hay proyectos guardados aún.<br/>
              <span style={{fontSize:11}}>Usa "Guardar JSON" para guardar el proyecto actual en el historial.</span>
            </div>
          )}
          {hist.map(h=>(
            <div key={h.id} style={sc({background:C.card2,padding:"14px"})}>
              <div style={{fontWeight:700,fontSize:14,color:C.text,marginBottom:3}}>{h.lugar||"Sin nombre"}</div>
              <div style={{fontSize:11,color:C.muted,marginBottom:6}}>
                N° {h.nOferta||"—"} · {h.fecha||"—"} · {h.numAreas} áreas · {h.numPts} pts medidos
              </div>
              <div style={{fontSize:10,color:C.muted,marginBottom:10}}>
                Guardado: {new Date(h.savedAt).toLocaleString("es-CO")}
              </div>
              <G2 gap={8}>
                <button onClick={()=>{setHistModal(false);setLoadOpt({data:h.data,source:"historial"});}}
                  style={sb(C.blueBg,C.blue,{border:`1.5px solid ${C.blue}`,marginTop:0,fontSize:12})}>
                  📂 Cargar
                </button>
                <button onClick={()=>{
                  const hist2=getHist().filter(x=>x.id!==h.id);
                  localStorage.setItem(HIST_KEY,JSON.stringify(hist2));
                  setHistModal(false);setTimeout(()=>setHistModal(true),50);
                }} style={sb(C.redBg,C.red,{border:`1px solid ${C.red}44`,marginTop:0,fontSize:12})}>
                  🗑 Borrar
                </button>
              </G2>
            </div>
          ))}
          <div style={{marginTop:4,background:"#1e2438",borderRadius:8,padding:"10px 14px",border:`1px solid ${C.border}`,fontSize:11,color:C.muted}}>
            💡 También puedes cargar un proyecto desde archivo JSON con el botón "⬆ Cargar archivo" en la pantalla de proyecto.
          </div>
        </div>
      </div>
    );
  };

  // ATV modal - mismo flujo que medición general
  const atvVRef=useRef(null), atvStRef=useRef(null), atvFRef=useRef(null);

  const renderAtvModal = () => {
    if(!atvCapture && !atvEdit) return null;
    const isEdit=!!atvEdit;
    const liveR=atvCapture
      ?(atvCapture.inForm
        ?(af.atvs?.find(z=>z.id===atvCapture.atvId)?.readings||[])
        :(areas.find(a=>a.atvs?.some(z=>z.id===atvCapture.atvId))?.atvs?.find(z=>z.id===atvCapture.atvId)?.readings||[]))
      :[];
    const cancelAtv=()=>{
      atvStRef.current?.getTracks().forEach(t=>t.stop());atvStRef.current=null;
      setAtvCapture(null);setAtvEdit(null);setAtvLux("");setAtvObs("");setAtvPhoto(null);
    };
    const saveAtv=async()=>{
      const lux=parseFloat(isEdit?atvEdit.lux:atvLux);
      if(isNaN(lux)||lux<=0)return;
      const obs=isEdit?(atvEdit.obs??""):atvObs;
      const photoUrl=isEdit?(atvEdit.reading.origPhoto||atvEdit.reading.photo):atvPhoto;
      const pn=isEdit?atvEdit.reading.punto:liveR.length+1;
      let fp=null; if(photoUrl)fp=await stamp(photoUrl,pn,lux);
      const inForm=isEdit?atvEdit.inForm:atvCapture.inForm;
      if(isEdit){
        const fn=p=>p.map(z=>z.id===atvEdit.atvId?{...z,readings:z.readings.map((r,i)=>i===atvEdit.idx?{...r,lux,obs,photo:fp||r.photo,origPhoto:photoUrl||r.origPhoto}:r)}:z);
        if(inForm)setAf(p=>({...p,atvs:fn(p.atvs)})); else setAreas(p=>p.map(a=>({...a,atvs:fn(a.atvs)})));
      } else {
        const nr={punto:pn,lux,obs,photo:fp,origPhoto:photoUrl,ts:new Date().toLocaleString("es-CO")};
        const fn=p=>p.map(z=>z.id===atvCapture.atvId?{...z,readings:[...z.readings,nr]}:z);
        if(inForm)setAf(p=>({...p,atvs:fn(p.atvs)})); else setAreas(p=>p.map(a=>({...a,atvs:fn(a.atvs)})));
      }
      atvStRef.current?.getTracks().forEach(t=>t.stop());atvStRef.current=null;
      setAtvCapture(null);setAtvEdit(null);setAtvLux("");setAtvObs("");setAtvPhoto(null);
    };
    // Editar punto existente
    if(isEdit) return (
      <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.96)",zIndex:2000,display:"flex",flexDirection:"column",justifyContent:"center",padding:18,overflowY:"auto"}}>
        {atvEdit.reading.photo&&<img src={atvEdit.reading.photo} alt="" style={{width:"100%",maxHeight:"38vh",objectFit:"cover",borderRadius:9,marginBottom:12}}/>}
        <div style={sl({textAlign:"center",marginBottom:8,color:C.teal})}>Punto {atvEdit.reading.punto} — Editar ATV</div>
        <input style={si({fontSize:36,fontWeight:700,textAlign:"center",color:C.teal,border:`2px solid ${C.teal}`,background:"#0a2525",padding:"13px",marginBottom:10})}
          type="number" inputMode="decimal" value={atvEdit.lux??String(atvEdit.reading.lux)}
          onChange={e=>setAtvEdit(p=>({...p,lux:e.target.value}))} autoFocus/>
        <F label="Observaciones"><input style={si()} value={atvEdit.obs??atvEdit.reading.obs??""} onChange={e=>setAtvEdit(p=>({...p,obs:e.target.value}))} placeholder="Observación..."/></F>
        <G2 gap={8}><button onClick={cancelAtv} style={sb(C.redBg,C.red,{border:`1.5px solid ${C.red}`,marginTop:8})}>Cancelar</button><button onClick={saveAtv} style={sb(C.tealBg,C.teal,{border:`1.5px solid ${C.teal}`,marginTop:8})}>✓ Guardar</button></G2>
      </div>
    );
    // Cámara (igual que medición general)
    if(!atvPhoto) return (
      <div style={{position:"fixed",inset:0,background:"#000",zIndex:2000,display:"flex",flexDirection:"column"}}>
        <div style={{flex:1,position:"relative",display:"flex",alignItems:"center",justifyContent:"center"}}>
          <video style={{width:"100%",maxHeight:"82vh",objectFit:"cover"}} playsInline muted
            ref={el=>{atvVRef.current=el; if(el&&!atvStRef.current){navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false}).then(s=>{atvStRef.current=s;el.srcObject=s;el.play();}).catch(()=>alert("Sin cámara. Usa 🖼️"));}}}/>
          <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",pointerEvents:"none"}}><div style={{width:62,height:62,border:`2px solid ${C.teal}80`,borderRadius:8}}/></div>
          <div style={{position:"absolute",top:13,left:13,background:"rgba(0,0,0,0.75)",borderRadius:7,padding:"5px 11px",fontSize:12,color:C.teal,fontFamily:F0,fontWeight:700}}>ATV · Punto {liveR.length+1}</div>
        </div>
        <div style={{padding:"12px 14px",display:"grid",gridTemplateColumns:"1fr 2fr 1fr",gap:9,background:C.bg}}>
          <button onClick={cancelAtv} style={sb(C.redBg,C.red,{border:`1.5px solid ${C.red}`,marginTop:0,padding:"11px"})}>✕</button>
          <button onClick={()=>{
            const v=atvVRef.current;if(!v)return;
            const c=document.createElement("canvas");c.width=v.videoWidth||1280;c.height=v.videoHeight||720;
            c.getContext("2d").drawImage(v,0,0,c.width,c.height);
            atvStRef.current?.getTracks().forEach(t=>t.stop());atvStRef.current=null;
            setAtvPhoto(c.toDataURL("image/jpeg",0.9));
          }} style={sb(C.teal,"#0a2525",{marginTop:0,fontSize:19})}>📷</button>
          <button onClick={()=>atvFRef.current?.click()} style={sb(C.blueBg,C.blue,{border:`1.5px solid ${C.blue}`,marginTop:0,padding:"11px",fontSize:14})}>🖼️</button>
        </div>
        <input ref={atvFRef} type="file" accept="image/*" style={{display:"none"}} onChange={e=>{
          const f=e.target.files[0];if(!f)return;
          const r=new FileReader();r.onload=ev=>{atvStRef.current?.getTracks().forEach(t=>t.stop());atvStRef.current=null;setAtvPhoto(ev.target.result);};r.readAsDataURL(f);e.target.value="";
        }}/>
      </div>
    );
    // Ingresar lux
    return (
      <div style={{position:"fixed",inset:0,background:"#000",zIndex:2000,display:"flex",flexDirection:"column"}}>
        <img src={atvPhoto} alt="" style={{width:"100%",maxHeight:"48vh",objectFit:"cover"}}/>
        <div style={{flex:1,padding:16,display:"flex",flexDirection:"column",justifyContent:"center",background:C.bg}}>
          <div style={sl({textAlign:"center",marginBottom:9,color:C.teal})}>ATV · Punto {liveR.length+1}</div>
          <input style={si({fontSize:38,fontWeight:700,textAlign:"center",color:C.teal,border:`2px solid ${C.teal}`,background:"#0a2525",padding:"13px",marginBottom:11})}
            type="number" inputMode="decimal" placeholder="0 lux" value={atvLux}
            onChange={e=>setAtvLux(e.target.value)} onKeyDown={e=>e.key==="Enter"&&saveAtv()} autoFocus/>
          <F label="Observaciones"><input style={si()} placeholder="Ej: esquina, bajo ventana..." value={atvObs} onChange={e=>setAtvObs(e.target.value)}/></F>
          <G2 gap={9}><button onClick={cancelAtv} style={sb(C.redBg,C.red,{border:`1.5px solid ${C.red}`,marginTop:7})}>Cancelar</button><button onClick={saveAtv} style={sb(C.tealBg,C.teal,{border:`1.5px solid ${C.teal}`,marginTop:7})}>✓ Guardar</button></G2>
        </div>
      </div>
    );
  };
  // ── GATE: bloqueo por PIN ─────────────────────────────────────
  if(!unlocked) return <PinGate onUnlock={()=>setUnlocked(true)}/>;
  // ── GATE: selección de versión al arrancar (siempre primero) ──
  if(!started){
    const hayGuardado=!!proj.version&&areas.length>0;
    const _t=histTick; const histList=getHist(); const tieneHist=histList.length>0;
    const Card=({vk})=>{ const n=NORMAS[vk]; return (
      <button onClick={()=>{sp("version",vk);setView("proyecto");setStarted(true);}} style={{textAlign:"left",width:"100%",background:n.bg,border:`1.5px solid ${n.color}66`,borderRadius:14,padding:"18px 18px",marginBottom:14,cursor:"pointer",display:"block"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
          <span style={{fontSize:18,fontWeight:800,color:n.color,letterSpacing:0.5}}>{n.label}</span>
          <span style={{fontSize:11,fontWeight:800,color:n.color,border:`1.5px solid ${n.color}`,borderRadius:99,padding:"3px 11px"}}>{vk}</span>
        </div>
        <div style={{fontSize:12.5,color:C.text2,lineHeight:1.5,marginBottom:6}}>{n.res}</div>
        <div style={{fontSize:12,color:C.muted,lineHeight:1.5}}>{n.desc}</div>
        <div style={{marginTop:12,textAlign:"center",fontSize:12,fontWeight:700,color:"#1a1f2e",background:n.color,borderRadius:8,padding:"10px"}}>SELECCIONAR →</div>
      </button>
    );};
    return (
      <div style={{fontFamily:F0,background:C.bg,color:C.text,minHeight:"100vh",maxWidth:480,margin:"0 auto",padding:"0 0 40px"}}>
        <div style={{background:"#141929",borderBottom:`1px solid ${C.border}`,padding:"14px 16px",display:"flex",alignItems:"center",gap:8}}>
          <span style={{fontSize:19}}>💡</span>
          <div><div style={{fontSize:16,fontWeight:800,letterSpacing:2.5,color:C.accent,lineHeight:1.1}}>ILUMIRA</div><div style={{fontSize:9,color:C.muted,letterSpacing:1.2,marginTop:1}}>Gestión y Medición de Iluminación</div></div>
        </div>
        <div style={{padding:"26px 18px 0"}}>
          <div style={{fontSize:20,fontWeight:800,color:C.text,marginBottom:6}}>¿Bajo qué RETILAP vas a inspeccionar?</div>
          <div style={{fontSize:13,color:C.muted,lineHeight:1.5,marginBottom:22}}>Los formatos, las referencias de artículos y las tablas difieren entre versiones. Elige la que aplica al proyecto que vas a verificar.</div>
          {hayGuardado&&<button onClick={()=>setStarted(true)} style={{textAlign:"left",width:"100%",background:C.card2,border:`1.5px solid ${C.accent}`,borderRadius:14,padding:"15px 18px",marginBottom:20,cursor:"pointer",display:"block"}}>
            <div style={{fontSize:12,color:C.accent,fontWeight:800,letterSpacing:1,marginBottom:4}}>↩ CONTINUAR DONDE QUEDÉ</div>
            <div style={{fontSize:14,fontWeight:700,color:C.text}}>{proj.lugar||"Proyecto en curso"}</div>
            <div style={{fontSize:12,color:C.text2,marginTop:2}}>{NORMAS[proj.version]?.label} · {areas.length} área{areas.length!==1?"s":""}</div>
          </button>}
          {(()=>{ if(!tieneHist) return null; return <>
            <div style={{fontSize:11,letterSpacing:1.5,color:C.muted,marginBottom:10,fontWeight:700}}>MIS PROYECTOS GUARDADOS</div>
            {histList.map(h=>{ const vk=h.data?.proj?.version; return (
              <div key={h.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:"11px 13px",marginBottom:8}}>
                <div style={{minWidth:0,flex:1}}>
                  <div style={{fontSize:13.5,fontWeight:700,color:C.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{h.lugar||"Sin nombre"}</div>
                  <div style={{fontSize:11,color:C.muted,marginTop:2}}>{NORMAS[vk]?.label||"RETILAP"} · {h.numAreas} área{h.numAreas!==1?"s":""} · {(h.savedAt||h.fecha||"").slice(0,10)}</div>
                </div>
                <div style={{display:"flex",gap:6,flexShrink:0}}>
                  <button onClick={()=>loadFromStart(h.data)} style={{fontSize:11,fontWeight:700,color:C.blue,background:"none",border:`1px solid ${C.blue}`,borderRadius:7,padding:"6px 10px",cursor:"pointer",fontFamily:F0}}>CARGAR</button>
                  <button onClick={()=>delHistEntry(h.id)} style={{fontSize:13,color:C.red,background:"none",border:`1px solid ${C.red}55`,borderRadius:7,padding:"6px 9px",cursor:"pointer",fontFamily:F0}}>🗑</button>
                </div>
              </div>
            );})}
            <div style={{height:8}}/>
          </>;})()}
          {(hayGuardado||tieneHist)&&<div style={{fontSize:11,letterSpacing:1.5,color:C.muted,textAlign:"center",marginBottom:16,fontWeight:700}}>— O INICIA UNA NUEVA INSPECCIÓN —</div>}
          <Card vk="2024"/>
          <Card vk="2010"/>
          <div style={{fontSize:11,color:C.muted,textAlign:"center",marginTop:6}}>Podrás cambiarla después desde la pestaña PROYECTO.</div>
        </div>
      </div>
    );
  }

  return <div style={{fontFamily:F0,background:C.bg,color:C.text,minHeight:"100vh",maxWidth:480,margin:"0 auto"}}>
    <div style={{background:"#141929",borderBottom:`1px solid ${C.border}`,padding:"12px 15px 10px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <span style={{fontSize:19,lineHeight:1}}>💡</span>
        <div><div style={{fontSize:16,fontWeight:800,letterSpacing:2.5,color:C.accent,lineHeight:1.1}}>ILUMIRA</div><div style={{fontSize:9,color:C.muted,letterSpacing:1.2,marginTop:1,fontWeight:500}}>Gestión y Medición · {NORMAS[proj.version].res}</div></div>
      </div>
      <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:2}}>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          <button onClick={changeVersion} title="Cambiar versión del RETILAP" style={{background:NORMAS[proj.version].bg,borderRadius:5,padding:"2px 8px",fontSize:11,fontWeight:800,color:NORMAS[proj.version].color,letterSpacing:1,border:`1.5px solid ${NORMAS[proj.version].color}`,cursor:"pointer",fontFamily:F0}}>RETILAP {proj.version} ⇄</button>
          <div style={{background:"#e8f4e8",borderRadius:5,padding:"2px 8px",fontSize:11,fontWeight:800,color:"#2d6a2d",letterSpacing:1.5,border:"1.5px solid #4a9e4a"}}>ASIK</div>
        </div>
        {saved&&<div style={{fontSize:10,color:C.green,fontWeight:600}}>✓ guardado</div>}
        <div style={{fontSize:10,color:C.muted}}>{areas.length} áreas · {areas.reduce((s,a)=>s+a.readings.length,0)} pts</div>
      </div>
    </div>
    <div style={{display:"flex",borderBottom:`1px solid ${C.border}`,background:"#141929"}}>
      {[["proyecto","PROYECTO"],...(proj.version==="2010"?[["formatos","FORMATOS"]]:[]),["areas","ÁREAS"],["medir","MEDIR"],["resumen","RESUMEN"]].map(([v,l])=><button key={v} onClick={()=>setView(v)} style={{flex:1,padding:"11px 0",background:"none",border:"none",borderBottom:`3px solid ${view===v?C.accent:"transparent"}`,color:view===v?C.accent:C.muted,fontFamily:F0,fontSize:10,letterSpacing:0.4,cursor:"pointer",textTransform:"uppercase",fontWeight:700}}>{l}</button>)}
    </div>
    {view==="proyecto"&&vProy()}
    {view==="areas"&&vAreas()}
    {view==="medir"&&vMedir()}
    {view==="formatos"&&vFormatos()}
    {view==="resumen"&&vRes()}
    {renderHistModal()}
    {renderAtvModal()}
    {renderM()}
    {sigModal&&<SignaturePad
      title={sigModal.role==="director"?"Firma del director técnico":"Firma del inspector"}
      initial={sigModal.role==="director"?proj.firmaDirector:proj.firmaInspector}
      onCancel={()=>setSigModal(null)}
      onSave={img=>{sp(sigModal.role==="director"?"firmaDirector":"firmaInspector",img);setSigModal(null);}}/>}
  </div>;
}
