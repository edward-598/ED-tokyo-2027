/* ===============================================================
  TOKYO 2027 - 站體 3D 示意 V1.4.5
  純 Canvas 透視投影渲染：不依賴外部 CDN，離線 PWA 也能使用。
  地面／大廳／月台採概念模型，不是精確建築圖或導航依據。
  觸控：單指旋轉、雙指縮放。滑鼠：拖曳旋轉、滾輪縮放。
  =============================================================== */
(() => {
  function init(canvas) {
    if (!canvas || canvas.dataset.modelReady === '1') return;
    canvas.dataset.modelReady='1';
    const ctx=canvas.getContext('2d');
    if (!ctx) return;
    const state={yaw:-0.66, pitch:0.55, zoom:1, pointerX:0,pointerY:0,dragging:false,lastPinch:0,layer:'all'};
    const palette={ground:'#384658',concourse:'#273B52',platform:'#283F48',pink:'#F6AECF',blue:'#6CCEEA',orange:'#F9CD84',wall:'#56718B',dark:'#0B1724',white:'#DCE9F4'};
    const faces=[];
    const links=[];
    function cube(x,y,z,w,h,d,color,alpha=1){
      const a=[x,y,z],b=[x+w,y,z],c=[x+w,y,z+d],e=[x,y,z+d];
      const a2=[x,y+h,z],b2=[x+w,y+h,z],c2=[x+w,y+h,z+d],e2=[x,y+h,z+d];
      const f=[
        {p:[a,b,c,e],shade:0.75}, {p:[a2,b2,c2,e2],shade:1},
        {p:[e,c,c2,e2],shade:.89}, {p:[a,b,b2,a2],shade:.66},
        {p:[a,e,e2,a2],shade:.77}, {p:[b,c,c2,b2],shade:.73}
      ];
      for(const part of f)faces.push({...part,color,alpha});
    }
    function path(points,color,width=4,dashed=false){links.push({points,color,width,dashed});}
    // 靜態模型建構；基座高度僅示意不同樓層。
    function build(){
      faces.length=0;links.length=0;
      if(state.layer==='all'||state.layer==='ground'){
        cube(-240,88,-125,480,9,250,palette.ground,.9);
        cube(-222,100,-96,90,85,72,'#64788D');
        cube(-222,184,-96,90,5,72,palette.white);
        cube(-195,190,-88,52,13,46,palette.blue);
        cube(-124,98,-80,122,9,70,'#324658');
        cube(-95,108,-65,52,9,42,palette.pink);
      }
      if(state.layer==='all'||state.layer==='concourse'){
        cube(-205,-28,-105,410,13,210,palette.concourse,.92);
        // concourse gate row
        for(let x=-140;x<140;x+=58){cube(x,-4,25,35,22,12,'#8B9DB0');cube(x+6,18,27,25,4,8,palette.blue);}
        cube(-186,-12,-70,90,13,28,'#A3B9C9',.95);
        cube(-80,-12,-15,98,12,54,'#456078');
        cube(38,-12,-20,112,12,55,'#456078');
        cube(-180,-18,-112,35,31,13,palette.pink);
      }
      if(state.layer==='all'||state.layer==='platform'){
        cube(-210,-164,-92,420,15,184,palette.platform,.95);
        cube(-207,-146,-16,412,4,65,'#718A9B');
        cube(-207,-141,-16,412,2,9,palette.orange);
        cube(-207,-142,44,412,2,8,palette.orange);
        // train carriage next to island platform
        cube(-205,-148,-76,404,55,42,'#99AABD');
        cube(-205,-91,-76,404,5,42,'#C7D4DF');
        for(let x=-186;x<186;x+=70) cube(x,-126,-77,51,22,3,'#245476');
        cube(-167,-144,62,54,8,20,'#4E9DB6');
      }
      if(state.layer==='all'){
        // directional bands connecting schematic layers, not actual staircase positions
        path([[-90,101,-50],[-75,42,-50],[-58,-14,-50]],palette.pink,6);
        path([[-58,-16,-45],[-38,-75,-45],[0,-142,-45]],palette.blue,6);
      }
    }

    function colorShade(hex,amount){
      const n=parseInt(hex.slice(1),16); const r=Math.min(255,Math.round(((n>>16)&255)*amount)),g=Math.min(255,Math.round(((n>>8)&255)*amount)),b=Math.min(255,Math.round((n&255)*amount));
      return `rgb(${r},${g},${b})`;
    }
    function project(pt,W,H){
      const [x,y,z]=pt;
      const cy=Math.cos(state.yaw),sy=Math.sin(state.yaw),cp=Math.cos(state.pitch),sp=Math.sin(state.pitch);
      const xx=x*cy-z*sy, zz=x*sy+z*cy, yy=y*cp-zz*sp, depth=y*sp+zz*cp;
      const scale=Math.min(W/850,H/600)*state.zoom;
      return {x: W/2+xx*scale,y:H/2-yy*scale,depth};
    }
    function polygon(points,color,alpha,stroke){
      ctx.globalAlpha=alpha;
      ctx.beginPath(); ctx.moveTo(points[0].x,points[0].y);
      for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);
      ctx.closePath();ctx.fillStyle=color;ctx.fill();
      ctx.strokeStyle=stroke||'rgba(255,255,255,.12)';ctx.lineWidth=1.1;ctx.stroke();
      ctx.globalAlpha=1;
    }
    function roundedLabel(text,x,y,color,size=12){
      ctx.font=`700 ${size}px system-ui, -apple-system, sans-serif`;
      const width=Math.min(ctx.measureText(text).width+18,380);
      ctx.globalAlpha=.96;ctx.fillStyle='#101A27';ctx.strokeStyle=color;ctx.lineWidth=1.2;
      const h=size+15;const rx=Math.max(6, Math.min(x-width/2, Math.max(6,ctx.canvas.clientWidth-width-6)));
      const ry=Math.max(6,Math.min(y-h/2,ctx.canvas.clientHeight-h-6));
      ctx.beginPath();ctx.roundRect(rx,ry,width,h,7);ctx.fill();ctx.stroke();
      ctx.fillStyle=color;ctx.fillText(text,rx+9,ry+size+3);ctx.globalAlpha=1;
    }
    function draw(){
      const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
      const W=rect.width,H=rect.height,dpr=Math.min(window.devicePixelRatio||1,2);
      const actualW=Math.round(W*dpr),actualH=Math.round(H*dpr);
      if(canvas.width!==actualW||canvas.height!==actualH){canvas.width=actualW;canvas.height=actualH;}
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
      const grd=ctx.createLinearGradient(0,0,W,H);grd.addColorStop(0,'#0D1826');grd.addColorStop(1,'#142A37');
      ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);
      build();
      // faces sorted by depth (painter's algorithm)
      const sorted=faces.map(f=>({...f,p2:f.p.map(pt=>project(pt,W,H))})).sort((a,b)=>b.p2.reduce((s,p)=>s+p.depth,0)/b.p2.length-a.p2.reduce((s,p)=>s+p.depth,0)/a.p2.length);
      for(const f of sorted)polygon(f.p2,colorShade(f.color,f.shade),f.alpha);
      for(const line of links){
        ctx.beginPath();ctx.strokeStyle=line.color;ctx.lineWidth=line.width*state.zoom;ctx.lineCap='round';
        ctx.setLineDash(line.dashed?[6,6]:[]);
        line.points.forEach((p,i)=>{const pr=project(p,W,H); i?ctx.lineTo(pr.x,pr.y):ctx.moveTo(pr.x,pr.y);});ctx.stroke();ctx.setLineDash([]);
      }
      const labels=[
        {pt:[-168,205,-80],label:'地面入口（示意）',color:palette.pink,layer:'ground'},
        {pt:[115,18,18],label:'地下大廳・改札',color:palette.white,layer:'concourse'},
        {pt:[50,-147,55],label:'大江戶線 E09・1 號月台',color:palette.blue,layer:'platform'},
      ];
      labels.forEach(l=>{if(state.layer!=='all'&&l.layer!==state.layer)return;const p=project(l.pt,W,H);roundedLabel(l.label,p.x,p.y,l.color,W<460?11:13);});
      ctx.fillStyle='rgba(222,232,240,.70)';ctx.font='11px system-ui, sans-serif';ctx.fillText('手指拖曳旋轉 · 雙指／滾輪縮放',15,H-13);
    }
    function pointerPosition(ev){const r=canvas.getBoundingClientRect();return {x:ev.clientX-r.left,y:ev.clientY-r.top};}
    canvas.addEventListener('pointerdown',ev=>{state.dragging=true;const p=pointerPosition(ev);state.pointerX=p.x;state.pointerY=p.y;canvas.setPointerCapture(ev.pointerId);});
    canvas.addEventListener('pointermove',ev=>{if(!state.dragging)return;const p=pointerPosition(ev);state.yaw+=(p.x-state.pointerX)*.008;state.pitch=Math.max(-.25,Math.min(1.17,state.pitch+(p.y-state.pointerY)*.005));state.pointerX=p.x;state.pointerY=p.y;draw();});
    for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{state.dragging=false;});
    canvas.addEventListener('wheel',ev=>{ev.preventDefault();state.zoom=Math.max(.62,Math.min(2.2,state.zoom*(ev.deltaY>0?.91:1.09)));draw();},{passive:false});
    let touchDist=0;
    canvas.addEventListener('touchstart',ev=>{if(ev.touches.length===2){state.dragging=false;touchDist=Math.hypot(ev.touches[0].clientX-ev.touches[1].clientX,ev.touches[0].clientY-ev.touches[1].clientY);}},{passive:true});
    canvas.addEventListener('touchmove',ev=>{if(ev.touches.length===2){ev.preventDefault();const d=Math.hypot(ev.touches[0].clientX-ev.touches[1].clientX,ev.touches[0].clientY-ev.touches[1].clientY);if(touchDist){state.zoom=Math.max(.62,Math.min(2.2,state.zoom*d/touchDist));draw();}touchDist=d;}},{passive:false});
    const root=canvas.closest('.station3d');
    root?.querySelectorAll('[data-station-view]').forEach(btn=>btn.addEventListener('click',()=>{
      const v=btn.dataset.stationView;
      if(v==='reset'){state.yaw=-.66;state.pitch=.55;state.zoom=1;state.layer='all';}
      else if(v==='top'){state.yaw=0;state.pitch=1.16;state.zoom=1;}
      else if(v==='side'){state.yaw=-.15;state.pitch=0;state.zoom=1;}
      root.querySelectorAll('[data-station-view]').forEach(b=>b.classList.toggle('active',b===btn));draw();
    }));
    root?.querySelectorAll('[data-station-layer]').forEach(btn=>btn.addEventListener('click',()=>{
      state.layer=btn.dataset.stationLayer;
      root.querySelectorAll('[data-station-layer]').forEach(b=>b.classList.toggle('active',b===btn));draw();
    }));
    if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(()=>draw());observer.observe(canvas);canvas._stationObserver=observer;}
    window.requestAnimationFrame(draw);
  }
  window.TokyoStation3D={init};
})();
