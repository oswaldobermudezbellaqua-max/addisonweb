(() => {
  'use strict';
  const M=window.HCTG, A=window.HCTG_ACCESO, N=window.HCTG_AVISOS;
  const tipos=['requerimientos','compras','gastos'];
  const clases={material:'Material',equipo:'Equipo',herramienta:'Herramienta'};
  const monedas={USD:'USD',VES:'Bs'};
  const vacio=()=>({requerimientos:[],compras:[],gastos:[]});
  const activo=r=>!r.anulado;
  const redondear=(n,d=6)=>Number(n.toFixed(d));
  const puedeEditar=tipo=>tipo==='requerimientos'?A.puedeSolicitar:A.puedeGestion;
  const obtener=(lista,id)=>lista.find(r=>r.id===id);

  function texto(valor,campo,limite,opcional=false){
    const dato=typeof valor==='string'?valor.trim():'';
    if((!dato&&!opcional)||dato.length>limite)throw Error('Revisa '+campo+'.');
    return dato;
  }
  function numero(valor,campo,{opcional=false,decimales=6,max=1e9}={}){
    if(opcional&&(valor===''||valor===0||valor===undefined))return 0;
    const dato=typeof valor==='number'?valor:typeof valor==='string'?Number(valor):NaN;
    if(!Number.isFinite(dato)||dato<=0||dato>max||!redondear(dato,decimales))throw Error('Revisa '+campo+'.');
    return redondear(dato,decimales);
  }
  function fecha(valor,campo,futura=false){
    if(!M.fechaValida(valor)||valor<M.info.inicio||(!futura&&valor>M.hoy()))throw Error('Revisa '+campo+'.');
    return valor;
  }
  function seleccion(valor,opciones,campo){
    if(!Object.hasOwn(opciones,valor))throw Error('Selecciona '+campo+'.');
    return valor;
  }
  function normalizar(tipo,r){
    if(!r||typeof r!=='object'||typeof r.id!=='string'||!/^[0-9a-f-]{36}$/i.test(r.id)||
      !Number.isSafeInteger(r.revision)||r.revision<1)throw Error('El registro tiene una identificación inválida.');
    const partida=texto(r.partida,'la partida',12,true);
    if(partida&&!M.porId.has(partida))throw Error('Selecciona una partida del hospital.');
    const base={id:r.id,revision:r.revision,fecha:fecha(r.fecha,'la fecha del registro'),partida,
      descripcion:texto(r.descripcion,'la descripción',180),autor:texto(r.autor,'el usuario',100),
      notas:texto(r.notas,'las observaciones',700,true),anulado:r.anulado===true};
    if(tipo==='requerimientos'){
      const necesario=fecha(r.necesario,'la fecha requerida',true), directo=numero(r.directo,'la entrega directa',{opcional:true});
      if(necesario<base.fecha)throw Error('La fecha requerida debe ser igual o posterior a la solicitud.');
      const fechaDirecto=directo?fecha(r.fechaDirecto,'la fecha de entrega directa'):'';
      if(fechaDirecto&&fechaDirecto<base.fecha)throw Error('La entrega directa debe ser igual o posterior a la solicitud.');
      return {...base,necesario,clase:seleccion(r.clase,clases,'el tipo'),cantidad:numero(r.cantidad,'la cantidad solicitada'),
        unidad:texto(r.unidad,'la unidad',24),directo,fechaDirecto,
        respaldoDirecto:texto(r.respaldoDirecto,'la referencia de entrega directa',150,!directo)};
    }
    const moneda=seleccion(r.moneda,monedas,'la moneda');
    const monto=Math.round(numero(r.importe,'el importe',{decimales:2})*100);
    const referencia=texto(r.referencia,'la referencia del documento',120);
    if(tipo==='compras'){
      const cantidad=numero(r.cantidad,'la cantidad comprada'),recibido=numero(r.recibido,'la cantidad recibida',{opcional:true});
      if(recibido>cantidad)throw Error('La cantidad recibida supera la cantidad comprada.');
      const recepcion=recibido?fecha(r.recepcion,'la fecha de recepción'):'';
      if(recepcion&&recepcion<base.fecha)throw Error('La recepción debe ser igual o posterior a la compra.');
      return {...base,moneda,importe:monto/100,referencia,cantidad,recibido,recepcion,
        respaldoRecepcion:texto(r.respaldoRecepcion,'la referencia de recepción',150,!recibido),
        unidad:texto(r.unidad,'la unidad',24),proveedor:texto(r.proveedor,'el proveedor',120),
        requerimiento:texto(r.requerimiento,'el requerimiento relacionado',36,true)};
    }
    return {...base,moneda,importe:monto/100,referencia,categoria:texto(r.categoria,'el rubro',70),
      compra:texto(r.compra,'la compra relacionada',36,true),
      tasa:numero(r.tasa,'la tasa Bs por USD',{opcional:true,max:1e8})};
  }

  function montoCompraCentavos(g,c){
    const cents=Math.round(g.importe*100);
    if(g.moneda===c.moneda)return cents;
    if(!g.tasa)throw Error('Indica la tasa Bs por USD del pago para relacionar monedas distintas.');
    const convertido=Math.round(g.moneda==='VES'?cents/g.tasa:cents*g.tasa);
    if(!Number.isSafeInteger(convertido)||convertido<=0)throw Error('Revisa el importe y la tasa del pago.');
    return convertido;
  }
  function pagado(datos,c){
    return datos.gastos.filter(g=>activo(g)&&g.compra===c.id).reduce((s,g)=>s+montoCompraCentavos(g,c),0)/100;
  }
  function estadoReq(datos,r,al=null){
    const compras=datos.compras.filter(c=>activo(c)&&c.requerimiento===r.id&&(!al||c.fecha<=al));
    const comprada=redondear(compras.reduce((s,c)=>s+c.cantidad,0));
    const recibida=redondear((!al||r.fechaDirecto<=al?r.directo:0)+compras.reduce((s,c)=>s+(!al||c.recepcion<=al?c.recibido:0),0));
    const pendiente=Math.max(0,redondear(r.cantidad-recibida));
    const estado=r.anulado?'Anulado':!pendiente?'Atendido':recibida?'Recepción parcial':comprada>=r.cantidad?'Comprado':'Pendiente';
    return {comprada,recibida,pendiente,estado};
  }
  function comprobar(datos){
    for(const c of datos.compras.filter(activo)){
      if(!c.requerimiento)continue;
      const r=obtener(datos.requerimientos,c.requerimiento);
      if(!r||r.anulado||r.unidad!==c.unidad||r.partida!==c.partida||c.fecha<r.fecha)
        throw Error('Revisa el requerimiento, la fecha, la unidad y la partida de la compra «'+c.descripcion+'».');
    }
    for(const r of datos.requerimientos.filter(activo)){
      if(estadoReq(datos,r).recibida>r.cantidad)throw Error('Lo recibido supera lo solicitado para «'+r.descripcion+'».');
    }
    for(const g of datos.gastos.filter(activo)){
      if(!g.compra)continue;
      const c=obtener(datos.compras,g.compra);
      if(!c||c.anulado||g.partida!==c.partida||g.fecha<c.fecha)
        throw Error('Revisa la compra, la fecha y la partida del gasto «'+g.descripcion+'».');
      montoCompraCentavos(g,c);
    }
    for(const c of datos.compras.filter(activo)){
      if(Math.round(pagado(datos,c)*100)>Math.round(c.importe*100))throw Error('Los pagos vinculados superan el importe de la compra «'+c.descripcion+'».');
    }
  }

  let apertura;
  function abrir(){
    if(!apertura)apertura=new Promise((resolve,reject)=>{
      if(!window.indexedDB){reject(Error('Este navegador no permite guardar la gestión de obra.'));return;}
      const req=indexedDB.open('addison-hctg-gestion',2);
      req.onupgradeneeded=()=>{
        if(!req.result.objectStoreNames.contains('gestion'))req.result.createObjectStore('gestion');
        if(!req.result.objectStoreNames.contains('avisos'))req.result.createObjectStore('avisos',{keyPath:'id'});
      };
      req.onsuccess=()=>{req.result.onversionchange=()=>req.result.close();resolve(req.result);};
      req.onerror=()=>reject(Error('No se pudo abrir el registro de gestión.'));
    });
    return apertura;
  }
  async function transaccion(operar=null){
    const base=await abrir();
    return new Promise((resolve,reject)=>{
      const tx=base.transaction(operar?['gestion','avisos']:['gestion'],operar?'readwrite':'readonly'),store=tx.objectStore('gestion');
      const req=store.get('registros');
      let resultado,error;
      req.onsuccess=()=>{
        try{
          resultado=req.result||vacio();
          if(operar){operar(resultado,tx.objectStore('avisos'));comprobar(resultado);store.put(resultado,'registros');}
        }catch(e){error=e;tx.abort();}
      };
      tx.oncomplete=()=>{resolve(resultado);if(operar)N.despertar();};
      tx.onabort=()=>reject(error||Error('El navegador no pudo guardar el registro.'));
    });
  }
  function visible(datos){
    if(A.puedeVerCostos)return datos;
    const compras=datos.compras.map(({requerimiento,cantidad,recibido,recepcion,fecha,anulado})=>
      ({requerimiento,cantidad,recibido,recepcion,fecha,anulado}));
    return {requerimientos:datos.requerimientos,compras,gastos:[]};
  }
  async function leer(){return visible(await transaccion());}
  async function guardar(tipo,r){
    if(!tipos.includes(tipo)||!puedeEditar(tipo))throw Error('Tu cuenta no tiene permiso para esta operación.');
    return visible(await transaccion((datos,avisos)=>{
      const previo=r.id?obtener(datos[tipo],r.id):null;
      if(r.id&&(!previo||previo.revision!==r.revision))throw Error('El registro cambió. Ábrelo de nuevo antes de guardar.');
      let valores=r;
      if(tipo==='requerimientos'&&!A.puedeGestion){
        if(previo&&(previo.autor!==A.usuario||previo.anulado))throw Error('Tu cuenta solo puede editar sus propios requerimientos activos.');
        valores={...r,anulado:false,directo:previo?.directo||0,fechaDirecto:previo?.fechaDirecto||'',respaldoDirecto:previo?.respaldoDirecto||''};
      }
      const limpio=normalizar(tipo,{...valores,id:previo?.id||crypto.randomUUID(),autor:previo?.autor||A.usuario,revision:(previo?.revision||0)+1});
      datos[tipo]=datos[tipo].filter(x=>x.id!==limpio.id).concat(limpio);
      const e=N.gestion(tipo,limpio,previo);
      if(e)avisos.put(e);
    }));
  }
  async function importar(doc){
    if(!A.puedeGestion)throw Error('Tu cuenta no tiene permiso para importar la gestión.');
    if(doc?.proyecto!=='HCTG-GESTION'||doc.version!==1||!tipos.every(t=>Array.isArray(doc.datos?.[t])))
      throw Error('Selecciona un respaldo de procura y gastos del hospital.');
    return transaccion((datos,avisos)=>{
      for(const tipo of tipos){
        for(const fila of doc.datos[tipo]){
          const r=normalizar(tipo,fila), previo=obtener(datos[tipo],r.id);
          if(previo&&JSON.stringify(previo)!==JSON.stringify(r))throw Error('El respaldo trae una versión distinta de «'+r.descripcion+'».');
          if(!previo){datos[tipo].push(r);avisos.put(N.gestion(tipo,r,null,true));}
        }
      }
    });
  }
  function totales(gastos){
    const suma={USD:0,VES:0};
    for(const g of gastos.filter(activo))suma[g.moneda]+=Math.round(g.importe*100);
    return {USD:suma.USD/100,VES:suma.VES/100};
  }
  window.HCTG_GESTION_DATOS=Object.freeze({vacio,tipos,clases,monedas,activo,puedeEditar,estadoReq,pagado,leer,guardar,importar,totales,avisos:()=>N.cola(abrir()),resolverAviso:(e,rev)=>N.resolver(abrir(),e,rev)});
})();

