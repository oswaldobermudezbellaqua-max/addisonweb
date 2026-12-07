(() => {
  'use strict';
  const M=window.HCTG;
  const nf2=new Intl.NumberFormat('es-VE',{maximumFractionDigits:2});
  const nf4=new Intl.NumberFormat('es-VE',{maximumFractionDigits:4});
  const diaMes=f=>f.slice(8,10)+'/'+f.slice(5,7);
  const n=v=>(Math.abs(v)<.01?nf4:nf2).format(v*100);
  const porcentaje=v=>v===null?'Pendiente':n(v)+' %';
  const brecha=v=>v===null?'—':(v>0?'+':'')+n(v)+' pp';

  function preparar(registros,fecha,mediciones=null){
    const aprobados=registros.filter(r=>M.cuenta(r)&&r.fecha<=fecha).sort((a,b)=>a.fecha.localeCompare(b.fecha));
    const real=aprobados.map(r=>[r.fecha,M.estadoAl(aprobados,r.fecha).real]);
    const validado=real.at(-1)?.[1]??null;
    const plan=M.planFecha(fecha);
    const parteDelDia=aprobados.find(r=>r.fecha===fecha);
    let conParte=validado, noAcreditados=0;
    if(mediciones!==null&&(mediciones.length||parteDelDia?.mediciones.length)){
      const cantidades=M.estadoAl(aprobados,fecha,true).cantidades;
      for(const m of mediciones){
        const p=M.porId.get(m.id);
        if(p.metodo==='Hito'&&p.qty===1&&Math.abs(m.qty-1)>1e-8){
          noAcreditados++;
          continue;
        }
        cantidades.set(p.id,(cantidades.get(p.id)||0)+m.qty);
      }
      conParte=Math.min(1,M.datos.partidas.reduce((a,p)=>a+M.credito(p,cantidades.get(p.id)||0),0));
      if(validado===null&&noAcreditados===mediciones.length)conParte=null;
    }
    return {fecha,real,validado,conParte,plan,noAcreditados,diferencia:conParte===null?null:conParte-plan};
  }

  function fechasEje(desde,hasta,maximo){
    const dias=M.diasEntre(desde,hasta);
    const pasos=Math.min(dias,maximo-1);
    if(!pasos)return [desde];
    return Array.from({length:pasos+1},(_,i)=>M.sumarDias(desde,Math.round(i*dias/pasos)));
  }

  function dibujar(canvas,corte,{arranque=false,rango=null,mostrarEstimado=true,dimensiones=null}={}){
    const ancho=dimensiones?.ancho??canvas?.clientWidth, alto=dimensiones?.alto??canvas?.clientHeight;
    if(!ancho||!alto)return;
    const dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(ancho*dpr);
    canvas.height=Math.round(alto*dpr);
    const ctx=canvas.getContext('2d');
    ctx.scale(dpr,dpr);

    const {finEstimado,finControl}=M.info;
    const inicio=rango?.desde??M.info.inicio;
    const finVista=rango?.hasta??(arranque?M.sumarDias(inicio,29):finControl);
    const reales=corte.real.filter(([fecha])=>fecha>=inicio&&(!(arranque||rango)||fecha<=finVista));
    const fin=reales.at(-1)?.[0]>finVista?reales.at(-1)[0]:finVista;
    const previstos=M.datos.dias.filter(d=>d.fecha>=inicio&&d.fecha<=finVista);
    if(rango&&finVista>finControl){
      if(inicio>finControl&&inicio!==finVista)previstos.push({fecha:inicio,plan:1,estimado:1});
      previstos.push({fecha:finVista,plan:1,estimado:1});
    }
    const recorte=rango&&(inicio!==M.info.inicio||finVista<finControl);
    const trayectoria=[
      ...(corte.reconstruidos||[]).filter(([f])=>f>=inicio&&f<=finVista).map(([f,v])=>[f,v,true]),
      ...reales.map(([f,v])=>[f,v,false])
    ].sort(([a],[b])=>a.localeCompare(b));
    const diario=recorte&&M.diasEntre(inicio,fin)<=6;
    const maximo=Math.max(...previstos.map(d=>mostrarEstimado?Math.max(d.plan,d.estimado):d.plan),...trayectoria.map(([,v])=>v));
    let paso=.25,techo=1;
    if(arranque||recorte){
      const minimo=arranque?.04:.01;
      if(recorte&&maximo<=.01)paso=.0025;
      else if(maximo<=(diario?.06:.04))paso=.01;
      else if(maximo<=.25)paso=.05;
      techo=Math.min(1,Math.max(minimo,Math.ceil((maximo-1e-12)/paso)*paso));
    }

    const anchoReducido=ancho<520;
    const izquierda=anchoReducido?(paso<.01?51:43):54;
    const derecha=ancho-24;
    const arriba=33;
    const abajo=alto-26;
    const dias=M.diasEntre(inicio,fin);
    const x=f=>dias?izquierda+(derecha-izquierda)*M.diasEntre(inicio,f)/dias:(izquierda+derecha)/2;
    const y=v=>abajo-(abajo-arriba)*v/techo;
    const azul='#0b5793', verde='#0e7376', rojo='#a62934';
    const texto='#465a74', cuadricula='#cbd8e8';
    const cierres=[inicio];
    if(arranque){
      cierres.push(...[6,14,21].map(d=>M.sumarDias(inicio,d)));
    }else{
      cierres.push(...previstos.filter(d=>d.fecha.slice(5,7)!==M.sumarDias(d.fecha,1).slice(5,7)
        && M.diasEntre(d.fecha,finVista)>7 && d.fecha!==inicio).map(d=>d.fecha));
    }
    cierres.push(finVista);
    if(fin>finVista){
      if(M.diasEntre(finVista,fin)<15)cierres.pop();
      cierres.push(fin);
    }
    const fechas=recorte?fechasEje(inicio,fin,ancho>=300&&(diario||!anchoReducido)?7:4):
      anchoReducido?cierres.filter((f,i)=>i===0||i===cierres.length-1||(i%2===0&&i<cierres.length-2)):cierres;

    ctx.fillStyle='#fff';
    ctx.fillRect(0,0,ancho,alto);
    ctx.lineWidth=1;
    ctx.strokeStyle=cuadricula;
    ctx.fillStyle=texto;
    ctx.font='600 12px "Segoe UI", Arial, sans-serif';
    ctx.textBaseline='middle';
    ctx.textAlign='left';
    ctx.fillText('Avance físico acumulado',anchoReducido?3:9,10);
    ctx.font='12px "Segoe UI", Arial, sans-serif';
    ctx.textAlign='right';
    for(let i=0;i<=Math.round(techo/paso);i++){
      const v=i*paso;
      ctx.beginPath();ctx.moveTo(izquierda,y(v));ctx.lineTo(derecha,y(v));ctx.stroke();
      ctx.fillText(nf2.format(v*100)+' %',izquierda-8,y(v));
    }
    ctx.textAlign='center';
    for(const f of fechas){
      ctx.beginPath();ctx.moveTo(x(f),arriba);ctx.lineTo(x(f),abajo);ctx.stroke();
      ctx.fillText(diaMes(f),x(f),abajo+14);
    }
    if((arranque||recorte)&&dias){
      ctx.fillStyle='#fdf1d9';
      for(const d of previstos.filter(d=>!d.laborable)){
        const desde=Math.max(izquierda,(x(d.fecha)+x(M.sumarDias(d.fecha,-1)))/2);
        const hasta=Math.min(derecha,(x(d.fecha)+x(M.sumarDias(d.fecha,1)))/2);
        ctx.fillRect(desde,arriba,hasta-desde,abajo-arriba);
      }
    }

    const planes=previstos.map(d=>[d.fecha,d.plan]);
    const estimados=previstos.map(d=>[d.fecha,d.estimado]);
    function trazo(serie){
      const [fecha,valor]=serie[0];
      ctx.moveTo(x(fecha),y(valor));
      for(const [f,v] of serie.slice(1))ctx.lineTo(x(f),y(v));
    }
    if(dias){
      ctx.fillStyle='rgba(14,115,118,.09)';
      ctx.beginPath();trazo(planes);
      ctx.lineTo(x(finVista),abajo);ctx.lineTo(izquierda,abajo);ctx.closePath();ctx.fill();
    }

    if(!rango&&corte.fecha>=inicio&&corte.fecha<=fin){
      ctx.strokeStyle='#91a8bf';ctx.setLineDash([3,3]);
      ctx.beginPath();ctx.moveTo(x(corte.fecha),arriba);ctx.lineTo(x(corte.fecha),abajo);ctx.stroke();
      ctx.setLineDash([]);
    }
    function linea(serie,color,rayas=[]){
      if(serie.length<2)return;
      ctx.lineWidth=2.6;ctx.strokeStyle=color;
      ctx.lineJoin='round';ctx.setLineDash(rayas);
      ctx.beginPath();trazo(serie);ctx.stroke();ctx.setLineDash([]);
    }
    function punto([fecha,valor],color,hueco=false,radio=4.4){
      ctx.fillStyle=hueco?'#fff':color;
      ctx.strokeStyle=hueco?color:'#fff';
      ctx.lineWidth=hueco?1.8:1.2;
      ctx.beginPath();ctx.arc(x(fecha),y(valor),radio,0,Math.PI*2);ctx.fill();ctx.stroke();
    }
    function marca(fecha,valor,color,etiqueta,dx,dy,alineacion){
      punto([fecha,valor],color);
      if(!etiqueta||anchoReducido)return;
      ctx.font='600 12px "Segoe UI", Arial, sans-serif';
      ctx.textAlign=alineacion;ctx.fillStyle=color;
      ctx.fillText(etiqueta,x(fecha)+dx,y(valor)+dy);
    }
    linea(planes,verde);
    if(mostrarEstimado)linea(estimados,azul,[6,4]);
    if(arranque){
      for(const f of [cierres[1],cierres[2],finVista]){
        const {plan,estimado}=M.calendario.get(f);
        if(mostrarEstimado)punto([f,estimado],azul);
        const alFinal=f===finVista;
        marca(f,plan,verde,nf2.format(plan*100)+' %',alFinal?-7:8,alFinal?-12:14,alFinal?'right':'left');
      }
    }else if(!recorte){
      const v=M.calendario.get(finEstimado).plan;
      if(mostrarEstimado)marca(finEstimado,1,azul,'100 % el '+diaMes(finEstimado),-7,-12,'right');
      marca(finControl,1,verde,'100 % el '+diaMes(finControl),-5,-12,'right');
      marca(finEstimado,v,verde,nf2.format(v*100)+' %',8,14,'left');
    }else{
      if(mostrarEstimado)punto(estimados.at(-1),azul);
      punto(planes.at(-1),verde);
    }
    linea(trayectoria,rojo);
    const radio=diario?4.8:trayectoria.length>35?2.7:3.6;
    for(const [f,v,hueco] of trayectoria)punto([f,v],rojo,hueco,radio);
  }

  window.HCTG_CURVA=Object.freeze({preparar,dibujar,porcentaje,brecha,fechasEje});
})();
