/* ===============================================================
  TOKYO 2027 - 站體 3D 動線示意 V1.5.0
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
    const state={yaw:-0.66,pitch:0.55,zoom:1,pointerX:0,pointerY:0,dragging:false,lastPinch:0,layer:'all',route:'normal',focus:'overview',pulse:0};
    const palette={ground:'#384658',concourse:'#273B52',platform:'#283F48',pink:'#F6AECF',blue:'#6CCEEA',orange:'#F9CD84',wall:'#56718B',dark:'#0B1724',white:'#DCE9F4',green:'#91DEAA',muted:'#8AA4B7'};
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
    function build(){
      faces.length=0;links.length=0;
      if(state.layer==='all'||state.layer==='ground'){
        cube(-240,88,-125,480,9,250,palette.ground,.9);
        cube(-222,100,-96,90,85,72,'#64788D');
        cube(-222,184,-96,90,5,72,palette.white);
        cube(-195,190,-88,52,13,46,palette.blue);
        cube(110,100,-74,54,88,60,'#62798B');
        cube(112,190,-74,50,7,60,palette.white);
        cube(121,201,-65,32,11,40,palette.green);
        cube(-124,98,-80,122,9,70,'#324658');
        cube(-95,108,-65,52,9,42,palette.pink);
      }
      if(state.layer==='all'||state.layer==='concourse'){
        cube(-205,-28,-105,410,13,210,palette.concourse,.92);
        for(let x=-140;x<140;x+=58){cube(x,-4,25,35,22,12,'#8B9DB0');cube(x+6,18,27,25,4,8,palette.blue);}
        cube(-186,-12,-70,90,13,28,'#A3B9C9',.95);
        cube(-80,-12,-15,98,12,54,'#456078');
        cube(38,-12,-20,112,12,55,'#456078');
        cube(-180,-18,-112,35,31,13,palette.pink);
        cube(-165,-7,70,125,8,20,'#4E7291');
        cube(60,-7,70,125,8,20,'#4E7291');
      }
      if(state.layer==='all'||state.layer==='platform'){
        cube(-210,-164,-92,420,15,184,palette.platform,.95);
        cube(-207,-146,-16,412,4,65,'#718A9B');
        cube(-207,-141,-16,412,2,9,palette.orange);
        cube(-207,-142,44,412,2,8,palette.orange);
        cube(-205,-148,-76,404,55,42,'#99AABD');
        cube(-205,-91,-76,404,5,42,'#C7D4DF');
        for(let x=-186;x<186;x+=70) cube(x,-126,-77,51,22,3,'#245476');
        cube(-167,-144,62,54,8,20,'#4E9DB6');
        cube(-190,-139,64,374,3,16,'#70D7F0');
        cube(-190,-139,-86,374,3,10,'#77869A');
      }
      if(state.layer==='all'){
        if(state.route==='normal'){
          path([[-205,210,-54],[-168,206,-54],[-134,188,-54],[-94,112,-52]],palette.orange,8,true);
          path([[-90,101,-50],[-75,42,-50],[-58,-14,-50]],palette.pink,8);
          path([[-58,-16,-45],[-38,-75,-45],[0,-142,69]],palette.blue,8);
        } else {
          path([[195,214,-46],[168,210,-46],[137,194,-48]],palette.green,8,true);
          path([[137,194,-48],[137,101,-48],[137,-6,-48]],palette.green,9,true);
          path([[137,-8,-48],[105,-56,-22],[74,-142,69]],palette.green,9,true);
        }
      }
    }

    const focusMap={
      overview:{layer:'all',yaw:-0.66,pitch:0.55,zoom:1,desc:'總覽：先看整體樓層與進站方向。'},
      hotel:{layer:'ground',yaw:-0.84,pitch:0.62,zoom:1.16,desc:'飯店步行方向：先朝上野御徒町站外圍靠近，準備找大江戶線入口。'},
      entry:{layer:'ground',yaw:-0.52,pitch:0.66,zoom:1.32,desc:'入口重點：一般進站看地面入口指標；若想搭電梯，優先找 A6。'},
      gate:{layer:'concourse',yaw:-0.18,pitch:0.68,zoom:1.28,desc:'改札重點：地下大廳確認都營大江戶線，電梯優先路線可往 JR 御徒町方向改札。'},
      platform:{layer:'platform',yaw:-0.05,pitch:0.2,zoom:1.28,desc:'月台重點：請確認 1 號月台，方向是飯田橋／都廳前。'}
    };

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
    function roundedLabel(text,x,y,color,size=12,emphasis=false){
      ctx.font=`700 ${size}px system-ui, -apple-system, sans-serif`;
      const width=Math.min(ctx.measureText(text).width+18,380);
      ctx.globalAlpha=.98;ctx.fillStyle=emphasis?'#162436':'#101A27';ctx.strokeStyle=color;ctx.lineWidth=emphasis?2:1.2;
      const h=size+15;const rx=Math.max(6, Math.min(x-width/2, Math.max(6,ctx.canvas.clientWidth-width-6)));
      const ry=Math.max(6,Math.min(y-h/2,ctx.canvas.clientHeight-h-6));
      ctx.beginPath();ctx.roundRect(rx,ry,width,h,7);ctx.fill();ctx.stroke();
      ctx.fillStyle=color;ctx.fillText(text,rx+9,ry+size+3);ctx.globalAlpha=1;
    }
    function drawStepDot(pr,index,color,active=false){
      const pulse = active ? (Math.sin(state.pulse/12)+1)*2.2 : 0;
      ctx.beginPath();ctx.arc(pr.x,pr.y,active?11+pulse:9,0,Math.PI*2);ctx.fillStyle='rgba(11,23,36,.92)';ctx.fill();
      ctx.lineWidth=active?3:2;ctx.strokeStyle=color;ctx.stroke();
      ctx.fillStyle=color;ctx.font='800 11px system-ui, -apple-system, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(index),pr.x,pr.y+0.5);
      ctx.textAlign='start';ctx.textBaseline='alphabetic';
    }
    function getSteps(){
      return state.route==='normal' ? [
        {pt:[-180,208,-54],label:'飯店步行方向',focus:'hotel',color:palette.orange},
        {pt:[-94,112,-52],label:'地面入口',focus:'entry',color:palette.pink},
        {pt:[-58,-14,-50],label:'大江戶線改札',focus:'gate',color:palette.blue},
        {pt:[0,-142,69],label:'1 號月台',focus:'platform',color:palette.blue},
      ] : [
        {pt:[178,211,-46],label:'飯店步行方向',focus:'hotel',color:palette.green},
        {pt:[137,194,-48],label:'A6 出入口',focus:'entry',color:palette.green},
        {pt:[137,-6,-48],label:'JR 御徒町方向改札',focus:'gate',color:palette.green},
        {pt:[74,-142,69],label:'1 號月台',focus:'platform',color:palette.green},
      ];
    }
    function updateStatus(root){
      const status=root?.querySelector('[data-station-route-text]');
      const detail=root?.querySelector('[data-station-focus-text]');
      if(status) status.textContent=state.route==='normal'
        ? '一般進站：地面入口 → 大江戶線改札 → 1 號月台（飯田橋／都廳前方向）。'
        : '電梯優先：A6 出入口 → JR 御徒町方向改札 → 月台電梯 → 1 號月台。';
      if(detail) detail.textContent=focusMap[state.focus]?.desc || focusMap.overview.desc;
      root?.querySelectorAll('[data-station-focus]').forEach(b=>b.classList.toggle('active', b.dataset.stationFocus===state.focus));
      root?.querySelectorAll('.station3d-step').forEach(card=>card.classList.toggle('active', card.dataset.stationFocus===state.focus));
      root?.querySelectorAll('[data-station-layer]').forEach(b=>b.classList.toggle('active', b.dataset.stationLayer===state.layer));
    }
    function setFocus(root,key){
      state.focus=key in focusMap ? key : 'overview';
      const preset=focusMap[state.focus];
      state.layer=preset.layer; state.yaw=preset.yaw; state.pitch=preset.pitch; state.zoom=preset.zoom;
      updateStatus(root); draw();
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
      const sorted=faces.map(f=>({...f,p2:f.p.map(pt=>project(pt,W,H))})).sort((a,b)=>b.p2.reduce((s,p)=>s+p.depth,0)/b.p2.length-a.p2.reduce((s,p)=>s+p.depth,0)/a.p2.length);
      for(const f of sorted)polygon(f.p2,colorShade(f.color,f.shade),f.alpha);
      for(const line of links){
        ctx.beginPath();ctx.strokeStyle=line.color;ctx.lineWidth=line.width*state.zoom;ctx.lineCap='round';
        ctx.setLineDash(line.dashed?[7,7]:[]);
        line.points.forEach((p,i)=>{const pr=project(p,W,H); i?ctx.lineTo(pr.x,pr.y):ctx.moveTo(pr.x,pr.y);});ctx.stroke();ctx.setLineDash([]);
      }
      const labels=[
        {pt:[-168,205,-80],label:'地面出入口（示意）',color:palette.pink,layer:'ground',focus:'entry'},
        {pt:[138,207,-50],label:'A6 電梯出入口',color:palette.green,layer:'ground',focus:'entry'},
        {pt:[-204,220,-54],label:'飯店步行方向',color:palette.orange,layer:'ground',focus:'hotel'},
        {pt:[-119,20,75],label:'不忍池方向改札',color:palette.white,layer:'concourse',focus:'gate'},
        {pt:[116,20,75],label:'JR 御徒町方向改札',color:palette.green,layer:'concourse',focus:'gate'},
        {pt:[50,-146,86],label:'1 號月台 → 飯田橋／都廳前',color:palette.blue,layer:'platform',focus:'platform'},
        {pt:[30,-146,-90],label:'2 號月台 → 兩國方向',color:palette.white,layer:'platform',focus:'platform'},
      ];
      labels.forEach(l=>{if(state.layer!=='all'&&l.layer!==state.layer)return;const p=project(l.pt,W,H);roundedLabel(l.label,p.x,p.y,l.color,W<460?11:13,state.focus!=='overview'&&state.focus===l.focus);});
      getSteps().forEach((step,idx)=>{ if(state.layer!=='all' && focusMap[step.focus].layer!==state.layer) return; const pr=project(step.pt,W,H); drawStepDot(pr, idx+1, step.color, state.focus===step.focus); });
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
      if(v==='reset'){state.yaw=-.66;state.pitch=.55;state.zoom=1;state.layer='all';state.focus='overview';}
      else if(v==='top'){state.yaw=0;state.pitch=1.16;state.zoom=1;}
      else if(v==='side'){state.yaw=-.15;state.pitch=0;state.zoom=1;}
      root.querySelectorAll('[data-station-view]').forEach(b=>b.classList.toggle('active',b===btn)); updateStatus(root); draw();
    }));
    root?.querySelectorAll('[data-station-layer]').forEach(btn=>btn.addEventListener('click',()=>{ state.layer=btn.dataset.stationLayer; updateStatus(root); draw(); }));
    root?.querySelectorAll('[data-station-route]').forEach(btn=>btn.addEventListener('click',()=>{
      state.route=btn.dataset.stationRoute;
      root.querySelectorAll('[data-station-route]').forEach(b=>b.classList.toggle('active',b===btn));
      if(state.focus!=='overview') setFocus(root, state.focus); else {state.layer='all'; updateStatus(root); draw();}
    }));
    root?.querySelectorAll('[data-station-focus]').forEach(btn=>btn.addEventListener('click',()=>setFocus(root, btn.dataset.stationFocus)));
    if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(()=>draw());observer.observe(canvas);canvas._stationObserver=observer;}
    function tick(){state.pulse=(state.pulse+1)%9999; draw(); window.requestAnimationFrame(tick);}    
    updateStatus(root);
    window.requestAnimationFrame(tick);
  }
  window.TokyoStation3D={init};
})();


/* ===============================================================
  TOKYO 2027 - 站體 3D 動線示意 V1.4.9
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
    const state={yaw:-0.66, pitch:0.55, zoom:1, pointerX:0,pointerY:0,dragging:false,lastPinch:0,layer:'all',route:'normal'};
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
        // A6 出入口：官方提供電梯動線；幾何位置為概念排版
        cube(110,100,-74,54,88,60,'#62798B');
        cube(112,190,-74,50,7,60,palette.white);
        cube(121,201,-65,32,11,40,'#91DEAA');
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
        // 兩個改札方向的概念標記，非實際水平比例配置
        cube(-165,-7,70,125,8,20,'#4E7291');
        cube(60,-7,70,125,8,20,'#4E7291');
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
        // 1 / 2 號月台方向區隔；藍色突出往飯田橋、都廳前的 1 號月台
        cube(-190,-139,64,374,3,16,'#70D7F0');
        cube(-190,-139,-86,374,3,10,'#77869A');
      }
      // 行走路線及電梯路線用相異顏色標示。箭頭位置為概念動線，非站體實測路線。
      if(state.layer==='all'){
        if(state.route==='normal'){
          path([[-90,101,-50],[-75,42,-50],[-58,-14,-50]],palette.pink,8);
          path([[-58,-16,-45],[-38,-75,-45],[0,-142,69]],palette.blue,8);
        } else {
          path([[137,194,-48],[137,101,-48],[137,-6,-48]],'#91DEAA',9,true);
          path([[137,-8,-48],[105,-56,-22],[74,-142,69]],'#91DEAA',9,true);
        }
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
        {pt:[-168,205,-80],label:'地面出入口（示意）',color:palette.pink,layer:'ground'},
        {pt:[138,207,-50],label:'A6 電梯出入口',color:'#91DEAA',layer:'ground'},
        {pt:[-119,20,75],label:'不忍池方向改札',color:palette.white,layer:'concourse'},
        {pt:[116,20,75],label:'JR 御徒町方向改札',color:'#91DEAA',layer:'concourse'},
        {pt:[50,-146,86],label:'1 號月台 → 飯田橋／都廳前',color:palette.blue,layer:'platform'},
        {pt:[30,-146,-90],label:'2 號月台 → 兩國方向',color:palette.white,layer:'platform'},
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
    root?.querySelectorAll('[data-station-route]').forEach(btn=>btn.addEventListener('click',()=>{
      state.route=btn.dataset.stationRoute;
      state.layer='all';
      root.querySelectorAll('[data-station-layer]').forEach(b=>b.classList.toggle('active',b.dataset.stationLayer==='all'));
      root.querySelectorAll('[data-station-route]').forEach(b=>b.classList.toggle('active',b===btn));
      const status=root.querySelector('[data-station-route-text]');
      if(status) status.textContent=state.route==='normal'
        ? '一般進站：尋找都營大江戶線改札 → 前往 1 號月台（飯田橋／都廳前方向）。'
        : '電梯優先：A6 出入口 → JR 御徒町站方向改札 → 月台電梯 → 1 號月台。';
      draw();
    }));
    if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(()=>draw());observer.observe(canvas);canvas._stationObserver=observer;}
    window.requestAnimationFrame(draw);
  }
  window.TokyoStation3D={init};
})();


/* =========================================================
   TOKYO 2027 - app.js (V1.4.1)
   ---------------------------------------------------------
   這支檔案是網站的「主控制器」。

   一般修改「課表內容」時，不需要改這裡；
   請優先修改 data/training.json。

   V1.4.4 更新：
   1) Today 身體狀態：READY / TIRED / SORE
   2) 依狀態推薦 MAIN / FATIGUE / RECOVERY
   3) 完成後紀錄 RPE 1~10
   4) 腿部狀態 GOOD / HEAVY / SORE
   5) 近一週 / 近一月訓練統計
   6) Tokyo Journey：完成正式訓練就往東京前進
   7) 9:16 社群分享卡（可分享 / 下載 PNG）
   8) 解鎖 Race / Course 頁面
   9) 課表改為 2026/12/21 開始，整合 Day A / Day B / Day C 肌力

   目前仍使用 localStorage，沒有跨裝置同步。
   ========================================================= */

const App = {
  data: null,
  historyData: null,
  transitData: null,
  workoutMap: new Map(),
  phaseMap: new Map(),
  view: "today",
  calendarDate: new Date(),
  activeWorkout: null,
  activeMode: "main",
  feedbackDraft: { rpe: 5, legsStatus: null },
  statsRange: "week",
  shareBlob: null,
  shareFilename: "tokyo-2027-training.png",
  pacePlannerTime: "3:58:30",

  async init() {
    try {
      const response = await fetch("data/training.json", { cache: "no-store" });
      if (!response.ok) throw new Error("training.json 載入失敗");

      this.data = await response.json();

      // 歷史課表與新版課表分開載入。
      // 如果舊歷史檔案沒載入成功，不應影響新版課表正常使用。
      try {
        const historyResponse = await fetch("data/history.json", { cache: "no-store" });
        if (!historyResponse.ok) throw new Error("歷史課表載入失敗");
        this.historyData = await historyResponse.json();
      } catch (historyError) {
        console.warn("歷史課表無法載入，請確認 data/history.json 是否已上傳。", historyError);
        this.historyData = { phases: [] };
      }
      // 交通清單資料與訓練 JSON 分離，交通資訊讀不到也不影響 Today / Training。
      try {
        const transitResponse = await fetch("data/transit.json", { cache: "no-store" });
        if (!transitResponse.ok) throw new Error("交通資訊載入失敗");
        this.transitData = await transitResponse.json();
      } catch (transitError) {
        console.warn("交通資訊無法載入", transitError);
        this.transitData = null;
      }
      this.indexData();
      this.bindNavigation();
      this.bindDialog();
      this.bindShareDialog();
      this.bindReset();
      this.render();
      this.registerServiceWorker();
    } catch (error) {
      console.error(error);
      document.getElementById("app").innerHTML = `
        <div class="card empty-state">
          <h2>課表載入失敗</h2>
          <p>請確認 data/training.json 存在，並使用 GitHub Pages / Live Server 開啟。</p>
        </div>`;
    }
  },

  indexData() {
    this.workoutMap.clear();
    this.phaseMap.clear();

    // 先載入歷史課表到日曆索引，但不放進正式計畫 phases。
    // 因此後續 getAllWorkouts()、Phase 進度、Tokyo Journey 都只計算新課表。
    (this.historyData?.phases || []).forEach(phase => {
      this.phaseMap.set(phase.id, phase);
      phase.workouts.forEach(workout => {
        workout.phaseId = phase.id;
        workout.isHistory = true;
        this.workoutMap.set(workout.date, workout);
      });
    });

    // 新版 12/21 以後課表優先，與歷史日期衝突時不覆寫新的訓練內容。
    this.data.phases.forEach(phase => {
      this.phaseMap.set(phase.id, phase);
      phase.workouts.forEach(workout => {
        workout.phaseId = phase.id;
        if (this.workoutMap.has(workout.date)) {
          console.warn(`歷史課表與新版課表同一天：${workout.date}，以新版為準。`);
        }
        this.workoutMap.set(workout.date, workout);
      });
    });
  },

  bindNavigation() {
    document.querySelectorAll(".nav-item[data-view]").forEach(button => {
      button.addEventListener("click", () => {
        this.view = button.dataset.view;
        document.querySelectorAll(".nav-item[data-view]").forEach(item => item.classList.remove("active"));
        button.classList.add("active");
        this.render();
      });
    });
  },

  bindDialog() {
    const dialog = document.getElementById("workoutDialog");
    dialog.addEventListener("click", event => {
      if (event.target === dialog) {
        dialog.close();
        this.render();
      }
    });
  },

  bindShareDialog() {
    const dialog = document.getElementById("shareDialog");
    const closeButton = document.getElementById("closeShareDialog");
    const nativeShareButton = document.getElementById("nativeShareBtn");
    const downloadButton = document.getElementById("downloadShareBtn");

    closeButton.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });

    downloadButton.addEventListener("click", () => this.downloadShareCard());
    nativeShareButton.addEventListener("click", () => this.shareCard());
  },

  bindReset() {
    document.getElementById("resetBtn").addEventListener("click", () => {
      const ok = confirm("要清除這台裝置上的所有訓練紀錄嗎？\n包含完成、READY/TIRED/SORE、RPE 與腿部狀態；課表本身不會被刪除。");
      if (!ok) return;
      TokyoStorage.clear();
      this.render();
    });
  },

  render() {
    this.applyAccent();
    if (this.view === "calendar") this.renderCalendar();
    else if (this.view === "race") this.renderRace();
    else if (this.view === "course") this.renderCourse();
    else if (this.view === "transit") this.renderTransit();
    else this.renderToday();
  },

  applyAccent(phase = this.getCurrentPhase()) {
    const color = phase?.color || "#ff3f9f";
    document.documentElement.style.setProperty("--accent", color);
  },

  getCurrentPhase(today = new Date()) {
    const iso = TokyoCalendar.toISODate(today);
    return this.data.phases.find(phase => iso >= phase.startDate && iso <= phase.endDate) || null;
  },

  getPhaseWeek(phase, today = new Date()) {
    if (!phase) return null;
    const start = TokyoCalendar.parseISODate(phase.startDate);
    const current = new Date(today);
    current.setHours(0, 0, 0, 0);
    start.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((current - start) / 86400000);
    return Math.min(phase.weeks, Math.max(1, Math.floor(diffDays / 7) + 1));
  },

  isCompleted(date) {
    return TokyoStorage.isCompleted(date);
  },

  getCompletionStats(phase) {
    const workouts = phase.workouts;

    const calc = category => {
      const list = workouts.filter(w => category === "run" ? ["run", "class"].includes(w.category) : w.category === category);
      const completed = list.filter(w => this.isCompleted(w.date)).length;
      return {
        total: list.length,
        completed,
        percent: list.length ? Math.round((completed / list.length) * 100) : 0
      };
    };

    const tracked = workouts.filter(w => w.category !== "recovery");
    const completed = tracked.filter(w => this.isCompleted(w.date)).length;

    return {
      total: tracked.length,
      completed,
      percent: tracked.length ? Math.round((completed / tracked.length) * 100) : 0,
      run: calc("run"),
      strength: calc("strength"),
      gym: calc("gym")
    };
  },

  getAllProgramStats() {
    const workouts = this.getAllWorkouts();
    const count = category => workouts.filter(w => w.category === category).length;
    return {
      run: count("run") + count("class"),
      class: count("class"),
      strength: count("strength"),
      gym: count("gym"),
      recovery: count("recovery")
    };
  },

  getAllWorkouts() {
    return this.data.phases.flatMap(phase => phase.workouts);
  },

  getTodayWorkout(today = new Date()) {
    return this.workoutMap.get(TokyoCalendar.toISODate(today)) || null;
  },

  getNextWorkout(today = new Date()) {
    const todayISO = TokyoCalendar.toISODate(today);
    return [...this.workoutMap.values()]
      .sort((a, b) => a.date.localeCompare(b.date))
      .find(w => w.date > todayISO) || null;
  },

  categoryLabel(category) {
    return ({
      run: "RUN",
      class: "CLASS",
      strength: "STRENGTH",
      gym: "GYM",
      recovery: "RECOVERY"
    })[category] || category.toUpperCase();
  },

  categoryDescription(category) {
    return ({
      run: "跑步主課",
      class: "跑班 / 教練課",
      strength: "跑者專項肌力",
      gym: "一般健身房重訓",
      recovery: "恢復 / Mobility"
    })[category] || "TRAINING";
  },

  /* ---------------------------------------------------------
     TODAY
     --------------------------------------------------------- */
  renderToday() {
    const app = document.getElementById("app");
    const today = new Date();
    const currentPhase = this.getCurrentPhase(today);
    const todayWorkout = this.getTodayWorkout(today);
    const nextWorkout = this.getNextWorkout(today);

    let heroHTML = "";

    if (currentPhase) {
      const week = this.getPhaseWeek(currentPhase, today);
      const stats = this.getCompletionStats(currentPhase);
      const raceDate = TokyoCalendar.parseISODate(this.data.raceDate);
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const daysToRace = Math.max(0, Math.ceil((raceDate - todayStart) / 86400000));

      heroHTML = `
        <section class="card hero-card" style="--accent:${currentPhase.color}">
          <span class="phase-pill">${currentPhase.label}</span>
          <h2 class="hero-title">${currentPhase.name}</h2>
          <p class="hero-subtitle">Week ${week} / ${currentPhase.weeks}</p>

          <div class="race-countdown" aria-label="距離東京馬還有 ${daysToRace} 天">
            <span>TOKYO MARATHON · 2027.03.07</span>
            <strong>${daysToRace} DAYS</strong>
          </div>

          <div class="progress-row">
            <div class="progress-track"><div class="progress-fill" style="width:${stats.percent}%"></div></div>
            <div class="progress-number">${stats.percent}%</div>
          </div>

          <div class="metrics metrics-four">
            <div class="metric"><strong>${week}/${currentPhase.weeks}</strong><span>目前週次</span></div>
            <div class="metric"><strong>${stats.run.completed}/${stats.run.total}</strong><span>RUN</span></div>
            <div class="metric"><strong>${stats.strength.completed}/${stats.strength.total}</strong><span>STRENGTH</span></div>
            <div class="metric"><strong>${stats.gym.completed}/${stats.gym.total}</strong><span>GYM</span></div>
          </div>

          <div class="progress-breakdown">
            ${this.progressMini("RUNNING", stats.run)}
            ${this.progressMini("STRENGTH", stats.strength)}
            ${this.progressMini("GYM", stats.gym)}
          </div>
        </section>`;
    } else {
      const firstPhase = this.data.phases[0];
      const raceDate = TokyoCalendar.parseISODate(this.data.raceDate);
      const phaseStart = TokyoCalendar.parseISODate(firstPhase.startDate);
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const daysToStart = Math.ceil((phaseStart - todayStart) / 86400000);
      const daysToRace = Math.ceil((raceDate - todayStart) / 86400000);
      const totals = this.getAllProgramStats();

      heroHTML = `
        <section class="card hero-card">
          <span class="phase-pill">PRE-SEASON</span>
          <h2 class="hero-title">Tokyo 2027</h2>
          <p class="hero-subtitle">正式課表開始前，先以自主訓練、生活行程與健康為主。</p>
          <div class="metrics">
            <div class="metric"><strong>${Math.max(daysToStart, 0)}</strong><span>距 Phase 1 天數</span></div>
            <div class="metric"><strong>${Math.max(daysToRace, 0)}</strong><span>距比賽天數</span></div>
            <div class="metric"><strong>3</strong><span>核心週跑次</span></div>
          </div>
          <div class="program-preview">
            <div class="preview-title">正式課表已排入</div>
            <div class="preview-grid">
              <div><strong>${totals.run}</strong><span>RUN</span></div>
              <div><strong>${totals.strength}</strong><span>STRENGTH</span></div>
              <div><strong>${totals.gym}</strong><span>GYM</span></div>
            </div>
          </div>
        </section>`;
    }

    const statusSection = this.renderStatusCheckIn(today, todayWorkout);

    const todaySection = todayWorkout
      ? this.renderWorkoutSummary(todayWorkout, "TODAY")
      : `
        <div class="section-title"><h2>TODAY</h2><small>${TokyoCalendar.longDateLabel(TokyoCalendar.toISODate(today))}</small></div>
        <section class="card">
          <span class="category-badge neutral">RECOVERY / FREE</span>
          <h3 style="margin-top:12px">自主安排</h3>
          <p class="notice">今天沒有正式課表。可依身體狀況安排輕鬆走路、伸展、Mobility、上肢或完全休息。</p>
        </section>`;

    const recordSection = this.renderTrainingRecord(today, currentPhase);

    const nextSection = nextWorkout ? `
      <div class="section-title"><h2>NEXT</h2><small>下一堂</small></div>
      <section class="card next-card workout-card" data-open-workout="${nextWorkout.date}" style="--accent:${this.phaseMap.get(nextWorkout.phaseId).color}">
        <div>
          <span class="category-badge">${this.categoryLabel(nextWorkout.category)}</span>
          <h3 style="margin-top:10px">${TokyoCalendar.longDateLabel(nextWorkout.date)} · ${nextWorkout.title}</h3>
          <div class="workout-meta">${nextWorkout.summary}</div>
        </div>
        <div class="arrow">→</div>
      </section>` : "";

    app.innerHTML = heroHTML + statusSection + todaySection + recordSection + nextSection;
    this.bindTodayInteractions(today, todayWorkout);
    this.bindWorkoutOpeners();
  },

  renderStatusCheckIn(today, workout) {
    const iso = TokyoCalendar.toISODate(today);
    const record = TokyoStorage.get(iso) || {};
    const selected = record.preStatus || null;
    const recommendation = this.getStatusRecommendation(selected, workout);

    return `
      <div class="section-title"><h2>HOW ARE YOU TODAY?</h2><small>訓練前狀態</small></div>
      <section class="card checkin-card">
        <div class="status-options" role="group" aria-label="今日身體狀態">
          ${[
            ["ready", "READY", "狀態正常"],
            ["tired", "TIRED", "疲勞偏高"],
            ["sore", "SORE", "痠痛 / 不適"]
          ].map(([value, label, hint]) => `
            <button class="status-choice ${selected === value ? "selected" : ""}" data-pre-status="${value}" type="button">
              <strong>${label}</strong><span>${hint}</span>
            </button>`).join("")}
        </div>
        <div class="status-recommendation ${selected ? "visible" : ""}">
          ${selected ? `
            <span class="recommendation-kicker">TODAY'S RECOMMENDATION</span>
            <strong>${recommendation.title}</strong>
            <p>${recommendation.text}</p>` : `
            <p>先選今天的狀態，網站會替你推薦主課表、疲勞版或恢復方向。</p>`}
        </div>
      </section>`;
  },

  getStatusRecommendation(status, workout) {
    if (!status) return { mode: "main", title: "先選狀態", text: "" };
    if (status === "ready") {
      return {
        mode: "main",
        title: workout ? "MAIN SESSION" : "NORMAL DAY",
        text: workout ? "狀態正常，優先照原定主課表執行。" : "今天沒有正式課表，維持原本生活與恢復節奏即可。"
      };
    }
    if (status === "tired") {
      return {
        mode: "fatigue",
        title: workout ? "FATIGUE VERSION" : "RECOVERY FIRST",
        text: workout ? "今天疲勞偏高，建議使用疲勞版；保留刺激，但不要硬撐原強度。" : "以散步、Mobility、早點休息為主。"
      };
    }
    return {
      mode: "fatigue",
      title: "RECOVERY RECOMMENDED",
      text: "若只是一般肌肉痠可降低負荷；若是局部疼痛、越動越痛、發燒或明顯不適，今天停止訓練並優先恢復。"
    };
  },

  bindTodayInteractions(today, todayWorkout) {
    const iso = TokyoCalendar.toISODate(today);

    document.querySelectorAll("[data-pre-status]").forEach(button => {
      button.addEventListener("click", () => {
        TokyoStorage.setPreStatus(iso, button.dataset.preStatus);
        this.renderToday();
      });
    });

    document.querySelectorAll("[data-stats-range]").forEach(button => {
      button.addEventListener("click", () => {
        this.statsRange = button.dataset.statsRange;
        this.renderToday();
      });
    });

    document.getElementById("shareRecordBtn")?.addEventListener("click", () => {
      this.openShareCard(today);
    });

    // 若今天選了狀態，點課表時 openWorkout() 會自動套用推薦模式。
    if (!todayWorkout) return;
  },

  progressMini(label, stats) {
    return `
      <div class="progress-mini">
        <div><span>${label}</span><strong>${stats.completed}/${stats.total} · ${stats.percent}%</strong></div>
        <div class="progress-track"><div class="progress-fill" style="width:${stats.percent}%"></div></div>
      </div>`;
  },

  renderWorkoutSummary(workout, sectionName) {
    const phase = this.phaseMap.get(workout.phaseId);
    const record = TokyoStorage.get(workout.date) || {};
    const completed = this.isCompleted(workout.date);
    return `
      <div class="section-title"><h2>${sectionName}</h2><small>${TokyoCalendar.longDateLabel(workout.date)}</small></div>
      <section class="card workout-card" data-open-workout="${workout.date}" style="--accent:${phase.color}">
        <div class="workout-heading">
          <div>
            <span class="category-badge">${this.categoryLabel(workout.category)}</span>
            ${workout.isHistory ? '<span class="history-badge">歷史課表</span>' : ''}
            <div class="workout-type" style="margin-top:10px">${this.categoryDescription(workout.category)}</div>
            <h3>${workout.title}</h3>
          </div>
          ${completed ? `<span class="status-pill">✓ ${this.modeLabel(record.mode)}</span>` : ""}
        </div>
        <div class="workout-distance">${workout.distanceKm ?? workout.duration ?? ""}${workout.distanceKm ? " <small>KM</small>" : ""}</div>
        <p class="workout-meta">${workout.summary}</p>
        ${completed && record.rpe ? `<div class="session-mini-feedback"><span>RPE ${record.rpe}</span><span>LEGS ${String(record.legsStatus || "-").toUpperCase()}</span></div>` : ""}
        ${workout.recovery ? `<div class="recovery-preview">+ RECOVERY · Mobility / 伸展收尾</div>` : ""}
        <button class="primary-button" type="button">查看單日課表</button>
      </section>`;
  },

  /* ---------------------------------------------------------
     週 / 月統計 + TOKYO JOURNEY
     --------------------------------------------------------- */
  getPeriodBounds(referenceDate, range = "week") {
    const ref = new Date(referenceDate);
    ref.setHours(0, 0, 0, 0);

    if (range === "month") {
      return {
        start: new Date(ref.getFullYear(), ref.getMonth(), 1),
        end: new Date(ref.getFullYear(), ref.getMonth() + 1, 0),
        label: new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(ref).toUpperCase()
      };
    }

    const mondayOffset = (ref.getDay() + 6) % 7;
    const start = new Date(ref);
    start.setDate(ref.getDate() - mondayOffset);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);

    const short = date => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date).toUpperCase();
    return { start, end, label: `${short(start)} — ${short(end)}` };
  },

  getPeriodStats(referenceDate, range = "week") {
    const bounds = this.getPeriodBounds(referenceDate, range);
    const startISO = TokyoCalendar.toISODate(bounds.start);
    const endISO = TokyoCalendar.toISODate(bounds.end);
    const workouts = this.getAllWorkouts().filter(w => w.date >= startISO && w.date <= endISO);

    const categoryList = key => workouts.filter(w => {
      if (key === "run") return ["run", "class"].includes(w.category);
      return w.category === key;
    });

    const makeStat = key => {
      const list = categoryList(key);
      const completed = list.filter(w => this.isCompleted(w.date)).length;
      return {
        total: list.length,
        completed,
        percent: list.length ? Math.round((completed / list.length) * 100) : 0
      };
    };

    const tracked = workouts.filter(w => w.category !== "recovery");
    const completedTracked = tracked.filter(w => this.isCompleted(w.date));
    const records = completedTracked.map(w => TokyoStorage.get(w.date)).filter(Boolean);
    const rpes = records.map(record => Number(record.rpe)).filter(value => Number.isFinite(value) && value >= 1 && value <= 10);
    const avgRpe = rpes.length ? (rpes.reduce((sum, value) => sum + value, 0) / rpes.length).toFixed(1) : "—";

    const distanceKm = completedTracked.reduce((sum, workout) => sum + (Number(workout.distanceKm) || 0), 0);
    const legs = { good: 0, heavy: 0, sore: 0 };
    records.forEach(record => {
      const key = String(record.legsStatus || "").toLowerCase();
      if (key in legs) legs[key] += 1;
    });

    return {
      ...bounds,
      workouts,
      trackedTotal: tracked.length,
      trackedCompleted: completedTracked.length,
      overallPercent: tracked.length ? Math.round((completedTracked.length / tracked.length) * 100) : 0,
      run: makeStat("run"),
      strength: makeStat("strength"),
      gym: makeStat("gym"),
      recovery: makeStat("recovery"),
      avgRpe,
      distanceKm,
      legs
    };
  },

  getJourneyStats() {
    const formal = this.getAllWorkouts().filter(workout => workout.category !== "recovery");
    const completed = formal.filter(workout => this.isCompleted(workout.date)).length;
    return {
      total: formal.length,
      completed,
      percent: formal.length ? Math.round((completed / formal.length) * 100) : 0
    };
  },

  renderTrainingRecord(today, currentPhase) {
    const stats = this.getPeriodStats(today, this.statsRange);
    const journey = this.getJourneyStats();
    const phaseColor = currentPhase?.color || "#ff3f9f";

    const statRow = (icon, label, item) => `
      <div class="record-row">
        <div class="record-label"><span class="record-icon" aria-hidden="true">${icon}</span><span>${label}</span></div>
        <div class="record-bar"><div style="width:${item.percent}%"></div></div>
        <strong>${item.percent}%</strong>
      </div>`;

    return `
      <div class="section-title"><h2>TRAINING RECORD</h2><small>互動記錄</small></div>
      <section class="card record-card" style="--accent:${phaseColor}">
        <div class="range-tabs" role="group" aria-label="統計期間">
          <button class="range-tab ${this.statsRange === "week" ? "active" : ""}" data-stats-range="week" type="button">THIS WEEK</button>
          <button class="range-tab ${this.statsRange === "month" ? "active" : ""}" data-stats-range="month" type="button">THIS MONTH</button>
        </div>

        <div class="record-head">
          <div><span>${stats.label}</span><strong>${stats.overallPercent}%</strong></div>
          <div class="record-meta"><span>${stats.trackedCompleted}/${stats.trackedTotal} SESSIONS</span><span>${stats.distanceKm.toFixed(1)} KM</span><span>AVG RPE ${stats.avgRpe}</span></div>
        </div>

        <div class="record-list">
          ${statRow("↗", "RUN", stats.run)}
          ${statRow("◇", "STRENGTH", stats.strength)}
          ${statRow("▣", "GYM", stats.gym)}
          ${statRow("○", "RECOVERY", stats.recovery)}
        </div>

        <div class="journey-card">
          <div class="journey-head"><span>TOKYO JOURNEY</span><strong>${journey.percent}%</strong></div>
          <div class="journey-line" aria-label="Tokyo Journey ${journey.percent}%">
            <span class="journey-start">TAOYUAN</span>
            <div class="journey-track"><div class="journey-progress" style="width:${journey.percent}%"></div><span class="journey-plane" style="left:${Math.min(Math.max(journey.percent, 2), 96)}%">✈</span></div>
            <span class="journey-end">TOKYO</span>
          </div>
          <p>${journey.completed} / ${journey.total} formal sessions · RECOVERY 記錄但不灌高 Journey</p>
        </div>

        <button id="shareRecordBtn" class="secondary-button share-record-button" type="button">產生 ${this.statsRange === "week" ? "本週" : "本月"}分享卡</button>
      </section>`;
  },

  /* ---------------------------------------------------------
     CALENDAR
     --------------------------------------------------------- */
  renderCalendar() {
    const app = document.getElementById("app");
    const cells = TokyoCalendar.buildMonthGrid(this.calendarDate);
    const todayISO = TokyoCalendar.toISODate(new Date());

    app.innerHTML = `
      <section class="card">
        <div class="calendar-toolbar">
          <button class="icon-button" id="prevMonth" type="button">←</button>
          <h2>${TokyoCalendar.monthLabel(this.calendarDate)}</h2>
          <button class="icon-button" id="nextMonth" type="button">→</button>
        </div>

        <div class="training-type-legend">
          <span>RUN 自主跑</span><span>CLASS 跑班</span><span>STR 跑者肌力</span><span>GYM 健身</span><span>REC 恢復</span>
        </div>

        <div class="weekdays">
          ${TokyoCalendar.WEEKDAY_LABELS.map(day => `<div>${day}</div>`).join("")}
        </div>

        <div class="calendar-grid">
          ${cells.map(cell => {
            const workout = this.workoutMap.get(cell.iso);
            const completed = this.isCompleted(cell.iso);
            const phase = workout ? this.phaseMap.get(workout.phaseId) : null;
            const classes = [
              "calendar-day",
              !cell.currentMonth ? "other-month" : "",
              cell.iso === todayISO ? "today" : "",
              workout ? "has-workout" : "",
              completed ? "done" : ""
            ].filter(Boolean).join(" ");

            const detail = workout?.distanceKm ? `${workout.distanceKm}K` : (workout?.duration || "").replace(" MIN", "m");
            return `
              <button class="${classes}" type="button"
                ${workout ? `data-open-workout="${cell.iso}"` : "disabled"}
                style="--day-color:${phase?.color || "#ffffff"}">
                <span class="day-number">${cell.date.getDate()}</span>
                ${workout ? `<span class="day-category">${this.categoryLabel(workout.category)}</span><span class="day-workout">${workout.shortLabel}<br>${detail}</span>` : ""}
                ${completed ? `<span class="day-check">✓</span>` : ""}
              </button>`;
          }).join("")}
        </div>

        <p class="history-explainer">2026/10/12～12/20 為歷史課表，可點日期查看原內容與舊勾選；新版完成率及 Journey 自 12/21 起獨立計算。</p>
        <div class="phase-legend">
          ${(this.historyData?.phases || []).map(phase => `
            <div class="legend-item history-legend">
              <span class="legend-dot" style="background:${phase.color}"></span>
              <span>歷史紀錄 · ${phase.name}</span>
            </div>`).join("")}
          ${this.data.phases.map(phase => `
            <div class="legend-item">
              <span class="legend-dot" style="background:${phase.color}"></span>
              <span>${phase.label} ${phase.name}</span>
            </div>`).join("")}
        </div>
      </section>`;

    document.getElementById("prevMonth").addEventListener("click", () => {
      this.calendarDate = new Date(this.calendarDate.getFullYear(), this.calendarDate.getMonth() - 1, 1);
      this.renderCalendar();
    });
    document.getElementById("nextMonth").addEventListener("click", () => {
      this.calendarDate = new Date(this.calendarDate.getFullYear(), this.calendarDate.getMonth() + 1, 1);
      this.renderCalendar();
    });

    this.bindWorkoutOpeners();
  },

  bindWorkoutOpeners() {
    document.querySelectorAll("[data-open-workout]").forEach(element => {
      element.addEventListener("click", () => this.openWorkout(element.dataset.openWorkout));
    });
  },

  /* ---------------------------------------------------------
     單日課表 Dialog + RPE / LEGS
     --------------------------------------------------------- */
  openWorkout(date) {
    const workout = this.workoutMap.get(date);
    if (!workout) return;

    this.activeWorkout = workout;
    const record = TokyoStorage.get(date) || {};
    const recommendation = this.getStatusRecommendation(record.preStatus, workout);
    this.activeMode = record.mode || recommendation.mode || "main";
    if (!workout.plans[this.activeMode]) this.activeMode = "main";

    this.feedbackDraft = {
      rpe: Number(record.rpe) || 5,
      legsStatus: record.legsStatus || null
    };

    this.applyAccent(this.phaseMap.get(workout.phaseId));
    this.renderWorkoutDialog();
    document.getElementById("workoutDialog").showModal();
  },

  renderWorkoutDialog() {
    const workout = this.activeWorkout;
    const phase = this.phaseMap.get(workout.phaseId);
    const record = TokyoStorage.get(workout.date) || {};
    const completed = this.isCompleted(workout.date);
    const plan = workout.plans[this.activeMode];
    const recommendation = this.getStatusRecommendation(record.preStatus, workout);

    const recoveryHTML = workout.recovery ? `
      <div class="recovery-box">
        <div class="recovery-label">RECOVERY</div>
        <h3>${workout.recovery.title.replace("RECOVERY｜", "")}</h3>
        <ul class="plan-list">
          ${workout.recovery.steps.map(step => `<li>${step}</li>`).join("")}
        </ul>
        ${workout.recovery.note ? `<p class="plan-note">${workout.recovery.note}</p>` : ""}
      </div>` : "";

    const preStatusHTML = record.preStatus ? `
      <div class="dialog-status-note">
        <span>${record.preStatus.toUpperCase()}</span>
        <div><strong>${recommendation.title}</strong><p>${recommendation.text}</p></div>
      </div>` : "";

    const feedbackHTML = completed ? `
      <div class="feedback-panel">
        <div class="feedback-head">
          <div><span class="recommendation-kicker">SESSION FEEDBACK</span><h3>完成後感受</h3></div>
          ${record.rpe && record.legsStatus ? `<span class="feedback-saved">SAVED</span>` : ""}
        </div>

        <label class="rpe-label" for="rpeSlider">
          <span>EASY</span><strong>RPE <output id="rpeValue">${this.feedbackDraft.rpe}</output></strong><span>MAX</span>
        </label>
        <input id="rpeSlider" class="rpe-slider" type="range" min="1" max="10" step="1" value="${this.feedbackDraft.rpe}" />
        <div class="rpe-scale" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<span>${i + 1}</span>`).join("")}</div>

        <div class="legs-question">今天腿的感覺？</div>
        <div class="legs-options">
          ${["good", "heavy", "sore"].map(value => `
            <button class="legs-choice ${String(this.feedbackDraft.legsStatus || "").toLowerCase() === value ? "selected" : ""}" data-legs-status="${value}" type="button">${value.toUpperCase()}</button>`).join("")}
        </div>
        <button id="saveFeedback" class="primary-button" type="button" ${this.feedbackDraft.legsStatus ? "" : "disabled"}>SAVE SESSION FEEDBACK</button>
      </div>` : "";

    const content = document.getElementById("workoutDialogContent");
    content.innerHTML = `
      <div class="dialog-inner" style="--accent:${phase.color}">
        <div class="dialog-head">
          <div>
            <span class="phase-pill">${phase.label}</span>
            ${workout.isHistory ? '<div class="history-note">這是 12/21 前的原始訓練課表；既有打勾及回饋記錄沿用手機本機資料。</div>' : ''}
            <div style="margin-top:12px"><span class="category-badge">${this.categoryLabel(workout.category)}</span></div>
            <h2 style="margin-top:12px">${workout.title}</h2>
            <p class="workout-meta">${TokyoCalendar.longDateLabel(workout.date)} · ${workout.summary}</p>
          </div>
          <button class="dialog-close" id="closeDialog" type="button">×</button>
        </div>

        ${preStatusHTML}

        <div class="mode-tabs">
          ${["main", "rain", "fatigue"].map(mode => `
            <button class="mode-tab ${this.activeMode === mode ? "active" : ""}" data-mode="${mode}" type="button">
              ${this.modeLabel(mode)}
            </button>`).join("")}
        </div>

        <div class="plan-box">
          <h3>${plan.title}</h3>
          <ol class="plan-list">
            ${plan.steps.map(step => `<li>${step}</li>`).join("")}
          </ol>
          ${plan.note ? `<p class="plan-note">${plan.note}</p>` : ""}
        </div>

        ${recoveryHTML}

        <div class="completion-panel">
          <h3>完成方式</h3>
          <p class="notice">主課表、雨備或疲勞版都可以記錄完成。若是局部疼痛、發燒或疑似受傷，休息優先，不需要硬補。</p>
          <div class="completion-buttons">
            ${["main", "rain", "fatigue"].map(mode => `
              <button class="complete-choice ${completed && record.mode === mode ? "selected" : ""}" data-complete-mode="${mode}" type="button">
                ${completed && record.mode === mode ? "✓ " : ""}${this.modeLabel(mode)}
              </button>`).join("")}
          </div>
          ${completed ? `<button class="secondary-button" id="clearCompletion" type="button" style="margin-top:10px;width:100%">取消這天的完成紀錄</button>` : ""}
        </div>

        ${feedbackHTML}
      </div>`;

    document.getElementById("closeDialog").addEventListener("click", () => {
      document.getElementById("workoutDialog").close();
      this.render();
    });

    document.querySelectorAll("[data-mode]").forEach(button => {
      button.addEventListener("click", () => {
        this.activeMode = button.dataset.mode;
        this.renderWorkoutDialog();
      });
    });

    document.querySelectorAll("[data-complete-mode]").forEach(button => {
      button.addEventListener("click", () => {
        TokyoStorage.set(workout.date, button.dataset.completeMode);
        this.activeMode = button.dataset.completeMode;
        this.feedbackDraft = { rpe: 5, legsStatus: null };
        this.renderWorkoutDialog();
      });
    });

    document.getElementById("clearCompletion")?.addEventListener("click", () => {
      TokyoStorage.removeCompletion(workout.date);
      this.feedbackDraft = { rpe: 5, legsStatus: null };
      this.renderWorkoutDialog();
    });

    const slider = document.getElementById("rpeSlider");
    const output = document.getElementById("rpeValue");
    slider?.addEventListener("input", () => {
      this.feedbackDraft.rpe = Number(slider.value);
      output.value = slider.value;
      output.textContent = slider.value;
    });

    document.querySelectorAll("[data-legs-status]").forEach(button => {
      button.addEventListener("click", () => {
        this.feedbackDraft.legsStatus = button.dataset.legsStatus;
        document.querySelectorAll("[data-legs-status]").forEach(item => item.classList.toggle("selected", item === button));
        const saveButton = document.getElementById("saveFeedback");
        if (saveButton) saveButton.disabled = false;
      });
    });

    document.getElementById("saveFeedback")?.addEventListener("click", () => {
      if (!this.feedbackDraft.legsStatus) return;
      TokyoStorage.setFeedback(workout.date, this.feedbackDraft.rpe, this.feedbackDraft.legsStatus);
      this.renderWorkoutDialog();
    });
  },

  modeLabel(mode) {
    return ({ main: "主課表", rain: "雨備", fatigue: "疲勞版" })[mode] || mode || "完成";
  },

  /* ---------------------------------------------------------
     SHARE CARD - 9:16 PNG
     --------------------------------------------------------- */
  async openShareCard(referenceDate) {
    const stats = this.getPeriodStats(referenceDate, this.statsRange);
    const journey = this.getJourneyStats();
    const currentPhase = this.getCurrentPhase(referenceDate) || this.data.phases.find(phase => {
      const iso = TokyoCalendar.toISODate(referenceDate);
      return iso <= phase.endDate;
    }) || this.data.phases[this.data.phases.length - 1];

    const canvas = this.buildShareCanvas(stats, journey, currentPhase);
    const preview = document.getElementById("sharePreview");
    preview.src = canvas.toDataURL("image/png");

    this.shareFilename = `tokyo-2027-${this.statsRange}-${TokyoCalendar.toISODate(referenceDate)}.png`;
    this.shareBlob = await new Promise(resolve => canvas.toBlob(resolve, "image/png", 0.95));

    const nativeShareButton = document.getElementById("nativeShareBtn");
    const canShareFile = Boolean(this.shareBlob && navigator.share && navigator.canShare && navigator.canShare({ files: [new File([this.shareBlob], this.shareFilename, { type: "image/png" })] }));
    nativeShareButton.textContent = canShareFile ? "分享 / 儲存圖片" : "下載 PNG";

    document.getElementById("shareDialog").showModal();
  },

  buildShareCanvas(stats, journey, phase) {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    const accent = phase?.color || "#ff3f9f";

    ctx.fillStyle = "#080a0f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 上方微弱的 Phase 色帶，不使用外部圖片，分享卡離線也能生成。
    const gradient = ctx.createLinearGradient(0, 0, 1080, 620);
    gradient.addColorStop(0, this.hexToRgba(accent, 0.26));
    gradient.addColorStop(1, "rgba(8,10,15,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1080, 700);

    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 38px Arial, sans-serif";
    ctx.fillText("TOKYO 2027", 90, 120);
    ctx.fillStyle = "rgba(255,255,255,.58)";
    ctx.font = "600 22px Arial, sans-serif";
    ctx.fillText("ROAD TO TOKYO · TRAINING RECORD", 90, 160);

    ctx.fillStyle = accent;
    this.roundRect(ctx, 90, 220, 214, 54, 27, true);
    ctx.fillStyle = "#081015";
    ctx.font = "800 22px Arial, sans-serif";
    ctx.fillText(phase?.label || "TOKYO 2027", 116, 255);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 68px Arial, sans-serif";
    ctx.fillText(this.statsRange === "week" ? "THIS WEEK" : "THIS MONTH", 90, 370);
    ctx.fillStyle = "rgba(255,255,255,.62)";
    ctx.font = "600 28px Arial, sans-serif";
    ctx.fillText(stats.label, 90, 420);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 112px Arial, sans-serif";
    ctx.fillText(`${stats.overallPercent}%`, 90, 575);
    ctx.fillStyle = "rgba(255,255,255,.60)";
    ctx.font = "600 24px Arial, sans-serif";
    ctx.fillText("TRAINING COMPLETION", 94, 615);

    const categoryRows = [
      ["↗", "RUN", stats.run],
      ["◇", "STRENGTH", stats.strength],
      ["▣", "GYM", stats.gym],
      ["○", "RECOVERY", stats.recovery]
    ];

    let y = 740;
    categoryRows.forEach(([symbol, label, item]) => {
      this.drawShareRecordIcon(ctx, symbol, 108, y - 10);
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 28px Arial, sans-serif";
      ctx.fillText(label, 160, y);
      ctx.textAlign = "right";
      ctx.fillText(`${item.percent}%`, 990, y);
      ctx.textAlign = "left";

      ctx.fillStyle = "rgba(255,255,255,.12)";
      this.roundRect(ctx, 160, y + 25, 830, 16, 8, true);
      ctx.fillStyle = accent;
      this.roundRect(ctx, 160, y + 25, Math.max(0, 830 * item.percent / 100), 16, 8, true);
      y += 145;
    });

    // Summary metrics
    ctx.fillStyle = "rgba(255,255,255,.055)";
    this.roundRect(ctx, 90, 1280, 900, 180, 28, true);
    const metrics = [
      [`${stats.distanceKm.toFixed(1)} KM`, "DISTANCE"],
      [`${stats.trackedCompleted}/${stats.trackedTotal}`, "SESSIONS"],
      [`${stats.avgRpe}`, "AVG RPE"]
    ];
    metrics.forEach((metric, index) => {
      const x = 150 + index * 300;
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 38px Arial, sans-serif";
      ctx.fillText(metric[0], x, 1355);
      ctx.fillStyle = "rgba(255,255,255,.50)";
      ctx.font = "600 18px Arial, sans-serif";
      ctx.fillText(metric[1], x, 1395);
    });

    // Journey
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 26px Arial, sans-serif";
    ctx.fillText("TOKYO JOURNEY", 90, 1550);
    ctx.textAlign = "right";
    ctx.fillText(`${journey.percent}%`, 990, 1550);
    ctx.textAlign = "left";

    const lineX = 170;
    const lineW = 720;
    const lineY = 1640;
    ctx.fillStyle = "rgba(255,255,255,.13)";
    this.roundRect(ctx, lineX, lineY, lineW, 12, 6, true);
    ctx.fillStyle = accent;
    this.roundRect(ctx, lineX, lineY, lineW * journey.percent / 100, 12, 6, true);

    const planeX = lineX + lineW * journey.percent / 100;
    this.drawPlaneIcon(ctx, Math.min(Math.max(planeX, lineX + 10), lineX + lineW - 10), lineY + 6, accent);

    ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.font = "600 18px Arial, sans-serif";
    ctx.fillText("TAOYUAN", 90, 1715);
    ctx.textAlign = "right";
    ctx.fillText("TOKYO", 990, 1715);
    ctx.textAlign = "left";

    ctx.fillStyle = "rgba(255,255,255,.78)";
    ctx.font = "600 22px Arial, sans-serif";
    ctx.fillText(`${journey.completed} / ${journey.total} FORMAL SESSIONS`, 90, 1800);
    ctx.fillStyle = "rgba(255,255,255,.42)";
    ctx.font = "500 18px Arial, sans-serif";
    ctx.fillText("42.195K IS BUILT ONE SESSION AT A TIME.", 90, 1845);

    return canvas;
  },

  roundRect(ctx, x, y, width, height, radius, fill = false) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
    if (fill) ctx.fill();
  },

  hexToRgba(hex, alpha) {
    const safe = hex.replace("#", "");
    const value = safe.length === 3 ? safe.split("").map(char => char + char).join("") : safe;
    const num = parseInt(value, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r},${g},${b},${alpha})`;
  },

  drawShareRecordIcon(ctx, symbol, x, y) {
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,.35)";
    ctx.lineWidth = 2;
    this.roundRect(ctx, x - 15, y - 15, 30, 30, 9);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 18px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(symbol, x, y + 1);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.restore();
  },

  drawCategoryIcon(ctx, type, x, y) {
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,.92)";
    ctx.fillStyle = "rgba(255,255,255,.92)";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (type === "strength") {
      ctx.beginPath();
      ctx.moveTo(x - 22, y); ctx.lineTo(x + 22, y);
      ctx.moveTo(x - 26, y - 13); ctx.lineTo(x - 26, y + 13);
      ctx.moveTo(x - 18, y - 18); ctx.lineTo(x - 18, y + 18);
      ctx.moveTo(x + 18, y - 18); ctx.lineTo(x + 18, y + 18);
      ctx.moveTo(x + 26, y - 13); ctx.lineTo(x + 26, y + 13);
      ctx.stroke();
    } else if (type === "gym") {
      ctx.strokeRect(x - 24, y - 24, 48, 48);
      ctx.beginPath(); ctx.moveTo(x - 14, y + 10); ctx.lineTo(x + 14, y - 10); ctx.stroke();
    } else if (type === "recovery") {
      ctx.beginPath(); ctx.arc(x, y, 23, 0.3, Math.PI * 1.8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 18, y - 18); ctx.lineTo(x + 28, y - 18); ctx.lineTo(x + 26, y - 8); ctx.stroke();
    } else {
      // 簡化跑者 icon
      ctx.beginPath(); ctx.arc(x - 2, y - 22, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 2, y - 13); ctx.lineTo(x - 8, y + 4);
      ctx.lineTo(x + 10, y + 15);
      ctx.moveTo(x - 7, y); ctx.lineTo(x - 24, y + 13);
      ctx.moveTo(x - 6, y - 5); ctx.lineTo(x + 16, y - 2);
      ctx.moveTo(x + 10, y + 15); ctx.lineTo(x + 26, y + 27);
      ctx.moveTo(x + 4, y + 12); ctx.lineTo(x - 12, y + 28);
      ctx.stroke();
    }
    ctx.restore();
  },

  drawPlaneIcon(ctx, x, y, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.15);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -22); ctx.lineTo(7, -5); ctx.lineTo(27, 2); ctx.lineTo(27, 9);
    ctx.lineTo(7, 6); ctx.lineTo(3, 24); ctx.lineTo(-4, 24); ctx.lineTo(-6, 6);
    ctx.lineTo(-25, 12); ctx.lineTo(-27, 6); ctx.lineTo(-7, -5); ctx.closePath(); ctx.fill();
    ctx.restore();
  },

  drawTokyoTower(ctx, x, y, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y - 42); ctx.lineTo(x - 24, y + 32); ctx.moveTo(x, y - 42); ctx.lineTo(x + 24, y + 32);
    ctx.moveTo(x - 16, y - 5); ctx.lineTo(x + 16, y - 5);
    ctx.moveTo(x - 22, y + 19); ctx.lineTo(x + 22, y + 19);
    ctx.moveTo(x - 31, y + 33); ctx.lineTo(x + 31, y + 33);
    ctx.stroke();
    ctx.restore();
  },

  async shareCard() {
    if (!this.shareBlob) return;
    const file = new File([this.shareBlob], this.shareFilename, { type: "image/png" });

    try {
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "Tokyo 2027 Training Record" });
      } else {
        this.downloadShareCard();
      }
    } catch (error) {
      if (error?.name !== "AbortError") {
        console.warn("分享失敗，改用下載。", error);
        this.downloadShareCard();
      }
    }
  },

  downloadShareCard() {
    if (!this.shareBlob) return;
    const url = URL.createObjectURL(this.shareBlob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = this.shareFilename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },


  /* ---------------------------------------------------------
     RACE
     --------------------------------------------------------- */
  renderRace() {
    const app = document.getElementById("app");
    const info = this.data.raceInfo || {};
    const today = new Date();
    today.setHours(0,0,0,0);
    const daysToRace = Math.max(0, Math.ceil((TokyoCalendar.parseISODate(this.data.raceDate) - today) / 86400000));
    app.innerHTML = `
      <section class="card hero-card">
        <span class="phase-pill">RACE PLAN</span>
        <h2 class="hero-title">${info.goalTitle || "SUB 4"}</h2>
        <p class="hero-subtitle">目標完賽時間 ${info.targetTime || "3:58:30"} · 平均配速 ${info.averagePace || "5:39 /km"}</p>
        <div class="metrics metrics-four">
          <div class="metric"><strong>${daysToRace}</strong><span>距離比賽天數</span></div>
          <div class="metric"><strong>${info.targetTime || "3:58:30"}</strong><span>目標時間</span></div>
          <div class="metric"><strong>${info.averagePace || "5:39 /km"}</strong><span>平均配速</span></div>
          <div class="metric"><strong>${info.halfTarget || "Half 1:59 內"}</strong><span>半馬通過</span></div>
        </div>
      </section>

      <div class="section-title"><h2>PACE STRATEGY</h2><small>破四配速計畫</small></div>
      <section class="card">
        <div class="info-grid two-col">
          ${(info.strategyBlocks || []).map(block => `
            <div class="info-card compact">
              <span class="info-kicker">${block.label}</span>
              <h3>${block.pace}</h3>
              <p>${block.note}</p>
            </div>`).join("")}
        </div>
      </section>

      <div class="section-title"><h2>CHECKPOINT SPLITS</h2><small>重點分段</small></div>
      <section class="card">
        <div class="split-table">
          ${(info.splits || []).map(split => `
            <div class="split-row"><span>${split.point}</span><strong>${split.time}</strong></div>`).join("")}
        </div>
      </section>

      <div class="section-title"><h2>FUEL & RACE WEEK</h2><small>補給與比賽週提醒</small></div>
      <section class="card">
        <div class="info-grid two-col">
          <div class="info-card">
            <span class="info-kicker">FUELING</span>
            <ul class="list-check">${(info.fueling || []).map(item => `<li>${item}</li>`).join("")}</ul>
          </div>
          <div class="info-card">
            <span class="info-kicker">RACE WEEK</span>
            <ul class="list-check">${(info.raceWeekChecklist || []).map(item => `<li>${item}</li>`).join("")}</ul>
          </div>
        </div>
      </section>`;
  },

  /* ---------------------------------------------------------
     COURSE
     --------------------------------------------------------- */
  renderCourse() {
    const app = document.getElementById("app");
    const info = this.data.courseInfo || {};
    // 官方逐公里地標：Google 街景以附近道路全景顯示，並非精準的公里標誌位置。
    // 地圖入口只影響外部連結，不讀寫訓練紀錄。
    const streetViews = {
      "0–5K": { km: "5K", place: "武藏野美術大學市谷校區前", lat: 35.6930, lng: 139.7350 },
      "10–15K": { km: "15K", place: "クオリア日本橋浜町前", lat: 35.6883, lng: 139.7860 },
      "15–21K": { km: "21K", place: "兩國 M-1 Garden 前", lat: 35.6950, lng: 139.7970 },
      "24–30K": { km: "30K", place: "明治座前", lat: 35.687865, lng: 139.787030 },
      "35–38K": { km: "38K", place: "NEC 日本電氣本社前", lat: 35.6494, lng: 139.74809 },
      "38–42.2K": { km: "41K", place: "日比谷公園前交番前", lat: 35.6750, lng: 139.7580 }
    };
    app.innerHTML = `
      <section class="card hero-card">
        <span class="phase-pill">COURSE INFO</span>
        <h2 class="hero-title">東京馬賽道重點</h2>
        <p class="hero-subtitle">${info.overview?.profile || "整體偏高速，但後段仍要守住節奏。"}</p>
        <div class="metrics metrics-two">
          <div class="metric"><strong>START</strong><span>${info.overview?.start || "東京都廳"}</span></div>
          <div class="metric"><strong>FINISH</strong><span>${info.overview?.finish || "行幸通り終點"}</span></div>
        </div>
      </section>

      <div class="section-title"><h2>COURSE MAP</h2><small>賽道地圖</small></div>
      <section class="card map-card">
        <img class="course-map-image" src="assets/tokyo-course-map.png" alt="東京馬拉松賽道簡化示意圖，標示起點、上野廣小路折返、半馬、富岡八幡宮折返、田町站折返與終點。" />
        <p class="history-note">此圖為依東京馬官方公開賽道路線整理的簡化示意圖，用於網站快速閱讀；實際細節仍以官方賽道圖與大會公告為準。</p>
      </section>

      <div class="section-title"><h2>COURSE TIMELINE</h2><small>依距離看重點</small></div>
      <section class="card course-timeline">
        ${(info.highlights || []).map(item => `
          <div class="timeline-item">
            ${streetViews[item.km] ? `
              <a class="timeline-km timeline-km-link" target="_blank" rel="noopener noreferrer"
                 href="https://www.google.com/maps/@?api=1&amp;map_action=pano&amp;viewpoint=${streetViews[item.km].lat}%2C${streetViews[item.km].lng}"
                 aria-label="開啟 ${streetViews[item.km].km} 附近 Google 地圖街景：${streetViews[item.km].place}"
                 title="${streetViews[item.km].km}｜${streetViews[item.km].place}｜開啟街景">
                <span>${item.km}</span><span class="streetview-arrow" aria-hidden="true">↗</span>
              </a>` : `<div class="timeline-km">${item.km}</div>`}
            <div class="timeline-body">
              <h3>${item.title}</h3>
              <p>${item.detail}</p>
              ${streetViews[item.km] ? `<p class="streetview-meta">📍 ${streetViews[item.km].km}｜${streetViews[item.km].place}　·　點粉紅色標籤開啟街景</p>` : ""}
            </div>
          </div>`).join("")}
      </section>
      <p class="streetview-disclaimer">街景連結指向官方公里地標附近的道路全景，位置可能因 Google 街景更新而偏移；請以大會賽道圖確認實際跑步路線。</p>

      <div class="section-title"><h2>OFFICIAL MARKERS</h2><small>公開路線關鍵點</small></div>
      <section class="card">
        <ul class="list-check">${(info.officialMarkers || []).map(item => `<li>${item}</li>`).join("")}</ul>
      </section>

      <div class="section-title"><h2>COURSE TIPS</h2><small>實戰提醒</small></div>
      <section class="card">
        <div class="info-grid one-col">
          ${(info.tips || []).map(item => `<div class="info-card compact"><p>${item}</p></div>`).join("")}
        </div>
      </section>`;
  },


  /* =========================================================
     V1.4.6 TRANSPORT / EXPO / RACE DAY
     -----------------------------------------
     這頁資料從 data/transit.json 讀取。
     清單儲存鍵獨立，完全不使用 TokyoStorage，
     不會更改或清除過去的訓練打勾、RPE 或 Tokyo Journey。
     ========================================================= */
  readTransitChecks() {
    try { return JSON.parse(localStorage.getItem("tokyo2027-transit-checks-v1")) || {}; }
    catch (error) { console.warn("交通清單暫時無法讀取", error); return {}; }
  },

  saveTransitCheck(id, checked) {
    const current = this.readTransitChecks();
    current[id] = !!checked;
    try { localStorage.setItem("tokyo2027-transit-checks-v1", JSON.stringify(current)); }
    catch (error) { console.warn("交通清單暫時無法儲存", error); }
  },

  // 保護靜態資料進入 HTML：此頁顯示的資料由 data/transit.json 提供。
  transitEscape(text) {
    return String(text ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[ch]);
  },

  renderTransit() {
    const app = document.getElementById("app");
    const data = this.transitData;
    if (!data) {
      app.innerHTML = `<section class="card"><h2>交通資訊暫時無法載入</h2><p class="notice">請確認 data/transit.json 已上傳到 GitHub Pages，並重新整理。</p></section>`;
      return;
    }

    const escape = text => this.transitEscape(text);
    const checks = this.readTransitChecks();
    const sections = [
      { key:"expo", symbol:"01", day:"03 / 05", subtitle:"EXPO · 選手報到", route:"東京站 → 東京國際展示場南展示棟", color:"#ffbfdc" },
      { key:"start", symbol:"02", day:"03 / 07", subtitle:"RACE MORNING · 前往起點", route:"飯店 → 東京都廳", color:"#72dff0" },
      { key:"finish", symbol:"03", day:"03 / 07", subtitle:"AFTER RACE · 寄物與回飯店", route:"東京站 → 御徒町", color:"#ffcf84" }
    ];
    const maps = {
      expo:"https://www.google.com/maps/dir/?api=1&origin=Tokyo%20Station%2C%20Japan&destination=Tokyo%20Big%20Sight%20South%20Exhibition%20Halls%2C%20Tokyo%2C%20Japan&travelmode=transit",
      start:"https://www.google.com/maps/dir/?api=1&origin=Tosei%20Hotel%20Cocone%20Ueno%20Okachimachi%2C%20Tokyo&destination=Tokyo%20Metropolitan%20Government%20Building%2C%20Tokyo&travelmode=transit",
      finish:"https://www.google.com/maps/dir/?api=1&origin=Tokyo%20Station%2C%20Japan&destination=Tosei%20Hotel%20Cocone%20Ueno%20Okachimachi%2C%20Tokyo&travelmode=transit"
    };

    const renderPanel = ({key, symbol, day, subtitle, route, color}) => {
      const section = data[key];
      const checkedCount = section.checks.filter(item => checks[item.id]).length;
      return `
        <section id="transit-${key}" class="card transit-section" style="--transit-accent:${color}">
          <header class="transit-section-header">
            <div><span class="transit-section-code">${symbol} / ${day}</span><h2>${escape(subtitle)}</h2><p>${escape(section.label)}</p></div>
            <span class="transit-bubble">${key === "expo" ? "EXPO" : key === "start" ? "START" : "FINISH"}</span>
          </header>
          <div class="transit-route-title">${escape(route)}</div>
          <p class="transit-duration">${escape(section.time)}</p>
          <p class="transit-notice">${escape(section.venueHours)}</p>
          <div class="transit-steps">
            ${section.transport.map((step, index) => `
              <div class="transit-step">
                <div class="transit-step-number">${index+1}</div>
                <div class="transit-step-body">
                  <strong>${escape(step.name)}</strong>
                  <span class="transit-line">${escape(step.line)}</span>
                  <p>${escape(step.detail)}</p>
                  <small>${escape(step.highlight)}</small>
                </div>
              </div>`).join("")}
          </div>
          ${key === "start" ? `
          <div class="station3d" id="station3dSection">
            <div class="station3d-title"><div><span>STATION MODEL · E09</span><h3>上野御徒町站｜3D 動線示意</h3></div><span class="station3d-badge">可旋轉</span></div>
            <canvas id="station3dCanvas" class="station3d-canvas" aria-label="上野御徒町站三層動線示意，包含地面入口、地下大廳與大江戶線月台；可拖曳旋轉、縮放。" role="img"></canvas>
            <div class="station3d-actions" role="group" aria-label="模型視角">
              <button type="button" data-station-view="reset" class="active">立體</button>
              <button type="button" data-station-view="top">俯視</button>
              <button type="button" data-station-view="side">側視</button>
            </div>
            <div class="station3d-actions" role="group" aria-label="顯示樓層">
              <button type="button" data-station-layer="all" class="active">全部樓層</button>
              <button type="button" data-station-layer="ground">入口</button>
              <button type="button" data-station-layer="concourse">地下大廳</button>
              <button type="button" data-station-layer="platform">月台</button>
            </div>
            <div class="station3d-guide-head"><strong>比賽日進站路線</strong><small>點選切換 3D 導引線</small></div>
            <div class="station3d-actions" role="group" aria-label="進站路線">
              <button type="button" class="active" data-station-route="normal">一般進站</button>
              <button type="button" data-station-route="lift">電梯優先（A6）</button>
            </div>
            <p class="station3d-route-text" data-station-route-text>一般進站：地面入口 → 大江戶線改札 → 1 號月台（飯田橋／都廳前方向）。</p>
            <div class="station3d-guide-head"><strong>關鍵節點速覽</strong><small>點一下直接帶你看重點</small></div>
            <div class="station3d-actions" role="group" aria-label="關鍵節點">
              <button type="button" class="active" data-station-focus="overview">總覽</button>
              <button type="button" data-station-focus="hotel">飯店方向</button>
              <button type="button" data-station-focus="entry">入口 / A6</button>
              <button type="button" data-station-focus="gate">改札</button>
              <button type="button" data-station-focus="platform">1 號月台</button>
            </div>
            <p class="station3d-route-text station3d-focus-text" data-station-focus-text>總覽：先看整體樓層與進站方向。</p>
            <div class="station3d-steps" aria-label="進站步驟卡">
              <button type="button" class="station3d-step active" data-station-focus="overview"><b>STEP 0</b><span>先看總覽</span><small>了解入口、大廳與月台關係</small></button>
              <button type="button" class="station3d-step" data-station-focus="hotel"><b>STEP 1</b><span>飯店步行方向</span><small>從飯店出發，先接近車站周邊</small></button>
              <button type="button" class="station3d-step" data-station-focus="entry"><b>STEP 2</b><span>找入口 / A6</span><small>一般進站看入口；電梯優先找 A6</small></button>
              <button type="button" class="station3d-step" data-station-focus="gate"><b>STEP 3</b><span>確認改札</span><small>依指標找都營大江戶線／JR 御徒町方向</small></button>
              <button type="button" class="station3d-step" data-station-focus="platform"><b>STEP 4</b><span>到 1 號月台</span><small>搭往飯田橋／都廳前方向</small></button>
            </div>
            <div class="station3d-keyfacts">
              <span><b>車站</b> E09 上野御徒町</span>
              <span><b>搭乘</b> 1 號月台</span>
              <span><b>方向</b> 飯田橋／都廳前</span>
              <span><b>無障礙</b> A6 ↔ JR 御徒町方向改札 ↔ 月台</span>
            </div>
            <p class="station3d-caption">3D 為「站體分層＋動線概念圖」，不是依實際尺寸建造，也不代表改札、樓梯或走道的精確位置。A6 電梯與改札／月台關係依東京都交通局無障礙資料整理；請以現場指標為準。</p>
            <a href="https://www.kotsu.metro.tokyo.jp/subway/stations/ueno-okachimachi.html" target="_blank" rel="noopener noreferrer" class="station3d-official">查看都營交通局官方車站圖 ↗</a>
          </div>` : ""}
          <a class="transit-map-link" target="_blank" rel="noopener noreferrer" href="${maps[key]}">開啟 Google Maps 交通路線 ↗</a>
          <div class="transit-check-head"><div><strong>攜帶文件／物品清單</strong><span>勾選將保留在這台裝置</span></div><span data-transit-progress="${key}">${checkedCount}/${section.checks.length}</span></div>
          <div class="transit-checklist">
            ${section.checks.map(item => `<label class="transit-check ${checks[item.id] ? "checked" : ""}">
              <input type="checkbox" data-transit-check="${escape(item.id)}" data-transit-section="${key}" ${checks[item.id] ? "checked" : ""} />
              <span>${escape(item.label)}${item.required ? `<em>建議必備</em>` : ""}</span>
            </label>`).join("")}
          </div>
          <p class="transit-footnote">${escape(section.fact)}</p>
        </section>`;
    };

    app.innerHTML = `
      <section class="card hero-card transit-hero">
        <span class="phase-pill">TOKYO 2027 · TRAVEL</span>
        <h2 class="hero-title">交通與行前準備</h2>
        <p class="hero-subtitle">EXPO 領物、比賽日去程、賽後領物回飯店，一頁搞定。</p>
        <div class="transit-overview">
          ${sections.map(section=>`<a class="transit-jump" href="#transit-${section.key}"><strong>${section.day}</strong><span>${escape(section.subtitle)}</span></a>`).join("")}
        </div>
        <a class="station3d-jump" href="#station3dSection">◈ 開啟上野御徒町站 3D 模型 ↓</a>
        <p class="transit-meta">資料查證：${escape(data.lastVerified)}。路線為目前可行的大眾運輸安排；2027 年 3 月列車班次、會場出入口及賽後管制以屆時公告為準。</p>
      </section>
      ${sections.map(renderPanel).join("")}
      <section class="card transit-source-card">
        <h3>官方資料 / 查詢連結</h3>
        <p>正式號碼布領取與 EXPO 時段已公告；起點 Gate、寄物車、終點領物分流請以 2027 年 2 月中旬的跑者手冊確認。</p>
        <a href="https://www.marathon.tokyo/en/participants/guideline/" target="_blank" rel="noopener noreferrer">東京馬 2027 參賽規定 ↗</a>
        <a href="https://www.marathon.tokyo/en/faq/" target="_blank" rel="noopener noreferrer">東京馬官方 FAQ ↗</a>
        <a href="https://www.bigsight.jp/english/visitor/access/" target="_blank" rel="noopener noreferrer">東京國際展示場官方交通 ↗</a>
      </section>`;

    // 3D 概念模型不讀取也不修改訓練完成紀錄，只在此分頁初始化。
    const stationCanvas = app.querySelector("#station3dCanvas");
    if (stationCanvas) {
      try {
        if (!window.TokyoStation3D) throw new Error("3D 模型程式未載入");
        window.TokyoStation3D.init(stationCanvas);
      } catch (error) {
        console.error("3D 模型載入失敗", error);
        const box = stationCanvas.closest(".station3d");
        if (box) box.insertAdjacentHTML("beforeend", '<p class="station3d-error">模型載入失敗，請重新整理頁面並確認 V1.4.9 已更新。</p>');
      }
    }
    app.querySelectorAll('a[href="#station3dSection"]').forEach(link => link.addEventListener("click", event => {
      event.preventDefault();
      app.querySelector("#station3dSection")?.scrollIntoView({behavior:"smooth", block:"start"});
    }));

    app.querySelectorAll("[data-transit-check]").forEach(input => {
      input.addEventListener("change", () => {
        const id = input.dataset.transitCheck;
        const key = input.dataset.transitSection;
        this.saveTransitCheck(id, input.checked);
        input.closest(".transit-check")?.classList.toggle("checked", input.checked);
        const total = data[key].checks.length;
        const done = data[key].checks.filter(item => this.readTransitChecks()[item.id]).length;
        const progress = app.querySelector(`[data-transit-progress="${key}"]`);
        if (progress) progress.textContent = `${done}/${total}`;
      });
    });
  },

  registerServiceWorker() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(error => {
        console.warn("Service Worker 註冊失敗，不影響一般使用。", error);
      });
    }
  }
};

window.addEventListener("DOMContentLoaded", () => App.init());
