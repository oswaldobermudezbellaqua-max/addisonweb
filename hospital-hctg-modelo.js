(() => {
  'use strict';
  const datos=window.HCTG_DATA;
  const {info,dias,partidas,programa}=datos;
  const calendario=new Map(dias.map(d=>[d.fecha,d]));
  const porId=new Map(partidas.map(p=>[p.id,p]));
  const paquetes=new Map(programa.map(p=>[p.id,p]));
  const jornadas=dias.filter(d=>d.laborable).map(d=>d.fecha);
  const estados={borrador:'Borrador',validado:'Validado','sin-produccion':'Sin producción',pendiente:'Pendiente'};
  const tolerancia=1e-8;
  const hoy=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Caracas'}).format(new Date());
  const fechaValida=f=>typeof f==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(f)&&Number.isFinite(Date.parse(f))&&new Date(f).toISOString().slice(0,10)===f;
  const sumarDias=(f,n)=>new Date(Date.parse(f)+n*86400000).toISOString().slice(0,10);
  const diasEntre=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000);
  const porFecha=(a,b)=>a.fecha.localeCompare(b.fecha);
  const cuenta=r=>r.estado==='validado'||r.estado==='sin-produccion';
  const redondear=n=>Number(n.toFixed(9));
  const texto=v=>typeof v==='string'?v.trim():null;

  function planFecha(fecha,modo='plan'){
    if(fecha<info.inicio)return 0;
    if(fecha>info.finControl)return 1;
    return Math.min(1,calendario.get(fecha)?.[modo]||0);
  }
  function planCantidad(p,fecha){
    if(fecha<p.inicio)return 0;
    if(fecha>=p.fin)return p.qty;
    if(p.metodo==='Hito')return 0;
    const hasta=jornadas.filter(f=>p.inicio<=f&&f<=fecha).length;
    return Math.min(p.qty,p.qty*hasta/paquetes.get(p.paquete).jornadas);
  }
  function credito(p,cantidad){
    return p.peso*Math.min(1,Math.max(0,cantidad/p.qty));
  }
  function estadoAl(registros,fecha,excluirFecha=false){
    const cantidades=new Map();
    let partes=0;
    for(const r of registros){
      if(!cuenta(r)||(excluirFecha?r.fecha>=fecha:r.fecha>fecha))continue;
      partes++;
      for(const m of r.mediciones) cantidades.set(m.id,redondear((cantidades.get(m.id)||0)+m.qty));
    }
    const avance=partidas.reduce((s,p)=>s+credito(p,cantidades.get(p.id)||0),0);
    return {cantidades,partes,real:partes?Math.min(avance,1):null};
  }
  function semana(fecha){
    const dia=new Date(fecha).getUTCDay();
    const inicio=sumarDias(fecha,-((dia+6)%7));
    const fin=sumarDias(inicio,6);
    return {inicio:inicio<info.inicio?info.inicio:inicio,fin};
  }

  function normalizar(r){
    if(!r||typeof r!=='object'||!fechaValida(r.fecha)||r.fecha<info.inicio||r.fecha>hoy())throw Error('Elige una fecha de obra hasta hoy.');
    if(!['borrador','validado','sin-produccion'].includes(r.estado))throw Error('Estado del parte inválido.');
    const nota=texto(r.nota), incidencias=texto(r.incidencias), evidencia=texto(r.evidencia);
    if([nota,incidencias,evidencia].some(x=>x===null)||nota.length>2400||incidencias.length>2400||evidencia.length>180)throw Error('El contenido del parte supera el límite permitido.');
    if(!Array.isArray(r.mediciones)||r.mediciones.length>partidas.length)throw Error('Listado de mediciones inválido.');
    if(r.estado==='validado'&&!r.mediciones.length)throw Error('Añade una medición o elige «Sin producción».');
    if(r.estado==='sin-produccion'&&(r.mediciones.length||!evidencia||(!nota&&!incidencias)))throw Error('Para confirmar «Sin producción», deja las mediciones vacías e indica el motivo y su referencia.');
    const repetidas=new Set();
    const mediciones=r.mediciones.map(m=>{
      const p=porId.get(m?.id), e=texto(m?.evidencia);
      if(!p||repetidas.has(p.id)||typeof m.qty!=='number'||!Number.isFinite(m.qty)||m.qty<=0||m.qty>p.qty+tolerancia||!redondear(m.qty))throw Error('Revisa el metrado de la partida '+(m?.id||'seleccionada')+'.');
      if(e===null||e.length>180)throw Error('Revisa la referencia de la partida '+p.id+'.');
      if(r.estado==='validado'&&!e&&!evidencia)throw Error('Indica la evidencia o referencia para validar la partida '+p.id+'.');
      if(r.estado==='validado'&&p.metodo==='Hito'&&p.qty===1&&Math.abs(m.qty-1)>tolerancia)throw Error('La partida '+p.id+' se acredita al aceptar el hito completo.');
      repetidas.add(p.id);
      return {id:p.id,qty:redondear(m.qty),evidencia:e};
    });
    const actualizado=typeof r.actualizado==='string'?r.actualizado:'';
    return {fecha:r.fecha,estado:r.estado,nota,incidencias,evidencia,mediciones,actualizado};
  }
  function validarSaldo(registros){
    const cantidades=new Map();
    for(const r of registros.filter(cuenta).slice().sort(porFecha)){
      for(const m of r.mediciones){
        const p=porId.get(m.id), q=redondear((cantidades.get(m.id)||0)+m.qty);
        if(q>p.qty+tolerancia)throw Error('La partida '+p.id+' supera la cantidad base al '+r.fecha+'. Revisa también los partes posteriores.');
        cantidades.set(p.id,q);
      }
    }
  }

  const db=new Promise((resolve,reject)=>{
    if(!window.indexedDB){reject(Error('El navegador no permite almacenar los partes.'));return;}
    const solicitud=indexedDB.open('addison-hctg-control-ajuste03',1);
    solicitud.onupgradeneeded=()=>solicitud.result.createObjectStore('partes',{keyPath:'fecha'});
    solicitud.onsuccess=()=>resolve(solicitud.result);
    solicitud.onerror=()=>reject(Error('El navegador no permitió abrir el registro local.'));
    solicitud.onblocked=()=>reject(Error('Cierra otras pestañas de este centro y vuelve a abrirlo.'));
  });
  async function leer(){
    const base=await db;
    return new Promise((resolve,reject)=>{
      const req=base.transaction('partes').objectStore('partes').getAll();
      req.onsuccess=()=>resolve(req.result.sort(porFecha));
      req.onerror=()=>reject(Error('No se pudieron leer los partes guardados.'));
    });
  }
  async function transaccion(operar){
    const base=await db;
    return new Promise((resolve,reject)=>{
      const tx=base.transaction('partes','readwrite'), store=tx.objectStore('partes');
      const req=store.getAll();
      let resultado, motivo;
      req.onsuccess=()=>{
        try{resultado=operar(req.result,store);}
        catch(e){motivo=e;tx.abort();}
      };
      tx.oncomplete=()=>resolve(resultado);
      tx.onabort=()=>reject(motivo||Error('El navegador no pudo guardar el parte.'));
      tx.onerror=()=>reject(motivo||Error('El navegador no pudo guardar el parte.'));
    });
  }
  async function guardar(r,version){
    const recibido=normalizar(r);
    recibido.actualizado=new Date().toISOString();
    return transaccion((todos,store)=>{
      const actual=todos.find(x=>x.fecha===recibido.fecha);
      if((actual?.actualizado||'')!==version)throw Error('El parte cambió en otra pestaña. Abre de nuevo la fecha antes de guardar.');
      validarSaldo(todos.filter(x=>x.fecha!==recibido.fecha).concat(recibido));
      store.put(recibido);
      return recibido;
    });
  }
  async function importar(doc){
    if(doc?.proyecto!=='HCTG-F1-AJUSTE03'||doc.version!==1||!Array.isArray(doc.partes))throw Error('El archivo no corresponde a este Centro de Control.');
    const recibidos=doc.partes.map(normalizar);
    if(new Set(recibidos.map(r=>r.fecha)).size!==recibidos.length)throw Error('El respaldo tiene fechas duplicadas.');
    return transaccion((todos,store)=>{
      const existentes=new Map(todos.map(r=>[r.fecha,r]));
      const nuevos=[];
      for(const r of recibidos){
        const previo=existentes.get(r.fecha);
        if(previo&&JSON.stringify(previo)!==JSON.stringify(r))throw Error('Existe una versión diferente del '+r.fecha+' en este navegador. El respaldo no se aplicó.');
        if(!previo)nuevos.push(r);
      }
      validarSaldo(todos.concat(nuevos));
      for(const r of nuevos)store.put(r);
      return nuevos.length;
    });
  }

  window.HCTG=Object.freeze({datos,info,calendario,porId,paquetes,estados,hoy,fechaValida,sumarDias,diasEntre,planFecha,planCantidad,credito,estadoAl,semana,cuenta,leer,guardar,importar});
})();

