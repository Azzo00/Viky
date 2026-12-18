/* Viky Rana — personaggio 3D procedurale leggero (WebGL, nessuna dipendenza).
   Saluta, salta, gira e fa l'occhiolino negli intermezzi.
   Se WebGL non è disponibile o l'utente riduce il movimento,
   resta visibile l'immagine di riserva già presente nella pagina. */
(function () {
  'use strict';
  var riduci = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (riduci) return;

  var VS = [
    'attribute vec3 aPos; attribute vec3 aNorm;',
    'uniform mat4 uMVP; uniform mat4 uModel;',
    'varying vec3 vNorm; varying vec3 vWorld;',
    'void main(){ vec4 w=uModel*vec4(aPos,1.0); vWorld=w.xyz;',
    ' vNorm=normalize(mat3(uModel[0].xyz,uModel[1].xyz,uModel[2].xyz)*aNorm);',
    ' gl_Position=uMVP*vec4(aPos,1.0); }'
  ].join('\n');
  var FS = [
    'precision mediump float;',
    'uniform vec3 uColor; uniform float uAlpha;',
    'varying vec3 vNorm; varying vec3 vWorld;',
    'void main(){ vec3 n=normalize(vNorm);',
    ' vec3 l=normalize(vec3(-0.45,0.85,0.75));',
    ' float diff=max(dot(n,l),0.0);',
    ' float rim=pow(1.0-abs(n.z),2.0)*0.18;',
    ' vec3 c=uColor*(0.48+0.62*diff)+rim;',
    ' gl_FragColor=vec4(c,uAlpha); }'
  ].join('\n');

  function ident() { return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; }
  function mul(a,b){ var o=new Array(16); for(var c=0;c<4;c++)for(var r=0;r<4;r++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;} return o; }
  function tr(x,y,z){ var m=ident(); m[12]=x;m[13]=y;m[14]=z; return m; }
  function sc(x,y,z){ var m=ident(); m[0]=x;m[5]=y;m[10]=z; return m; }
  function rx(a){ var c=Math.cos(a),s=Math.sin(a),m=ident(); m[5]=c;m[6]=s;m[9]=-s;m[10]=c; return m; }
  function ry(a){ var c=Math.cos(a),s=Math.sin(a),m=ident(); m[0]=c;m[2]=-s;m[8]=s;m[10]=c; return m; }
  function rz(a){ var c=Math.cos(a),s=Math.sin(a),m=ident(); m[0]=c;m[1]=s;m[4]=-s;m[5]=c; return m; }
  function chain(){ var m=ident(); for(var i=0;i<arguments.length;i++) m=mul(m,arguments[i]); return m; }
  function persp(fov,asp,n,f){ var t=1/Math.tan(fov/2),m=new Array(16).fill(0); m[0]=t/asp;m[5]=t;m[10]=(f+n)/(n-f);m[11]=-1;m[14]=2*f*n/(n-f); return m; }

  function sphereGeo(seg, rings) {
    var pos=[], nor=[], idx=[];
    for (var y=0;y<=rings;y++) {
      var v=y/rings, phi=v*Math.PI;
      for (var x=0;x<=seg;x++) {
        var u=x/seg, th=u*Math.PI*2;
        var px=Math.sin(phi)*Math.cos(th), py=Math.cos(phi), pz=Math.sin(phi)*Math.sin(th);
        pos.push(px,py,pz); nor.push(px,py,pz);
      }
    }
    for (var yy=0;yy<rings;yy++) for (var xx=0;xx<seg;xx++) {
      var a=yy*(seg+1)+xx, b=a+seg+1;
      idx.push(a,b,a+1, b,b+1,a+1);
    }
    return {pos:pos,nor:nor,idx:idx};
  }
  function cylGeo(seg) {
    var pos=[],nor=[],idx=[];
    for (var i=0;i<=seg;i++) {
      var a=i/seg*Math.PI*2, c=Math.cos(a), s=Math.sin(a);
      pos.push(c,-0.5,s, c,0.5,s); nor.push(c,0,s, c,0,s);
    }
    for (var j=0;j<seg;j++){ var a2=j*2; idx.push(a2,a2+1,a2+2, a2+1,a2+3,a2+2); }
    var base=pos.length/3;
    pos.push(0,-0.5,0, 0,0.5,0); nor.push(0,-1,0, 0,1,0);
    for (var k=0;k<seg;k++){ idx.push(base,k*2,(k+1)*2); idx.push(base+1,(k+1)*2+1,k*2+1); }
    return {pos:pos,nor:nor,idx:idx};
  }
  function boxGeo() {
    var f=[[[0,0,1],[ -1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[0,0,-1],[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],
      [[1,0,0],[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,0,0],[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],
      [[0,1,0],[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[0,-1,0],[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]];
    var pos=[],nor=[],idx=[];
    f.forEach(function(face,i){ var n=face[0]; for(var j=1;j<5;j++){pos.push(face[j][0]*.5,face[j][1]*.5,face[j][2]*.5);nor.push(n[0],n[1],n[2]);} var a=i*4; idx.push(a,a+1,a+2,a,a+2,a+3); });
    return {pos:pos,nor:nor,idx:idx};
  }
  function torusGeo(seg, tubeSeg, tube) {
    var pos=[],nor=[],idx=[];
    for(var i=0;i<=seg;i++){ var a=i/seg*Math.PI*2;
      for(var j=0;j<=tubeSeg;j++){ var b=j/tubeSeg*Math.PI*2;
        var cx=Math.cos(a), cy=Math.sin(a);
        var px=(1+tube*Math.cos(b))*cx, py=(1+tube*Math.cos(b))*cy, pz=tube*Math.sin(b);
        pos.push(px,py,pz); nor.push(Math.cos(b)*cx,Math.cos(b)*cy,Math.sin(b));
      } }
    for(var x=0;x<seg;x++)for(var y=0;y<tubeSeg;y++){var a2=x*(tubeSeg+1)+y,b2=a2+tubeSeg+1;idx.push(a2,b2,a2+1,b2,b2+1,a2+1);}
    return {pos:pos,nor:nor,idx:idx};
  }

  var C = {
    verde:[0.25,0.72,0.34], verdeChiaro:[0.62,0.9,0.52], crema:[1,0.95,0.78],
    rosa:[1,0.45,0.66], rosaScuro:[0.9,0.25,0.48], capelli:[0.32,0.18,0.09],
    nero:[0.05,0.06,0.08], bianco:[1,1,1], oro:[1,0.78,0.18],
    rosso:[0.85,0.12,0.22], viola:[0.55,0.25,0.85], bolla:[0.65,0.92,1]
  };

  function mount(host) {
    if (!host || host.dataset.sbViky3d) return null;
    var canvas = document.createElement('canvas');
    canvas.className = 'sb-viky-rana-canvas';
    canvas.setAttribute('aria-hidden','true');
    var gl = canvas.getContext('webgl', {alpha:true, antialias:true}) ||
             canvas.getContext('experimental-webgl', {alpha:true, antialias:true});
    if (!gl) return null;
    host.dataset.sbViky3d = '1';
    host.appendChild(canvas);

    function shader(type, src){ var s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){ gl.deleteShader(s); return null; } return s; }
    var vs=shader(gl.VERTEX_SHADER,VS), fs=shader(gl.FRAGMENT_SHADER,FS);
    if(!vs||!fs){ canvas.remove(); delete host.dataset.sbViky3d; return null; }
    var prog=gl.createProgram(); gl.attachShader(prog,vs); gl.attachShader(prog,fs); gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){ canvas.remove(); delete host.dataset.sbViky3d; return null; }
    gl.useProgram(prog);
    var loc={pos:gl.getAttribLocation(prog,'aPos'),nor:gl.getAttribLocation(prog,'aNorm'),
      mvp:gl.getUniformLocation(prog,'uMVP'),model:gl.getUniformLocation(prog,'uModel'),
      color:gl.getUniformLocation(prog,'uColor'),alpha:gl.getUniformLocation(prog,'uAlpha')};

    function buffer(geo){
      function b(target,data){ var x=gl.createBuffer(); gl.bindBuffer(target,x); gl.bufferData(target,data,gl.STATIC_DRAW); return x; }
      return {p:b(gl.ARRAY_BUFFER,new Float32Array(geo.pos)), n:b(gl.ARRAY_BUFFER,new Float32Array(geo.nor)),
        i:b(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(geo.idx)), count:geo.idx.length};
    }
    var GEO={sfera:buffer(sphereGeo(22,16)), cilindro:buffer(cylGeo(18)), cubo:buffer(boxGeo()), anello:buffer(torusGeo(28,10,0.09))};
    var proj, view=tr(0,-0.05,-6.4);

    function draw(geo, model, color, alpha){
      var g=GEO[geo];
      gl.bindBuffer(gl.ARRAY_BUFFER,g.p); gl.enableVertexAttribArray(loc.pos); gl.vertexAttribPointer(loc.pos,3,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ARRAY_BUFFER,g.n); gl.enableVertexAttribArray(loc.nor); gl.vertexAttribPointer(loc.nor,3,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.i);
      gl.uniformMatrix4fv(loc.model,false,model);
      gl.uniformMatrix4fv(loc.mvp,false,chain(proj,view,model));
      gl.uniform3fv(loc.color,color); gl.uniform1f(loc.alpha,alpha==null?1:alpha);
      gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_SHORT,0);
    }
    function part(geo,parent,x,y,z,sx,sy,sz,color,rot,alpha){
      var m=chain(parent,tr(x,y,z),rot||ident(),sc(sx,sy,sz));
      draw(geo,m,color,alpha); return m;
    }

    function render(tms){
      if(!canvas.isConnected) return;
      var rect=canvas.getBoundingClientRect();
      if(rect.width<10 || document.hidden){ requestAnimationFrame(render); return; }
      var dpr=Math.min(window.devicePixelRatio||1,2);
      var w=Math.round(rect.width*dpr), h=Math.round(rect.height*dpr);
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      gl.viewport(0,0,w,h); proj=persp(0.72,w/h,0.1,30);
      gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);

      var t=tms/1000, cycle=t%5.2;
      var salto=Math.max(0,Math.sin(Math.min(Math.max((cycle-1.35)/0.85,0),1)*Math.PI))*0.42;
      var gira=cycle>2.35&&cycle<3.45 ? (cycle-2.35)/1.1*Math.PI*2 : 0;
      var saluta=cycle<1.35||cycle>4.25;
      var onda=saluta?Math.sin(t*10)*0.55:Math.sin(t*2.2)*0.12;
      var occhiolino=cycle>3.65&&cycle<4.2 ? Math.sin((cycle-3.65)/0.55*Math.PI) : 0;
      var respiro=Math.sin(t*2.4)*0.025;
      var root=chain(tr(0,-0.18+salto,0),ry(gira+Math.sin(t*0.8)*0.08),rz(Math.sin(t*2.1)*0.025));

      /* ombra morbida */
      part('sfera',ident(),0,-1.72,0,0.95-salto*0.35,0.08,0.42,[0.02,0.2,0.3],null,0.28);

      /* gambe e piedi */
      [-1,1].forEach(function(s){
        var gamba=chain(root,tr(s*0.34,-1.05,0),rz(s*(0.12+salto*0.25)));
        part('cilindro',gamba,0,-0.22,0,0.17,0.62,0.17,C.verde);
        part('sfera',gamba,s*0.08,-0.58,0.13,0.34,0.14,0.48,C.verdeChiaro);
        part('sfera',gamba,s*0.2,-0.55,0.48,0.11,0.1,0.14,C.verde);
      });

      /* corpo maglietta rosa */
      part('sfera',root,0,-0.48,0,0.78,0.82+respiro,0.58,C.rosa);
      part('sfera',root,0,-0.62,0.42,0.5,0.58,0.24,C.crema);
      part('anello',root,0,-0.18,0.48,0.22,0.22,0.22,C.oro,rx(0.15));
      part('sfera',root,0,-0.42,0.58,0.09,0.12,0.05,C.rosso);

      /* braccio sinistro con lamponi */
      var braccioSx=chain(root,tr(-0.72,-0.28,0.05),rz(-0.75+Math.sin(t*2.3)*0.08),rx(-0.25));
      part('cilindro',braccioSx,0,-0.34,0,0.16,0.72,0.16,C.verde);
      part('sfera',braccioSx,0,-0.76,0.08,0.2,0.18,0.2,C.verdeChiaro);
      [[-0.1,-0.92,0.22],[0.08,-0.94,0.24],[0,-0.82,0.3]].forEach(function(p){
        part('sfera',braccioSx,p[0],p[1],p[2],0.13,0.15,0.13,C.rosso);
        part('sfera',braccioSx,p[0],p[1]+0.13,p[2],0.07,0.05,0.07,C.verde);
      });

      /* braccio destro che saluta */
      var braccioDx=chain(root,tr(0.72,-0.24,0.05),rz(saluta?2.55+onda:0.72+onda),rx(-0.12));
      part('cilindro',braccioDx,0,-0.36,0,0.16,0.76,0.16,C.verde);
      part('sfera',braccioDx,0,-0.8,0.05,0.21,0.2,0.2,C.verdeChiaro);
      [-0.13,0,0.13].forEach(function(x){ part('sfera',braccioDx,x,-0.98,0.08,0.07,0.14,0.07,C.verde); });
      part('sfera',braccioDx,0.02,-0.86,0.24,0.055,0.055,0.04,C.viola);

      /* testa rana */
      var testa=chain(root,tr(0,0.62,0),rz(Math.sin(t*1.7)*0.045),ry(Math.sin(t*0.9)*0.1));
      part('sfera',testa,0,0,0,0.82,0.68,0.66,C.verde);
      part('sfera',testa,0,-0.22,0.48,0.58,0.36,0.3,C.verdeChiaro);
      part('sfera',testa,-0.5,-0.12,0.55,0.18,0.12,0.08,C.rosa);
      part('sfera',testa,0.5,-0.12,0.55,0.18,0.12,0.08,C.rosa);

      /* capelli castani */
      part('sfera',testa,0,0.42,-0.18,0.78,0.42,0.58,C.capelli);
      part('sfera',testa,-0.72,0.02,-0.08,0.24,0.58,0.34,C.capelli,rz(0.12));
      part('sfera',testa,0.72,0.02,-0.08,0.24,0.58,0.34,C.capelli,rz(-0.12));
      part('sfera',testa,-0.35,0.48,0.42,0.34,0.2,0.2,C.capelli,rz(-0.25));
      part('sfera',testa,0.34,0.5,0.4,0.36,0.2,0.2,C.capelli,rz(0.22));

      /* occhi, pupille, occhiali neri e occhiolino */
      [-1,1].forEach(function(s){
        part('sfera',testa,s*0.34,0.42,0.38,0.25,0.3,0.22,C.verde);
        var chiudi=s>0?occhiolino:0;
        part('sfera',testa,s*0.34,0.44,0.58,0.19,0.23*(1-chiudi*0.88),0.09,C.bianco);
        if(chiudi<0.75) part('sfera',testa,s*0.34,0.44,0.68,0.075,0.11,0.045,C.nero);
        part('anello',testa,s*0.34,0.44,0.7,0.27,0.27,0.27,C.nero);
        part('cilindro',testa,s*0.72,0.5,0.42,0.035,0.42,0.035,C.nero,chain(rx(Math.PI/2),rz(s*0.25)));
      });
      part('cilindro',testa,0,0.48,0.72,0.035,0.28,0.035,C.nero,rz(Math.PI/2));

      /* naso e sorriso */
      part('sfera',testa,-0.09,-0.08,0.78,0.035,0.025,0.03,C.nero);
      part('sfera',testa,0.09,-0.08,0.78,0.035,0.025,0.03,C.nero);
      for(var i=0;i<9;i++){ var a=Math.PI*(1.15+i*0.0875);
        part('sfera',testa,Math.cos(a)*0.34,-0.18+Math.sin(a)*0.18,0.76,0.045,0.035,0.03,C.nero); }

      /* tocco da laureata inclinato e nappina dorata */
      var tocco=chain(testa,tr(0.18,0.82,-0.05),rz(-0.16),rx(-0.08));
      part('cilindro',tocco,0,-0.08,0,0.34,0.22,0.34,C.nero);
      part('cubo',tocco,0,0.08,0,1.05,0.09,1.05,C.nero,ry(Math.PI/4));
      part('cilindro',tocco,0.52,0.02,0.18,0.035,0.42,0.035,C.oro,rz(0.18));
      part('sfera',tocco,0.58,-0.22,0.18,0.09,0.13,0.09,C.oro);

      /* bolla soffiata durante l'occhiolino */
      if(occhiolino>0.05){
        var r=0.12+occhiolino*0.22;
        part('sfera',testa,0.62+occhiolino*0.35,-0.2+occhiolino*0.28,0.9,r,r,r,C.bolla,null,0.34);
      }
      host.classList.add('sb-viky-3d-pronta');
      requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
    return canvas;
  }

  function prepara(img){
    if(!img || img.dataset.sbViky3dWrap) return;
    img.dataset.sbViky3dWrap='1';
    var wrap=document.createElement('span');
    wrap.className='sb-viky-rana-personaggio';
    img.parentNode.insertBefore(wrap,img);
    wrap.appendChild(img);
    mount(wrap);
  }
  function scan(root){
    (root||document).querySelectorAll(
      '.sb-loading-frog.sb-viky-rana-3d,.sb-transition-viky img,.sb-waiting-decor .sb-wait-frog.sb-viky-rana-3d'
    ).forEach(prepara);
  }
  function avvia(){
    scan(document);
    if('MutationObserver' in window){
      new MutationObserver(function(ms){ ms.forEach(function(m){ m.addedNodes.forEach(function(n){
        if(n.nodeType===1) scan(n.parentNode||document);
      }); }); }).observe(document.body,{childList:true,subtree:true});
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',avvia); else avvia();
  window.SBVikyRana3D={mount:mount,scan:scan};
})();
