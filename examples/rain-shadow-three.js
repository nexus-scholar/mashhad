/* Scene-specific Three.js implementation. Build with scripts/build-rain-shadow.mts.
 * Three.js is MIT-licensed; see examples/three-LICENSE.txt. */
import * as THREE from 'three';

export function createRainShadowRenderer(host) {
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
 renderer.setClearColor(0xbedbdf);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.19;
 renderer.domElement.setAttribute('aria-hidden','true');
 host.prepend(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xbedbdf);
 scene.add(new THREE.HemisphereLight(0xfffaf0,0x6e8292,2.35));
 const sun=new THREE.DirectionalLight(0xfff2d7,3.1);sun.position.set(-7,11,6);scene.add(sun);
 const camera=new THREE.OrthographicCamera(-7,7,4,-4,.1,100);
 let lastFrame=[0,1,0,0],disposed=false,currentWet=0;
 const W=13,Z=7.1;
 const terrainHeight=(x,z)=>{
   const ridge=3.8*Math.exp(-((x-.16*Math.sin(z*1.3))**2)/3.2);
   const peaks=.67+.33*Math.cos(z*.87)+.12*Math.cos(z*2.3+1.1);
   const folds=.15*Math.sin(x*2.8+z*1.9)+.11*Math.cos(z*4.4-x*2.3)+.08*Math.sin(x*5.7+z*3.8);
   return .23+Math.max(0,ridge*peaks+folds*(.27+.73*Math.exp(-x*x/19)));
 };
 const geometry=new THREE.PlaneGeometry(W,Z,64,35); geometry.rotateX(-Math.PI/2);
 const positions=geometry.attributes.position;const colorArray=new Float32Array(positions.count*3);
 for(let i=0;i<positions.count;i++)positions.setY(i,terrainHeight(positions.getX(i),positions.getZ(i)));
 positions.needsUpdate=true;geometry.computeVertexNormals();geometry.setAttribute('color',new THREE.BufferAttribute(colorArray,3));
 const terrain=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true}));scene.add(terrain);
 const base=new THREE.Mesh(new THREE.BoxGeometry(W,.45,Z),new THREE.MeshStandardMaterial({color:0x4c656a,roughness:.92}));base.position.y=-.225;scene.add(base);
 const slab=new THREE.Mesh(new THREE.BoxGeometry(W+.15,.13,Z+.15),new THREE.MeshStandardMaterial({color:0x284854}));slab.position.y=-.48;scene.add(slab);
 const wetLow=new THREE.Color(0x4c956e),wetHigh=new THREE.Color(0x749d79),dryLow=new THREE.Color(0xbfa36a),dryHigh=new THREE.Color(0xbca486),rock=new THREE.Color(0x9ea9a3),summit=new THREE.Color(0xe7eadd),tmp=new THREE.Color();
 function recolor(wind){
   if(currentWet===wind)return;currentWet=wind;
   for(let i=0;i<positions.count;i++){
     const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
     const wet=wind*x<0;const r=Math.min(1,y/2.6);
     tmp.copy(wet?wetLow:dryLow).lerp(wet?wetHigh:dryHigh,r);
     if(y>2.2)tmp.lerp(rock,Math.min(1,(y-2.2)/1.55));
     if(y>3.45)tmp.lerp(summit,Math.min(1,(y-3.45)/.7));
     tmp.multiplyScalar(.92+.13*(.5+.5*Math.sin(x*4.1+z*3.6)));
     colorArray.set([tmp.r,tmp.g,tmp.b],i*3);
   }
   geometry.attributes.color.needsUpdate=true;
 }
 // Thin side walls follow the mesh's outer edge rather than hiding the relief.
 const boundary=[];
 for(let ix=0;ix<=64;ix++)boundary.push([-W/2+W*ix/64,-Z/2]);
 for(let iz=1;iz<=35;iz++)boundary.push([W/2,-Z/2+Z*iz/35]);
 for(let ix=63;ix>=0;ix--)boundary.push([-W/2+W*ix/64,Z/2]);
 for(let iz=34;iz>=0;iz--)boundary.push([-W/2,-Z/2+Z*iz/35]);
 const wallPos=[];
 for(let i=0;i<boundary.length-1;i++){const a=boundary[i],b=boundary[i+1],aa=[a[0],terrainHeight(...a),a[1]],bb=[b[0],terrainHeight(...b),b[1]],ab=[a[0],0,a[1]],ba=[b[0],0,b[1]];wallPos.push(...aa,...ab,...bb,...bb,...ab,...ba);}
 const wallGeom=new THREE.BufferGeometry();wallGeom.setAttribute('position',new THREE.Float32BufferAttribute(wallPos,3));wallGeom.computeVertexNormals();scene.add(new THREE.Mesh(wallGeom,new THREE.MeshStandardMaterial({color:0x587b78,roughness:1,side:THREE.DoubleSide})));
 // East and west are anchored to the terrain; labels remain correct when rotating.
 for(const [x,label] of [[-5.7,'W'],[5.7,'E']]){
   const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
   const ctx=canvas.getContext('2d');ctx.fillStyle='#123b4c';ctx.beginPath();ctx.arc(64,64,54,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle='#f2f5ee';ctx.lineWidth=5;ctx.stroke();ctx.fillStyle='white';ctx.font='bold 62px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,64,67);
   const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
   const marker=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:false}));marker.position.set(x,.84,3.52);marker.scale.set(.7,.7,1);scene.add(marker);
 }
 const weather=new THREE.Group();scene.add(weather);
 // Each path is an air stream moving up the windward slope and down the other.
 const route=(x,z)=>new THREE.Vector3(x,terrainHeight(x,z)+.80+.4*Math.exp(-x*x/12),z);
 const moist=new THREE.MeshStandardMaterial({color:0x2c9fb8,emissive:0x116a78,emissiveIntensity:.22,roughness:.6});
 const dry=new THREE.MeshStandardMaterial({color:0xd4a350,emissive:0x7e5015,emissiveIntensity:.10,roughness:.65});
 for(const z of [-1.8,-.5,1]){
  for(const [a,b,mat] of [[-6,-.1,moist],[.1,6,dry]]){
   const pts=Array.from({length:24},(_,i)=>route(a+(b-a)*i/23,z));
   const tube=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),31,.034,5,false),mat);weather.add(tube);
  }
 }
 const arrowGeo=new THREE.ConeGeometry(.107,.33,8);const arrows=[];
 for(let row=0;row<3;row++)for(let j=0;j<8;j++){
   const arrow=new THREE.Mesh(arrowGeo,j<4?moist:dry);weather.add(arrow);arrows.push({mesh:arrow,z:[-1.8,-.5,1][row],offset:j/8+row*.07});
 }
 // Low-poly cloud banks, located only over the ascending side in this model.
 const cloudGroup=new THREE.Group();weather.add(cloudGroup);
 const cloudGeo=new THREE.IcosahedronGeometry(.53,2),cloudMat=new THREE.MeshStandardMaterial({color:0xf0f5ef,roughness:1});const clouds=[];
 for(let i=0;i<22;i++){
   const x=-2.1+(i%6)*.37,z=-2.05+Math.floor(i/6)*1.0,y=terrainHeight(x,z)+1.58;
   const cloud=new THREE.Mesh(cloudGeo,cloudMat);cloud.position.set(x,y,z);cloud.scale.set(1.1+(i%4)*.18,.62+(i%3)*.13,1.11); cloudGroup.add(cloud);clouds.push({cloud,x,y,z});
 }
 const rainGeo=new THREE.CylinderGeometry(.018,.026,.26,5);const rainMat=new THREE.MeshStandardMaterial({color:0x328bc0,emissive:0x226bb1,emissiveIntensity:.2});
 const drops=new THREE.InstancedMesh(rainGeo,rainMat,100);weather.add(drops);
 const dummy=new THREE.Object3D(), up=new THREE.Vector3(0,1,0);
 function resize(){
   if(disposed)return;const width=Math.max(1,host.clientWidth),height=Math.max(1,host.clientHeight);
   const ar=width/height,half=Math.max(4.45,8/ar);camera.left=-half*ar;camera.right=half*ar;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();
   renderer.setSize(width,height,false);draw(...lastFrame);
 }
 function draw(t,wind,view,rotation){
   if(disposed)return;lastFrame=[t,wind,view,rotation];recolor(wind);
   // Reflect only weather, not terrain. Counterface culling remains correct.
   weather.scale.x=wind;
   const az=view===1?0:.32+rotation;
   camera.position.set(Math.sin(az)*12,view===1?5.2:9.5,Math.cos(az)*12);
   camera.lookAt(0,1.35,0);
   for(const a of arrows){
     const p=((a.offset+t*.16)%1+1)%1,x=-6+p*12;
     a.mesh.position.copy(route(x,a.z));a.mesh.material=x<0?moist:dry;
     const tangent=route(x+.1,a.z).sub(route(x-.1,a.z)).normalize();a.mesh.quaternion.setFromUnitVectors(up,tangent);
   }
   const grow=t<3?.58+.42*t/3:1;
   for(const c of clouds){c.cloud.position.set(c.x+.08*Math.sin(t*.6+c.z),c.y,c.z);c.cloud.scale.y=(.62+.13*(clouds.indexOf(c)%3))*grow;}
   for(let i=0;i<100;i++){
     const x=-3.4+(i%13)/13*3.0,z=-2.55+Math.floor(i/13)*.68,g=terrainHeight(x,z);
     const f=((i*.173+t*.84)%1);dummy.position.set(x+.10*f,g+.18+(1-f)*1.42,z);dummy.rotation.set(0,0,-.16);const scale=t>=2.5?1:0;dummy.scale.setScalar(scale);dummy.updateMatrix();drops.setMatrixAt(i,dummy.matrix);
   }
   drops.instanceMatrix.needsUpdate=true;
   renderer.render(scene,camera);
 }
 const ro=new ResizeObserver(resize);ro.observe(host);
 function dispose(){if(disposed)return;disposed=true;ro.disconnect();scene.traverse(obj=>{obj.geometry?.dispose();if(obj.material&&!Array.isArray(obj.material)){obj.material.map?.dispose();obj.material.dispose();}});renderer.dispose();renderer.domElement.remove();}
 resize();
 return {draw,dispose};
}
window.createRainShadowRenderer=createRainShadowRenderer;
