(() => {
  'use strict';
  async function descargar(documento,codigo,curva){
    const {PDFDocument,StandardFonts,PageSizes,rgb}=window.PDFLib;
    const pdf=await PDFDocument.create();
    const normal=await pdf.embedFont(StandardFonts.Helvetica);
    const negrita=await pdf.embedFont(StandardFonts.HelveticaBold);
    const caracteres=new Set(normal.getCharacterSet());
    const limpio=text=>Array.from(text.trim(),c=>{
      if(c==='\n'||caracteres.has(c.codePointAt(0)))return c;
      const simple=c.normalize('NFD')[0];
      return caracteres.has(simple.codePointAt(0))?simple:' ';
    }).join('');
    const color=hex=>rgb(...hex.match(/../g).map(c=>parseInt(c,16)/255));
    const azul=color('153857'), tinta=color('233a50'), suave=color('536b83');
    const borde=color('d4e0ea'), fondo=color('eff4f8'), blanco=rgb(1,1,1);
    const cabecera=documento.querySelector('.doc-cab');
    const titulo=cabecera.querySelector('h1').textContent;
    const lineasCab=[...cabecera.querySelectorAll('p')].map(p=>p.textContent);
    pdf.setTitle(codigo+' · '+titulo);
    pdf.setAuthor('SUMINISTROS ADDISON, C.A.');
    pdf.setLanguage('es');
    const res=await fetch(documento.querySelector('.doc-marca img').src);
    if(!res.ok)throw Error('No se pudo cargar el logotipo ADDISON.');
    const logo=await pdf.embedPng(await res.arrayBuffer());
    const [ancho,alto]=PageSizes.A4;
    const margen=32, contenido=ancho-2*margen, fondoPagina=alto-38;
    let pagina,y;

    function escribir(s,x,top,{font=normal,size=9.5,fill=tinta}={}){
      pagina.drawText(limpio(s),{x,y:alto-top-size,font,size,color:fill});
    }
    function caja(x,top,w,h,fill){
      pagina.drawRectangle({x,y:alto-top-h,width:w,height:h,color:fill});
    }
    function regla(top){
      pagina.drawLine({start:{x:margen,y:alto-top},end:{x:ancho-margen,y:alto-top},thickness:.7,color:borde});
    }
    function nuevaPagina(){
      pagina=pdf.addPage(PageSizes.A4);
      const d=logo.scaleToFit(57,32);
      pagina.drawImage(logo,{x:margen,y:alto-29-d.height,width:d.width,height:d.height});
      escribir('SUMINISTROS ADDISON, C.A.',margen+68,30,{font:negrita,size:11,fill:azul});
      escribir('RIF J-40254910-5 · Unidad de Imagenología HCTG · Fase 1',margen+68,45,{size:8,fill:suave});
      escribir(codigo,ancho-margen-negrita.widthOfTextAtSize(codigo,8.5),32,{font:negrita,size:8.5,fill:azul});
      regla(64);
      y=76;
    }
    function cabe(h){
      if(y+h>fondoPagina)nuevaPagina();
    }
    function envolver(text,w,font=normal,size=9.5){
      return limpio(text).split('\n').flatMap(frase=>{
        const palabras=frase.split(/\s+/).filter(Boolean), lineas=[];
        let linea='';
        for(const palabra of palabras){
          if(linea&&font.widthOfTextAtSize(linea+' '+palabra,size)>w){
            lineas.push(linea);
            linea='';
          }
          if(font.widthOfTextAtSize(palabra,size)>w){
            for(const letra of palabra){
              if(linea&&font.widthOfTextAtSize(linea+letra,size)>w){lineas.push(linea);linea='';}
              linea+=letra;
            }
          }else linea+=(linea?' ':'')+palabra;
        }
        lineas.push(linea);
        return lineas;
      });
    }
    function parrafo(s){
      for(const linea of envolver(s,contenido)){
        cabe(13);
        escribir(linea,margen,y);
        y+=13;
      }
      y+=6;
    }
    function subtitulo(s){
      cabe(43);
      escribir(s,margen,y,{font:negrita,size:11,fill:azul});
      y+=18;
    }

    function tabla(elemento,seccion){
      const indices=Array.from(elemento.rows);
      const cab=indices.shift();
      if(!cab)return;
      const n=cab.cells.length;
      const proporciones=n===2?[.73,.27]:n===3?[.63,.18,.19]:
        cab.cells[0].textContent==='Fecha'?(n===5?[.11,.17,.17,.16,.39]:[.12,.30,.17,.41]):
        n===5?[.45,.13,.13,.13,.16]:[.54,.15,.16,.15];
      const anchos=proporciones.map(f=>f*contenido);
      function celdas(fila,esCab){
        const font=esCab?negrita:normal;
        return Array.from(fila.cells).map((celda,i)=>envolver(celda.innerText,anchos[i]-12,font,esCab?8.6:8.8));
      }
      const titulos=celdas(cab,true);
      function altura(lineas){return Math.max(...lineas.map(l=>l.length))*11+10;}
      function fila(lineas,esCab=false,alternar=false){
        let x=margen;
        const h=altura(lineas);
        if(esCab||alternar)caja(margen,y,contenido,h,esCab?borde:fondo);
        lineas.forEach((col,i)=>{
          col.forEach((l,j)=>escribir(l,x+6,y+5+11*j,{font:esCab?negrita:normal,size:esCab?8.6:8.8}));
          x+=anchos[i];
        });
        y+=h;
        regla(y);
      }
      const altoCabecera=altura(titulos);
      const primeraFila=indices[0]?altura(celdas(indices[0],false).map(l=>l.slice(0,3))):0;
      cabe(18+altoCabecera+primeraFila);
      subtitulo(seccion);
      fila(titulos,true);
      function continuar(){
        nuevaPagina();
        subtitulo(seccion+' · continuación');
        fila(titulos,true);
      }
      for(const [i,row] of indices.entries()){
        let pendientes=celdas(row,false);
        const alto=altura(pendientes);
        if(alto<=fondoPagina-94-altoCabecera&&y+alto>fondoPagina)continuar();
        while(pendientes.some(l=>l.length)){
          const disponibles=Math.floor((fondoPagina-y-10)/11);
          if(disponibles<1){continuar();continue;}
          fila(pendientes.map(l=>l.slice(0,disponibles)),false,i%2===1);
          pendientes=pendientes.map(l=>l.slice(disponibles));
        }
      }
      y+=14;
    }

    async function grafica(seccion){
      const canvas=document.createElement('canvas');
      window.HCTG_CURVA.dibujar(canvas,curva.corte,{rango:curva.rango,dimensiones:{ancho:1040,alto:390}});
      const imagen=await pdf.embedPng(canvas.toDataURL('image/png'));
      const h=contenido*390/1040;
      const leyenda=[...seccion.querySelectorAll('.leyenda span')];
      const colores={'serie-estimado':'0b5793','serie-plan':'0e7376','serie-real':'a62934','serie-punto-estimado':'a62934'};
      cabe(h+64);
      subtitulo(seccion.querySelector('h2').textContent);
      let x=margen;
      for(const span of leyenda){
        const muestra=color(colores[span.className]);
        const texto=limpio(span.textContent);
        if(span.classList.contains('serie-punto-estimado'))
          pagina.drawCircle({x:x+6,y:alto-y-6,size:3.2,borderColor:muestra,borderWidth:1.2,color:blanco});
        else caja(x,y+5,12,2,muestra);
        escribir(texto,x+16,y,{size:8,fill:suave});
        x+=normal.widthOfTextAtSize(texto,8)+27;
      }
      y+=16;
      pagina.drawImage(imagen,{x:margen,y:alto-y-h,width:contenido,height:h});
      y+=h+4;
      const nota=seccion.querySelector('.nota');
      if(nota)parrafo(nota.innerText);
    }

    async function fotos(seccion){
      const figuras=[...seccion.querySelectorAll('figure')];
      if(!figuras.length)return;
      const anchoFoto=(contenido-14)/2, altoFoto=127;
      for(let i=0;i<figuras.length;i+=2){
        const fila=figuras.slice(i,i+2).map(figura=>({
          src:figura.querySelector('img').src,
          lineas:envolver(figura.querySelector('figcaption').innerText,anchoFoto-12,normal,8.5)
        }));
        const h=altoFoto+Math.max(...fila.map(f=>f.lineas.length))*11+16;
        const vieneDeAntes=y+h+(i===0?18:0)>fondoPagina;
        if(vieneDeAntes)nuevaPagina();
        if(i===0||vieneDeAntes)subtitulo(i?'Registro fotográfico · continuación':'Registro fotográfico');
        for(const [j,foto] of fila.entries()){
          const x=margen+j*(anchoFoto+14);
          caja(x,y,anchoFoto,h,fondo);
          const jpg=await pdf.embedJpg(foto.src);
          const dim=jpg.scaleToFit(anchoFoto-16,altoFoto-12);
          pagina.drawImage(jpg,{x:x+(anchoFoto-dim.width)/2,y:alto-y-(altoFoto+dim.height)/2,width:dim.width,height:dim.height});
          foto.lineas.forEach((l,k)=>escribir(l,x+6,y+altoFoto+5+11*k,{size:8.5}));
        }
        y+=h+10;
      }
    }

    nuevaPagina();
    caja(margen,y,contenido,64,azul);
    escribir(titulo,margen+12,y+10,{font:negrita,size:16,fill:blanco});
    lineasCab.forEach((l,i)=>escribir(l,margen+12,y+33+i*13,{size:9,fill:blanco}));
    y+=75;
    const kpis=[...documento.querySelectorAll('.doc-kpis > div')];
    const kw=(contenido-12)/3;
    kpis.forEach((k,i)=>{
      const x=margen+i*(kw+6);
      caja(x,y,kw,42,fondo);
      escribir(k.querySelector('span').textContent,x+8,y+7,{size:8,fill:suave});
      escribir(k.querySelector('b').textContent,x+8,y+20,{font:negrita,size:13,fill:azul});
    });
    y+=52;
    let seccion='';
    for(const bloque of documento.children){
      if(bloque.matches('.doc-marca,.doc-cab,.doc-kpis,.doc-pie'))continue;
      if(bloque.matches('.curva-documento'))await grafica(bloque);
      else if(bloque.matches('.registro-reporte'))await fotos(bloque);
      else if(bloque.matches('h2'))seccion=bloque.innerText;
      else{
        const t=bloque.querySelector('table');
        if(t)tabla(t,seccion);
        else{
          if(seccion)subtitulo(seccion);
          parrafo(bloque.innerText);
        }
        seccion='';
      }
    }
    const paginas=pdf.getPages();
    paginas.forEach((p,i)=>{
      pagina=p;
      regla(alto-32);
      escribir('SUMINISTROS ADDISON, C.A. · Plan y pesos ADD-HCTG-CTR-01 Rev00 · Ajuste 03',margen,alto-27,{size:7.5,fill:suave});
      escribir((i+1)+' / '+paginas.length,ancho-margen-22,alto-27,{size:7.5,fill:suave});
    });
    const url=URL.createObjectURL(new Blob([await pdf.save()],{type:'application/pdf'}));
    const enlace=document.createElement('a');
    enlace.href=url;
    enlace.download=codigo+'.pdf';
    document.body.append(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  window.HCTG_PDF=Object.freeze({descargar});
})();
