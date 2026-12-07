(() => {
  'use strict';
  const M=window.HCTG,D=window.HCTG_GESTION_DATOS,A=window.HCTG_ACCESO;
  const el=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const fCantidad=new Intl.NumberFormat('es-VE',{maximumFractionDigits:6});
  const fMoneda=new Intl.NumberFormat('es-VE',{minimumFractionDigits:2,maximumFractionDigits:2});
  const fFecha=new Intl.DateTimeFormat('es-VE',{dateStyle:'medium',timeZone:'UTC'});
  const dim=f=>f?fFecha.format(new Date(f+'T12:00:00Z')):'—';
  const q=(n,u='')=>fCantidad.format(n)+(u?' '+esc(u):'');
  const dinero=(n,m)=>D.monedas[m]+' '+fMoneda.format(n);
  const partida=id=>id?esc(id+' · '+M.porId.get(id)?.nombre):'General de obra';
  const singular={requerimientos:'requerimiento',compras:'compra',gastos:'gasto'};
  const rubros=['Materiales','Equipos','Herramientas','Movilización y fletes','Personal','Servicios','Otros'];
  let datos=D.vacio(),seccion='requerimientos',edicion=null,ocupado=false,leido=false,corte=M.hoy();

  function mensaje(texto,error=false){
    const nodo=el('gestion-mensaje');
    nodo.textContent=texto;nodo.classList.toggle('negativo',error);
  }
  function chip(texto){
    const cls=texto==='Atendido'||texto==='Pagado'?'hecha':texto==='Comprado'||texto==='Recepción parcial'?'parcial':'pendiente';
    return '<span class="agenda-estado '+cls+'">'+esc(texto)+'</span>';
  }
  const formOpc=(id,nombre)=>'<option value="'+esc(id)+'">'+esc(nombre)+'</option>';
  const campo=(nombre,label,tipo='text',extras='')=>'<label class="control">'+label+
    '<input type="'+tipo+'" name="'+nombre+'" '+extras+'></label>';
  const lista=(nombre,label,opciones)=>'<label class="control">'+label+'<select name="'+nombre+'">'+opciones+'</select></label>';
  const fila=valores=>'<tr>'+valores.map((v,i)=>'<td'+(i===0?' class="gestion-primero"':'')+'>'+v+'</td>').join('')+'</tr>';
  const tabla=(cols,filas)=>'<div class="scroll"><table class="tabla"><thead><tr>'+
    cols.map(c=>'<th scope="col">'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+filas+'</tbody></table></div>';
  const lineas=o=>Object.entries(o).map(([k,v])=>formOpc(k,v)).join('');
  const subtitulo=s=>'<br><small>'+s+'</small>';

  function solicitarAlCorte(r,f=corte){
    return !r.anulado&&r.fecha<=f&&r.necesario<=f&&D.estadoReq(datos,r,f).pendiente>0;
  }
  function pendientes(f=corte){
    corte=f;
    const panel=el('plan-insumos');
    if(!panel)return;
    const vencidos=datos.requerimientos.filter(r=>solicitarAlCorte(r)).sort((a,b)=>a.necesario.localeCompare(b.necesario));
    panel.innerHTML=vencidos.length?vencidos.map(r=>{
      const estado=D.estadoReq(datos,r,f);
      return '<div class="agenda-item"><div class="agenda-fila"><b>'+esc(r.descripcion)+'</b>'+chip(estado.estado)+'</div>'+
        '<p class="nota">Pendiente '+q(estado.pendiente,r.unidad)+' · Requerido '+dim(r.necesario)+'</p>'+
        '<p class="nota">'+partida(r.partida)+'</p></div>';
    }).join(''):'<p class="nota">'+(leido?'Sin requerimientos pendientes con fecha al corte.':'Cargando requerimientos…')+'</p>';
  }

  function intervalos(){
    const desde=el('gasto-desde').value, hasta=el('gasto-hasta').value;
    if(!M.fechaValida(desde)||!M.fechaValida(hasta)||desde>hasta)return null;
    return {desde,hasta};
  }
  function registrosGasto(rango){
    return rango?datos.gastos.filter(g=>g.fecha>=rango.desde&&g.fecha<=rango.hasta).sort((a,b)=>b.fecha.localeCompare(a.fecha)):[];
  }
  function resumenGastos(rango){
    const gastos=registrosGasto(rango);
    const sumas=D.totales(gastos);
    el('gestion-resumen-gastos').innerHTML=rango?'<div class="gestion-totales">'+
      '<div><span>Gastos en USD</span><strong>'+dinero(sumas.USD,'USD')+'</strong></div>'+
      '<div><span>Gastos en bolívares</span><strong>'+dinero(sumas.VES,'VES')+'</strong></div>'+
      '<div><span>Pagos registrados</span><strong>'+gastos.filter(D.activo).length+'</strong></div></div>':'';
    el('gestion-imprimir').disabled=!rango;
  }

  function botonEditar(r){
    const permitido=D.puedeEditar(seccion)&&(seccion!=='requerimientos'||A.puedeGestion||(!r.anulado&&r.autor===A.usuario));
    return permitido?'<button class="boton secundario" type="button" data-gestion-editar="'+esc(r.id)+'">Editar</button>':'—';
  }
  function listar(){
    const rango=intervalos();
    if(seccion==='gastos')resumenGastos(rango);
    const registros=seccion==='gastos'?registrosGasto(rango):datos[seccion].slice().sort((a,b)=>b.fecha.localeCompare(a.fecha));
    let cols,campos;
    if(seccion==='requerimientos'){
      cols=['Requerimiento','Necesario','Solicitado','Comprado','Recibido','Pendiente','Estado','Acción'];
      campos=r=>{
        const x=D.estadoReq(datos,r);
        return ['<b>'+esc(r.descripcion)+'</b>'+subtitulo(esc(D.clases[r.clase])+' · '+partida(r.partida))+subtitulo('Solicitó '+esc(r.autor)+' · '+dim(r.fecha)),
          dim(r.necesario),q(r.cantidad,r.unidad),q(x.comprada,r.unidad),q(x.recibida,r.unidad),q(x.pendiente,r.unidad),
          chip(x.estado)+(solicitarAlCorte(r,M.sumarDias(M.hoy(),-1))?subtitulo('Vencido'):''),
          botonEditar(r)];
      };
    }
    if(seccion==='compras'){
      cols=['Compra','Fecha y proveedor','Cantidad','Recepción','Importe','Pagado','Saldo','Acción'];
      campos=r=>['<b>'+esc(r.descripcion)+'</b>'+subtitulo(partida(r.partida))+subtitulo(esc(r.referencia)),
        dim(r.fecha)+subtitulo(esc(r.proveedor)),q(r.cantidad,r.unidad),
        r.anulado?chip('Anulada'):q(r.recibido,r.unidad)+(r.recepcion?subtitulo(dim(r.recepcion)+' · '+esc(r.respaldoRecepcion)):''),
        dinero(r.importe,r.moneda),r.anulado?'—':dinero(D.pagado(datos,r),r.moneda),
        r.anulado?'—':dinero(Math.max(0,r.importe-D.pagado(datos,r)),r.moneda),botonEditar(r)];
    }
    if(seccion==='gastos'){
      cols=['Gasto','Fecha','Rubro','Comprobante','Importe','Estado','Acción'];
      campos=r=>['<b>'+esc(r.descripcion)+'</b>'+subtitulo(partida(r.partida)),dim(r.fecha),esc(r.categoria),esc(r.referencia),
        dinero(r.importe,r.moneda),chip(r.anulado?'Anulado':'Pagado'),botonEditar(r)];
    }
    el('gestion-registros').innerHTML=registros.length?tabla(cols,registros.map(r=>fila(campos(r))).join('')):
      '<p class="jornada-vacia">'+(leido?(seccion==='gastos'&&!rango?'Revisa el rango de fechas.':'No hay registros para mostrar.'):'Cargando registros…')+'</p>';
  }

  function camposFormulario(){
    const partidaOpc=formOpc('','General de obra')+M.datos.partidas.map(p=>formOpc(p.id,p.id+' · '+p.nombre)).join('');
    const fechas='required min="'+M.info.inicio+'" max="'+M.hoy()+'"';
    const entero='min="0.000001" step="any" required';
    const opcional='min="0" step="any"';
    const comun=campo('fecha','Fecha','date',fechas)+campo('descripcion','Descripción','text','required maxlength="180"')+lista('partida','Partida',partidaOpc);
    const importes=lista('moneda','Moneda',lineas(D.monedas))+campo('importe','Importe total','number','required min="0.01" step="0.01"')+
      campo('referencia','Factura, orden o comprobante','text','required maxlength="120"');
    if(seccion==='requerimientos'){
      return comun+lista('clase','Tipo',lineas(D.clases))+campo('cantidad','Cantidad solicitada','number',entero)+
        campo('unidad','Unidad','text','required maxlength="24" placeholder="Ej. pieza, m², viaje"')+
        campo('necesario','Necesario para','date','required min="'+M.info.inicio+'"')+
        (A.puedeGestion?campo('directo','Cantidad entregada desde almacén','number',opcional)+
          campo('fechaDirecto','Fecha de entrega directa','date',fechas.replace('required ',''))+
          campo('respaldoDirecto','Referencia de entrega directa','text','maxlength="150"'):'');
    }
    if(seccion==='compras'){
      const rel=formOpc('','Compra independiente')+datos.requerimientos.filter(r=>!r.anulado).map(r=>formOpc(r.id,r.descripcion+' · '+r.unidad)).join('');
      return comun+lista('requerimiento','Requerimiento relacionado',rel)+campo('proveedor','Proveedor','text','required maxlength="120"')+
        campo('cantidad','Cantidad comprada','number',entero)+campo('unidad','Unidad','text','required maxlength="24"')+importes+
        campo('recibido','Cantidad recibida a la fecha','number',opcional)+
        campo('recepcion','Fecha de última recepción','date',fechas.replace('required ',''))+
        campo('respaldoRecepcion','Nota de entrega o recepción','text','maxlength="150"');
    }
    const compras=formOpc('','Gasto independiente')+datos.compras.filter(r=>!r.anulado).map(r=>formOpc(r.id,r.descripcion+' · '+r.referencia)).join('');
    return comun+campo('categoria','Rubro','text','required maxlength="70" list="gestion-rubros"')+
      '<datalist id="gestion-rubros">'+rubros.map(r=>formOpc(r,r)).join('')+'</datalist>'+
      lista('compra','Compra relacionada',compras)+importes+
      campo('tasa','Tasa Bs por USD si pagaste en otra moneda','number',opcional);
  }
  function abrirFormulario(r=null){
    const f=el('gestion-form');
    edicion=r;
    f.hidden=false;
    el('gestion-form-titulo').textContent=(r?'Editar ':'Registrar ')+singular[seccion];
    el('gestion-campos').innerHTML=camposFormulario()+
      '<label class="control gestion-texto">Observaciones<textarea name="notas" rows="2" maxlength="700"></textarea></label>'+
      (A.puedeGestion?'<label class="confirmacion-plan"><input type="checkbox" name="anulado"> Registro anulado</label>':'');
    f.elements.fecha.value=r?.fecha||M.hoy();
    if(f.elements.necesario)f.elements.necesario.value=r?.necesario||M.hoy();
    for(const [k,v] of Object.entries(r||{})){
      const input=f.elements.namedItem(k);
      if(!input)continue;
      if(input.type==='checkbox')input.checked=v===true;
      else input.value=String(v??'');
    }
    mensaje('');
    f.scrollIntoView({block:'nearest',behavior:'smooth'});
  }
  function seleccionar(tipo){
    if(!D.tipos.includes(tipo)||(!A.puedeVerCostos&&tipo!=='requerimientos'))return;
    seccion=tipo;edicion=null;
    el('gestion-form').hidden=true;
    for(const boton of el('gestion-tabs').querySelectorAll('[data-gestion]')){
      boton.hidden=boton.dataset.gestion!=='requerimientos'&&!A.puedeVerCostos;
      boton.setAttribute('aria-pressed',String(boton.dataset.gestion===seccion));
    }
    el('gestion-nuevo').hidden=!D.puedeEditar(seccion);
    el('gestion-nuevo').textContent='Registrar '+singular[seccion];
    el('gestion-filtro-gastos').hidden=seccion!=='gastos';
    el('gestion-registro-titulo').textContent={requerimientos:'Requerimientos de obra',compras:'Registro de compras',gastos:'Registro de gastos'}[seccion];
    mensaje('');
    listar();
  }
  function imprimirGastos(){
    if(!A.puedeVerCostos)return;
    const rango=intervalos();
    if(!rango)return;
    const gastos=registrosGasto(rango).filter(D.activo);
    const suma=D.totales(gastos);
    const categorias=[...new Set(gastos.map(g=>g.categoria))].sort();
    const detalle=gastos.map(g=>fila([dim(g.fecha),'<b>'+esc(g.descripcion)+'</b>'+subtitulo(partida(g.partida)),esc(g.categoria),esc(g.referencia),dinero(g.importe,g.moneda)])).join('');
    el('gestion-documento').innerHTML='<div class="documento"><header class="doc-marca"><img src="hospital-hctg-addison.png" alt="ADDISON">'+
      '<div>SUMINISTROS ADDISON, C.A.<br><small>Ingeniería · Procura · Construcción · RIF '+esc(M.info.rif)+'</small></div><small>ADD-HCTG-RG-'+rango.hasta.replaceAll('-','')+' · REV. 00</small></header>'+
      '<div class="doc-cab"><h1>REPORTE DE GASTOS DE OBRA</h1><p>UNIDAD DE IMAGENOLOGÍA HCTG · FASE 1</p><p>'+dim(rango.desde)+' al '+dim(rango.hasta)+'</p></div>'+
      '<div class="doc-kpis"><div><span>TOTAL PAGADO EN USD</span><b>'+dinero(suma.USD,'USD')+'</b></div><div><span>TOTAL PAGADO EN BOLÍVARES</span><b>'+dinero(suma.VES,'VES')+'</b></div>'+
      '<div><span>PAGOS</span><b>'+gastos.length+'</b></div></div>'+
      (categorias.length?'<h2>Totales por rubro</h2>'+tabla(['Rubro','USD','Bs'],categorias.map(cat=>{
        const t=D.totales(gastos.filter(g=>g.categoria===cat));
        return fila([esc(cat),dinero(t.USD,'USD'),dinero(t.VES,'VES')]);
      }).join('')):'')+
      '<h2>Detalle de pagos</h2>'+(detalle?tabla(['Fecha','Concepto y partida','Rubro','Comprobante','Importe'],detalle):'<p>Sin gastos registrados en el período.</p>')+
      '<div class="doc-pie">SUMINISTROS ADDISON, C.A. · HCTG · FASE 1<br>Importes reportados en la moneda de cada pago.</div></div>';
    document.body.classList.add('imprime-gestion');
    window.print();
  }
  addEventListener('afterprint',()=>document.body.classList.remove('imprime-gestion'));

  el('gestion-tabs').addEventListener('click',e=>{
    const tipo=e.target.closest('[data-gestion]')?.dataset.gestion;
    if(tipo&&!ocupado)seleccionar(tipo);
  });
  el('gestion-nuevo').addEventListener('click',()=>{if(D.puedeEditar(seccion)&&!ocupado)abrirFormulario();});
  el('gestion-cancelar').addEventListener('click',()=>{if(!ocupado){edicion=null;el('gestion-form').hidden=true;}});
  el('gestion-registros').addEventListener('click',e=>{
    const id=e.target.closest('[data-gestion-editar]')?.dataset.gestionEditar;
    const r=datos[seccion].find(x=>x.id===id);
    if(r&&!ocupado&&D.puedeEditar(seccion))abrirFormulario(r);
  });
  el('gestion-form').addEventListener('change',e=>{
    const f=e.currentTarget;
    if(e.target.name==='requerimiento'){
      const r=datos.requerimientos.find(x=>x.id===e.target.value);
      if(r){f.elements.descripcion.value=r.descripcion;f.elements.unidad.value=r.unidad;f.elements.partida.value=r.partida;}
    }
    if(e.target.name==='compra'){
      const r=datos.compras.find(x=>x.id===e.target.value);
      if(r){f.elements.descripcion.value=r.descripcion;f.elements.partida.value=r.partida;f.elements.moneda.value=r.moneda;}
    }
  });
  el('gestion-form').addEventListener('submit',async e=>{
    e.preventDefault();
    if(ocupado||!D.puedeEditar(seccion))return;
    const f=e.currentTarget, row=Object.fromEntries(new FormData(f));
    row.anulado=!!f.elements.anulado?.checked;
    if(edicion){row.id=edicion.id;row.revision=edicion.revision;}
    ocupado=true;el('gestion-guardar').disabled=true;
    try{
      datos=await D.guardar(seccion,row);
      f.hidden=true;edicion=null;mensaje('Registro guardado.');listar();pendientes();
    }catch(err){mensaje(err.message,true);}
    finally{ocupado=false;el('gestion-guardar').disabled=false;}
  });
  for(const id of ['gasto-desde','gasto-hasta'])el(id).addEventListener('change',listar);
  el('gestion-imprimir').addEventListener('click',imprimirGastos);
  el('gestion-respaldo').hidden=!A.puedeGestion;
  el('gestion-exportar').addEventListener('click',async()=>{
    if(!A.puedeGestion)return;
    try{
      const filas=await D.leer(), blob=new Blob([JSON.stringify({proyecto:'HCTG-GESTION',version:1,datos:filas},null,2)],{type:'application/json'});
      const url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download='HCTG-gestion-'+M.hoy()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
    }catch(err){mensaje(err.message,true);}
  });
  el('gestion-importar').addEventListener('click',()=>el('gestion-archivo').click());
  el('gestion-archivo').addEventListener('change',async e=>{
    const archivo=e.target.files[0];e.target.value='';
    if(!archivo||ocupado)return;
    ocupado=true;
    try{
      datos=await D.importar(JSON.parse(await archivo.text()));
      seleccionar(seccion);pendientes();mensaje('Respaldo de gestión recuperado.');
    }catch(err){mensaje(err.message,true);}
    finally{ocupado=false;}
  });
  el('gasto-desde').value=M.info.inicio;
  el('gasto-hasta').value=M.hoy();
  seleccionar(seccion);
  async function mostrar(){
    if(ocupado)return;
    try{datos=await D.leer();leido=true;listar();pendientes();}
    catch(err){mensaje(err.message,true);}
  }
  window.HCTG_GESTION=Object.freeze({mostrar,pendientes});
  mostrar();
})();

