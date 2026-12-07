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
  const hoy=()=>new Intl.DateTimeFormat('sv-SE').format(new Date());
  const fechaValida=f=>typeof f==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(f)&&Number.isFinite(Date.parse(f))&&new Date(f).toISOString().slice(0,10)===f;
  const sumarDias=(f,n)=>new Date(Date.parse(f)+n*86400000).toISOString().slice(0,10);
  const diasEntre=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000);
  const porFecha=(a,b)=>a.fecha.localeCompare(b.fecha);
  const cuenta=r=>r.estado==='validado'||r.estado==='sin-produccion';
  const redondear=n=>Number(n.toFixed(9));
  const texto=v=>typeof v==='string'?v.trim():null;
  const maxFotos=10;
  const maxImagen=600000;

  function normalizarFotos(fotos=[]){
    if(!Array.isArray(fotos)||fotos.length>maxFotos)throw Error('Puedes guardar hasta '+maxFotos+' fotos por jornada.');
    const ids=new Set();
    return fotos.map(f=>{
      const pie=texto(f?.pie), partida=texto(f?.partida);
      if(typeof f?.id!=='string'||!/^[a-f0-9-]{36}$/i.test(f.id)||ids.has(f.id)||
        typeof f.imagen!=='string'||f.imagen.length>maxImagen||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(f.imagen)||
        pie===null||pie.length>180||partida===null||(partida&&!porId.has(partida)))throw Error('Revisa los archivos y descripciones del registro fotográfico.');
      ids.add(f.id);
      return {id:f.id,imagen:f.imagen,pie,partida};
    });
  }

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
  function tareasSinMetrado(fecha){
    if(!calendario.get(fecha)?.laborable)return [];
    const anterior=sumarDias(fecha,-1);
    return programa.filter(p=>!p.hito&&p.inicio<=fecha&&fecha<=p.fin&&
      !partidas.some(a=>a.paquete===p.id&&planCantidad(a,fecha)-planCantidad(a,anterior)>tolerancia));
  }
  function credito(p,cantidad){
    return p.peso*Math.min(1,Math.max(0,cantidad/p.qty));
  }
  function variacion(p,anterior,cantidad=0){
    const total=redondear(anterior+cantidad);
    const excedente=redondear(Math.max(0,total-p.qty));
    const previo=redondear(Math.max(0,anterior-p.qty));
    return {total,excedente,incremento:redondear(excedente-previo)};
  }

  function estadoAl(registros,fecha,excluirFecha=false){
    const cantidades=new Map(), estadosPartida=new Map();
    let partes=0;
    for(const r of registros){
      if(!cuenta(r)||(excluirFecha?r.fecha>=fecha:r.fecha>fecha))continue;
      partes++;
      for(const cambio of r.estadosPartida||[]){
        const anterior=estadosPartida.get(cambio.id);
        if(!anterior||anterior.fecha<r.fecha)estadosPartida.set(cambio.id,{estado:cambio.estado,fecha:r.fecha});
      }
      for(const m of r.mediciones) cantidades.set(m.id,redondear((cantidades.get(m.id)||0)+m.qty));
    }
    const avance=partidas.reduce((s,p)=>s+credito(p,cantidades.get(p.id)||0),0);
    return {cantidades,estadosPartida,partes,real:partes?Math.min(avance,1):null};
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
    const nota=texto(r.nota), incidencias=texto(r.incidencias), evidencia=texto(r.evidencia??'');
    if([nota,incidencias,evidencia].some(x=>x===null)||nota.length>2400||incidencias.length>2400||evidencia.length>180)throw Error('El contenido del parte supera el límite permitido.');
    if(!Array.isArray(r.mediciones)||r.mediciones.length>partidas.length)throw Error('Listado de mediciones inválido.');
    const hitos=r.hitos===undefined?[]:r.hitos;
    if(!Array.isArray(hitos)||hitos.length>8||hitos.some(id=>!paquetes.get(id)?.hito)||new Set(hitos).size!==hitos.length)
      throw Error('Revisa los hitos seleccionados.');
    if(r.programaCumplido!==undefined&&typeof r.programaCumplido!=='boolean')throw Error('La confirmación del programa diario no es válida.');
    const programaCumplido=!!r.programaCumplido;
    const tareas=r.tareas===undefined?[]:r.tareas;
    if(!Array.isArray(tareas)||tareas.length>programa.length||new Set(tareas).size!==tareas.length||
      (tareas.length&&tareas.some(id=>!tareasSinMetrado(r.fecha).some(p=>p.id===id))))throw Error('Revisa las tareas sin metrado seleccionadas para la jornada.');
    const estadosPartida=r.estadosPartida===undefined?[]:r.estadosPartida;
    if(!Array.isArray(estadosPartida)||estadosPartida.length>partidas.length||
      estadosPartida.some(c=>!porId.has(c?.id)||!['abierta','cerrada'].includes(c.estado))||
      new Set(estadosPartida.map(c=>c.id)).size!==estadosPartida.length)throw Error('Revisa los cambios de estado de las partidas.');
    const fotos=normalizarFotos(r.fotos);
    if(programaCumplido&&!calendario.get(r.fecha)?.programado)throw Error('Esa fecha no tiene una prioridad del programa que confirmar.');
    if(r.estado==='validado'&&!r.mediciones.length&&!hitos.length&&!tareas.length&&!programaCumplido&&!estadosPartida.length)
      throw Error('Añade una medición o confirma una tarea, un hito, la prioridad o el estado de una partida.');
    if(r.estado==='sin-produccion'&&estadosPartida.length)
      throw Error('Para aplicar el cambio de estado de una partida, guarda el parte como «Validado».');
    if(r.estado==='sin-produccion'&&(hitos.length||tareas.length||programaCumplido))
      throw Error('Para acreditar una tarea, hito o prioridad, guarda el parte como «Validado».');
    if(r.estado==='sin-produccion'&&(r.mediciones.length||(!nota&&!incidencias)))throw Error('Para confirmar «Sin producción», deja las mediciones vacías e indica el motivo en Actividades o Incidencias.');
    const repetidas=new Set();
    const mediciones=r.mediciones.map(m=>{
      const p=porId.get(m?.id), e=texto(m?.evidencia??'');
      if(!p||repetidas.has(p.id)||typeof m.qty!=='number'||!Number.isFinite(m.qty)||m.qty<=0||m.qty>Number.MAX_SAFE_INTEGER||(p.metodo==='Hito'&&m.qty>p.qty+tolerancia)||!redondear(m.qty))throw Error('Revisa el metrado de la partida '+(m?.id||'seleccionada')+'.');
      if(e===null||e.length>180)throw Error('Revisa la referencia de la partida '+p.id+'.');
      if(r.estado==='validado'&&p.metodo==='Hito'&&p.qty===1&&Math.abs(m.qty-1)>tolerancia)throw Error('La partida '+p.id+' se acredita al aceptar el hito completo.');
      repetidas.add(p.id);
      return {id:p.id,qty:redondear(m.qty),evidencia:e};
    });
    const actualizado=typeof r.actualizado==='string'?r.actualizado:'';
    const parte={fecha:r.fecha,estado:r.estado,nota,incidencias,evidencia,mediciones,actualizado};
    if(hitos.length)parte.hitos=[...hitos].sort();
    if(tareas.length)parte.tareas=[...tareas].sort();
    if(programaCumplido)parte.programaCumplido=true;
    if(estadosPartida.length)parte.estadosPartida=estadosPartida.map(({id,estado})=>({id,estado})).sort((a,b)=>a.id.localeCompare(b.id));
    return {parte,fotos};
  }
  function validarHitos(registros){
    const cantidades=new Map(), hitos=new Map();
    for(const r of registros.filter(cuenta).slice().sort(porFecha)){
      for(const id of r.hitos||[]){
        if(hitos.has(id))throw Error('El hito '+id+' ya está validado en el parte del '+hitos.get(id)+'.');
        hitos.set(id,r.fecha);
      }
      for(const m of r.mediciones){
        const p=porId.get(m.id);
        if(p.metodo!=='Hito')continue;
        const q=redondear((cantidades.get(m.id)||0)+m.qty);
        if(q>p.qty+tolerancia)throw Error('El hito de la partida '+p.id+' ya se acreditó. Revisa los partes registrados.');
        cantidades.set(p.id,q);
      }
    }
  }

  const db=new Promise((resolve,reject)=>{
    if(!window.indexedDB){reject(Error('El navegador no permite almacenar los partes.'));return;}
    const solicitud=indexedDB.open('addison-hctg-control-ajuste03',3);
    solicitud.onupgradeneeded=()=>{
      const base=solicitud.result;
      if(!base.objectStoreNames.contains('partes'))base.createObjectStore('partes',{keyPath:'fecha'});
      if(!base.objectStoreNames.contains('fotos'))base.createObjectStore('fotos',{keyPath:'fecha'});
      // Se conserva el esquema local de V137 para reutilizar los partes guardados.
      if(!base.objectStoreNames.contains('avisos'))base.createObjectStore('avisos',{keyPath:'id'});
    };
    solicitud.onsuccess=()=>{solicitud.result.onversionchange=()=>solicitud.result.close();resolve(solicitud.result);};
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
  async function leerFotos(inicio,fin=inicio){
    const base=await db;
    return new Promise((resolve,reject)=>{
      const req=base.transaction('fotos').objectStore('fotos').getAll(IDBKeyRange.bound(inicio,fin));
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(Error('No se pudieron leer las fotos de la jornada.'));
    });
  }
  async function respaldar(){
    const base=await db;
    return new Promise((resolve,reject)=>{
      const tx=base.transaction(['partes','fotos']), partes=tx.objectStore('partes').getAll(), fotos=tx.objectStore('fotos').getAll();
      tx.oncomplete=()=>{
        const porFecha=new Map(fotos.result.map(x=>[x.fecha,x.fotos]));
        resolve(partes.result.map(p=>({...p,fotos:porFecha.get(p.fecha)||[]})));
      };
      tx.onabort=()=>reject(Error('No se pudo preparar el respaldo.'));
    });
  }
  async function transaccion(operar,incluirFotos=false){
    const base=await db;
    return new Promise((resolve,reject)=>{
      const tx=base.transaction(['partes','fotos'],'readwrite'), store=tx.objectStore('partes'), galeria=tx.objectStore('fotos');
      const req=store.getAll();
      let resultado, motivo;
      req.onsuccess=()=>{
        const aplicar=fotos=>{
          try{resultado=operar(req.result,store,galeria,fotos);}
          catch(e){motivo=e;tx.abort();}
        };
        if(!incluirFotos){aplicar([]);return;}
        const almacenadas=galeria.getAll();
        almacenadas.onsuccess=()=>aplicar(almacenadas.result);
      };
      tx.oncomplete=()=>resolve(resultado);
      tx.onabort=()=>reject(motivo||Error('El navegador no pudo guardar el parte.'));
      tx.onerror=()=>reject(motivo||Error('El navegador no pudo guardar el parte.'));
    });
  }
  async function guardar(r,version){
    const {parte:recibido,fotos}=normalizar(r);
    recibido.actualizado=new Date().toISOString();
    return transaccion((todos,store,galeria)=>{
      const actual=todos.find(x=>x.fecha===recibido.fecha);
      if((actual?.actualizado||'')!==version)throw Error('El parte cambió en otra pestaña. Abre de nuevo la fecha antes de guardar.');
      validarHitos(todos.filter(x=>x.fecha!==recibido.fecha).concat(recibido));
      store.put(recibido);
      if(fotos.length)galeria.put({fecha:recibido.fecha,fotos});
      else galeria.delete(recibido.fecha);
      return recibido;
    });
  }
  async function importar(doc){
    if(doc?.proyecto!=='HCTG-F1-AJUSTE03'||doc.version!==1||!Array.isArray(doc.partes))throw Error('El archivo no corresponde a este Centro de Control.');
    const recibidos=doc.partes.map(normalizar);
    if(new Set(recibidos.map(r=>r.parte.fecha)).size!==recibidos.length)throw Error('El respaldo tiene fechas duplicadas.');
    return transaccion((todos,store,galeria,almacenadas)=>{
      const existentes=new Map(todos.map(r=>[r.fecha,r]));
      const fotosPorFecha=new Map(almacenadas.map(x=>[x.fecha,x.fotos]));
      const nuevos=[];
      for(const entrada of recibidos){
        const {parte,fotos}=entrada, previo=existentes.get(parte.fecha);
        if(previo&&(JSON.stringify(previo)!==JSON.stringify(parte)||
          JSON.stringify(fotosPorFecha.get(parte.fecha)||[])!==JSON.stringify(fotos)))throw Error('Existe una versión diferente del '+parte.fecha+' en este navegador. El respaldo no se aplicó.');
        if(!previo)nuevos.push(entrada);
      }
      validarHitos(todos.concat(nuevos.map(x=>x.parte)));
      for(const {parte,fotos} of nuevos){
        store.put(parte);
        if(fotos.length)galeria.put({fecha:parte.fecha,fotos});
      }
      return nuevos.length;
    },true);
  }

  window.HCTG=Object.freeze({datos,info,calendario,porId,paquetes,estados,hoy,fechaValida,sumarDias,diasEntre,planFecha,planCantidad,tareasSinMetrado,credito,variacion,estadoAl,semana,cuenta,leer,leerFotos,respaldar,maxFotos,maxImagen,guardar,importar});
})();

