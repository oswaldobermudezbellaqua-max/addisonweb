(() => {
  'use strict';
  const M=window.HCTG, P=window.HCTG_PLAN, G=window.HCTG_GESTION, C=window.HCTG_CURVA, R=window.HCTG_REPORTES;
  const {puedeCargar}=window.HCTG_ACCESO;
  const {datos,info,porId}=M;
  const el=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const multi=s=>esc(s).replace(/\n/g,'<br>');
  const fmt=(n,decimales=3)=>n==null?'—':new Intl.NumberFormat('es-VE',{maximumFractionDigits:decimales}).format(n);
  const pct=n=>n==null?'—':fmt(n*100,2)+' %';
  const pp=n=>n==null?'—':(n>0?'+':'')+fmt(n*100,2)+' pp';
  const fechaFmt=(f,larga=false)=>new Intl.DateTimeFormat('es-VE',larga?{dateStyle:'medium',timeZone:'UTC'}:{day:'2-digit',month:'2-digit',timeZone:'UTC'}).format(new Date(f+'T12:00:00Z'));
  const qFmt=(p,q,decimales=3)=>fmt(q,decimales)+' '+esc(p.unidad);
  const key=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
  const textoEstado=r=>M.estados[r?.estado||'pendiente'];
  const etiquetaEstado=r=>'<span class="estado '+(r?.estado||'pendiente')+'">'+textoEstado(r)+'</span>';
  const deltaClass=n=>n==null?'':n<0?'negativo':n>0?'positivo':'';
  const titulos={resumen:'Resumen de obra','plan-diario':'Plan diario',cronograma:'Cronograma de ejecución','gantt-curva':'Diagrama Gantt y Curva S',guia:'Guía de uso',partidas:'Partidas de obra',diario:'Diario de obra',gestion:'Procura y gastos',reportes:'Reportes de avance'};
  let loteFotos=null,datosCurvaJornada=null,datosCurvaInforme=null,datosCurvaPeriodo=null;
  let cargaFotosReporte=null,codigoReporte='',hayParteReporte=false,exportandoPdf=false;
  let periodo={desde:info.inicio,hasta:info.finControl};
  let hoyEquipo=M.hoy();
  let vista='resumen',fecha=M.hoy(),registros=[],listaLimite=35,imagen=0,edicion=null,sucio=false,guardarEnCurso=false,toastTimer;
  if(fecha<info.inicio)fecha=info.corte;
  const vigente=()=>registros.find(r=>r.fecha===fecha);
  const hoyValido=()=>fecha>=info.inicio&&fecha<=M.hoy();
  const partidaActual=()=>porId.get(el('medicion-partida').value);
  const diasPlan=M.diasEntre(info.inicio,info.finControl)+1;
  const clavePrecios='addison-hctg-precios-ajuste03';
  const aCentavos=usd=>Math.round((usd+Number.EPSILON*Math.abs(usd))*100);
  const monto=centavos=>'USD '+new Intl.NumberFormat('es-VE',{minimumFractionDigits:2,maximumFractionDigits:2}).format(centavos/100);
  let precios=null;
  try{
    const guardados=localStorage.getItem(clavePrecios);
    if(guardados)precios=normalizarPrecios(JSON.parse(guardados));
  }catch{}
  const capOptions=datos.capitulos.map(c=>'<option value="'+c.id+'">'+c.id+' · '+esc(c.nombre)+'</option>').join('');
  function reflejarSeleccion(id){
    const select=el(id);
    select.previousElementSibling.textContent=select.selectedOptions[0]?.textContent||'Selecciona la partida';
  }
  for(const id of ['buscar-cap','medicion-cap']){
    el(id).insertAdjacentHTML('beforeend',capOptions);
    reflejarSeleccion(id);
  }
  el('fecha').value=fecha;
  for(const id of ['periodo-desde','periodo-hasta'])el(id).min=info.inicio;
  el('periodo-desde').value=periodo.desde;
  el('periodo-hasta').value=periodo.hasta;
  el('fecha-pc').textContent='Hoy según tu equipo · '+fechaFmt(hoyEquipo,true);
  el('diario-lectura').hidden=puedeCargar;
  for(const id of ['parte-estado','parte-nota','parte-incidencias'])el(id).disabled=!puedeCargar;
  el('respaldo-subir').hidden=!puedeCargar;

  function aviso(msg,error=false){
    clearTimeout(toastTimer);
    const box=el('mensaje');
    box.textContent=msg;
    box.classList.toggle('error',error);
    box.hidden=false;
    toastTimer=setTimeout(()=>box.hidden=true,error?7000:4300);
  }
  function hero(){
    const v=datos.vistas[imagen];
    el('hero').style.backgroundImage='url("'+v.src+'")';
    el('hero-caption').textContent='Visualización de diseño · '+v.titulo;
  }
  function activar(){
    const destino=location.hash.slice(1);
    vista=Object.hasOwn(titulos,destino)?destino:'resumen';
    for(const s of document.querySelectorAll('.vista'))s.hidden=s.id!==vista;
    for(const a of document.querySelectorAll('[data-view]')){
      if(a.dataset.view===vista)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
    el('vista-titulo').textContent=titulos[vista];
    el('control-fecha-corte').hidden=vista==='gantt-curva'||vista==='guia';
    render();
  }
  function ir(destino){
    if(location.hash==='#'+destino)activar();
    else location.hash=destino;
  }
  function kpi(t,v,hint,cls=''){
    return '<div class="kpi"><h3>'+esc(t)+'</h3><strong class="'+cls+'">'+esc(v)+'</strong><small>'+esc(hint)+'</small></div>';
  }
  function capituloAl(cap,estado){
    let plan=0,real=0;
    for(const p of datos.partidas.filter(p=>p.cap===cap.id)){
      plan+=M.credito(p,M.planCantidad(p,fecha));
      real+=M.credito(p,estado.cantidades.get(p.id)||0);
    }
    return {plan:plan/cap.peso,real:estado.partes?real/cap.peso:null};
  }
  function resumen(){
    const estado=M.estadoAl(registros,fecha), plan=M.planFecha(fecha), brecha=estado.real==null?null:estado.real-plan;
    el('kpis').innerHTML=[
      kpi('Plan de control',pct(plan),'Línea base +20 días'),
      kpi('Avance real',estado.real==null?'Pendiente':pct(estado.real),estado.partes+' partes validados al corte'),
      kpi('Desviación',pp(brecha),'Real frente al plan acumulado',deltaClass(brecha)),
      kpi('Cierre de control',fechaFmt(info.finControl,true),'Estimación '+fechaFmt(info.finEstimado,true))
    ].join('');
    const d=M.calendario.get(fecha);
    el('prioridad').textContent=d?.programado||'No hay actividades programadas para este día.';
    const frentes=P.seguimiento(registros,fecha).tareas.filter(t=>t.programada);
    el('frentes').innerHTML=frentes.slice(0,3).map(({paquete:p,estado})=>'<div class="frente"><b>'+p.id+'</b>'+esc(p.nombre)+'<small>'+pillPlan(estado)+'</small></div>').join('')+
      (frentes.length>3?'<p class="nota" style="margin-top:8px">'+(frentes.length-3)+' actividades adicionales en el cronograma.</p>':'');
    el('capitulos-lista').innerHTML=datos.capitulos.map(c=>{
      const r=capituloAl(c,estado);
      return '<tr><td><b class="id">'+c.id+'</b> · '+esc(c.nombre)+'</td><td class="numero">'+pct(c.peso)+'</td><td class="numero">'+pct(r.plan)+'</td><td class="numero">'+pct(r.real)+'</td><td class="numero '+deltaClass(r.real==null?null:r.real-r.plan)+'">'+pp(r.real==null?null:r.real-r.plan)+'</td></tr>';
    }).join('');
    el('curva-nota').textContent=estado.partes?'El avance real se traza hasta la última jornada validada.':'El real aparecerá al validar el primer parte de obra.';
    dibujar();
  }
  const estadosPlan={hecha:'Hecha',parcial:'Parcial',pendiente:'Pendiente',reportada:'Reportada fuera del plan'};
  const pillPlan=(estado,etiqueta=estadosPlan[estado])=>'<span class="agenda-estado '+estado+'">'+esc(etiqueta)+'</span>';
  const conteoPlan=s=>s.hechas+' hechas · '+s.parciales+' parciales · '+s.pendientes+' pendientes';
  function leyendaPendiente(s){
    if(!s.parte)return 'Sin parte de obra';
    if(s.parte.estado==='borrador')return 'Borrador sin validar';
    if(s.parte.estado==='sin-produccion')return 'Sin producción declarada';
    return 'Sin ejecución registrada para esta tarea';
  }
  function mostrarPlan(){
    const s=P.seguimiento(registros,fecha);
    el('plan-fecha').textContent=(fecha===hoyEquipo?'Hoy · ':'Fecha consultada · ')+fechaFmt(fecha,true);
    el('plan-hoy').disabled=fecha===hoyEquipo||hoyEquipo<info.inicio;
    el('plan-indicadores').innerHTML=[
      kpi('Programadas',String(s.previstas),'Tareas del plan para este día'),
      kpi('Hechas',String(s.hechas),'Metas diarias acreditadas'),
      kpi('Por completar',String(s.pendientes+s.parciales),s.parciales+' parciales · '+s.pendientes+' pendientes'),
      kpi('Disponibles',String(s.disponibilidad.length),'Frentes con prelaciones cumplidas')
    ].join('');
    el('plan-prioridad').innerHTML=s.dia?.programado?'<div><strong>Prioridad del programa</strong><p>'+esc(s.dia.programado)+'</p></div>'+
      pillPlan(s.prioridadConfirmada?'hecha':'pendiente',s.prioridadConfirmada?'Confirmada':'Por confirmar'):
      '<p class="nota">No hay una prioridad del programa para esta fecha.</p>';
    el('plan-tareas').innerHTML=s.tareas.map(t=>{
      const p=t.paquete;
      const bloqueos=t.bloqueos.map(b=>b.id+' · '+(b.tipo==='CC'?'inicio':'cierre')+' de '+b.nombre);
      const nota=t.estado==='pendiente'?leyendaPendiente(s):t.estado==='parcial'?'Se reportó avance y queda metrado programado para esa jornada.':
        t.reportada?'Ejecución acreditada en el parte.':'Meta cubierta con avance validado de fechas anteriores.';
      const metrado=t.detalle.map(a=>'<li><b>'+esc(a.id)+'</b> · '+esc(a.nombre)+'<small>Plan del día '+qFmt(a,a.plan)+
        ' · Real del día '+qFmt(a,a.real)+'</small></li>').join('');
      return '<details class="agenda-item"><summary><span><b class="id">'+esc(p.id)+'</b> · '+esc(p.nombre)+'</span>'+pillPlan(t.estado)+'</summary>'+
        '<div><p class="nota">'+esc(nota)+'</p>'+(bloqueos.length?'<p class="agenda-bloqueo">Prelaciones por verificar · '+esc(bloqueos.join('; '))+'</p>':
        '<p class="nota">Prelaciones cumplidas al corte.</p>')+'<p class="nota">Liberación · '+esc(p.liberacion)+'</p>'+
        (metrado?'<ul class="agenda-metrado">'+metrado+'</ul>':p.hito?'':'<p class="nota">Trabajo dentro de la ventana del paquete, sin metrado previsto para esta fecha.</p>')+'</div></details>';
    }).join('')||'<p class="jornada-vacia">No hay tareas con metrado previsto ni ejecución validada para esta fecha.</p>';
    el('plan-disponibles').innerHTML=s.disponibilidad.map(t=>{
      const p=t.paquete;
      const ventana=p.inicio>fecha?'Inicio previsto '+fechaFmt(p.inicio)+' · posible adelanto':p.fin<fecha?'Fuera de la ventana prevista':'Dentro de la ventana prevista';
      return '<div class="agenda-item lista"><div class="agenda-fila"><b>'+esc(p.id)+' · '+esc(p.nombre)+'</b>'+
        pillPlan('disponible',t.iniciado?'Por continuar':'Disponible')+'</div>'+
        '<p class="nota">'+esc(ventana)+'</p><p class="nota">Liberación · '+esc(p.liberacion)+'</p></div>';
    }).join('')||'<p class="jornada-vacia">Todavía no hay frentes liberados por los partes validados.</p>';
    G.pendientes(fecha);
    const dias=P.jornadasPrevias(hoyEquipo);
    el('plan-retro-rango').textContent=dias.length?fechaFmt(dias[0],true)+' al '+fechaFmt(dias.at(-1),true)+' · según la fecha de tu equipo':'Aún no hay jornadas anteriores desde el inicio del proyecto.';
    const filas=dias.map(f=>{
      const d=P.seguimiento(registros,f);
      const parte=d.parte?etiquetaEstado(d.parte):pillPlan('pendiente','Sin parte');
      const abrir=puedeCargar?(d.parte?'Abrir parte':'Registrar parte'):'Consultar parte';
      return '<tr><td><b>'+fechaFmt(f,true)+'</b></td><td>'+esc(d.dia?.programado||'Sin actividades previstas')+
        '<br><small>'+esc(conteoPlan(d))+'</small></td><td>'+parte+'</td><td><div class="agenda-acciones">'+
        '<button class="boton secundario" type="button" data-plan-ver="'+f+'">Ver plan</button>'+
        '<button class="boton primario" type="button" data-plan-parte="'+f+'">'+abrir+'</button></div></td></tr>';
    }).join('');
    el('plan-retro').innerHTML=filas?'<div class="scroll"><table class="tabla"><thead><tr><th>Jornada</th><th>Plan y estado de tareas</th><th>Parte</th><th>Acción</th></tr></thead><tbody>'+filas+'</tbody></table></div>':'';
  }
  function refrescarFechaEquipo(){
    const actual=M.hoy();
    if(actual===hoyEquipo)return;
    const anterior=hoyEquipo;
    hoyEquipo=actual;
    el('fecha-pc').textContent='Hoy según tu equipo · '+fechaFmt(hoyEquipo,true);
    if(fecha===anterior&&actual>=info.inicio&&!sucio&&!guardarEnCurso&&loteFotos!==edicion)cambiarFecha(actual);
    else if(vista==='plan-diario')mostrarPlan();
  }
  function dibujar(){
    if(vista!=='resumen')return;
    const canvas=el('curva'), ancho=canvas.clientWidth, alto=canvas.clientHeight;
    if(!ancho||!alto)return;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=ancho*dpr;canvas.height=alto*dpr;
    const ctx=canvas.getContext('2d');
    ctx.scale(dpr,dpr);
    const pad={i:45,d:12,t:12,b:28};
    const x=d=>pad.i+(ancho-pad.i-pad.d)*Math.max(0,Math.min(1,M.diasEntre(M.sumarDias(info.inicio,-1),d)/diasPlan));
    const y=v=>pad.t+(1-v)*(alto-pad.t-pad.b);
    ctx.strokeStyle='#e2e9ef';ctx.fillStyle='#536d81';ctx.font='12px "Segoe UI", Arial';
    ctx.textAlign='right';ctx.textBaseline='middle';ctx.lineWidth=1;
    for(const v of [0,.25,.5,.75,1]){
      ctx.beginPath();ctx.moveTo(pad.i,y(v));ctx.lineTo(ancho-pad.d,y(v));ctx.stroke();ctx.fillText(Math.round(v*100)+' %',pad.i-7,y(v));
    }
    ctx.textAlign='center';
    for(const f of ['2026-11-30','2027-01-01','2027-02-01','2027-03-01','2027-04-01','2027-05-01']){
      ctx.fillText(fechaFmt(f),Math.max(pad.i,Math.min(ancho-20,x(f))),alto-10);
    }
    function trazo(puntos,color,dash=[]){
      if(!puntos.length)return;
      ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2.5;ctx.setLineDash(dash);ctx.beginPath();
      puntos.forEach(([f,v],i)=>i?ctx.lineTo(x(f),y(v)):ctx.moveTo(x(f),y(v)));ctx.stroke();ctx.setLineDash([]);
      if(puntos.length<=153){const [f,v]=puntos.at(-1);ctx.beginPath();ctx.arc(x(f),y(v),4,0,Math.PI*2);ctx.fill();}
    }
    const inicial=[M.sumarDias(info.inicio,-1),0];
    if(el('ver-estimacion').checked)trazo([inicial,...datos.dias.map(d=>[d.fecha,d.estimado])],'#9a7036',[6,4]);
    trazo([inicial,...datos.dias.map(d=>[d.fecha,d.plan])],'#1a5890');
    const real=registros.filter(r=>M.cuenta(r)&&r.fecha<=fecha).map(r=>[r.fecha,M.estadoAl(registros,r.fecha).real]);
    trazo(real,'#087d73');
    ctx.strokeStyle='#ad4c40';ctx.lineWidth=1;ctx.setLineDash([3,3]);
    ctx.beginPath();ctx.moveTo(x(fecha),pad.t);ctx.lineTo(x(fecha),alto-pad.b);ctx.stroke();ctx.setLineDash([]);
  }
  function dibujarGantt(contenedor,paquetes,{desde,hasta},corte=null){
    if(!paquetes.length){
      contenedor.innerHTML='<p class="jornada-vacia">Sin paquetes ni hitos programados en estas fechas.</p>';
      return;
    }
    const dias=M.diasEntre(desde,hasta)+1;
    const pos=d=>100*Math.max(0,Math.min(dias,M.diasEntre(desde,d)))/dias;
    const centro=d=>pos(d)+50/dias;
    const marcas=C.fechasEje(desde,hasta,7);
    const eje=marcas.map(d=>'<span class="gantt-fecha" style="left:clamp(16px,'+centro(d)+'%,calc(100% - 16px))">'+fechaFmt(d)+'</span>').join('');
    const regla=marcas.slice(1,-1).map(d=>'<span class="gantt-rejilla" style="left:'+centro(d)+'%" aria-hidden="true"></span>').join('');
    const marcaCorte=corte&&corte>=desde&&corte<=hasta?
      '<span class="gantt-corte" style="left:'+centro(corte)+'%" aria-hidden="true"></span>':'';
    const filas=paquetes.map(p=>{
      const inicio=pos(p.inicio), fin=pos(M.sumarDias(p.fin,1));
      const posicion=p.hito?'left:'+centro(p.inicio)+'%':'left:'+inicio+'%;width:'+(fin-inicio)+'%';
      return '<div class="gantt-renglon" data-paquete="'+esc(p.id)+'"><div class="gantt-fila"><details><summary><b class="id">'+esc(p.id)+'</b> · '+esc(p.nombre)+'</summary>'+
        '<small>'+fechaFmt(p.inicio,true)+' al '+fechaFmt(p.fin,true)+' · '+esc(p.responsable)+'</small>'+
        '<small><b>Prelaciones</b> '+esc(p.pre||'Inicio')+'<br><b>Liberación</b> '+esc(p.liberacion)+'</small>'+
        '</details></div><div class="gantt-fila"><div class="gantt-track" title="'+esc(p.nombre)+' · '+fechaFmt(p.inicio,true)+' – '+fechaFmt(p.fin,true)+'">'+
        regla+'<span class="gantt-barra '+(p.hito?'gantt-hito':'')+'" style="'+posicion+'"></span>'+marcaCorte+'</div></div></div>';
    }).join('');
    contenedor.innerHTML='<div class="gantt-grid"><div class="gantt-renglon gantt-cabecera"><div class="gantt-tit">Paquete o hito</div>'+
      '<div class="gantt-eje" aria-label="Fechas del cronograma">'+eje+'</div></div>'+filas+'</div>';
  }

  function dibujarCurvaPeriodo(){
    if(vista==='gantt-curva'&&datosCurvaPeriodo)C.dibujar(el('curva-periodo'),datosCurvaPeriodo,{rango:periodo});
  }
  function mostrarPeriodo(){
    const {desde,hasta}=periodo;
    const hoy=M.hoy(),limite=hoy>info.finControl?hoy:info.finControl;
    for(const id of ['periodo-desde','periodo-hasta'])el(id).max=limite;
    el('periodo-activo').textContent=fechaFmt(desde,true)+' al '+fechaFmt(hasta,true)+' · '+(desde===hasta?'1 día calendario':(M.diasEntre(desde,hasta)+1)+' días calendario');
    const corte=datosCurvaPeriodo=C.preparar(registros,hasta);
    const ultimo=corte.real.at(-1)?.[0];
    const partes=corte.real.filter(([f])=>f>=desde).length;
    const diferencia=corte.validado===null?null:corte.validado-corte.plan;
    el('periodo-kpis').innerHTML=miniIndicador('Plan +20 al cierre',C.porcentaje(corte.plan))+
      miniIndicador('Real acumulado al cierre',C.porcentaje(corte.validado))+
      miniIndicador('Brecha al cierre',C.brecha(diferencia),deltaClass(diferencia));
    el('periodo-real-nota').textContent=partes
      ? (partes===1?'Un parte confirmado en el lapso.':'Partes confirmados en el lapso: '+partes+'.')+' Último real al '+fechaFmt(ultimo,true)+'.'
      : 'Sin partes confirmados en el lapso.'+(ultimo?' El real acumulado corresponde al '+fechaFmt(ultimo,true)+'.':' La serie real comienza con el primer parte validado.');
    dibujarCurvaPeriodo();
    const paquetes=datos.programa.filter(p=>p.inicio<=hasta&&p.fin>=desde);
    el('periodo-gantt-nota').textContent=paquetes.length
      ? 'Las barras muestran las ventanas de trabajo y los rombos marcan los hitos. Abre un renglón para ver sus prelaciones.'
      : 'Selecciona otras fechas para consultar las actividades del programa maestro.';
    el('periodo-gantt-total').textContent=paquetes.length===1?'1 paquete o hito':paquetes.length+' paquetes e hitos';
    dibujarGantt(el('gantt-periodo'),paquetes,periodo);
  }
  function aplicarPeriodo(desde,hasta){
    const error=el('periodo-error'), inicio=el('periodo-desde'), fin=el('periodo-hasta');
    let mensaje='';
    if(!M.fechaValida(desde)||!M.fechaValida(hasta))mensaje='Completa ambas fechas.';
    else if(desde<info.inicio||hasta>fin.max)mensaje='Elige fechas entre '+fechaFmt(info.inicio,true)+' y '+fechaFmt(fin.max,true)+'.';
    else if(desde>hasta)mensaje='La fecha Hasta debe ser igual o posterior a Desde.';
    error.textContent=mensaje;error.hidden=!mensaje;
    for(const input of [inicio,fin]){
      if(mensaje)input.setAttribute('aria-invalid','true');
      else input.removeAttribute('aria-invalid');
    }
    if(mensaje)return;
    periodo={desde,hasta};
    inicio.value=desde;fin.value=hasta;
    mostrarPeriodo();
  }

  function cronograma(){
    const f=el('gantt-filtro').value;
    const r=datos.programa.filter(p=>!f||(f==='hitos'?p.hito:p.inicio<=fecha&&p.fin>=fecha));
    el('plan-kpis').innerHTML=[
      kpi('Inicio programado',fechaFmt(info.inicio,true),'Plan maestro'),
      kpi('Estimación operativa',fechaFmt(info.finEstimado,true),'133 días calendario'),
      kpi('Línea base de control',fechaFmt(info.finControl,true),'153 días calendario'),
      kpi('Calendario de control','149 jornadas','4 pausas programadas')
    ].join('');
    el('gantt-total').textContent=r.length+' de '+datos.programa.length+' paquetes e hitos · Abre un renglón para ver sus prelaciones.';
    dibujarGantt(el('gantt'),r,{desde:info.inicio,hasta:info.finControl},fecha);
    el('restricciones-lista').innerHTML=datos.restricciones.map(r=>'<tr><td><b class="id">'+r.id+'</b> · '+esc(r.nombre)+'</td><td>'+fechaFmt(r.fecha,true)+'</td><td>'+esc(r.responsable)+'</td><td>'+esc(r.cierre)+'</td></tr>').join('');
  }
  function buscarPartidas(q,cap){
    const filtro=key(q.trim());
    return datos.partidas.filter(p=>(!cap||p.cap===cap)&&(!filtro||key(p.id+' '+p.codigo+' '+p.nombre+' '+p.paquete).includes(filtro)));
  }
  function normalizarPrecios(doc){
    if(doc?.proyecto!=='HCTG-F1-AJUSTE03'||doc.moneda!=='USD'||!Array.isArray(doc.partidas)||doc.partidas.length!==datos.partidas.length)
      throw Error('Selecciona el archivo de precios del Ajuste 03 del Hospital.');
    const unitarios=new Map();
    let subtotal=0;
    for(const fila of doc.partidas){
      const p=porId.get(fila?.id);
      if(!p||p.qty!==fila.base||unitarios.has(p.id)||!Number.isFinite(fila.pu)||fila.pu<0||
        !Number.isSafeInteger(fila.importeCentavos)||fila.importeCentavos<0||
        Math.abs(aCentavos(p.qty*fila.pu)-fila.importeCentavos)>1)
        throw Error('Los precios no coinciden con las cantidades del Ajuste 03.');
      unitarios.set(p.id,fila.pu);
      subtotal+=fila.importeCentavos;
    }
    if(!subtotal||!Number.isSafeInteger(subtotal))throw Error('El subtotal del Ajuste 03 no es válido.');
    return {unitarios,prevision:Math.round(subtotal/10)};
  }

  function variacionAl(estado){
    const excedidas=datos.partidas.flatMap(p=>{
      const {total,excedente}=M.variacion(p,estado.cantidades.get(p.id)||0);
      return excedente>0?[{p,total,excedente}]:[];
    });
    const total=precios?excedidas.reduce((sum,{p,excedente})=>sum+aCentavos(excedente*precios.unitarios.get(p.id)),0):null;
    const saldo=precios?precios.prevision-total:null;
    el('variacion-totales').innerHTML=miniIndicador('Previsión 13.01 · 10 %',precios?monto(precios.prevision):'Pendiente de precios')+
      miniIndicador('Variación acumulada',precios?monto(total):'Pendiente de precios')+
      miniIndicador('Saldo de la previsión',precios?monto(saldo):'Pendiente de precios',deltaClass(saldo));
    el('variacion-precios').textContent=precios
      ? 'Excedente acumulado × precio unitario del Ajuste 03, sin IVA. Los precios se guardan en este navegador.'
      : 'Los excedentes se calculan en su unidad original. Importa los precios del Ajuste 03 para ver los importes.';
    el('variacion-lista').innerHTML=excedidas.length?
      '<div class="scroll"><table class="tabla"><thead><tr><th>Partida</th><th>Cantidad base</th><th>Ejecutado acumulado</th><th>Excedente</th>'+
      (precios?'<th>Importe sin IVA</th>':'')+'</tr></thead><tbody>'+
      excedidas.map(({p,total,excedente})=>'<tr><td><b>'+p.id+'</b> · '+esc(p.nombre)+'</td><td class="numero">'+qFmt(p,p.qty)+'</td>'+
        '<td class="numero">'+qFmt(p,total,9)+'</td><td class="numero">'+qFmt(p,excedente,9)+'</td>'+
        (precios?'<td class="numero">'+monto(aCentavos(excedente*precios.unitarios.get(p.id)))+'</td>':'')+'</tr>').join('')+
      '</tbody></table></div>':'<p class="jornada-vacia">Sin excedentes validados a la fecha de corte.</p>';
  }

  function estadoEjecucion(p,total,evento){
    const cerrada=evento?.estado==='cerrada';
    const excedente=M.variacion(p,total).excedente;
    const baseAlcanzada=total>=p.qty-1e-8;
    const texto=cerrada?'Cerrada el '+fechaFmt(evento.fecha,true):
      evento?'Abierta · reabierta el '+fechaFmt(evento.fecha,true):total>0?'Abierta · en ejecución':'Abierta';
    const metrado=excedente>0?'Cantidad contratada superada':
      baseAlcanzada?'Cantidad contratada alcanzada':total>0?'Metrado registrado':'';
    const detalle=metrado?metrado+' · '+pct(total/p.qty)+' sobre la base':'';
    return {cerrada,baseAlcanzada,texto,detalle};
  }
  function estadoEditado(id,previo){
    const cambio=edicion.estadosPartida?.find(c=>c.id===id);
    return cambio?{estado:cambio.estado,fecha}:previo.estadosPartida.get(id);
  }
  function cambioSinValidar(id){
    const parte=vigente();
    const guardado=parte?.estado==='validado'?parte.estadosPartida?.find(c=>c.id===id):null;
    return edicion.estadosPartida?.find(c=>c.id===id)?.estado!==guardado?.estado;
  }
  function mostrarCierre(prefijo,p,total,evento,pendiente=false){
    const estado=estadoEjecucion(p,total,evento);
    const boton=el(prefijo+'-cambiar-estado');
    el(prefijo+'-estado-partida').textContent=estado.texto;
    el(prefijo+'-cierre-nota').textContent=[
      estado.detalle,
      pendiente?'Cambio de estado pendiente de validar en el parte.':
        !estado.cerrada&&estado.baseAlcanzada?'Confirma el cierre cuando termine la ejecución.':''
    ].filter(Boolean).join(' · ');
    boton.textContent=estado.cerrada?'Reabrir partida':'Cerrar partida';
    boton.hidden=!puedeCargar||!hoyValido();
    boton.disabled=guardarEnCurso;
  }
  function cambiarEstadoPartida(p){
    if(!p||!puedeCargar||!hoyValido()||guardarEnCurso)return;
    const previo=M.estadoAl(registros,fecha,true);
    const anterior=previo.estadosPartida.get(p.id)?.estado||'abierta';
    const actual=estadoEditado(p.id,previo)?.estado||'abierta';
    const siguiente=actual==='cerrada'?'abierta':'cerrada';
    const guardado=vigente()?.estado==='validado'&&vigente().estadosPartida?.some(c=>c.id===p.id);
    const eventos=(edicion.estadosPartida||[]).filter(c=>c.id!==p.id);
    if(siguiente!==anterior||guardado)eventos.push({id:p.id,estado:siguiente});
    edicion.estadosPartida=eventos;
    sucio=true;
    contraste();
    aviso(cambioSinValidar(p.id)?'Cambio registrado en el parte. Guárdalo como Validado para aplicarlo.':'Cambio cancelado en el parte.');
  }

  function partidasView(){
    const list=buscarPartidas(el('buscar').value,el('buscar-cap').value);
    const estado=M.estadoAl(registros,fecha);
    el('partidas-total').textContent=Math.min(list.length,listaLimite)+' de '+list.length+' partidas';
    el('partidas-mas').hidden=list.length<=listaLimite;
    el('partidas-lista').innerHTML=list.slice(0,listaLimite).map(p=>{
      const q=estado.cantidades.get(p.id)||0;
      const ejecucion=estadoEjecucion(p,q,estado.estadosPartida.get(p.id));
      const estadoVisible=ejecucion.cerrada?ejecucion.texto:ejecucion.detalle?[ejecucion.texto,ejecucion.detalle].join(' · '):ejecucion.texto;
      return '<tr><td class="id">'+p.id+'<br><small>'+esc(p.codigo)+'</small></td><td><button type="button" class="partida-enlace" aria-haspopup="dialog" data-ver-partida="'+p.id+'">'+esc(p.nombre)+'</button><br><small>'+p.paquete+' · '+fechaFmt(p.inicio)+' al '+fechaFmt(p.fin)+'</small><small class="estado-partida-tabla'+(ejecucion.cerrada?' cerrada':'')+'">'+esc(estadoVisible)+'</small></td>'+
        '<td class="numero">'+qFmt(p,p.qty)+'</td><td class="numero">'+qFmt(p,M.planCantidad(p,fecha))+'</td><td class="numero">'+(estado.partes?qFmt(p,q):'—')+'</td>'+
        '<td><button type="button" class="boton secundario" data-partida="'+p.id+'">Medir</button></td></tr>';
    }).join('')||'<tr><td colspan="6">No hay partidas que coincidan.</td></tr>';
    variacionAl(estado);
  }
  function verPartida(id){
    const p=porId.get(id);
    if(!p)return;
    const estado=M.estadoAl(registros,fecha);
    el('ficha-partida-titulo').textContent='Partida '+p.id;
    el('ficha-partida-meta').textContent=p.codigo+' · '+p.paquete+' · '+fechaFmt(p.inicio)+' al '+fechaFmt(p.fin);
    el('ficha-partida-descripcion').textContent=p.nombre;
    el('ficha-partida-base').textContent=qFmt(p,p.qty);
    el('ficha-partida-plan').textContent=qFmt(p,M.planCantidad(p,fecha));
    el('ficha-partida-real').textContent=estado.partes?qFmt(p,estado.cantidades.get(id)||0):'Pendiente';
    const borrador=edicion?.fecha===fecha;
    const evento=borrador?estadoEditado(id,M.estadoAl(registros,fecha,true)):estado.estadosPartida.get(id);
    mostrarCierre('ficha',p,estado.cantidades.get(id)||0,evento,borrador&&cambioSinValidar(id));
    el('ficha-cambiar-estado').dataset.id=id;
    el('ficha-partida').showModal();
  }
  function vacia(){
    return {fecha,estado:'borrador',nota:'',incidencias:'',evidencia:'',mediciones:[],actualizado:''};
  }
  function abrirParte(){
    const existente=vigente();
    edicion=existente?structuredClone(existente):vacia();
    const parte=edicion;
    parte.fotos=existente?null:[];
    if(existente)M.leerFotos(parte.fecha).then(filas=>{
      if(edicion!==parte)return;
      parte.fotos=filas[0]?.fotos||[];
      if(vista==='diario')diario();
    }).catch(error=>{
      if(edicion!==parte)return;
      parte.errorFotos=error.message;
      if(vista==='diario')diario();
    });
    el('parte-estado').value=edicion.estado;
    el('parte-nota').value=edicion.nota;
    el('parte-incidencias').value=edicion.incidencias;
    el('medicion-cantidad').value='';
    sucio=false;
  }
  function opciones(preset=''){
    const anterior=preset||el('medicion-partida').value;
    const list=buscarPartidas(el('medicion-buscar').value,el('medicion-cap').value);
    el('medicion-partida').innerHTML='<option value="">Selecciona la partida</option>'+list.map(p=>'<option value="'+p.id+'">'+p.id+' · '+esc(p.nombre)+'</option>').join('');
    el('medicion-partida').value=list.some(p=>p.id===anterior)?anterior:'';
    reflejarSeleccion('medicion-cap');
    reflejarSeleccion('medicion-partida');
  }
  function cargarMedicion(){
    reflejarSeleccion('medicion-partida');
    const previa=edicion?.mediciones.find(m=>m.id===el('medicion-partida').value);
    el('medicion-cantidad').value=previa?.qty??'';
    contraste();
  }
  function contraste(){
    const p=partidaActual();
    const puedeMedir=puedeCargar&&!!p&&hoyValido();
    for(const id of ['medicion-anadir','medicion-cantidad'])el(id).disabled=!puedeMedir;
    if(!p){
      el('medicion-detalle').textContent='';
      el('medicion-cierre').hidden=true;
      el('medicion-unidad').textContent='';
      el('contraste-titulo').textContent='Selecciona una partida para ver sus cantidades.';
      el('contraste-lectura').replaceChildren();
      el('contraste-jornada').replaceChildren();
      return;
    }
    const previo=M.estadoAl(registros,fecha,true);
    const prev=previo.cantidades.get(p.id)||0;
    const entrada=el('medicion-cantidad');
    entrada.removeAttribute('max');
    if(p.metodo==='Hito'){
      const total=M.estadoAl(registros,'9999-12-31').cantidades.get(p.id)||0;
      const actual=vigente(), acreditado=actual&&M.cuenta(actual)?actual.mediciones.find(m=>m.id===p.id)?.qty||0:0;
      entrada.max=Math.max(0,Number((p.qty-(total-acreditado)).toFixed(9)));
    }
    const q=entrada.valueAsNumber;
    const preparado=edicion.mediciones.find(m=>m.id===p.id)?.qty||0;
    const sugerido=entrada.value===''?preparado:q;
    const valido=Number.isFinite(sugerido)&&sugerido>=0&&(entrada.max===''||sugerido<=Number(entrada.max)+1e-8);
    const previsto=M.planCantidad(p,fecha);
    const cambio=valido?M.variacion(p,prev,sugerido):null;
    el('medicion-cierre').hidden=false;
    mostrarCierre('medicion',p,cambio?.total??prev+preparado,estadoEditado(p.id,previo),cambioSinValidar(p.id));
    el('medicion-detalle').textContent=p.id+' · '+p.codigo+' · '+p.paquete+' · '+(p.metodo==='Hito'?'Medición por aceptación':'Medición por cantidad');
    el('medicion-unidad').textContent='('+p.unidad+')';
    el('contraste-titulo').textContent=p.id+' · '+p.nombre;
    const mini=(label,value,cls='')=>'<div class="mini '+cls+'"><span>'+label+'</span><b>'+value+'</b></div>';
    el('contraste-lectura').innerHTML='<div class="mini-kpis">'+
      mini('Cantidad contratada',qFmt(p,p.qty))+mini('Plan al corte',qFmt(p,previsto))+
      mini('Acumulado validado anterior',qFmt(p,prev))+mini('Ejecutado en la jornada',valido?qFmt(p,sugerido):'—')+
      mini('Nuevo acumulado',cambio?qFmt(p,cambio.total,9):'—','resalta')+
      mini('Avance sobre la base',cambio?pct(Math.min(1,cambio.total/p.qty)):'—')+'</div>';
    if(!cambio){
      el('contraste-jornada').textContent='Ingresa un metrado válido'+(entrada.max!==''?' dentro del saldo del hito.':'.');
      return;
    }
    const frentePlan=Math.min(p.qty,cambio.total)-previsto;
    el('contraste-jornada').innerHTML=
      '<p class="nota"><b class="'+deltaClass(frentePlan)+'">'+(frentePlan>=0?'+':'')+qFmt(p,frentePlan)+'</b> frente al plan de la partida.</p>'+
      (cambio.incremento>0?'<p class="nota"><b>Variación 13.01 de la jornada · '+qFmt(p,cambio.incremento,9)+'</b>. Se acumula al validar el parte.</p>':'');
  }
  function mediciones(){
    const list=edicion.mediciones;
    const anteriores=M.estadoAl(registros,fecha,true).cantidades;
    el('mediciones-draft').innerHTML=list.length?'<div class="scroll"><table class="tabla"><thead><tr><th>Partida</th><th>Cantidad de la jornada</th><th></th></tr></thead><tbody>'+
      list.map(m=>{
        const p=porId.get(m.id),{incremento}=M.variacion(p,anteriores.get(m.id)||0,m.qty);
        return '<tr><td><b class="id">'+m.id+'</b> · '+esc(p.nombre)+'</td><td>'+qFmt(p,m.qty,9)+
          (incremento>0?'<br><small>Variación 13.01 · '+qFmt(p,incremento,9)+'</small>':'')+
          '</td><td><button class="boton secundario" type="button" data-quitar="'+m.id+'">Quitar</button></td></tr>';
      }).join('')+
      '</tbody></table></div>':'<p class="jornada-vacia">Todavía no hay mediciones añadidas para esta jornada.</p>';
    for(const boton of el('mediciones-draft').querySelectorAll('[data-quitar]'))boton.disabled=!puedeCargar;
    curvaJornada();
  }
  function puedeAdjuntar(){
    return puedeCargar&&hoyValido()&&Array.isArray(edicion?.fotos)&&loteFotos!==edicion&&!guardarEnCurso;
  }
  function fotosVista(){
    const editables=puedeAdjuntar(), fotos=edicion.fotos;
    el('fotos-adjuntar').hidden=!puedeCargar;
    el('fotos-adjuntar').disabled=!editables||fotos.length>=M.maxFotos;
    el('fotos-estado').textContent=edicion.errorFotos||(loteFotos===edicion?'Preparando las fotos…':
      fotos===null?'Cargando registro fotográfico…':fotos.length+' de '+M.maxFotos+' fotos de la jornada');
    const partidasDia=new Set(edicion.mediciones.map(m=>m.id));
    el('fotos-lista').innerHTML=(fotos||[]).map((foto,i)=>{
      const codigos=[...new Set([...partidasDia,foto.partida].filter(Boolean))];
      const opciones='<option value="">General de la jornada</option>'+codigos.map(id=>
        '<option value="'+esc(id)+'"'+(foto.partida===id?' selected':'')+'>'+esc(id+' · '+porId.get(id).nombre)+'</option>').join('');
      const bloqueado=editables?'':' disabled';
      return '<article class="foto-parte" data-foto="'+esc(foto.id)+'"><img src="'+esc(foto.imagen)+'" alt="Foto '+(i+1)+' de la jornada"><div><b>Foto '+(i+1)+'</b>'+
        '<label class="control">Descripción<input data-pie maxlength="180" value="'+esc(foto.pie)+'" placeholder="Actividad o frente"'+bloqueado+'></label>'+
        '<label class="control">Partida vinculada<select data-foto-partida'+bloqueado+'>'+opciones+'</select></label>'+
        (puedeCargar?'<button class="boton secundario" type="button" data-retirar-foto'+bloqueado+'>Quitar foto</button>':'')+'</div></article>';
    }).join('');
  }
  async function prepararFoto(archivo){
    if(!archivo.size||archivo.size>25*1024*1024||(archivo.type&&!archivo.type.startsWith('image/')))
      throw Error('Selecciona una imagen de hasta 25 MB.');
    const url=URL.createObjectURL(archivo);
    try{
      const imagen=new Image();
      imagen.src=url;
      await imagen.decode();
      const canvas=document.createElement('canvas');
      const escala=Math.min(1,1600/Math.max(imagen.naturalWidth,imagen.naturalHeight));
      canvas.width=Math.max(1,Math.round(imagen.naturalWidth*escala));
      canvas.height=Math.max(1,Math.round(imagen.naturalHeight*escala));
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(imagen,0,0,canvas.width,canvas.height);
      for(const calidad of [.84,.72,.60,.48]){
        const datos=canvas.toDataURL('image/jpeg',calidad);
        if(datos.startsWith('data:image/jpeg;base64,')&&datos.length<=M.maxImagen)
          return {id:crypto.randomUUID(),imagen:datos,pie:'',partida:''};
      }
      throw Error('No se pudo preparar esta imagen.');
    }finally{URL.revokeObjectURL(url);}
  }
  function dibujarCurvasDiarioReporte(){
    if(vista==='diario'&&datosCurvaJornada)C.dibujar(el('curva-jornada'),datosCurvaJornada,{arranque:el('curva-jornada-alcance').value==='arranque'});
    if(vista==='reportes'&&datosCurvaInforme)C.dibujar(el('curva-informe'),datosCurvaInforme.corte,{rango:datosCurvaInforme.rango,puntos:true});
  }
  function miniIndicador(t,v,cls=''){
    return '<div class="mini '+cls+'"><span>'+t+'</span><b>'+v+'</b></div>';
  }
  function curvaJornada(){
    datosCurvaJornada=C.preparar(registros,fecha,edicion.mediciones);
    const corte=datosCurvaJornada;
    el('curva-jornada-fecha').textContent='Avance acumulado al '+fechaFmt(fecha,true);
    el('curva-jornada-kpis').innerHTML=miniIndicador('Plan +20 al corte',C.porcentaje(corte.plan))+
      miniIndicador('Real validado al corte',C.porcentaje(corte.validado))+
      miniIndicador('Real si validas el parte',C.porcentaje(corte.conParte),'resalta')+
      miniIndicador('Brecha si validas',C.brecha(corte.diferencia),deltaClass(corte.diferencia));
    const nota=corte.validado===null?'La curva real comenzará con el primer parte validado.':'La curva real se actualiza al validar un parte.';
    el('curva-jornada-nota').textContent=nota+(corte.noAcreditados?' Los hitos se acreditan cuando están completos.':'');
    dibujarCurvasDiarioReporte();
  }
  function seguimientoCampo(){
    const dia=M.calendario.get(fecha), editable=puedeCargar&&hoyValido()&&!guardarEnCurso;
    el('plan-campo-prioridad').textContent=dia?.programado||'Sin prioridad programada para esta jornada.';
    el('parte-programa').checked=!!edicion.programaCumplido;
    el('parte-programa').disabled=!editable||!dia?.programado;
    const tareas=M.tareasSinMetrado(fecha);
    el('tareas-campo').hidden=!tareas.length;
    el('parte-tareas').innerHTML=tareas.map(p=>{
      const elegida=(edicion.tareas||[]).includes(p.id);
      return '<label class="confirmacion-hito"><input type="checkbox" data-tarea="'+esc(p.id)+'"'+(elegida?' checked':'')+
        (editable?'':' disabled')+'> <b>'+esc(p.id)+' · '+esc(p.nombre)+'</b></label>';
    }).join('');
    const cerrados=new Set(registros.filter(r=>r.fecha!==fecha&&M.cuenta(r)).flatMap(r=>r.hitos||[]));
    el('parte-hitos').innerHTML=datos.programa.filter(p=>p.hito).map(p=>{
      const elegido=(edicion.hitos||[]).includes(p.id), cerrado=cerrados.has(p.id);
      return '<label class="confirmacion-hito"><input type="checkbox" data-hito="'+esc(p.id)+'"'+
        (elegido?' checked':'')+(!editable||cerrado?' disabled':'')+'> <span><b>'+esc(p.id)+' · '+esc(p.nombre)+
        '</b><small>'+(cerrado?'Validado en otra jornada · ':'Previsto '+fechaFmt(p.inicio)+' · ')+esc(p.liberacion)+'</small></span></label>';
    }).join('');
  }
  function diario(){
    if(!edicion||edicion.fecha!==fecha)abrirParte();
    el('diario-titulo').textContent='Medición · '+fechaFmt(fecha,true);
    const guardado=vigente();
    el('diario-estado').innerHTML=etiquetaEstado(guardado)+(hoyValido()?'':' · Elige una fecha de obra hasta hoy.');
    el('parte-guardar').disabled=!puedeAdjuntar();
    el('parte-generar').disabled=exportandoPdf||guardarEnCurso||
      (!puedeAdjuntar()&&!(guardado&&M.cuenta(guardado)));
    contraste();
    mediciones();
    seguimientoCampo();
    fotosVista();
  }
  async function fotosReporte(inicio,fin,enPeriodo,semanal){
    const caja=el('reporte-fotos'), boton=el('reporte-imprimir');
    boton.disabled=enPeriodo.length>0;
    if(!enPeriodo.length)return true;
    try{
      const filas=await M.leerFotos(inicio,fin);
      if(!caja.isConnected)return false;
      const fechas=new Set(enPeriodo.map(p=>p.fecha));
      const fotos=filas.filter(x=>fechas.has(x.fecha)).flatMap(x=>x.fotos.map((f,i)=>({...f,fecha:x.fecha,numero:i+1})));
      if(fotos.length){
        caja.innerHTML='<h2>Registro fotográfico</h2><div class="fotos-informe">'+fotos.map(f=>
          '<figure><img src="'+esc(f.imagen)+'" alt="Foto '+f.numero+' de obra"><figcaption><b>'+(semanal?'Registro de la semana':fechaFmt(f.fecha))+' · Foto '+f.numero+
          (f.partida?' · Partida '+esc(f.partida):'')+'</b>'+(f.pie?'<br>'+esc(f.pie):'')+'</figcaption></figure>').join('')+'</div>';
        caja.hidden=false;
      }
      boton.disabled=false;
      return true;
    }catch(error){
      if(caja.isConnected){caja.hidden=false;caja.textContent=error.message;aviso(error.message,true);}
      return false;
    }
  }
  function reporte(){
    const tipo=el('reporte-tipo');
    if(fecha<=R.fin)tipo.value='semanal';
    const semanal=tipo.value==='semanal';
    const rango=semanal?{inicio:R.inicio,fin:R.fin}:{inicio:fecha,fin:fecha};
    const estado=M.estadoAl(registros,rango.fin);
    const previo=M.estadoAl(registros,rango.inicio,true);
    const plan=M.planFecha(rango.fin);
    datosCurvaInforme=R.curva(registros,rango);
    const reconstruccion=semanal?R.reconstruir(registros):[];
    const periodo=registros.filter(r=>rango.inicio<=r.fecha&&r.fecha<=rango.fin);
    const enPeriodo=periodo.filter(M.cuenta);
    hayParteReporte=enPeriodo.length>0;
    el('reporte-descargar').disabled=!hayParteReporte||exportandoPdf;
    const estadoDoc=reconstruccion.length?'Cierre semanal validado':hayParteReporte?'Con partes validados':'Pendiente de validación';
    const detalle=semanal?'Del '+fechaFmt(rango.inicio)+' al '+fechaFmt(rango.fin,true):fechaFmt(fecha,true);
    const titulo=semanal?'REPORTE SEMANAL DE EJECUCIÓN':'REPORTE DIARIO DE OBRA';
    const codigo=codigoReporte='ADD-HCTG-'+(semanal?'RS':'RD')+'-'+rango.fin.replaceAll('-','');
    el('reporte-rango').textContent=detalle+' · '+estadoDoc;
    const avances=new Map();
    for(const r of enPeriodo)for(const m of r.mediciones){
      const a=avances.get(m.id)||{qty:0,evidencias:new Set()};
      a.qty+=m.qty;
      const evidencia=m.evidencia||r.evidencia;
      if(evidencia)a.evidencias.add(evidencia);
      avances.set(m.id,a);
    }
    const cambiosEstado=enPeriodo.flatMap(r=>(r.estadosPartida||[]).map(c=>({...c,fecha:r.fecha})));
    const ids=new Set([...avances.keys(),...cambiosEstado.map(c=>c.id)]);
    for(const [id,cantidad] of estado.cantidades){
      const ejecucion=estadoEjecucion(porId.get(id),cantidad,estado.estadosPartida.get(id));
      if(!ejecucion.cerrada&&ejecucion.baseAlcanzada)ids.add(id);
    }
    const conReferencias=[...avances.values()].some(a=>a.evidencias.size);
    const tablaAv=[...ids].sort().map(id=>{
      const a=avances.get(id), p=porId.get(id), acumulado=estado.cantidades.get(id)||0, programado=M.planCantidad(p,rango.fin);
      const ejecucion=estadoEjecucion(p,acumulado,estado.estadosPartida.get(id));
      const datosEstado='<small class="reporte-estado-partida"><b>'+esc(ejecucion.texto)+'</b><br>Cantidad contratada: '+qFmt(p,p.qty)+
        (ejecucion.detalle?'<br>'+esc(ejecucion.detalle):'')+'</small>';
      return '<tr><td><b>'+id+'</b> · '+esc(p.nombre)+datosEstado+'</td><td class="numero">'+(a?qFmt(p,a.qty):'—')+'</td>'+
          '<td class="numero">'+qFmt(p,acumulado)+'</td><td class="numero">'+qFmt(p,programado)+'</td>'+
          (conReferencias?'<td>'+esc(a?[...a.evidencias].join(' · ')||'—':'—')+'</td>':'')+'</tr>';
    }).join('');
    const variaciones=[...avances].map(([id,a])=>{
      const p=porId.get(id);
      const {incremento,excedente}=M.variacion(p,previo.cantidades.get(id)||0,a.qty);
      return incremento>0?'<tr><td><b>'+id+'</b> · '+esc(p.nombre)+'</td><td class="numero">'+qFmt(p,incremento,9)+
        '</td><td class="numero">'+qFmt(p,excedente,9)+'</td></tr>':'';
    }).join('');
    const cambiosReporte=cambiosEstado.map(c=>'<li>'+fechaFmt(c.fecha)+' · <b>'+esc(c.id)+' · '+
      (c.estado==='cerrada'?'Cierre confirmado':'Reapertura confirmada')+'</b> · '+esc(porId.get(c.id).nombre)+'</li>').join('');
    const dias=[];
    for(let f=rango.inicio;f<=rango.fin;f=M.sumarDias(f,1)){
      const r=periodo.find(x=>x.fecha===f), p=M.calendario.get(f);
      const registrado=r&&M.cuenta(r);
      const seguimiento=P.seguimiento(registros,f);
      const verificacion=p?.programado?'<br><small>'+(seguimiento.prioridadConfirmada?'Prioridad confirmada':'Prioridad por confirmar')+'</small>':'';
      dias.push('<tr><td>'+fechaFmt(f)+'</td><td>'+esc(p?.programado||'—')+verificacion+'</td><td>'+textoEstado(r)+'</td>'+
       '<td>'+(registrado?[r.nota,r.incidencias].filter(Boolean).map(multi).join('<br>')||'—':'—')+'</td></tr>');
    }
    const control=rango.inicio===rango.fin?P.seguimiento(registros,rango.fin):null;
    const renglones=control?.tareas.map(t=>'<tr><td><b>'+esc(t.paquete.id)+'</b> · '+esc(t.paquete.nombre)+'</td><td>'+esc(estadosPlan[t.estado])+'</td></tr>').join('')||'';
    const hitosReporte=enPeriodo.flatMap(r=>(r.hitos||[]).map(id=>'<li>'+fechaFmt(r.fecha)+' · '+esc(id)+' · '+esc(M.paquetes.get(id).nombre)+'</li>')).join('');
    const docK=(et,v)=>'<div><span>'+et+'</span><b>'+v+'</b></div>';
    const conReconstruccion=datosCurvaInforme.corte.reconstruidos.length>0;
    const tablaCronologica=reconstruccion.length?
      '<h2>Avance acumulado por jornada</h2><div class="scroll"><table class="tabla"><thead><tr><th>Fecha</th><th>Plan +20</th><th>Avance del día</th><th>Acumulado</th><th>Actividad de referencia</th></tr></thead><tbody>'+
        reconstruccion.map(p=>'<tr><td>'+fechaFmt(p.fecha)+'</td><td>'+C.porcentaje(p.plan)+'</td><td>'+C.porcentaje(p.dia)+
          (p.estimado?'<br><small>Estimado</small>':'<br><small>Asignado por diferencia</small>')+'</td><td>'+C.porcentaje(p.real)+
          (p.estimado?'<br><small>Estimado</small>':'<br><small>Cierre validado</small>')+'</td><td>'+esc(p.actividad)+'</td></tr>').join('')+
        '</tbody></table></div><h2>Actividades e incidencias de la semana</h2><p>'+
        [enPeriodo[0].nota,enPeriodo[0].incidencias].filter(Boolean).map(multi).join('<br><br>')+'</p>':
      '<h2>Trabajo previsto y estado del parte</h2><div class="scroll"><table class="tabla"><thead><tr><th>Fecha</th><th>Actividad prevista</th><th>Parte</th><th>Actividades e incidencias</th></tr></thead><tbody>'+dias.join('')+'</tbody></table></div>';
    el('reporte-vista').innerHTML='<div class="documento"><header class="doc-marca"><img src="hospital-hctg-addison.png" alt="ADDISON">'+
      '<div>SUMINISTROS ADDISON, C.A.<br><small>Ingeniería · Procura · Construcción · RIF J-40254910-5</small></div><small>'+codigo+' · REV. 00</small></header>'+
      '<div class="doc-cab"><h1>'+titulo+'</h1><p>UNIDAD DE IMAGENOLOGÍA HCTG · FASE 1</p><p>'+detalle+' · Cliente CVG</p></div>'+
      '<div class="doc-kpis">'+docK('PLAN +20 AL CORTE',pct(plan))+docK('AVANCE REAL',estado.real==null?'Pendiente':pct(estado.real))+
      docK('DESVIACIÓN',estado.real==null?'—':pp(estado.real-plan))+'</div>'+
      '<p><b>'+estadoDoc+'</b>'+
      (hayParteReporte?' · Avance del período '+pct(estado.real-(previo.real||0)):'')+'</p>'+
      '<section class="curva-documento"><h2>Curva S de avance físico al corte</h2><div class="leyenda leyenda-corte"><span class="serie-estimado">Ejecución estimada</span><span class="serie-plan">Línea base de control +20 días</span><span class="serie-real">Real validado</span>'+
      (conReconstruccion?'<span class="serie-reconstruida">Arranque reconstruido</span>':'')+'</div>'+
      '<canvas id="curva-informe" role="img" aria-label="Curva S de avance por jornada al corte"></canvas>'+
      (conReconstruccion?'<p class="nota">Los puntos de arranque se estimaron con los metrados del cierre semanal y las actividades visibles por fecha. El cierre del 06/12 usa el acumulado validado. Las partidas sin metrado diario verificable se acreditan al cierre.</p>':'')+
      '</section>'+tablaCronologica+
      '<h2>Mediciones validadas y estado de ejecución</h2>'+(tablaAv?'<div class="scroll"><table class="tabla"><thead><tr><th>Partida y estado</th><th>Ejecutado en período</th><th>Acumulado real</th><th>Plan al corte</th>'+(conReferencias?'<th>Referencia</th>':'')+'</tr></thead><tbody>'+tablaAv+'</tbody></table></div>':'<p>Pendiente de registrar mediciones validadas en el período.</p>')+
      (cambiosReporte?'<h2>Cierres y reaperturas del período</h2><ul>'+cambiosReporte+'</ul>':'')+
      (variaciones?'<h2>Metrado ejecutado sobre la cantidad contratada</h2><div class="scroll"><table class="tabla"><thead><tr><th>Partida</th><th>Excedente del período</th><th>Excedente acumulado</th></tr></thead><tbody>'+variaciones+'</tbody></table></div>':'')+
      (renglones?'<h2>Seguimiento de las tareas del día</h2><div class="scroll"><table class="tabla"><thead><tr><th>Actividad</th><th>Estado</th></tr></thead><tbody>'+renglones+'</tbody></table></div>':'')+
      (hitosReporte?'<h2>Hitos validados</h2><ul>'+hitosReporte+'</ul>':'')+
      '<section id="reporte-fotos" class="registro-reporte" hidden></section>'+
      '<div class="doc-pie">SUMINISTROS ADDISON, C.A. · HCTG · FASE 1<br>Fuente del plan y pesos físicos · ADD-HCTG-CTR-01 Rev00 · Ajuste 03</div></div>';
    dibujarCurvasDiarioReporte();
    cargaFotosReporte=fotosReporte(rango.inicio,rango.fin,enPeriodo,semanal);
    el('partes-lista').innerHTML=registros.length?'<div class="scroll"><table class="tabla"><thead><tr><th>Fecha</th><th>Estado</th><th>Partidas</th><th></th></tr></thead><tbody>'+
      registros.slice().reverse().map(r=>'<tr><td><b>'+fechaFmt(r.fecha,true)+'</b></td><td>'+etiquetaEstado(r)+'</td><td>'+r.mediciones.length+
        '</td><td><button class="boton secundario" type="button" data-abrir-parte="'+r.fecha+'">Abrir parte</button></td></tr>').join('')+
      '</tbody></table></div>':'<p class="jornada-vacia">Aún no hay partes guardados.</p>';
  }
  function render(){
    if(vista==='resumen')resumen();
    if(vista==='plan-diario')mostrarPlan();
    if(vista==='cronograma')cronograma();
    if(vista==='gantt-curva')mostrarPeriodo();
    if(vista==='partidas')partidasView();
    if(vista==='diario')diario();
    if(vista==='gestion')G.mostrar();
    if(vista==='reportes')reporte();
  }
  function cambiarFecha(f){
    if(!M.fechaValida(f)||f<info.inicio){el('fecha').value=fecha;aviso('Elige una fecha desde el inicio de la obra.',true);return false;}
    if(f!==fecha&&loteFotos===edicion){el('fecha').value=fecha;aviso('Espera a que se preparen las fotos.',true);return false;}
    if(f!==fecha&&sucio&&!confirm('Hay cambios sin guardar en esta jornada. ¿Cambiar de fecha?')){el('fecha').value=fecha;return false;}
    if(f!==fecha){
      fecha=f;el('fecha').value=f;abrirParte();opciones();
      el('reporte-tipo').value=f<=R.fin?'semanal':'diario';
    }
    render();
    return true;
  }

  addEventListener('hashchange',activar);
  addEventListener('resize',()=>{dibujar();dibujarCurvasDiarioReporte();dibujarCurvaPeriodo();});
  el('periodo-form').addEventListener('submit',e=>{
    e.preventDefault();
    aplicarPeriodo(el('periodo-desde').value,el('periodo-hasta').value);
  });
  el('periodo-completo').addEventListener('click',()=>{
    const hasta=registros.filter(M.cuenta).reduce((fin,r)=>r.fecha>fin?r.fecha:fin,info.finControl);
    aplicarPeriodo(info.inicio,hasta);
  });
  el('curva-jornada-alcance').addEventListener('change',dibujarCurvasDiarioReporte);
  addEventListener('focus',refrescarFechaEquipo);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refrescarFechaEquipo();});
  setInterval(refrescarFechaEquipo,30000);
  el('plan-hoy').addEventListener('click',()=>cambiarFecha(M.hoy()));
  el('plan-retro').addEventListener('click',e=>{
    const boton=e.target.closest('[data-plan-ver],[data-plan-parte]');
    if(!boton)return;
    const dia=boton.dataset.planVer||boton.dataset.planParte;
    if(!cambiarFecha(dia))return;
    if(boton.dataset.planParte)ir('diario');
    else el('plan-diario').scrollIntoView({block:'start',behavior:'smooth'});
  });
  el('fecha').addEventListener('change',e=>cambiarFecha(e.target.value));
  el('abrir-diario').addEventListener('click',()=>ir('diario'));
  el('hero-siguiente').addEventListener('click',()=>{imagen=(imagen+1)%datos.vistas.length;hero();});
  el('ver-estimacion').addEventListener('change',dibujar);
  el('gantt-filtro').addEventListener('change',cronograma);
  const filtrar=()=>{listaLimite=35;partidasView();};
  el('buscar').addEventListener('input',filtrar);
  el('buscar-cap').addEventListener('change',()=>{reflejarSeleccion('buscar-cap');filtrar();});
  el('partidas-mas').addEventListener('click',()=>{listaLimite+=35;partidasView();});
  el('variacion-cargar').addEventListener('click',()=>el('variacion-archivo').click());
  el('variacion-archivo').addEventListener('change',async e=>{
    const archivo=e.target.files[0];e.target.value='';
    if(!archivo)return;
    try{
      const doc=JSON.parse(await archivo.text());
      const verificados=normalizarPrecios(doc);
      localStorage.setItem(clavePrecios,JSON.stringify(doc));
      precios=verificados;
      variacionAl(M.estadoAl(registros,fecha));
      aviso('Precios unitarios importados en este navegador.');
    }catch(error){aviso(error.message,true);}
  });
  function abrirMedicion(id){
    if(el('medicion-partida').value!==id){
      el('medicion-buscar').value='';el('medicion-cap').value='';
      opciones(id);cargarMedicion();
    }
    ir('diario');
  }
  el('partidas-lista').addEventListener('click',e=>{
    const detalle=e.target.closest('[data-ver-partida]');
    if(detalle){verPartida(detalle.dataset.verPartida);return;}
    const id=e.target.closest('[data-partida]')?.dataset.partida;
    if(id)abrirMedicion(id);
  });
  el('ficha-cambiar-estado').addEventListener('click',e=>{
    const id=e.currentTarget.dataset.id;
    el('ficha-partida').close();
    abrirMedicion(id);
    cambiarEstadoPartida(porId.get(id));
  });
  el('medicion-cambiar-estado').addEventListener('click',()=>cambiarEstadoPartida(partidaActual()));
  for(const [id,event] of [['medicion-cap','change'],['medicion-buscar','input']]){
    el(id).addEventListener(event,()=>{opciones();cargarMedicion();});
  }
  el('medicion-partida').addEventListener('change',cargarMedicion);
  el('medicion-cantidad').addEventListener('input',contraste);
  el('medicion-form').addEventListener('submit',e=>{
    e.preventDefault();
    if(!puedeCargar)return;
    const p=partidaActual(), input=el('medicion-cantidad'), q=input.valueAsNumber;
    if(!p||!hoyValido()||!Number.isFinite(q)||q<=0||q>Number.MAX_SAFE_INTEGER||Number(q.toFixed(9))===0){
      aviso('Ingresa una cantidad positiva para la partida.',true);return;
    }
    if(input.max!==''&&q>Number(input.max)+1e-8){aviso('La cantidad supera el saldo del hito.',true);return;}
    const previa=edicion.mediciones.find(m=>m.id===p.id);
    const entrada={id:p.id,qty:q,evidencia:previa?.evidencia??''};
    edicion.mediciones=edicion.mediciones.filter(m=>m.id!==p.id).concat(entrada).sort((a,b)=>a.id.localeCompare(b.id));
    sucio=true;
    mediciones();contraste();fotosVista();
    aviso('Medición añadida al parte de la jornada.');
  });
  el('mediciones-draft').addEventListener('click',e=>{
    const id=e.target.closest('[data-quitar]')?.dataset.quitar;
    if(!puedeCargar||!id||!hoyValido())return;
    edicion.mediciones=edicion.mediciones.filter(x=>x.id!==id);
    sucio=true;
    if(el('medicion-partida').value===id)cargarMedicion();
    mediciones();contraste();fotosVista();
  });
  for(const id of ['parte-estado','parte-nota','parte-incidencias'])el(id).addEventListener('input',()=>sucio=true);
  el('parte-programa').addEventListener('change',e=>{edicion.programaCumplido=e.target.checked;sucio=true;});
  el('parte-tareas').addEventListener('change',e=>{
    const id=e.target.dataset.tarea;
    if(!id||!puedeCargar||!hoyValido()||guardarEnCurso)return;
    const seleccion=new Set(edicion.tareas||[]);
    if(e.target.checked)seleccion.add(id);else seleccion.delete(id);
    edicion.tareas=[...seleccion];sucio=true;
  });
  el('parte-hitos').addEventListener('change',e=>{
    const id=e.target.dataset.hito;
    if(!id||!puedeCargar||!hoyValido()||guardarEnCurso)return;
    const seleccion=new Set(edicion.hitos||[]);
    if(e.target.checked)seleccion.add(id);else seleccion.delete(id);
    edicion.hitos=[...seleccion];sucio=true;
  });
  function medicionPendiente(){
    const entrada=el('medicion-cantidad'), seleccion=partidaActual();
    const añadida=edicion.mediciones.find(x=>x.id===seleccion?.id);
    return entrada.value!==''&&entrada.valueAsNumber!==añadida?.qty;
  }
  async function guardarParte(){
    if(!puedeAdjuntar())return false;
    if(medicionPendiente()){
      aviso('Añade la medición escrita antes de guardar el parte.',true);return false;
    }
    const seleccion=partidaActual();
    const seleccionado=fecha;
    guardarEnCurso=true;diario();
    try{
      const resultado=await M.guardar({...edicion,estado:el('parte-estado').value,
        nota:el('parte-nota').value,incidencias:el('parte-incidencias').value},edicion.actualizado);
      registros=await M.leer();
      if(fecha===seleccionado){abrirParte();opciones(seleccion?.id);cargarMedicion();}
      aviso(resultado.estado==='borrador'?'Borrador guardado.':'Parte guardado y avance actualizado.');
      return true;
    }catch(e){aviso(e.message,true);return false;}
    finally{guardarEnCurso=false;render();}
  }
  async function descargarReporte(){
    if(exportandoPdf||!hayParteReporte)return;
    const documento=el('reporte-vista').querySelector('.documento');
    const codigo=codigoReporte, curva=datosCurvaInforme;
    exportandoPdf=true;
    el('reporte-descargar').disabled=true;
    try{
      if(!await cargaFotosReporte||!documento.isConnected)throw Error('Selecciona de nuevo el reporte para descargar sus fotos.');
      await window.HCTG_PDF.descargar(documento,codigo,curva);
      aviso('PDF ADDISON descargado.');
    }catch(error){aviso(error.message,true);}
    finally{
      exportandoPdf=false;
      el('reporte-descargar').disabled=!hayParteReporte;
    }
  }
  el('parte-guardar').addEventListener('click',guardarParte);
  el('parte-generar').addEventListener('click',async()=>{
    if(medicionPendiente()){aviso('Añade la medición escrita antes de generar el reporte.',true);return;}
    if(!M.cuenta({estado:el('parte-estado').value})){
      aviso('Selecciona «Validado» o «Sin producción» para generar el PDF.',true);return;
    }
    const f=fecha;
    if((sucio||!vigente())&&!await guardarParte())return;
    if(fecha!==f||!vigente()||!M.cuenta(vigente()))return;
    el('reporte-tipo').value=f<=R.fin?'semanal':'diario';
    await new Promise(resolve=>{
      addEventListener('hashchange',resolve,{once:true});
      ir('reportes');
    });
    if(vista==='reportes')await descargarReporte();
  });
  el('reporte-descargar').addEventListener('click',descargarReporte);
  el('reporte-tipo').addEventListener('change',reporte);
  el('reporte-imprimir').addEventListener('click',async()=>{
    const caja=el('reporte-fotos');
    if(el('reporte-imprimir').disabled)return;
    try{await Promise.all([...caja.querySelectorAll('img')].map(img=>img.decode()));}
    catch{aviso('Hay una foto que no se puede abrir. Revisa el registro fotográfico.',true);return;}
    if(vista==='reportes'&&caja.isConnected)window.print();
  });
  el('partes-lista').addEventListener('click',e=>{
    const f=e.target.closest('[data-abrir-parte]')?.dataset.abrirParte;
    if(f&&cambiarFecha(f))ir('diario');
  });
  el('fotos-adjuntar').addEventListener('click',()=>{if(puedeAdjuntar())el('fotos-archivo').click();});
  el('fotos-archivo').addEventListener('change',async e=>{
    const archivos=[...e.target.files];e.target.value='';
    if(!archivos.length||!puedeAdjuntar())return;
    const parte=edicion, disponibles=M.maxFotos-parte.fotos.length;
    loteFotos=parte;diario();
    let agregadas=0, fallidas=0;
    try{
      for(const archivo of archivos.slice(0,disponibles)){
        try{parte.fotos.push(await prepararFoto(archivo));agregadas++;sucio=true;}
        catch{fallidas++;}
      }
      const limite=archivos.length>disponibles?' Se alcanzó el máximo de '+M.maxFotos+' fotos.':'';
      const error=fallidas?' No se pudieron abrir '+fallidas+'. Prueba con JPG, PNG o WebP de hasta 25 MB.':'';
      aviso(agregadas+' foto(s) añadida(s). Guarda el parte para conservarlas.'+limite+error,fallidas>0);
    }finally{loteFotos=null;render();}
  });
  el('fotos-lista').addEventListener('input',e=>{
    if(!puedeAdjuntar())return;
    const foto=edicion.fotos.find(f=>f.id===e.target.closest('[data-foto]')?.dataset.foto);
    if(!foto)return;
    if(e.target.matches('[data-pie]'))foto.pie=e.target.value;
    else if(e.target.matches('[data-foto-partida]'))foto.partida=e.target.value;
    else return;
    sucio=true;
  });
  el('fotos-lista').addEventListener('click',e=>{
    if(!puedeAdjuntar()||!e.target.closest('[data-retirar-foto]'))return;
    const id=e.target.closest('[data-foto]')?.dataset.foto;
    edicion.fotos=edicion.fotos.filter(f=>f.id!==id);
    sucio=true;fotosVista();
  });
  el('respaldo-bajar').addEventListener('click',async()=>{
    try{
      const partes=await M.respaldar(), data={proyecto:'HCTG-F1-AJUSTE03',version:1,partes};
      const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
      const a=document.createElement('a');a.href=url;a.download='HCTG-partes-'+M.hoy()+'.json';a.click();
      setTimeout(()=>URL.revokeObjectURL(url),1500);
    }catch(e){aviso(e.message,true);}
  });
  el('respaldo-subir').addEventListener('click',()=>el('respaldo-archivo').click());
  el('respaldo-archivo').addEventListener('change',async e=>{
    const archivo=e.target.files[0];e.target.value='';
    if(!puedeCargar||!archivo)return;
    if(sucio||loteFotos===edicion||guardarEnCurso){aviso('Guarda la jornada abierta antes de importar el respaldo.',true);return;}
    try{
      const n=await M.importar(JSON.parse(await archivo.text()));
      registros=await M.leer();abrirParte();opciones();render();
      aviso(n+' partes añadidos desde el respaldo.');
    }catch(e){aviso(e.message,true);}
  });

  hero();
  M.leer().then(rs=>{
    registros=rs;abrirParte();opciones();activar();
  }).catch(e=>{abrirParte();opciones();activar();aviso(e.message,true);});
})();

