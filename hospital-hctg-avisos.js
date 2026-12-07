(() => {
  'use strict';
  const A=window.HCTG_ACCESO;
  const servicio='https://agbubxdymzuslepjybef.supabase.co/functions/v1/hctg-whatsapp';
  const usuario=A.usuario.trim().toLowerCase();
  const claveEquipo='hctg_wa_equipo_'+usuario;
  const el=id=>document.getElementById(id);
  const texto=s=>String(s??'').replace(/\s+/g,' ').trim();
  const legible=v=>Array.isArray(v)?v.join(', '):v===true?'Sí':v===false?'No':texto(v)||'—';
  const equivalentes=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
  const campo=(nombre,anterior,nuevo)=>nombre+' '+legible(anterior)+' → '+legible(nuevo);
  let enviando=false,temporizador=null;

  function movimiento(accion,detalle){
    return {id:crypto.randomUUID(),usuario,movimiento:accion,hora:new Date().toISOString(),detalle:texto(detalle).slice(0,650)};
  }
  function parte(nuevo,previo,fotos,antes=[],importado=false){
    const titulo='Jornada '+nuevo.fecha;
    const accion=importado?'Parte importado':
      nuevo.estado==='validado'&&previo?.estado!=='validado'?'Reporte validado':
      nuevo.estado==='sin-produccion'&&previo?.estado!=='sin-produccion'?'Jornada sin producción':
      previo?'Parte actualizado':'Parte creado';
    const cambios=[];
    for(const [k,nombre] of [['estado','Estado'],['hitos','Hitos'],['tareas','Tareas'],['programaCumplido','Prioridad confirmada'],['evidencia','Referencia']]){
      if(!equivalentes(previo?.[k],nuevo[k])&&nuevo[k]!==undefined)cambios.push(campo(nombre,previo?.[k],nuevo[k]));
      if(previo?.[k]!==undefined&&nuevo[k]===undefined)cambios.push(campo(nombre,previo[k],''));
    }
    const medicionesAntes=new Map((previo?.mediciones||[]).map(m=>[m.id,m]));
    const medicionesAhora=new Map(nuevo.mediciones.map(m=>[m.id,m]));
    for(const id of new Set([...medicionesAntes.keys(),...medicionesAhora.keys()])){
      const a=medicionesAntes.get(id), b=medicionesAhora.get(id);
      if(!equivalentes(a,b))cambios.push(a?.qty!==b?.qty?campo('Partida '+id,a?.qty,b?.qty):'Referencia actualizada en partida '+id);
    }
    const ids=new Set(antes.map(f=>f.id)), actuales=new Set(fotos.map(f=>f.id));
    const agregadas=fotos.filter(f=>!ids.has(f.id)).length, retiradas=antes.filter(f=>!actuales.has(f.id)).length;
    if(agregadas)cambios.push(agregadas+' foto(s) añadida(s)');
    if(retiradas)cambios.push(retiradas+' foto(s) retirada(s)');
    if(fotos.some(f=>antes.some(a=>a.id===f.id&&(a.pie!==f.pie||a.partida!==f.partida))))cambios.push('Descripciones o vínculos de fotos actualizados');
    if((previo?.nota||'')!==(nuevo.nota||''))cambios.push(nuevo.nota?'Actividades: '+texto(nuevo.nota).slice(0,125):'Se retiró la descripción de actividades');
    if((previo?.incidencias||'')!==(nuevo.incidencias||''))cambios.push(nuevo.incidencias?'Incidencias: '+texto(nuevo.incidencias).slice(0,105):'Se retiraron las incidencias del parte');
    return !previo||cambios.length?movimiento(accion,titulo+' · '+(cambios.join(' · ')||'Parte guardado')):null;
  }
  const gestionTipos={requerimientos:['Requerimiento','registrado'],compras:['Compra','registrada'],gastos:['Gasto','registrado']};
  const etiquetas={
    fecha:'Fecha',descripcion:'Descripción',partida:'Partida',notas:'Observaciones',anulado:'Anulado',
    necesario:'Fecha requerida',clase:'Tipo',cantidad:'Cantidad',unidad:'Unidad',directo:'Entrega de almacén',fechaDirecto:'Fecha de entrega',
    respaldoDirecto:'Referencia de entrega',moneda:'Moneda',importe:'Importe',referencia:'Documento',
    recibido:'Cantidad recibida',recepcion:'Fecha de recepción',respaldoRecepcion:'Soporte de recepción',proveedor:'Proveedor',
    categoria:'Rubro',tasa:'Tasa Bs/USD'
  };
  function gestion(tipo,nuevo,previo,importado=false){
    const [nombre,alta]=gestionTipos[tipo], femenino=tipo==='compras';
    const accion=importado?nombre+(femenino?' importada':' importado'):
      nuevo.anulado&&!previo?.anulado?nombre+(femenino?' anulada':' anulado'):
      previo?nombre+(femenino?' actualizada':' actualizado'):nombre+' '+alta;
    const titulo=texto(nuevo.descripcion).slice(0,125)+' · Fecha '+nuevo.fecha+(nuevo.partida?' · Partida '+nuevo.partida:'');
    if(!previo){
      const cant=nuevo.cantidad?' · '+nuevo.cantidad+' '+nuevo.unidad:'';
      const importe=nuevo.moneda?' · '+nuevo.moneda+' '+nuevo.importe:'';
      const extra=nuevo.necesario?' · Requerido '+nuevo.necesario:nuevo.proveedor?' · '+nuevo.proveedor:nuevo.categoria?' · '+nuevo.categoria:'';
      return movimiento(accion,titulo+cant+importe+extra);
    }
    const detalle=Object.entries(etiquetas).filter(([k])=>!equivalentes(previo[k],nuevo[k]))
      .map(([k,t])=>campo(t,previo[k],nuevo[k]));
    for(const [k,t] of [['requerimiento','Requerimiento relacionado'],['compra','Compra relacionada']]){
      if(!equivalentes(previo[k],nuevo[k]))detalle.push(t+(nuevo[k]?' vinculado o actualizado':' retirado'));
    }
    return detalle.length?movimiento(accion,titulo+' · '+detalle.join(' · ')):null;
  }

  async function cola(base){
    const db=await base;
    return new Promise((resolve,reject)=>{
      const r=db.transaction('avisos').objectStore('avisos').getAll();
      r.onsuccess=()=>resolve(r.result.filter(item=>item.usuario===usuario));
      r.onerror=()=>reject(Error('No se pudieron leer los avisos locales.'));
    });
  }
  async function resolver(base,e,revisar=false){
    const db=await base;
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('avisos','readwrite'), tabla=tx.objectStore('avisos');
      if(revisar)tabla.put({...e,revision:true});else tabla.delete(e.id);
      tx.oncomplete=()=>resolve();
      tx.onabort=()=>reject(Error('No se pudo actualizar el estado del aviso.'));
    });
  }
  async function llamada(token,cuerpo){
    const r=await fetch(servicio,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:JSON.stringify(cuerpo),signal:AbortSignal.timeout(18000)});
    const respuesta=await r.json();
    if(r.status===401||r.status===403)return {estado:'sin-vinculo'};
    if(!r.ok&&r.status!==422&&r.status!==413)throw Error('El servicio de avisos aún no responde.');
    return respuesta;
  }
  const estado=mensaje=>{const n=el('wa-estado');if(n)n.textContent=mensaje;};
  function codigoEquipo(){
    try{return localStorage.getItem(claveEquipo)||'';}catch{return '';}
  }
  async function enviar(revisar=false){
    if(enviando||!window.HCTG||!window.HCTG_GESTION_DATOS)return;
    enviando=true;
    try{
      const fuentes=[window.HCTG,window.HCTG_GESTION_DATOS];
      let grupos=await Promise.all(fuentes.map(async f=>(await f.avisos()).map(e=>({f,e}))));
      const eventos=grupos.flat().sort((a,b)=>a.e.hora.localeCompare(b.e.hora));
      const cantidad=eventos.length;
      if(!codigoEquipo()){estado('Sin vincular. Avisos guardados en este equipo: '+cantidad+'.');return;}
      if(!navigator.onLine){estado('Sin conexión. Avisos pendientes en este equipo: '+cantidad+'.');return;}
      let token=codigoEquipo(), quedan=cantidad, revision=eventos.filter(x=>x.e.revision).length;
      for(const {f,e} of eventos.filter(x=>revisar||!x.e.revision).slice(0,35)){
        const respuesta=await llamada(token,{op:'movimiento',evento:e});
        if(respuesta.estado==='sin-vinculo'){estado('Vínculo vencido o revocado. Vincula este equipo de nuevo. Pendientes: '+quedan+'.');return;}
        if(respuesta.estado==='enviado'||respuesta.estado==='omitido'){await f.resolverAviso(e);quedan--;if(e.revision)revision--;}
        if(respuesta.estado==='revision'||respuesta.estado==='conflicto'){
          await f.resolverAviso(e,true);if(!e.revision)revision++;
        }
      }
      estado('Equipo vinculado. Pendientes: '+(quedan-revision)+' · Por revisar: '+revision+'.');
    }catch{estado('Servicio de avisos sin respuesta. Los movimientos se conservan en este equipo.');}
    finally{enviando=false;}
  }
  function despertar(){
    clearTimeout(temporizador);
    temporizador=setTimeout(()=>enviar(),350);
  }
  el('wa-vincular').addEventListener('click',async()=>{
    const input=el('wa-codigo'), boton=el('wa-vincular'), codigo=input.value.trim();
    if(!/^hctg_[0-9a-f]{64}$/.test(codigo)){estado('Ingresa el código de vínculo asignado a tu cuenta.');return;}
    boton.disabled=true;
    try {
      const r=await llamada(codigo,{op:'vincular'});
      if(r.estado!=='vinculado'||r.usuario!==usuario){estado('El código no corresponde a tu usuario ADDISON.');return;}
      localStorage.setItem(claveEquipo,codigo);
      input.value='';estado('Equipo vinculado. Comprobando movimientos pendientes…');
      despertar();
    }catch{estado('Todavía no se puede vincular. Comprueba que el servicio esté activado y vuelve a intentar.');}
    finally{boton.disabled=false;}
  });
  el('wa-reintentar').addEventListener('click',()=>enviar(true));
  addEventListener('online',despertar);
  addEventListener('focus',despertar);
  setInterval(despertar,45000);
  window.HCTG_AVISOS=Object.freeze({parte,gestion,cola,resolver,despertar});
  despertar();
})();

