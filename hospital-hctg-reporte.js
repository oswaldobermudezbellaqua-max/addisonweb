(() => {
  'use strict';
  const M=window.HCTG,C=window.HCTG_CURVA;
  const inicio='2026-11-30',fin='2026-12-06';
  // Distribución de referencia según jornadas documentadas. Lo que carece
  // de fecha de metrado o de aceptación se reconoce al cierre registrado.
  const distribucion={
    '01.01':[[0,.7],[2,.3]],
    '01.02':[[0,1]],
    '02.01':[[2,.3],[3,.4],[4,.3]],
    '02.02':[[2,.2],[3,.3],[4,.3],[6,.2]],
    '02.03':[[3,.35],[6,.65]],
    '02.04':[[5,.5],[6,.5]],
    '02.07':[[3,.35],[6,.65]],
  };
  const actividades=[
    'Topografía del terreno y revisión de tanquillas y servicios existentes.',
    'Coordinación de topografía. El metrado estimado se mantiene al nivel anterior.',
    'Inicio del movimiento de tierra, desbroce y remoción de capa vegetal.',
    'Desbroce, remoción, carga de sobrantes y perforaciones para el estudio geotécnico.',
    'Continuidad del descapote. Se informó el retiro de cerca del 80 % de la capa vegetal.',
    'Ingreso del relleno seleccionado, extendido, riego y compactación.',
    'Continuidad del relleno y cierre validado de las mediciones de la semana.',
  ];
  function reconstruir(registros){
    const partes=registros.filter(r=>M.cuenta(r)&&r.fecha>=inicio&&r.fecha<=fin);
    if(partes.length!==1||partes[0].fecha!==fin||!partes[0].mediciones.length)return [];
    const acumulados=new Map(M.estadoAl(registros,inicio,true).cantidades);
    const mediciones=partes[0].mediciones;
    let anterior=M.estadoAl(registros,inicio,true).real??0;
    return actividades.map((actividad,dia)=>{
      for(const {id,qty} of mediciones){
        const fraccion=(distribucion[id]||[[6,1]]).find(([d])=>d===dia)?.[1]??0;
        acumulados.set(id,(acumulados.get(id)||0)+qty*fraccion);
      }
      const fecha=M.sumarDias(inicio,dia);
      const real=fecha===fin?M.estadoAl(registros,fin).real:
        Math.min(1,M.datos.partidas.reduce((s,p)=>s+M.credito(p,acumulados.get(p.id)||0),0));
      const punto={fecha,real,dia:real-anterior,actividad,estimado:fecha!==fin,plan:M.planFecha(fecha)};
      anterior=real;
      return punto;
    });
  }
  function preparar(registros,fecha,mediciones=null){
    const corte=C.preparar(registros,fecha,mediciones);
    corte.reconstruidos=reconstruir(registros)
      .filter(p=>p.estimado&&p.fecha<=fecha)
      .map(p=>[p.fecha,p.real]);
    return corte;
  }
  function ultimosDias(fecha){
    const desde=M.sumarDias(fecha,-6);
    return {desde:desde<M.info.inicio?M.info.inicio:desde,hasta:fecha};
  }
  function curva(registros,rango){
    const corte=preparar(registros,rango.fin);
    const ventana=rango.inicio===inicio?{desde:inicio,hasta:rango.fin}:ultimosDias(rango.fin);
    return {corte,rango:ventana};
  }
  window.HCTG_REPORTES=Object.freeze({inicio,fin,reconstruir,preparar,ultimosDias,curva});
})();
