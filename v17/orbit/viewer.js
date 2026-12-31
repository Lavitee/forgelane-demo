// Locally bundled Three.js r180. No HDRI, model, font or decoder is loaded from a CDN.
import { Box3, Raycaster, DataTexture, FloatType, EquirectangularReflectionMapping, RGBAFormat, Color, DirectionalLight, Group, LoadingManager, PerspectiveCamera,
  PMREMGenerator, Scene, Vector3, WebGLRenderer, GLTFLoader, OrbitControls, RoomEnvironment } from './three.js';

const style = `
.fl-orbit {position:relative; isolation:isolate; overflow:hidden; width:100%; height:100%; background:#f6f6f6; color:#202423; font:500 13px/1.3 system-ui,sans-serif; text-align:left; letter-spacing:normal; user-select:none; container-type:inline-size}
.fl-orbit [hidden]{display:none!important}
.fl-orbit canvas,.fl-orbit .fl-measure{position:absolute; inset:0; width:100%; height:100%; display:block}
.fl-orbit canvas{touch-action:none;cursor:grab}
.fl-orbit canvas:active{cursor:grabbing}
.fl-orbit .fl-measure{pointer-events:none;overflow:visible}
.fl-orbit .fl-dimension{position:absolute;transform:translate(-50%,-50%);padding:5px 9px;border-radius:6px;background:#fff;box-shadow:0 1px 5px #0001;font-weight:600;white-space:nowrap;pointer-events:none}
.fl-orbit .fl-readout{position:absolute;inset:50% 12px auto;text-align:center;transform:translateY(-50%);line-height:1.6}
.fl-orbit .fl-tools,.fl-orbit .fl-tabs{display:flex;align-items:center;gap:8px;position:absolute;left:14px;right:14px}
.fl-orbit .fl-tools{bottom:14px;justify-content:flex-end}
.fl-orbit .fl-tabs{top:14px}
.fl-orbit .fl-hint{font-size:12px;color:#505458;background:#f6f6f6;padding:3px 4px;border-radius:4px;max-width:190px;margin-right:auto}
.fl-orbit button{all:unset;display:inline-flex;box-sizing:border-box;min-width:44px;height:44px;padding:0 14px;justify-content:center;align-items:center;border-radius:28px;background:#fff;color:#272c2a;cursor:pointer;box-shadow:inset 0 0 0 1px #0002;font:600 13px/1 system-ui,sans-serif;white-space:nowrap}
.fl-orbit button:hover{background:#eceeec}
.fl-orbit button[aria-pressed=true]{color:#fff;background:#262927}
.fl-orbit .fl-tools button{padding:0;width:44px}
.fl-orbit button:focus-visible,.fl-orbit canvas:focus-visible{outline:3px solid #216fc3;outline-offset:-3px}
.fl-orbit button svg{display:block;position:static;width:19px;height:19px}
.fl-orbit .fl-pin-layer{position:absolute;inset:0;pointer-events:none}
.fl-orbit .fl-pin-layer button.fl-pin{position:absolute;transform:translate(-50%,-50%);padding:0;width:44px;box-shadow:none;background:transparent;color:#fff;pointer-events:auto}
.fl-orbit .fl-pin span,.fl-orbit .fl-spec-index,.fl-orbit .fl-pending{display:grid;place-items:center;width:24px;height:24px;box-sizing:border-box;border-radius:50%;border:2px solid #fff;color:#fff;background:#282d2a;box-shadow:0 1px 5px #0004;font:600 12px/1 system-ui,sans-serif}
.fl-orbit .fl-pin[aria-pressed=true]{z-index:1}
.fl-orbit .fl-pin[aria-pressed=true] span,.fl-orbit .fl-pin:hover span,.fl-orbit .fl-spec-index{background:#b6440b}
.fl-orbit .fl-pin[aria-pressed=true] span{box-shadow:0 0 0 4px #d65c203d,0 1px 5px #0003}
.fl-orbit .fl-pending{position:absolute;transform:translate(-50%,-50%);width:14px;height:14px;background:#b6440b;box-shadow:0 0 0 5px #ed793c55,0 1px 6px #0004}
.fl-orbit button.fl-spec{position:absolute;left:12px;top:12px;gap:9px;padding:9px 12px;max-width:calc(100% - 24px);height:auto;min-height:44px;white-space:normal;overflow-wrap:anywhere;text-align:left;line-height:1.35;border-radius:13px;box-shadow:0 1px 7px #0001,inset 0 0 0 1px #0001}
.fl-orbit .fl-spec-index{flex-shrink:0;border:none;box-shadow:none}
.fl-orbit .fl-spec-next{flex-shrink:0;color:#505458;display:flex;align-items:center;gap:4px;font-size:12px}
.fl-orbit canvas.fl-pick{cursor:crosshair}
@container (max-width:410px){.fl-orbit button.fl-spec{font-size:12px;gap:6px;padding:7px 10px;line-height:1.25}}
@container (max-width:325px){.fl-orbit .fl-tools,.fl-orbit .fl-tabs{left:8px;right:8px}.fl-orbit .fl-hint{font-size:11px}.fl-orbit button{padding:0 11px}}
`;

// A procedural softbox panorama. Highlights travel around the satin brass as the user orbits.
function brassLight(pmrem) {
  const width = 256, height = 128;
  const pixels = new Float32Array(width*height*4);
  for (let v=0; v<height; v++) for (let u=0; u<width; u++) {
    const latitude = Math.PI*((v+0.5)/height-0.5);
    const longitude = 2*Math.PI*((u+0.5)/width-0.5);
    const x = Math.cos(latitude)*Math.cos(longitude);
    const y = Math.sin(latitude);
    const z = Math.cos(latitude)*Math.sin(longitude);
    const top = y>0.54 && z>0 && y<0.84;
    const edge = y>0.25 && y<0.52 && z<0;
    const strip = x>0.82 && x<0.95 && y<0.5;
    const fill = x< -0.75 && z>0;
    const value = top ? 4.1 : edge ? 3.2 : strip ? 5.0 : fill ? 2 :
      0.045 + 0.36*Math.max(0,-y) + 0.28*Math.max(0,y) + 0.06*(x+1);
    const n=(v*width+u)*4;
    pixels[n]=pixels[n+1]=pixels[n+2]=value;
    pixels[n+3]=1;
  }
  const sky = new DataTexture(pixels,width,height,RGBAFormat,FloatType);
  sky.mapping = EquirectangularReflectionMapping;
  sky.needsUpdate = true;
  const env = pmrem.fromEquirectangular(sky);
  sky.dispose();
  return env;
}

async function load(url) {
  const source = new URL(url, document.baseURI);
  if (source.origin !== location.origin || !['http:', 'https:', 'blob:'].includes(source.protocol))
    throw Error('Expected a local model');
  const response = await fetch(source, { redirect: 'error' });
  if (!response.ok) throw Error('GLB unavailable');
  const bytes = await response.arrayBuffer();
  if (new DataView(bytes).getUint32(0, true) !== 0x46546c67) throw Error('Expected binary glTF');
  // Only embedded textures are accepted. A GLB must never trigger external requests.
  const manager = new LoadingManager();
  manager.setURLModifier(uri => {
    if (uri.startsWith('blob:')) return uri;
    throw Error('External resource blocked');
  });
  return (await new GLTFLoader(manager).parseAsync(bytes, '')).scene;
}

const instances = new WeakMap();

export async function mountModel(host, { sku='P128', lang='en', src, pins=[], onPick }={}) {
  instances.get(host)?.();
  const t = (zh, en) => lang === 'zh' ? zh : en;
  const demo = !src && sku === 'P128';
  const root = document.createElement('div');
  root.className = 'fl-orbit';
  root.lang = t('zh-CN','en');
  root.innerHTML = `<style>${style}</style><div class="fl-readout" role="status">${t('正在载入模型…','Loading model…')}</div>`;
  host.replaceChildren(root);
  let renderer, controls, model, env, observer, destroyed = false;
  function release() {
    observer?.disconnect();
    controls?.dispose();
    const unique = new Set();
    model?.traverse(node => {
      if (node.geometry) unique.add(node.geometry);
      for (const mat of [node.material].flat()) if (mat) {
        unique.add(mat);
        for (const v of Object.values(mat)) if (v?.isTexture) unique.add(v);
      }
    });
    unique.forEach(v => { v.source?.data?.close?.(); v.dispose(); });
    env?.dispose();
    renderer?.dispose();
    renderer?.forceContextLoss();
    renderer = controls = model = env = observer = null;
  }
  function dispose() {
    if (destroyed) return;
    destroyed = true;
    release();
    root.remove();
    if (instances.get(host) === dispose) instances.delete(host);
  }
  instances.set(host, dispose);
  try {
    if (!src && !demo) throw Error('Missing model');
    model = await load(src || new URL('./P128.glb', import.meta.url));
    if (destroyed) { release(); return dispose; }
    const scene = new Scene();
    scene.background = new Color(0xf6f6f6);
    const bounds = new Box3().setFromObject(model);
    const size = bounds.getSize(new Vector3()).length();
    if (!(size > 0 && Number.isFinite(size))) throw Error('Empty model');
    const pivot = new Group();
    pivot.position.copy(bounds.getCenter(new Vector3())).negate();
    pivot.add(model);
    scene.add(pivot);
    const camera = new PerspectiveCamera(32, 1, size / 100, size * 100);
    renderer = new WebGLRenderer({antialias:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const pmrem = new PMREMGenerator(renderer);
    if (demo) env = brassLight(pmrem);
    else {
      const studio = new RoomEnvironment();
      env = pmrem.fromScene(studio, 0.015);
      studio.dispose();
    }
    pmrem.dispose();
    scene.environment = env.texture;
    scene.environmentIntensity = demo ? 0.96 : 0.76;
    const key = new DirectionalLight(0xfff8eb, demo ? 0.5 : 0.9);
    key.position.set(-1,3,1);
    scene.add(key);
    const canvas = renderer.domElement;
    canvas.tabIndex = 0;
    canvas.setAttribute('aria-label', t('三维模型。方向键旋转，加减键缩放，Home 键复位。',
      '3D model. Use arrow keys to rotate, plus or minus to zoom, Home to reset.'));
    root.querySelector('.fl-readout').remove();
    root.append(canvas);
    controls = new OrbitControls(camera, canvas);
    controls.enablePan = false;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.84;
    let w, h, distance, selected = demo ? 'centres' : '';
    const tools = document.createElement('div');
    tools.className = 'fl-tools';
    tools.innerHTML = `<span class="fl-hint">${t('拖动旋转 · 双指缩放','Drag to rotate · Pinch to zoom')}</span>`;
    const tabs = document.createElement('div');
    tabs.className = 'fl-tabs';
    const caption = document.createElement('span');
    caption.className = 'fl-dimension';
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','fl-measure');
    svg.setAttribute('aria-hidden','true');
    svg.innerHTML = '<path stroke="#303738" stroke-width="1.2" fill="none"/><g fill="#303738" stroke="white" stroke-width="2"><circle r="4.5"/><circle r="4.5"/></g>';
    const [line, points] = svg.children;
    const [a,b] = points.children;
    if (demo) root.append(svg,caption,tabs);
    root.append(tools);
    const centres = t('安装孔距','Hole spacing'), finish = t('表面处理','Finish');
    function button(group, title, action, path) {
      const el = document.createElement('button');
      el.type = 'button';
      el.title = title;
      el.setAttribute('aria-label', title);
      if (path) el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
      else el.textContent = title;
      el.onclick = action;
      group.append(el);
      return el;
    }
    for (const [name, label] of [['centres',centres],['finish',finish]]) {
      const btn = button(tabs,label,()=>{ selected = selected === name ? '' : name; draw(); });
      btn.dataset.mode = name;
    }
    function project(x,y,z) {
      const p = new Vector3(x,y,z).add(pivot.position).project(camera);
      return [(p.x+1)*w/2,(1-p.y)*h/2];
    }
    // Position annotations in the original glTF scene's coordinates. Only the
    // centring group is removed, so nested/scaled GLB nodes need no special handling.
    const layer = document.createElement('div');
    layer.className = 'fl-pin-layer';
    const pending = document.createElement('span');
    pending.className = 'fl-pending';
    pending.hidden = true;
    let marks = [], active = 0, picked;
    const picking = typeof onPick === 'function';
    const spec = button(root,'',()=>selectPin((active+1)%marks.length,true));
    spec.className = 'fl-spec';
    spec.innerHTML = '<span class="fl-spec-index"></span><span aria-live="polite"></span><span class="fl-spec-next"><span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></span>';
    const [current, description, next] = spec.children;
    root.insertBefore(layer, spec);
    function locate(point) {
      const target = new Vector3(...point).add(pivot.position);
      const ray = new Raycaster();
      // A saved surface can be on the far side. First check line of sight.
      // Probe alternate views only on selection, never on every orbit frame.
      function clear(eye) {
        const delta = target.clone().sub(eye);
        ray.set(eye,delta.clone().normalize());
        ray.far = delta.length() - size*0.0001;
        return !ray.intersectObject(model,true).some(hit=>hit.object.isMesh);
      }
      const [x,y] = project(...point);
      if (x<20 || y<20 || w-x<20 || h-y<20) reset();
      if (clear(camera.position)) return;
      for (const eye of [target.clone(),...[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]].map(p=>new Vector3(...p))]) {
        if (eye.lengthSq() && clear(eye.setLength(distance))) {
          camera.position.copy(eye);
          controls.update();
          break;
        }
      }
    }
    function selectPin(index, reveal=false) {
      if (!marks.length) return;
      active = index;
      const {label,point} = marks[active];
      marks.forEach(({marker}, i) => marker.setAttribute('aria-pressed',String(i===active)));
      current.textContent = String(index+1);
      description.textContent = label;
      next.hidden = marks.length===1;
      next.firstElementChild.textContent = (index+1)+' / '+marks.length;
      const action = marks.length>1 ? t('下一处','Next point') : t('定位','Locate');
      spec.title = action;
      spec.removeAttribute('aria-label');
      spec.setAttribute('aria-description',action);
      if (reveal && w && h) locate(point);
    }
    function setPins(list) {
      if (destroyed) return;
      const added = Boolean(picked);
      picked = null;
      pending.hidden = true;
      layer.replaceChildren(pending);
      const valid = Array.isArray(list) ? list.filter(pin =>
        Array.isArray(pin?.point) && pin.point.length===3 && pin.point.every(Number.isFinite) &&
        typeof pin.label==='string' && pin.label.trim()).slice(0,6) : [];
      marks = valid.map((pin,i) => {
        const label = Array.from(pin.label.trim()).slice(0,60).join('');
        const marker = button(layer,(i+1)+'. '+label,()=>selectPin(i,true));
        marker.className = 'fl-pin';
        const badge = document.createElement('span');
        badge.textContent = String(i+1);
        marker.replaceChildren(badge);
        return {marker, point:pin.point.slice(), label};
      });
      spec.hidden = !marks.length;
      if (demo) tabs.hidden = picking || marks.length>0;
      selectPin(added ? marks.length-1 : 0);
      draw();
    }
    function place(node, point) {
      const [x,y] = project(...point);
      node.hidden = !(x>=0 && x<=w && y>=0 && y<=h);
      node.style.left = x+'px';
      node.style.top = y+'px';
    }
    if (picking) {
      canvas.classList.add('fl-pick');
      tools.querySelector('.fl-hint').textContent = t('轻点标注 · 拖动旋转','Tap to mark · Drag to rotate');
      const ray = new Raycaster();
      let tap;
      const moved = e => !tap || e.pointerId !== tap.id || Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>5;
      canvas.addEventListener('pointerdown',e=>{
        tap = e.isPrimary && e.button===0 ? {x:e.clientX, y:e.clientY, id:e.pointerId} : null;
      });
      canvas.addEventListener('pointermove',e=>{ if (moved(e)) tap=null; });
      canvas.addEventListener('pointercancel',()=>{ tap=null; });
      canvas.addEventListener('pointerup',e=>{
        if (destroyed || moved(e)) return;
        tap = null;
        const rect = canvas.getBoundingClientRect();
        ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,
                           y:1-2*(e.clientY-rect.top)/rect.height},camera);
        const hit = ray.intersectObject(model,true).find(item=>item.object.isMesh);
        if (!hit) return;
        const point = pivot.worldToLocal(hit.point.clone()).toArray();
        if (marks.length < 6) {
          picked = point;
          place(pending,picked);
        }
        onPick(point.slice());
      });
    }
    dispose.setPins = setPins;
    setPins(pins);
    function draw() {
      if (!w || !h || destroyed) return;
      renderer.render(scene,camera);
      for (const {marker,point} of marks) place(marker,point);
      if (picked) place(pending,picked);
      if (!demo) return;
      if (tabs.hidden) { svg.style.display='none'; caption.hidden=true; return; }
      for (const tab of tabs.children) tab.setAttribute('aria-pressed', String(tab.dataset.mode === selected));
      svg.style.display = selected ? 'block' : 'none';
      caption.hidden = !selected;
      if (!selected) return;
      const spacing = selected === 'centres';
      const [x1,y1] = spacing ? project(-.064,-.032,0) : project(0,.005,.005);
      const [x2,y2] = spacing ? project(.064,-.032,0) : [x1,y1];
      const labelY = spacing ? Math.min(h-80,Math.max(y1,y2)+32) : Math.max(79,y1-58);
      const labelX = Math.min(w-80,Math.max(80,(x1+x2)/2));
      a.setAttribute('cx',x1); a.setAttribute('cy',y1);
      b.setAttribute('cx',x2); b.setAttribute('cy',y2);
      line.setAttribute('d',spacing ? `M${x1} ${y1}V${labelY}H${x2}V${y2}` : `M${x1} ${y1}L${labelX} ${labelY}`);
      caption.style.left = labelX+'px';
      caption.style.top = labelY+'px';
      caption.textContent = spacing ? '128 mm' : t('缎面黄铜','Satin brass');
    }
    function reset() {
      camera.position.set(-0.75,0.63,1.48).setLength(distance);
      controls.update();
      draw();
    }
    function zoom(factor) { camera.position.multiplyScalar(factor); controls.update(); }
    button(tools,t('缩小','Zoom out'),()=>zoom(1.2),'M5 12h14');
    button(tools,t('放大','Zoom in'),()=>zoom(1/1.2),'M5 12h14M12 5v14');
    button(tools,t('恢复视角','Reset view'),reset,'M4 10a8 8 0 1 1 1 7M4 4v6h6');
    canvas.onkeydown = event => {
      const angle = 0.18;
      const moves = {ArrowLeft:[-angle,0],ArrowRight:[angle,0],ArrowUp:[0,-angle],ArrowDown:[0,angle]};
      if (moves[event.key]) {
        const [dx,dy] = moves[event.key];
        camera.position.setFromSphericalCoords(camera.position.length(),
          Math.max(0.001,Math.min(Math.PI-0.001,controls.getPolarAngle()+dy)), controls.getAzimuthalAngle()+dx);
        controls.update();
      } else if (['+','='].includes(event.key)) zoom(1/1.2);
      else if (event.key === '-') zoom(1.2);
      else if (event.key === 'Home') reset();
      else return;
      event.preventDefault();
    };
    function resize() {
      const prev = distance;
      w = root.clientWidth; h = root.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w,h,false);
      camera.aspect = w/h;
      camera.updateProjectionMatrix();
      distance = size * (demo ? 2.03 : 2.27) / Math.min(camera.aspect, demo ? 1.72 : 1);
      controls.minDistance = Math.max(size * 0.64, distance * 0.34);
      controls.maxDistance = distance * 3;
      if (!prev) reset();
      else { camera.position.multiplyScalar(distance / prev); controls.update(); draw(); }
    }
    controls.addEventListener('change',draw);
    resize();
    observer = new ResizeObserver(resize);
    observer.observe(root);
  } catch (error) {
    release();
    if (!destroyed) {
      root.innerHTML = `<style>${style}</style><div class="fl-readout" role="status">${t(
        '模型无法显示。请检查 GLB 文件和浏览器的 WebGL 2 支持。',
        'Could not display the model. Check the GLB file and WebGL 2 support.')}</div>`;
    }
  }
  return dispose;
}
