(() => {
  'use strict';
  const M=window.HCTG;
  const paquetes=new Map(M.datos.programa.map(p=>[p.id,p]));
  const porPaquete=new Map(M.datos.programa.map(p=>[p.id,[]]));
  for(const partida of M.datos.partidas)porPaquete.get(partida.paquete).push(partida);
  const limites=new Map(M.datos.programa.map(p=>[p.id,p.pre.split(' · ').filter(Boolean).map(t=>{
    const [id,tipo]=t.split(' ');
    return {id,tipo,nombre:paquetes.get(id)?.nombre||id};
  })]));
  const cubre=(valor,meta)=>valor+1e-8>=meta;
  const jornadasPrevias=(fecha,inicio=M.info.inicio)=>Array.from({length:7},(_,i)=>M.sumarDias(fecha,i-7)).filter(f=>f>=inicio);

  function seguimiento(registros,fecha){
    const parte=registros.find(r=>r.fecha===fecha);
    const confirmado=parte&&M.cuenta(parte);
    const dia=M.calendario.get(fecha);
    const mediciones=new Map(confirmado?parte.mediciones.map(m=>[m.id,m.qty]):[]);
    const anterior=M.estadoAl(registros,fecha,true).cantidades;
    const ejecutado=M.estadoAl(registros,fecha).cantidades;
    const hitos=new Map(), inicioCualitativo=new Set();
    const tareasConfirmadas=new Set(confirmado?parte.tareas||[]:[]);
    for(const r of registros){
      if(r.fecha>fecha||!M.cuenta(r))continue;
      for(const id of r.hitos||[])hitos.set(id,r.fecha);
      for(const id of r.tareas||[])inicioCualitativo.add(id);
    }
    const avance=new Map(M.datos.programa.map(p=>{
      const partidas=porPaquete.get(p.id);
      const iniciado=p.hito?hitos.has(p.id):inicioCualitativo.has(p.id)||partidas.some(a=>(ejecutado.get(a.id)||0)>0);
      const cerrado=p.hito?hitos.has(p.id):partidas.length>0&&partidas.every(a=>cubre(ejecutado.get(a.id)||0,a.qty));
      return [p.id,{iniciado,cerrado}];
    }));
    const ayer=M.sumarDias(fecha,-1);
    const resumen=M.datos.programa.map(p=>{
      const {iniciado,cerrado}=avance.get(p.id);
      const prerequisitos=limites.get(p.id);
      const bloqueos=prerequisitos.filter(r=>{
        const real=avance.get(r.id);
        return r.tipo==='FC'?!real?.cerrado:r.tipo==='CC'?!real?.iniciado:true;
      });
      const detalle=porPaquete.get(p.id).map(a=>{
        const plan=M.planCantidad(a,fecha)-M.planCantidad(a,ayer);
        const real=mediciones.get(a.id)||0;
        return {id:a.id,nombre:a.nombre,unidad:a.unidad,plan,real,previo:anterior.get(a.id)||0,base:a.qty};
      }).filter(a=>a.plan>1e-8||a.real>0);
      const programada=p.hito?p.inicio===fecha:!!dia?.laborable&&p.inicio<=fecha&&fecha<=p.fin;
      const reportada=p.hito?hitos.get(p.id)===fecha:tareasConfirmadas.has(p.id)||detalle.some(a=>a.real>0);
      const metas=detalle.filter(a=>a.plan>1e-8);
      const cubierta=cerrado||(!p.hito&&(metas.length?metas.every(a=>cubre(a.real,a.plan)||cubre(a.previo+a.real,a.base)):reportada));
      const estado=reportada&&!programada?'reportada':cubierta?'hecha':reportada?'parcial':'pendiente';
      const lista=!cerrado&&!bloqueos.length&&(p.inicio<=fecha||prerequisitos.length>0);
      return {paquete:p,estado,programada,reportada,detalle,bloqueos,lista,iniciado,cerrado};
    });
    const tareas=resumen.filter(x=>x.programada||x.reportada);
    const disponibilidad=resumen.filter(x=>x.lista).sort((a,b)=>a.paquete.inicio.localeCompare(b.paquete.inicio));
    const previstas=tareas.filter(t=>t.programada);
    return {
      dia,parte,confirmado,tareas,disponibilidad,
      prioridadConfirmada:!!(confirmado&&parte.programaCumplido),
      previstas:previstas.length,
      hechas:previstas.filter(x=>x.estado==='hecha').length,
      parciales:previstas.filter(x=>x.estado==='parcial').length,
      pendientes:previstas.filter(x=>x.estado==='pendiente').length
    };
  }
  window.HCTG_PLAN=Object.freeze({seguimiento,jornadasPrevias});
})();

