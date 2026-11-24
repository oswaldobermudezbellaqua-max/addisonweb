'use strict';
// Presupuesto V04 y saldo ponderado del corte 22/11/2026.
const datosV04 = {
  totalObra: 929240.64,
  variacion: {"cod":"89","codigo":"S/C","descripcion":"VARIACIÓN DE PRECIOS Y DEL PRESUPUESTO (10 %)","cantidad":1,"unidad":"UND","monto":92924.06},
  partidas: [
    {"cod":"01","hist":1,"anterior":1,"nombre":"Levantamiento topográfico en áreas entre 1 HA y 3 HA","alcance":"LEVANTAMIENTO TOPOGRÁFICO EN ÁREAS ENTRE 1 HA Y 3 HA, INCLUYE LEVANTAMIENTO DE PLANO ALTIMÉTRICO, CATASTRAL Y PERIMETRAL","unidad":"M2","cantidad":3016.45,"monto":3348.26,"apertura":1,"actividades":[],"codigoPresupuesto":"E012110103"},
    {"cod":"02","hist":2,"anterior":1,"nombre":"Proyecto estructural con miembros metálicos, para planta de","alcance":"PROYECTO ESTRUCTURAL CON MIEMBROS METÁLICOS, PARA PLANTA DE PRODUCCIÓN AURÍFERA","unidad":"M2","cantidad":336.69,"monto":11932.29,"apertura":1,"actividades":[],"codigoPresupuesto":"E015023SC"},
    {"cod":"03","hist":3,"anterior":1,"nombre":"Construcción provisional de oficina en estructura de madera y láminas","alcance":"INSTALACIÓN PROVISIONAL DE OFICINA DE OBRA EN CONTENEDOR METÁLICO DE 20 PIES","unidad":"M2","cantidad":14.64,"monto":3692.65,"apertura":1,"actividades":[],"codigoPresupuesto":"E1111S/C"},
    {"cod":"04","hist":4,"anterior":1,"nombre":"Construcción provisional de depósito en estructura de madera y","alcance":"INSTALACIÓN PROVISIONAL DE DEPÓSITO DE OBRA EN CONTENEDORES METÁLICOS DE 20 PIES","unidad":"M2","cantidad":29.69,"monto":4992.37,"apertura":1,"actividades":[],"codigoPresupuesto":"E1112S/C"},
    {"cod":"05","hist":6,"anterior":1,"nombre":"Acometida eléctrica provisional para instalaciones de obra y frentes","alcance":"ACOMETIDA ELÉCTRICA PROVISIONAL PARA INSTALACIONES DE OBRA Y FRENTES DE TRABAJO","unidad":"M","cantidad":73,"monto":1867.34,"apertura":1,"actividades":[],"codigoPresupuesto":"E114101019"},
    {"cod":"06","hist":7,"anterior":1,"nombre":"Aducción provisional de agua para instalaciones y servicios de obra","alcance":"ADUCCIÓN PROVISIONAL DE AGUA PARA INSTALACIONES Y SERVICIOS DE OBRA","unidad":"M","cantidad":65,"monto":559,"apertura":1,"actividades":[],"codigoPresupuesto":"E114203019"},
    {"cod":"07","hist":8,"anterior":0,"nombre":"Desmontaje y retiro de las instalaciones provisionales al término de","alcance":"DESMONTAJE Y RETIRO DE LAS INSTALACIONES PROVISIONALES AL TÉRMINO DE LA OBRA, CON RESTITUCIÓN DEL ÁREA","unidad":"M2","cantidad":68,"monto":986,"apertura":0,"actividades":[{"etapa":"obra","peso":1,"cantidad":68,"limite":68,"inicio":"2026-12-12","fin":"2026-12-12"}],"codigoPresupuesto":"S/C"},
    {"cod":"08","hist":16,"anterior":1,"nombre":"Excavación en tierra hasta 1,50 m","alcance":"EXCAVACIÓN EN TIERRA A MANO PARA ASIENTO DE FUNDACIONES, ZANJAS U OTROS, HASTA PROFUNDIDADES COMPRENDIDAS ENTRE 0,00 Y 1,50 M","unidad":"M3","cantidad":6.94,"monto":283.29,"apertura":1,"actividades":[],"codigoPresupuesto":"E311110150"},
    {"cod":"09","hist":16,"anterior":1,"nombre":"Excavación en tierra de 1,50 a 3,00 m","alcance":"EXCAVACIÓN EN TIERRA A MANO PARA ASIENTO DE FUNDACIONES, ZANJAS Y VIGAS DE RIOSTRA, HASTA PROFUNDIDADES COMPRENDIDAS ENTRE 1,50 M Y 3,00 M","unidad":"M3","cantidad":55.48,"monto":2533.77,"apertura":1,"actividades":[],"codigoPresupuesto":"E311110300"},
    {"cod":"10","hist":17,"anterior":1,"nombre":"Carga a mano y acarreo interno del material proveniente de la","alcance":"CARGA A MANO Y ACARREO INTERNO DEL MATERIAL PROVENIENTE DE LA EXCAVACIÓN","unidad":"M3","cantidad":182.56,"monto":3355.45,"apertura":1,"actividades":[],"codigoPresupuesto":"E314100000"},
    {"cod":"11","hist":18,"anterior":1,"nombre":"Relleno o nivelación con arena lavada y compactación con equipo","alcance":"RELLENO O NIVELACIÓN CON ARENA LAVADA Y COMPACTACIÓN CON EQUIPO LIVIANO","unidad":"M3","cantidad":47.22,"monto":5307.06,"apertura":1,"actividades":[],"codigoPresupuesto":"E272200000"},
    {"cod":"12","hist":19,"anterior":1,"nombre":"Construcción de base de piedra picada correspondiente a obras","alcance":"CONSTRUCCIÓN DE BASE DE PIEDRA PICADA CORRESPONDIENTE A OBRAS PREPARATIVAS","unidad":"M3","cantidad":20.48,"monto":5661.7,"apertura":1,"actividades":[],"codigoPresupuesto":"E319100000"},
    {"cod":"13","hist":20,"anterior":1,"nombre":"Suministro, preparación y colocación de acero de refuerzo, utilizando","alcance":"SUMINISTRO, PREPARACIÓN Y COLOCACIÓN DE ACERO DE REFUERZO, UTILIZANDO CABILLA DE DIÁMETRO IGUAL O INFERIOR A 3/8\", EN INFRAESTRUCTURA","unidad":"KGF","cantidad":782.95,"monto":5073.52,"apertura":1,"actividades":[],"codigoPresupuesto":"E351110210"},
    {"cod":"14","hist":21,"anterior":1,"nombre":"Suministro, transporte, preparación y colocación de acero de refuerzo","alcance":"SUMINISTRO, TRANSPORTE, PREPARACIÓN Y COLOCACIÓN DE ACERO DE REFUERZO FY 4.200 KGF/CM², UTILIZANDO CABILLA N° 4 A N° 7 (1/2\" A 7/8\"), PARA INFRAESTRUCTURA","unidad":"KGF","cantidad":1749.45,"monto":12263.64,"apertura":1,"actividades":[],"codigoPresupuesto":"E351120210"},
    {"cod":"15","hist":22,"anterior":1,"nombre":"Suministro y colocación de malla electrosoldada de refuerzo en losas","alcance":"SUMINISTRO Y COLOCACIÓN DE MALLA ELECTROSOLDADA DE REFUERZO EN LOSAS DE PISO, CUADRÍCULA 15×15 CM","unidad":"KGF","cantidad":356.73,"monto":906.09,"apertura":1,"actividades":[],"codigoPresupuesto":"E331200000"},
    {"cod":"16","hist":23,"anterior":1,"nombre":"Encofrado de madera tipo recto, acabado corriente, en bases y","alcance":"ENCOFRADO DE MADERA TIPO RECTO, ACABADO CORRIENTE, EN BASES Y ESCALONES","unidad":"M2","cantidad":37.44,"monto":1313.77,"apertura":1,"actividades":[],"codigoPresupuesto":"E341010111"},
    {"cod":"17","hist":24,"anterior":1,"nombre":"Encofrado de madera tipo recto, acabado corriente, en pedestales","alcance":"ENCOFRADO DE MADERA TIPO RECTO, ACABADO CORRIENTE, EN PEDESTALES","unidad":"M2","cantidad":60.96,"monto":2643.23,"apertura":1,"actividades":[],"codigoPresupuesto":"E341010112"},
    {"cod":"18","hist":25,"anterior":1,"nombre":"Encofrado de madera tipo recto, acabado obra limpia, en muros y","alcance":"ENCOFRADO DE MADERA TIPO RECTO, ACABADO OBRA LIMPIA, EN MUROS Y PANTALLAS","unidad":"M2","cantidad":145.57,"monto":4956.66,"apertura":1,"actividades":[],"codigoPresupuesto":"E342010129"},
    {"cod":"19","hist":26,"anterior":1,"nombre":"Concreto de f'c 250 kgf/cm² a los 28 días, acabado corriente","alcance":"CONCRETO PREMEZCLADO F'C 250 KGF/CM² A LOS 28 DÍAS, ACABADO CORRIENTE, PARA LA CONSTRUCCIÓN DE BASES Y ESCALONES","unidad":"M3","cantidad":13.72,"monto":7015.72,"apertura":1,"actividades":[],"codigoPresupuesto":"E323000125"},
    {"cod":"20","hist":27,"anterior":1,"nombre":"Concreto de f'c 250 kgf/cm² a los 28 días, acabado corriente","alcance":"CONCRETO PREMEZCLADO F'C 250 KGF/CM² A LOS 28 DÍAS, ACABADO CORRIENTE, PARA LA CONSTRUCCIÓN DE PEDESTALES","unidad":"M3","cantidad":6.1,"monto":3187.62,"apertura":1,"actividades":[],"codigoPresupuesto":"E324000125"},
    {"cod":"21","hist":28,"anterior":1,"nombre":"Concreto de f'c 250 kgf/cm² a los 28 días, acabado corriente","alcance":"CONCRETO PREMEZCLADO F'C 250 KGF/CM² A LOS 28 DÍAS, ACABADO CORRIENTE, PARA LA CONSTRUCCIÓN DE VIGAS DE RIOSTRA","unidad":"M3","cantidad":1.79,"monto":935.38,"apertura":1,"actividades":[],"codigoPresupuesto":"E325000125"},
    {"cod":"22","hist":29,"anterior":1,"nombre":"Losa maciza de piso E=20 cm en concreto f'c 250 kgf/cm² preparado en","alcance":"LOSA MACIZA DE PISO E=20 CM EN CONCRETO PREMEZCLADO F'C 250 KGF/CM², CON ACABADO REQUEMADO","unidad":"M2","cantidad":279.69,"monto":38001.48,"apertura":1,"actividades":[],"codigoPresupuesto":"E333320S/C25"},
    {"cod":"23","hist":30,"anterior":1,"nombre":"Concreto f'c 250 kgf/cm² preparado en obra, vaciado en muros,","alcance":"CONCRETO PREMEZCLADO F'C 250 KGF/CM², VACIADO EN MUROS, PANTALLAS Y BALUARTES, CON ACABADO DE OBRA LIMPIA","unidad":"M3","cantidad":11.92,"monto":6407.24,"apertura":1,"actividades":[],"codigoPresupuesto":"E324100250"},
    {"cod":"24","hist":31,"anterior":0.96,"nombre":"Fabricación y montaje de tolva metálica de recirculación de pulpa","alcance":"FABRICACIÓN Y MONTAJE DE TOLVA METÁLICA DE RECIRCULACIÓN DE PULPA EN LÁMINA DE ACERO A-36 E=6 MM, CONEXIONES SOLDADAS, DIMENSIONES SEGÚN PLANOS DE FABRICACIÓN, INCLUYE GRATING Y PLETINAS DE ACCESO, BOCAS DE CONEXIÓN, IZAJE Y NIVELACIÓN","unidad":"KGF","cantidad":1284.9,"monto":21560.62,"apertura":0.6512113423261627,"actividades":[{"etapa":"obra","peso":0.34878865767383727,"cantidad":1284.9,"limite":1284.9,"inicio":"2026-11-28","fin":"2026-12-02"}],"codigoPresupuesto":"S/C"},
    {"cod":"25","hist":36,"anterior":1,"nombre":"Rejilla grating tipo G1 pletina 1\"×3/16\" (escaleras y caminerías)","alcance":"SUMINISTRO, TRANSPORTE Y COLOCACIÓN DE REJILLA DE ACERO GRILL (GRATING) TIPO G1, PLETINA PORTANTE 1\"×3/16\", INCLUYE GRAPAS DE FIJACIÓN","unidad":"KGF","cantidad":3728,"monto":48352.16,"apertura":1,"actividades":[],"codigoPresupuesto":"E3S/C"},
    {"cod":"26","hist":32,"anterior":1,"nombre":"Acero estructural perfil UPN 150 — conexiones soldadas y apernadas","alcance":"SUMINISTRO, PREPARACIÓN, MONTAJE Y SISTEMA DE PROTECCIÓN DE ACERO ESTRUCTURAL DE CONEXIONES SOLDADAS Y APERNADAS, PERFIL UPN 150","unidad":"KGF","cantidad":1500,"monto":17745,"apertura":1,"actividades":[],"codigoPresupuesto":"E3S/C"},
    {"cod":"27","hist":34,"anterior":1,"nombre":"Acero estructural perfil UPN 160 — conexiones soldadas y apernadas","alcance":"SUMINISTRO, PREPARACIÓN, MONTAJE Y SISTEMA DE PROTECCIÓN DE ACERO ESTRUCTURAL DE CONEXIONES SOLDADAS Y APERNADAS, PERFIL UPN 160","unidad":"KGF","cantidad":1700,"monto":20553,"apertura":1,"actividades":[],"codigoPresupuesto":"E3S/C"},
    {"cod":"28","hist":46,"anterior":1,"nombre":"Acero estructural perfil UPN 180 — conexiones soldadas y apernadas","alcance":"SUMINISTRO, PREPARACIÓN, MONTAJE Y SISTEMA DE PROTECCIÓN DE ACERO ESTRUCTURAL DE CONEXIONES SOLDADAS Y APERNADAS, PERFIL UPN 180","unidad":"KGF","cantidad":1113.09,"monto":13446.13,"apertura":1,"actividades":[],"codigoPresupuesto":"E3S/C"},
    {"cod":"29","hist":91,"anterior":1,"nombre":"Pletina de acero 2\"×3/16\" para rodapiés y refuerzos","alcance":"SUMINISTRO, PREPARACIÓN Y MONTAJE DE PLETINA DE ACERO 2\"×3/16\" PARA RODAPIÉS Y REFUERZOS, CONEXIONES SOLDADAS","unidad":"KGF","cantidad":224,"monto":2085.44,"apertura":1,"actividades":[],"codigoPresupuesto":"E361 S/C"},
    {"cod":"30","hist":35,"anterior":1,"nombre":"Perfiles ángulo 50×50×5 mm — conexiones soldadas","alcance":"SUMINISTRO, PREPARACIÓN Y MONTAJE DE PERFILES DE ACERO CON ÁNGULO 50×50×5 MM, CONEXIONES SOLDADAS","unidad":"KGF","cantidad":642.11,"monto":6125.73,"apertura":1,"actividades":[],"codigoPresupuesto":"E361 S/C"},
    {"cod":"31","hist":33,"anterior":1,"nombre":"Perfiles ángulo 75×75×6 mm — conexiones soldadas","alcance":"SUMINISTRO, PREPARACIÓN Y MONTAJE DE PERFILES DE ACERO CON ÁNGULO 75×75×6 MM, CONEXIONES SOLDADAS","unidad":"KGF","cantidad":1013,"monto":12388.99,"apertura":1,"actividades":[],"codigoPresupuesto":"E361 S/C"},
    {"cod":"32","hist":37,"anterior":1,"nombre":"Tubo HN 1½\" e=2 mm para barandas","alcance":"SUMINISTRO, PREPARACIÓN Y MONTAJE DE TUBO DE HIERRO NEGRO (HN) 1½\" E=2 MM PARA BARANDAS, CONEXIONES SOLDADAS","unidad":"KGF","cantidad":1200,"monto":13284,"apertura":1,"actividades":[],"codigoPresupuesto":"E3S/C"},
    {"cod":"33","hist":38,"anterior":0.98,"nombre":"Fabricación y montaje de tanque metálico de almacenamiento de carbón","alcance":"FABRICACIÓN Y MONTAJE DE TANQUE METÁLICO DE ALMACENAMIENTO DE CARBÓN ACTIVADO EN LÁMINA A-36 E=6 MM, CONEXIONES SOLDADAS, INCLUYE BOQUILLAS, PLETINAS Y CONEXIONES","unidad":"KGF","cantidad":1672,"monto":20766.24,"apertura":0.5964494761581276,"actividades":[{"etapa":"fab","peso":0.04252370824770422,"cantidad":198.65,"limite":198.65,"inicio":"2026-11-23","fin":"2026-11-27"},{"etapa":"obra","peso":0.3610268155941682,"cantidad":1672,"limite":1672,"inicio":"2026-11-28","fin":"2026-12-02"}],"codigoPresupuesto":"S/C"},
    {"cod":"34","hist":40,"anterior":0.93,"nombre":"Fabricación e instalación de criba metálica del sistema de cribado","alcance":"FABRICACIÓN E INSTALACIÓN DE CRIBA METÁLICA DEL SISTEMA DE CRIBADO DOBLE EN LÁMINA A-36 E=8/10 MM, CONEXIONES SOLDADAS, INCLUYE MALLA DE ACERO INOXIDABLE MESH 20, ESPIRALES Y AISLADORES DE VIBRACIÓN","unidad":"KGF","cantidad":3080,"monto":66928.4,"apertura":0.4859468298188835,"actividades":[{"etapa":"fab","peso":0.15607431889552947,"cantidad":1354.52,"limite":1354.52,"inicio":"2026-11-23","fin":"2026-11-27"},{"etapa":"obra","peso":0.35797885128558704,"cantidad":3080,"limite":3080,"inicio":"2026-11-28","fin":"2026-12-02"}],"codigoPresupuesto":"S/C"},
    {"cod":"35","hist":43,"anterior":0.95,"nombre":"Tubería acero al carbono Ø8\" SCH40 bridada (recirculación)","alcance":"SUMINISTRO E INSTALACIÓN DE TUBERÍA DE ACERO AL CARBONO Ø8\" SCH40, BRIDADA","unidad":"M","cantidad":62,"monto":14244.5,"apertura":0.7080717982601035,"actividades":[{"etapa":"obra","peso":0.2919282017398965,"cantidad":62,"limite":72,"inicio":"2026-11-24","fin":"2026-12-02"}],"codigoPresupuesto":"S/C"},
    {"cod":"36","hist":44,"anterior":1,"nombre":"Bridas de plancha Ø8\" con empacaduras y pernos (recirculación)","alcance":"SUMINISTRO E INSTALACIÓN DE BRIDAS DE PLANCHA Ø8\" CON EMPACADURAS Y PERNOS","unidad":"JGO","cantidad":6,"monto":2284.14,"apertura":1,"actividades":[],"codigoPresupuesto":"S/C"},
    {"cod":"37","hist":45,"anterior":0.7,"nombre":"Tubería de aguas residuales PVC, ASTM, diámetro 6\" (152 mm) E=4,12","alcance":"TUBERÍA DE AGUAS RESIDUALES PVC, ASTM, DIÁMETRO 6\" (152 MM) E=4,12 MM, FIJADA A LA SUPERFICIE, INCLUYE CONEXIONES","unidad":"M","cantidad":50,"monto":6032.5,"apertura":0.5929537590437245,"actividades":[{"etapa":"obra","peso":0.40704624095627556,"cantidad":50,"limite":50,"inicio":"2026-11-23","fin":"2026-11-29"}],"codigoPresupuesto":"E612112152"},
    {"cod":"38","hist":47,"anterior":0.98,"nombre":"Fabricación e instalación de sistema de filtrado de carbón","alcance":"FABRICACIÓN E INSTALACIÓN DE SISTEMA DE FILTRADO DE CARBÓN EN LÁMINA A-36 E=6 MM Y MALLA DE ACERO INOXIDABLE MESH 20","unidad":"UND","cantidad":1,"monto":23181.97,"apertura":0.6469766819709927,"actividades":[{"etapa":"obra","peso":0.3530233180290073,"cantidad":1,"limite":1,"inicio":"2026-11-28","fin":"2026-12-02"}],"codigoPresupuesto":"S/C"},
    {"cod":"39","hist":49,"anterior":1,"nombre":"Columnas de techo: perfil cuadrado 155×155×4,5 mm con pernos de anclaje","alcance":"SUMINISTRO, PREPARACIÓN Y MONTAJE DE ACERO ESTRUCTURAL CON CONEXIONES SOLDADAS PARA PERFIL CUADRADO 155×155×4,5 MM (SEGÚN PLANOS), CON PERNOS DE ANCLAJE","unidad":"KGF","cantidad":2116,"monto":23762.68,"apertura":1,"actividades":[],"codigoPresupuesto":"E361 S/C"},
    {"cod":"40","hist":50,"anterior":1,"nombre":"Vigas de techo: perfil cuadrado 100×100×4,0 mm","alcance":"SUMINISTRO, PREPARACIÓN Y MONTAJE DE ACERO ESTRUCTURAL CON CONEXIONES SOLDADAS PARA PERFIL CUADRADO 100×100×4,0 MM (SEGÚN PLANOS)","unidad":"KGF","cantidad":1390,"monto":15609.7,"apertura":0.857598515781969,"actividades":[{"etapa":"obra","peso":0.14240148421803098,"cantidad":319,"limite":319,"inicio":"2026-11-23","fin":"2026-12-02"}],"codigoPresupuesto":"E361 S/C"},
    {"cod":"41","hist":51,"anterior":0.9,"nombre":"Correas de techo 100×40×2,5 mm, viga monorriel y montaje del polipasto","alcance":"SUMINISTRO, PREPARACIÓN Y MONTAJE DE ACERO ESTRUCTURAL CON CONEXIONES SOLDADAS PARA PERFIL RECTANGULAR 100×40×2,5 MM (SEGÚN PLANOS), INCLUYE VIGA MONORRIEL, Y EL MONTAJE DEL POLIPASTO SOBRE LA VIGA MONORRIEL","unidad":"KGF","cantidad":4342,"monto":50280.36,"apertura":0.4875283360051814,"actividades":[{"etapa":"obra","peso":0.5124716639948186,"cantidad":4151.2,"limite":4151.2,"inicio":"2026-11-23","fin":"2026-12-02"}],"codigoPresupuesto":"E361 S/C"},
    {"cod":"42","hist":52,"anterior":1,"nombre":"Arriostramientos de techo 80×40×2,5 mm","alcance":"SUMINISTRO, PREPARACIÓN Y MONTAJE DE ACERO ESTRUCTURAL CON CONEXIONES SOLDADAS PARA PERFIL RECTANGULAR 80×40×2,5 MM (SEGÚN PLANOS)","unidad":"KGF","cantidad":2880,"monto":33350.4,"apertura":1,"actividades":[],"codigoPresupuesto":"E361 S/C"},
    {"cod":"43","hist":55,"anterior":0.95,"nombre":"Fondo anticorrosivo para elementos y estructuras metálicas","alcance":"FONDO ANTICORROSIVO PARA ELEMENTOS Y ESTRUCTURAS METÁLICAS","unidad":"M2","cantidad":568.82,"monto":7656.32,"apertura":0.95,"actividades":[{"etapa":"obra","peso":0.05,"cantidad":80.056148,"limite":80.056148,"inicio":"2026-11-23","fin":"2026-11-30"}],"codigoPresupuesto":"E464000001"},
    {"cod":"44","hist":56,"anterior":1,"nombre":"Esmalte epóxico en columnas metálicas","alcance":"ESMALTE EPÓXICO EN COLUMNAS METÁLICAS","unidad":"M2","cantidad":110,"monto":2480.5,"apertura":1,"actividades":[],"codigoPresupuesto":"E465200101"},
    {"cod":"45","hist":83,"anterior":0.89,"nombre":"Esmalte epóxico en vigas metálicas","alcance":"ESMALTE EPÓXICO EN VIGAS METÁLICAS","unidad":"M2","cantidad":70,"monto":1578.5,"apertura":0.89,"actividades":[{"etapa":"obra","peso":0.11,"cantidad":29.910893,"limite":29.910893,"inicio":"2026-11-27","fin":"2026-12-04"}],"codigoPresupuesto":"E465200201"},
    {"cod":"46","hist":84,"anterior":0.9,"nombre":"Esmalte epóxico en correas metálicas","alcance":"ESMALTE EPÓXICO EN CORREAS METÁLICAS","unidad":"M2","cantidad":150,"monto":3382.5,"apertura":0.9,"actividades":[{"etapa":"obra","peso":0.1,"cantidad":58.267974,"limite":58.267974,"inicio":"2026-11-27","fin":"2026-12-04"}],"codigoPresupuesto":"E465200201"},
    {"cod":"47","hist":92,"anterior":0.9,"nombre":"Esmalte epóxico en barandas metálicas","alcance":"ESMALTE EPÓXICO EN BARANDAS METÁLICAS","unidad":"M","cantidad":130,"monto":1129.7,"apertura":0.9,"actividades":[{"etapa":"obra","peso":0.1,"cantidad":32.241877,"limite":32.241877,"inicio":"2026-11-27","fin":"2026-12-04"}],"codigoPresupuesto":"E465201101"},
    {"cod":"48","hist":93,"anterior":0.95,"nombre":"Esmalte epóxico en escaleras y caminerías metálicas","alcance":"ESMALTE EPÓXICO EN ESCALERAS Y CAMINERÍAS METÁLICAS","unidad":"M2","cantidad":95,"monto":2142.25,"apertura":0.95,"actividades":[{"etapa":"obra","peso":0.05,"cantidad":18.451525,"limite":18.451525,"inicio":"2026-11-27","fin":"2026-12-04"}],"codigoPresupuesto":"E4652S/C01"},
    {"cod":"49","hist":85,"anterior":1,"nombre":"Esmalte epóxico en tolva, tanques, cribas y sistema de filtrado","alcance":"ESMALTE EPÓXICO EN TOLVA, TANQUES, CRIBAS Y SISTEMA DE FILTRADO","unidad":"M2","cantidad":98.82,"monto":2258.04,"apertura":1,"actividades":[],"codigoPresupuesto":"E4652S/C01"},
    {"cod":"50","hist":57,"anterior":0.97,"nombre":"Tubería de aguas claras, de acero galvanizado, diámetro 1\" (25 mm),","alcance":"TUBERÍA DE AGUAS CLARAS, DE ACERO GALVANIZADO, DIÁMETRO 1\" (25 MM), ASTM, FIJADA A LA SUPERFICIE, INCLUYE CONEXIONES Y SOPORTES","unidad":"M","cantidad":120,"monto":4332,"apertura":0.6814475589815464,"actividades":[{"etapa":"obra","peso":0.31855244101845365,"cantidad":65.96,"limite":65.96,"inicio":"2026-11-23","fin":"2026-12-03"}],"codigoPresupuesto":"E611112025"},
    {"cod":"51","hist":58,"anterior":0.92,"nombre":"Suministro e instalación de llave de paso, tipo esférica o de bola,","alcance":"SUMINISTRO E INSTALACIÓN DE LLAVE DE PASO, TIPO ESFÉRICA O DE BOLA, DE ACERO INOXIDABLE, 150 PSI, DIÁMETRO 1\", CON TOMA POR TANQUE","unidad":"PZA","cantidad":54,"monto":7884.54,"apertura":0.7334315169366715,"actividades":[{"etapa":"obra","peso":0.2665684830633284,"cantidad":54,"limite":54,"inicio":"2026-11-23","fin":"2026-12-03"}],"codigoPresupuesto":"E632000025"},
    {"cod":"52","hist":59,"anterior":0.9,"nombre":"Suministro e instalación de manguera de caucho reforzado con trenzado","alcance":"SUMINISTRO E INSTALACIÓN DE MANGUERA DE CAUCHO REFORZADO CON TRENZADO TEXTIL, DE DISTRIBUCIÓN, 1\", 150 PSI, INCLUYE ACOPLES Y ABRAZADERAS","unidad":"M","cantidad":350,"monto":9478,"apertura":0.8566090611863615,"actividades":[{"etapa":"obra","peso":0.14339093881363849,"cantidad":350,"limite":350,"inicio":"2026-11-23","fin":"2026-12-03"}],"codigoPresupuesto":"S/C"},
    {"cod":"53","hist":60,"anterior":1,"nombre":"Fabricación y montaje de manifold principal de aire y sus ramales en","alcance":"FABRICACIÓN Y MONTAJE DE MANIFOLD PRINCIPAL DE AIRE Y SUS RAMALES EN TUBERÍA DE ACERO SCH40 Ø3\" Y Ø2\", CONEXIONES SOLDADAS Y BRIDADAS, INCLUYE GRANALLADO Y LA CONEXIÓN DE LOS COMPONENTES DEL AIRLIFT","unidad":"KGF","cantidad":1400,"monto":30674,"apertura":0.6367133566946939,"actividades":[{"etapa":"obra","peso":0.36328664330530613,"cantidad":1400,"limite":1400,"inicio":"2026-11-23","fin":"2026-12-03"}],"codigoPresupuesto":"S/C"},
    {"cod":"54","hist":94,"anterior":1,"nombre":"Suministro e instalación de bridas de plancha ø3\" y ø2\" con","alcance":"SUMINISTRO E INSTALACIÓN DE BRIDAS DE PLANCHA Ø3\" Y Ø2\" CON EMPACADURAS Y PERNOS, EN EL MANIFOLD DE AIRE","unidad":"JGO","cantidad":28,"monto":3423.84,"apertura":0.6426650113800951,"actividades":[{"etapa":"obra","peso":0.3573349886199048,"cantidad":28,"limite":28,"inicio":"2026-11-23","fin":"2026-12-03"}],"codigoPresupuesto":"S/C"},
    {"cod":"55","hist":62,"anterior":0.93,"nombre":"Suministro e instalación de válvula de bola ø3/4\", de bronce, 150 PSI","alcance":"SUMINISTRO E INSTALACIÓN DE VÁLVULA DE BOLA Ø3/4\", DE BRONCE, 150 PSI, CON ESPIGA MACHO Y CONEXIÓN DE ESPERA, EN LOS RAMALES DEL MANIFOLD DE AIRE","unidad":"PZA","cantidad":29,"monto":1412.01,"apertura":0.5606651078202131,"actividades":[{"etapa":"obra","peso":0.43933489217978694,"cantidad":29,"limite":29,"inicio":"2026-11-23","fin":"2026-12-03"}],"codigoPresupuesto":"S/C"},
    {"cod":"56","hist":61,"anterior":0.91,"nombre":"Suministro e instalación de válvula de regulación, tipo bola","alcance":"SUMINISTRO E INSTALACIÓN DE VÁLVULA DE REGULACIÓN, TIPO BOLA (ESFÉRICA), DE ACERO AL CARBONO, 150 PSI, DIÁMETRO 2\", BRIDADA","unidad":"PZA","cantidad":12,"monto":13344.24,"apertura":0.8649368082177756,"actividades":[{"etapa":"obra","peso":0.1350631917822244,"cantidad":12,"limite":12,"inicio":"2026-11-23","fin":"2026-12-03"}],"codigoPresupuesto":"E641S/C051"},
    {"cod":"57","hist":63,"anterior":1,"nombre":"Gabinete autosoportado del CCM con certificación de fábrica y energización","alcance":"SUMINISTRO E INSTALACIÓN DE GABINETE AUTOSOPORTADO USO INTEMPERIE PARA CCM, DOBLE FONDO, 20 % DE ESPACIO DISPONIBLE, INCLUYE, PERNOS DE ANCLAJE, FIJACIÓN E IZAJE, INCLUYE LA CERTIFICACIÓN DE FÁBRICA DEL TABLERO Y LA ENERGIZACIÓN POR ETAPAS","unidad":"UND","cantidad":1,"monto":23174.65,"apertura":0.6992120035720758,"actividades":[{"etapa":"obra","peso":0.3007879964279242,"cantidad":1,"limite":1,"inicio":"2026-11-23","fin":"2026-11-26"}],"codigoPresupuesto":"E5 S/C"},
    {"cod":"58","hist":95,"anterior":0.95,"nombre":"Arrancadores contactor + guardamotor 15 kW del CCM (4)","alcance":"SUMINISTRO E INSTALACIÓN DE ARRANCADOR CONTACTOR CON GUARDAMOTOR PARA MOTOR DE 15 KW, 440/480 V, EN EL CCM","unidad":"PZA","cantidad":4,"monto":3072.56,"apertura":0.6307000642260758,"actividades":[{"etapa":"obra","peso":0.3692999357739242,"cantidad":4,"limite":4,"inicio":"2026-11-27","fin":"2026-12-02"}],"codigoPresupuesto":"E5 S/C"},
    {"cod":"59","hist":96,"anterior":0.95,"nombre":"PLC e interfaz de operador del CCM","alcance":"SUMINISTRO, INSTALACIÓN Y CONFIGURACIÓN DE CONTROLADOR LÓGICO PROGRAMABLE E INTERFAZ DE OPERADOR DEL CCM","unidad":"JGO","cantidad":1,"monto":17675.02,"apertura":0.5248472876788801,"actividades":[{"etapa":"obra","peso":0.47515271232111994,"cantidad":1,"limite":1,"inicio":"2026-11-27","fin":"2026-12-02"}],"codigoPresupuesto":"E5 S/C"},
    {"cod":"60","hist":97,"anterior":0.95,"nombre":"Supresores de transientes y diferenciales internos del CCM","alcance":"SUMINISTRO E INSTALACIÓN DE SUPRESORES DE TRANSIENTES Y PROTECCIONES DIFERENCIALES INTERNAS DEL CCM, 440/480 V","unidad":"JGO","cantidad":1,"monto":4901.3,"apertura":0.6141487398536605,"actividades":[{"etapa":"obra","peso":0.3858512601463396,"cantidad":1,"limite":1,"inicio":"2026-11-27","fin":"2026-12-02"}],"codigoPresupuesto":"E5 S/C"},
    {"cod":"61","hist":98,"anterior":0.95,"nombre":"Transformador de control y fuente 24 VDC del CCM","alcance":"SUMINISTRO E INSTALACIÓN DE TRANSFORMADOR DE CONTROL Y FUENTE DE 24 VDC DEL CCM","unidad":"JGO","cantidad":1,"monto":3975.55,"apertura":0.5540278674910031,"actividades":[{"etapa":"obra","peso":0.445972132508997,"cantidad":1,"limite":1,"inicio":"2026-11-27","fin":"2026-12-02"}],"codigoPresupuesto":"E5 S/C"},
    {"cod":"62","hist":99,"anterior":0.89,"nombre":"Barras, borneras, canaletas y cableado interno del CCM","alcance":"SUMINISTRO E INSTALACIÓN DE BARRAS, BORNERAS, CANALETAS Y CABLEADO INTERNO DEL CCM, CON MARQUILLAS","unidad":"JGO","cantidad":1,"monto":8750.14,"apertura":0.5368622688699022,"actividades":[{"etapa":"obra","peso":0.4631377311300979,"cantidad":1,"limite":1,"inicio":"2026-11-27","fin":"2026-12-02"}],"codigoPresupuesto":"E5 S/C"},
    {"cod":"63","hist":86,"anterior":0.9,"nombre":"Breaker principal en caja moldeada 3P 160 A 25 kA","alcance":"I.E. INTERRUPTOR TERMOMAGNÉTICO (BREAKER) EN CAJA MOLDEADA, 3 POLOS, 25 KA ICC, 440/480 V, CAPACIDAD 160 A (SEGÚN PLANOS)","unidad":"PZA","cantidad":1,"monto":2005.03,"apertura":0.9746624605678234,"actividades":[{"etapa":"obra","peso":0.025337539432176655,"cantidad":1,"limite":1,"inicio":"2026-11-27","fin":"2026-12-02"}],"codigoPresupuesto":"E5 S/C"},
    {"cod":"64","hist":100,"anterior":0.89,"nombre":"Protecciones de acometida: supresor B+C y diferencial","alcance":"SUMINISTRO E INSTALACIÓN DE PROTECCIONES DE ACOMETIDA: SUPRESOR DE TRANSIENTES CLASE B+C Y PROTECCIÓN DIFERENCIAL, 440/480 V","unidad":"JGO","cantidad":1,"monto":1533.54,"apertura":0.731706109924193,"actividades":[{"etapa":"obra","peso":0.26829389007580695,"cantidad":1,"limite":1,"inicio":"2026-11-27","fin":"2026-12-02"}],"codigoPresupuesto":"E5 S/C"},
    {"cod":"65","hist":65,"anterior":0.93,"nombre":"Bandeja portacable galvanizada 300 mm con tapa","alcance":"SUMINISTRO E INSTALACIÓN DE BANDEJA PORTACABLE GALVANIZADA 300 MM, INCLUYE TAPA Y SOPORTES","unidad":"M","cantidad":120,"monto":13335.6,"apertura":0.7919180421172453,"actividades":[{"etapa":"obra","peso":0.2080819578827547,"cantidad":120,"limite":120,"inicio":"2026-11-23","fin":"2026-11-28"}],"codigoPresupuesto":"S/C"},
    {"cod":"66","hist":66,"anterior":0.93,"nombre":"Tubería conduit EMT Ø3/4\" con curvas y accesorios","alcance":"I.E. DE TUBERÍA DE HIERRO GALVANIZADO, SIN ROSCA, CONDUIT, TIPO EMT, DIÁMETRO 3/4\" (19 MM), INCLUYE CURVAS Y ACCESORIOS","unidad":"M","cantidad":100,"monto":3474,"apertura":0.4417334304442826,"actividades":[{"etapa":"obra","peso":0.5582665695557174,"cantidad":100,"limite":100,"inicio":"2026-11-23","fin":"2026-11-28"}],"codigoPresupuesto":"E512111019"},
    {"cod":"67","hist":101,"anterior":0.89,"nombre":"Cajetines metálicos 4×4\" salida 3/4\"","alcance":"I.E. CAJETÍN METÁLICO, SALIDA 3/4\", PROFUNDIDAD 1-1/2\", CUADRADO 4×4\" (10,2×10,2 CM)","unidad":"PZA","cantidad":20,"monto":282.8,"apertura":0.5837063563115488,"actividades":[{"etapa":"obra","peso":0.41629364368845123,"cantidad":20,"limite":20,"inicio":"2026-11-23","fin":"2026-11-28"}],"codigoPresupuesto":"E531311010"},
    {"cod":"68","hist":102,"anterior":0.62,"nombre":"Cajetines metálicos octogonales 4\"","alcance":"I.E. CAJETÍN METÁLICO, SALIDAS 1/2\"-3/4\", PROFUNDIDAD 1-1/2\", OCTOGONAL 4\" (10,2 CM)","unidad":"PZA","cantidad":50,"monto":363.5,"apertura":0.19130434782608696,"actividades":[{"etapa":"obra","peso":0.808695652173913,"cantidad":50,"limite":50,"inicio":"2026-11-23","fin":"2026-11-28"}],"codigoPresupuesto":"E531210010"},
    {"cod":"69","hist":67,"anterior":0.93,"nombre":"Cable TTU 3×8 AWG","alcance":"I.E. CABLE DE COBRE, TRENZADO, REVESTIDO, TTU, CALIBRE 3×8 AWG, INCLUYE TERMINALES DE COMPRESIÓN Y MARQUILLAS","unidad":"M","cantidad":150,"monto":3898.5,"apertura":0.6686131386861314,"actividades":[{"etapa":"obra","peso":0.33138686131386863,"cantidad":150,"limite":150,"inicio":"2026-11-29","fin":"2026-12-03"}],"codigoPresupuesto":"E521224037"},
    {"cod":"70","hist":87,"anterior":0.87,"nombre":"Cable TTU 3×12 AWG","alcance":"I.E. CABLE DE COBRE, TRENZADO, REVESTIDO, TTU, CALIBRE 3×12 AWG, INCLUYE TERMINALES DE COMPRESIÓN Y MARQUILLAS","unidad":"M","cantidad":210,"monto":1694.7,"apertura":0.3605015673981191,"actividades":[{"etapa":"obra","peso":0.6394984326018809,"cantidad":210,"limite":210,"inicio":"2026-11-29","fin":"2026-12-03"}],"codigoPresupuesto":"E521224023"},
    {"cod":"71","hist":88,"anterior":0.8,"nombre":"Cable THW 10 AWG","alcance":"I.E. CABLE DE COBRE, TRENZADO, REVESTIDO, THW, CALIBRE 10 AWG (2,95 MM), INCLUYE TERMINALES DE COMPRESIÓN Y MARQUILLAS","unidad":"M","cantidad":288,"monto":1670.4,"apertura":0.2336244541484716,"actividades":[{"etapa":"obra","peso":0.7663755458515283,"cantidad":288,"limite":288,"inicio":"2026-11-29","fin":"2026-12-03"}],"codigoPresupuesto":"E521223030"},
    {"cod":"72","hist":89,"anterior":0.73,"nombre":"Cable de control multipar apantallado 4×16 AWG","alcance":"I.E. CABLE DE CONTROL MULTIPAR APANTALLADO 4×16 AWG, INCLUYE TERMINALES DE COMPRESIÓN Y MARQUILLAS","unidad":"M","cantidad":444,"monto":5341.32,"apertura":0.41430073606729756,"actividades":[{"etapa":"obra","peso":0.5856992639327024,"cantidad":444,"limite":444,"inicio":"2026-11-29","fin":"2026-12-03"}],"codigoPresupuesto":"E5 S/C"},
    {"cod":"73","hist":68,"anterior":0.88,"nombre":"Suministro e instalación de sensor de nivel industrial 4–20 ma por","alcance":"SUMINISTRO E INSTALACIÓN DE SENSOR DE NIVEL INDUSTRIAL 4–20 MA POR TANQUE, CON SOPORTE, CAJA DE CONEXIÓN Y AJUSTE DE LAZO EN SITIO","unidad":"UND","cantidad":10,"monto":38139.4,"apertura":0.7970991419483444,"actividades":[{"etapa":"obra","peso":0.20290085805165556,"cantidad":10,"limite":10,"inicio":"2026-12-03","fin":"2026-12-05"}],"codigoPresupuesto":"E5 S/C"},
    {"cod":"74","hist":69,"anterior":0.46,"nombre":"Suministro e instalación de reflector LED 150 w IP66 en poste o","alcance":"SUMINISTRO E INSTALACIÓN DE REFLECTOR LED 150 W IP66 EN POSTE O ESTRUCTURA","unidad":"UND","cantidad":15,"monto":3804.15,"apertura":0.6895949720670391,"actividades":[{"etapa":"obra","peso":0.3104050279329609,"cantidad":15,"limite":15,"inicio":"2026-12-03","fin":"2026-12-05"}],"codigoPresupuesto":"E5 S/C"},
    {"cod":"75","hist":70,"anterior":1,"nombre":"Cable de cobre desnudo 2/0 AWG — malla de tierra","alcance":"I.E. CABLE DE COBRE, TRENZADO, DESNUDO, CALIBRE 2/0 AWG (10,64 MM), PARA MALLA DE PUESTA A TIERRA","unidad":"M","cantidad":180,"monto":5124.6,"apertura":0.62,"actividades":[{"etapa":"obra","peso":0.38,"cantidad":180,"limite":180,"inicio":"2026-11-23","fin":"2026-11-29"}],"codigoPresupuesto":"E521210106"},
    {"cod":"76","hist":103,"anterior":1,"nombre":"Excavación a mano para la malla de puesta a tierra (0,00–1,50 m)","alcance":"EXCAVACIÓN EN TIERRA A MANO PARA ASIENTO DE FUNDACIONES, ZANJAS U OTROS, HASTA PROFUNDIDADES COMPRENDIDAS ENTRE 0,00 Y 1,50 M","unidad":"M3","cantidad":36,"monto":1469.52,"apertura":1,"actividades":[],"codigoPresupuesto":"E311110150"},
    {"cod":"77","hist":71,"anterior":0.95,"nombre":"Suministro e hincado de barra copperweld 5/8\"×2,4 m con conexión","alcance":"SUMINISTRO E HINCADO DE BARRA COPPERWELD 5/8\"×2,4 M CON CONEXIÓN EXOTÉRMICA","unidad":"UND","cantidad":8,"monto":1293.2,"apertura":0.5377993426201283,"actividades":[{"etapa":"obra","peso":0.46220065737987165,"cantidad":8,"limite":8,"inicio":"2026-11-23","fin":"2026-11-29"}],"codigoPresupuesto":"E551200000"},
    {"cod":"78","hist":74,"anterior":0.63,"nombre":"Instalación y conexión de motovibrador de 1,5 KW, 440/480 v, 3 fases","alcance":"INSTALACIÓN Y CONEXIÓN DE MOTOVIBRADOR DE 1,5 KW, 440/480 V, 3 FASES (SEGÚN PLANOS)","unidad":"UND","cantidad":4,"monto":1110.68,"apertura":0.058405466970387246,"actividades":[{"etapa":"obra","peso":0.9415945330296127,"cantidad":4,"limite":4,"inicio":"2026-12-03","fin":"2026-12-05"}],"codigoPresupuesto":"E712200000"},
    {"cod":"79","hist":76,"anterior":0.75,"nombre":"Tubería acero al carbono Ø8\" SCH40 bridada (interconexión)","alcance":"SUMINISTRO E INSTALACIÓN DE TUBERÍA DE ACERO AL CARBONO Ø8\" SCH40, BRIDADA","unidad":"M","cantidad":24,"monto":5514,"apertura":0.7080717982601035,"actividades":[{"etapa":"fab","peso":0.14596410086994824,"cantidad":24,"limite":24,"inicio":"2026-11-25","fin":"2026-12-05"},{"etapa":"obra","peso":0.14596410086994824,"cantidad":24,"limite":24,"inicio":"2026-12-07","fin":"2026-12-08"}],"codigoPresupuesto":"S/C"},
    {"cod":"80","hist":104,"anterior":1,"nombre":"Bridas de plancha Ø8\" con empacaduras y pernos (interconexión)","alcance":"SUMINISTRO E INSTALACIÓN DE BRIDAS DE PLANCHA Ø8\" CON EMPACADURAS Y PERNOS","unidad":"JGO","cantidad":12,"monto":4568.28,"apertura":0.48272080813451185,"actividades":[{"etapa":"fab","peso":0.25863959593274405,"cantidad":12,"limite":12,"inicio":"2026-11-25","fin":"2026-12-05"},{"etapa":"obra","peso":0.25863959593274405,"cantidad":12,"limite":12,"inicio":"2026-12-07","fin":"2026-12-08"}],"codigoPresupuesto":"S/C"},
    {"cod":"81","hist":78,"anterior":0,"nombre":"Bypass provisional reversible ø8\" con soportería para puesta fuera de","alcance":"BYPASS PROVISIONAL REVERSIBLE Ø8\" CON SOPORTERÍA PARA PUESTA FUERA DE SERVICIO DEL SISTEMA ANTIGUO","unidad":"M","cantidad":20,"monto":19539.8,"apertura":0.21536409778330226,"actividades":[{"etapa":"fab","peso":0.3923179511083489,"cantidad":20,"limite":20,"inicio":"2026-11-25","fin":"2026-12-05"},{"etapa":"obra","peso":0.3923179511083489,"cantidad":20,"limite":20,"inicio":"2026-12-07","fin":"2026-12-08"}],"codigoPresupuesto":"S/C"},
    {"cod":"82","hist":79,"anterior":0,"nombre":"Aislamiento, bloqueo y etiquetado (LOTO) de línea o equipo del","alcance":"AISLAMIENTO, BLOQUEO Y ETIQUETADO (LOTO) DE LÍNEA O EQUIPO DEL SISTEMA ANTIGUO","unidad":"UND","cantidad":6,"monto":6692.64,"apertura":0.11297730700749628,"actividades":[{"etapa":"obra","peso":0.8870226929925037,"cantidad":6,"limite":6,"inicio":"2026-12-06","fin":"2026-12-06"}],"codigoPresupuesto":"S/C"},
    {"cod":"83","hist":80,"anterior":0,"nombre":"Puesta en marcha del sistema en carga y acompañamiento operacional","alcance":"PUESTA EN MARCHA DEL SISTEMA EN CARGA Y ACOMPAÑAMIENTO OPERACIONAL HASTA LA ESTABILIZACIÓN DEL PROCESO","unidad":"UND","cantidad":1,"monto":29074.2,"apertura":0.00833465311727165,"actividades":[{"etapa":"obra","peso":0.9916653468827283,"cantidad":1,"limite":1,"inicio":"2026-12-09","fin":"2026-12-11"}],"codigoPresupuesto":"S/C"},
    {"cod":"84","hist":9,"anterior":1,"nombre":"Transporte de maquinaria pesada 10–30 Tf, ida y retorno","alcance":"TRANSPORTE DE MAQUINARIA PESADA PARA LA PREPARACIÓN DEL SITIO, DRENAJES, MOVIMIENTO DE TIERRA, BASES, CON PESO DE 10 A 30 TF POR MAQUINARIA, IDA Y RETORNO","unidad":"TFXKM","cantidad":41040,"monto":25034.4,"apertura":1,"actividades":[],"codigoPresupuesto":"E901010000"},
    {"cod":"85","hist":10,"anterior":1,"nombre":"Transporte de estructuras metálicas, acero de refuerzo y láminas","alcance":"TRANSPORTE EN CAMIONES DE ESTRUCTURAS METÁLICAS, ACERO DE REFUERZO Y LÁMINAS, A DISTANCIAS MAYORES DE 50 KM","unidad":"TFXKM","cantidad":33061.76,"monto":53229.43,"apertura":1,"actividades":[],"codigoPresupuesto":"E909040200"},
    {"cod":"86","hist":13,"anterior":1,"nombre":"Transporte de madera y encofrados","alcance":"TRANSPORTE EN CAMIONES DE ESTRUCTURAS DE MADERA Y ENCOFRADOS DE MADERA, A DISTANCIAS MAYORES DE 50 KM","unidad":"M3XKM","cantidad":2880,"monto":979.2,"apertura":1,"actividades":[],"codigoPresupuesto":"E910040200"},
    {"cod":"87","hist":15,"anterior":1,"nombre":"Transporte de agregados","alcance":"TRANSPORTE NO URBANO EN CAMIONES, DE AGREGADOS, MEDIDO EN ESTADO SUELTO","unidad":"M3XKM","cantidad":7050,"monto":6063,"apertura":1,"actividades":[],"codigoPresupuesto":"E903141050"},
    {"cod":"88","hist":14,"anterior":1,"nombre":"Transporte de tuberías, válvulas y materiales eléctricos","alcance":"TRANSPORTE EN CAMIONES DE TUBERÍAS, VÁLVULAS Y MATERIALES ELÉCTRICOS, A DISTANCIAS MAYORES DE 50 KM","unidad":"TFXKM","cantidad":3840,"monto":2073.6,"apertura":1,"actividades":[],"codigoPresupuesto":"E90S/C"}
  ],
  frentes: [
    ["Prefabricación de tanque y cribas","2026-11-23","2026-11-27",[33,34],"fab","Completar y liberar elementos de taller antes del izaje."],
    ["Montaje de tolva, tanque, cribas y filtro","2026-11-28","2026-12-02",[24,33,34,38],"obra","Con fabricación liberada, apoyos conformes y ventana de izaje."],
    ["Montaje de tubería Ø8″ de recirculación","2026-11-24","2026-12-02",[35],"obra","72 m previstos en campo. El presupuesto V04 pondera 62 m. Programar soportes, alineación y conexiones. La ventana requiere montar 8 m por día calendario."],
    ["Desagüe PVC","2026-11-23","2026-11-29",[37],"obra","Verificar trazado y soportes antes de la prueba de desagüe."],
    ["Correas, estructura de techo y monorriel","2026-11-23","2026-12-02",[40,41],"obra","Avanzar por frentes liberados y coordinar el montaje con los izajes de equipos. La partida 41 requiere aproximadamente 415 kg por día durante esta ventana."],
    ["Fondo anticorrosivo y remates","2026-11-23","2026-11-30",[43],"obra","Inspeccionar superficies liberadas por montaje."],
    ["Esmalte epóxico por elemento","2026-11-27","2026-12-04",[45,46,47,48],"obra","Aplicar tras el fondo y el secado especificado."],
    ["Líneas de agua, aire, válvulas y conexiones","2026-11-23","2026-12-03",[50,51,52,53,54,55,56],"obra","Completar la conexión de manifold y ramales, y verificar estanqueidad."],
    ["Montaje del gabinete CCM","2026-11-23","2026-11-26",[57],"obra","Liberación de base, fijación y acceso al gabinete."],
    ["Componentes, cableado interno y protecciones del CCM","2026-11-27","2026-12-02",[58,59,60,61,62,63,64],"obra","Con gabinete liberado. Completar conexionado y comprobaciones del tablero."],
    ["Bandejas, conduit y cajas","2026-11-23","2026-11-28",[65,66,67,68],"obra","Cerrar canalizaciones antes del tendido."],
    ["Malla y puesta a tierra","2026-11-23","2026-11-29",[75,77],"obra","Verificar continuidad y puesta a tierra antes de energizar."],
    ["Tendido de potencia y control","2026-11-29","2026-12-03",[69,70,71,72],"obra","Con canalizaciones liberadas. Identificación y continuidad antes de pruebas."],
    ["Instrumentación, reflectores y motovibrador","2026-12-03","2026-12-05",[73,74,78],"obra","Completar conexiones y pruebas funcionales. Coordinar disponibilidad del equipo con CVM."],
    ["Preparación de interconexión, bridas y bypass","2026-11-25","2026-12-05",[79,80,81],"fab","Prefabricar y presentar tramos antes de la parada. Planificar cuadrillas en paralelo."],
    ["Aislamiento y liberación operativa","2026-12-06","2026-12-06",[82],"obra","Ventana propuesta, sujeta a autorización de CVM y a su procedimiento de aislamiento."],
    ["Empalme Ø8″ y bypass","2026-12-07","2026-12-08",[79,80,81],"obra","Con prefabricación lista y planta liberada por CVM."],
    ["Puesta en marcha en carga","2026-12-09","2026-12-11",[83],"obra","Tras conformidad de pruebas e interconexión. Confirmar duración operativa con CVM."],
    ["Retiro de provisionales y restitución","2026-12-12","2026-12-12",[7],"obra","Al concluir la puesta en marcha."]
  ]
};
window.SBReprogramacion = (() => {
  const inicio = '2026-09-07';
  const corte = '2026-11-22';
  const fin = '2026-12-12';
  const apertura = 76.54;
  const dia = f => Math.round((Date.parse(f) - Date.parse(inicio)) / 86400000) + 1;
  const fecha = d => new Date(Date.parse(inicio) + (d - 1) * 86400000).toISOString().slice(0, 10);
  const hoy = () => new Intl.DateTimeFormat('sv-SE', {timeZone: 'America/Caracas'}).format(new Date());
  const diaCorte = dia(corte), plazo = dia(fin);
  const {partidas, frentes, totalObra} = datosV04;
  const porCodigo = new Map(partidas.map(p => [p.cod,p]));
  const clave = (cod, etapa) => cod+'-'+etapa;
  const proporcion = (x, total) => Math.min(1,Math.max(0,x/total));

  function diasActividad(act) {
    return {a:dia(act.inicio),b:dia(act.fin)};
  }
  function ventana(p) {
    const item=porCodigo.get(p.cod);
    if(!item?.actividades.length)return p;
    const dias=item.actividades.map(diasActividad);
    return {a:Math.min(...dias.map(x=>x.a)),b:Math.max(...dias.map(x=>x.b))};
  }
  function planPartida(item,d) {
    return item.apertura + item.actividades.reduce((s,act) => {
      const {a,b}=diasActividad(act);
      return s+act.peso*proporcion(d-a+1,b-a+1);
    },0);
  }
  function programa(planOriginal) {
    const factor=apertura/planOriginal[diaCorte-1];
    const plan=[0,...planOriginal.slice(0,diaCorte).map(x=>x*factor)];
    plan[diaCorte]=apertura;
    for(let d=diaCorte+1;d<plazo;d++){
      plan[d]=100*partidas.reduce((s,p)=>s+p.monto*planPartida(p,d),0)/totalObra;
    }
    plan[plazo]=100;
    return plan;
  }

  function controlRows(anteriores) {
    const porId=new Map(anteriores.map(p=>[p.n,p]));
    return partidas.map(item=>{
      const antes=porId.get(item.hist);
      const alcance=item.alcance+' · Cantidad contractual V04 '+item.cantidad.toLocaleString('es-VE')+' '+item.unidad+'.';
      return {...antes,n:Number(item.cod),cod:item.cod,m:item.monto,t:item.nombre,alc:alcance};
    });
  }

  function hastaFecha(reportes,hasta) {
    return reportes.filter(r=>r.f<=hasta).slice().sort((a,b)=>a.f.localeCompare(b.f));
  }
  function mediciones(reportes,hasta,soloAntes=false) {
    const porEtapa=new Map();
    for(const r of hastaFecha(reportes,hasta)){
      if(r.f<=corte||(soloAntes&&r.f===hasta))continue;
      for(const a of (r.sb129?.mediciones||[])){
        const etapa=porCodigo.get(a.cod)?.actividades.find(x=>x.etapa===a.etapa);
        if(etapa&&Number.isFinite(a.q)&&a.q>=0&&a.q<=etapa.limite){
          porEtapa.set(clave(a.cod,a.etapa),{q:a.q,f:r.f});
        }
      }
    }
    return porEtapa;
  }
  function avancePartida(p, medidas) {
    const hecho=p.actividades.reduce((s,a)=>s+a.peso*proporcion(medidas.get(clave(p.cod,a.etapa))?.q||0,a.cantidad),0);
    return Math.min(100,100*(p.apertura+hecho));
  }
  function actual(reportes,hasta=hoy()) {
    if(hasta<corte){
      const progreso={};
      for(const r of hastaFecha(reportes,hasta)){
        for(const a of (r.av||[])){
          if(Number.isFinite(a.p))progreso[a.n]=Math.max(progreso[a.n]||0,a.p/100);
        }
      }
      return Object.fromEntries(partidas.map(p=>[p.cod,100*p.apertura*(p.anterior?proporcion(progreso[p.hist]||0,p.anterior):0)]));
    }
    const m=mediciones(reportes,hasta);
    return Object.fromEntries(partidas.map(p=>[p.cod,avancePartida(p,m)]));
  }
  function real(reportes,hasta=hoy()) {
    if(hasta===corte)return apertura;
    const porPartida=actual(reportes,hasta);
    const v=partidas.reduce((s,p)=>s+p.monto*porPartida[p.cod],0)/totalObra;
    return v>99.99999999?100:v;
  }
  function fechaReal(reportes,hasta=hoy()) {
    let ultimo=hasta>=corte?corte:null;
    for(const r of hastaFecha(reportes,hasta))if(!ultimo||r.f>ultimo)ultimo=r.f;
    return ultimo;
  }
  function fechasReales(reportes,hasta=hoy()) {
    const fechas=new Set(hastaFecha(reportes,hasta).map(r=>r.f));
    if(hasta>=corte)fechas.add(corte);
    return [...fechas].sort();
  }
  function informeEtapa(cod,etapa) {
    if(etapa==='fab')return 'Prefabricación del saldo';
    if(cod==='82')return 'Aislamiento autorizado';
    if(cod==='83')return 'Puesta en marcha';
    if(cod==='07')return 'Retiro y restitución';
    return 'Montaje o ejecución del saldo';
  }
  return {inicio,corte,fin,apertura,plazo,diaCorte,dia,fecha,hoy,totalObra,
    partidas,variacion:datosV04.variacion,frentes,porCodigo,clave,controlRows,ventana,planPartida,programa,mediciones,avancePartida,actual,real,fechaReal,fechasReales,informeEtapa};
})();

