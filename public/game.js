import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
const $=s=>document.querySelector(s),game=$("#game"),lobby=$("#lobby"),hud=$("#hud");
let selected="martin",socket,myId,roomCode,scene,camera,renderer,clock,me,car,house,houseLights,players=new Map(),inCar=false,houseState={},keys={},joy={x:0,y:0},yaw=0,jumpV=0,vertical=0,outfit=0,food=0,npcs=[];
$("#martin").onclick=()=>select("martin");$("#suhani").onclick=()=>select("suhani");
function select(v){selected=v;$("#martin").classList.toggle("selected",v==="martin");$("#suhani").classList.toggle("selected",v==="suhani");}
$("#create").onclick=()=>connect("create");$("#join").onclick=()=>connect("join");$("#leave").onclick=()=>location.reload();
function connect(type){$("#lobbyError").textContent="";socket=new WebSocket(`${location.protocol==="https:"?"wss":"ws"}://${location.host}`);socket.onopen=()=>socket.send(JSON.stringify({type,code:$("#roomCode").value,name:$("#playerName").value.trim()||(selected==="martin"?"Martand":"Suhani"),avatar:selected}));socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==="error"){$("#lobbyError").textContent=m.message;socket.close();}if(m.type==="joined"){myId=m.id;roomCode=m.code;start();}if(m.type==="state")sync(m);};socket.onerror=()=>$("#lobbyError").textContent="Connection failed. Check the server and internet connection.";}
function send(o){if(socket?.readyState===1)socket.send(JSON.stringify(o));}
const material=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85});
function addBox(w,h,d,c,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
function start(){lobby.classList.add("hidden");hud.classList.remove("hidden");$("#roomLabel").textContent="ROOM "+roomCode;init();animate();}
function init(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x9bc5d2);scene.fog=new THREE.Fog(0x9bc5d2,70,240);
 camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,700);renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;game.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xdcefff,0x53634e,2));const sun=new THREE.DirectionalLight(0xfff0d8,2.1);sun.position.set(-40,70,25);sun.castShadow=true;scene.add(sun);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(700,700),material(0x718d68));ground.rotation.x=-Math.PI/2;ground.position.y=-.12;scene.add(ground);
 buildCity();me=person(selected,0);me.position.set(-2,0,0);scene.add(me);car=makeCar();car.position.set(0,0,7);scene.add(car);house=makeHouse();house.position.set(13,0,-10);scene.add(house);
 houseLights=new THREE.PointLight(0xffd89a,0,25);houseLights.position.set(13,5,-10);scene.add(houseLights);
 // Local ambient traffic NPC cars. Their movement is cosmetic and not network-authoritative.
 for(let i=0;i<7;i++){const npc=makeCar();npc.scale.set(.72,.72,.72);npc.position.set(-90+i*27,.0,-30);npc.userData.startX=npc.position.x;npcs.push(npc);scene.add(npc);}
 clock=new THREE.Clock();addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
}
function tag(t,x,z){const c=document.createElement("canvas"),ctx=c.getContext("2d");c.width=512;c.height=128;ctx.fillStyle="#182b37";ctx.fillRect(0,0,512,128);ctx.fillStyle="#fff";ctx.font="bold 45px sans-serif";ctx.textAlign="center";ctx.fillText(t,256,82);const tex=new THREE.CanvasTexture(c),m=new THREE.Mesh(new THREE.PlaneGeometry(15,3.75),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));m.position.set(x,5,z);m.rotation.y=-.3;scene.add(m);}
function shop(t,x,z,c){addBox(9,5,7,c,x,2.5,z);addBox(9,.6,.2,0x263846,x,4.8,z-3.6);tag(t,x,z-4);}
function tree(x,z){addBox(.5,3,.5,0x65482f,x,1.5,z);const m=new THREE.Mesh(new THREE.SphereGeometry(2,8,7),material(0x39734b));m.position.set(x,4,z);scene.add(m);}
function buildCity(){
 for(let z=-120;z<=120;z+=30){addBox(10,.08,600,0x343a40,0,0,z);for(let x=-280;x<280;x+=12)addBox(.14,.02,3,0xf2d58c,x,.06,z);}
 for(let x=-120;x<=120;x+=30){addBox(600,.08,10,0x343a40,x,0,0);for(let z=-280;z<280;z+=12)addBox(3,.02,.14,0xf2d58c,x,.06,z);}
 const colors=[0xd4a47c,0xb9c8c7,0xe6c78f,0x9daeb9,0xd68f83,0xb4b68c];
 for(let gx=-4;gx<=4;gx++)for(let gz=-4;gz<=4;gz++){if(Math.abs(gx)%2===0&&Math.abs(gz)%2===0)continue;let x=gx*30+15,z=gz*30+15,h=8+Math.random()*16;addBox(15,h,15,colors[Math.floor(Math.random()*colors.length)],x,h/2,z);}
 tag("SHIVAJINAGAR",-34,-28);tag("PUNE STATION",34,-30);tag("DECCAN",-32,30);tag("KOTHRUD",32,30);tag("DHAYARI",0,75);
 shop("PIZZA",-14,14,0xc85d48);shop("BURGER",16,14,0xc28a3b);shop("CAFE",-14,-16,0x8b6749);shop("CLOTHING",16,-16,0x4c8a75);shop("GROCERY",-44,14,0x8b9a4d);shop("BAKERY",46,14,0xb87945);
 // Railway station platform / canopy landmark
 addBox(22,.5,13,0x9c3d36,34,5,-30);for(let x=24;x<45;x+=5)addBox(.25,9,.25,0x70544c,x,0,-30);
 for(let i=0;i<80;i++){let x=(Math.random()-.5)*210,z=(Math.random()-.5)*210;if(Math.abs(x%30)<7||Math.abs(z%30)<7)continue;tree(x,z);}
}
function person(type,look=0){const g=new THREE.Group(),colors=[type==="martin"?0x326b9b:0xb94e79,0x3c8a62,0x8c5aa8,0xd08a3d,0x34445c];const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.85,4,8),material(colors[look%colors.length]));body.position.y=1.25;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.38,12,10),material(type==="martin"?0xc98f68:0xd6a27f));head.position.y=2.15;g.add(head);const hair=new THREE.Mesh(new THREE.SphereGeometry(.39,12,7,0,Math.PI*2,0,Math.PI*.55),material(type==="martin"?0x30251f:0x241b1a));hair.position.y=2.34;g.add(hair);for(let s of [-1,1]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.65,3,6),material(0x273747));leg.position.set(s*.23,.45,0);g.add(leg);}return g;}
function makeCar(){const g=new THREE.Group(),base=new THREE.Mesh(new THREE.BoxGeometry(3.2,1,5.5),material(0xb8323f));base.position.y=.8;g.add(base);const top=new THREE.Mesh(new THREE.BoxGeometry(2.4,1,2.7),material(0x8cb5c6));top.position.set(0,1.65,-.2);g.add(top);for(let x of [-1.55,1.55])for(let z of [-1.7,1.7]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.3,12),material(0x17191b));w.rotation.z=Math.PI/2;w.position.set(x,.5,z);g.add(w);}return g;}
function makeHouse(){const g=new THREE.Group();const a=new THREE.Mesh(new THREE.BoxGeometry(12,7,10),material(0xe9d9c0));a.position.y=3.5;g.add(a);const roof=new THREE.Mesh(new THREE.ConeGeometry(9,4,4),material(0x934c43));roof.position.y=9;roof.rotation.y=Math.PI/4;g.add(roof);const door=new THREE.Mesh(new THREE.BoxGeometry(2,3,.15),material(0x593a2c));door.position.set(0,1.5,5.08);g.add(door);tag("MARTAND + SUHANI HOME",13,-18);return g;}
function sync(s){
 const present=new Set();for(const p of s.players){present.add(p.id);if(p.id===myId){food=p.food||0;continue;}let o=players.get(p.id);if(!o){o=person(p.avatar,p.outfit||0);scene.add(o);players.set(p.id,o);}o.position.set(p.x,0,p.z);o.rotation.y=p.rot;const body=o.children[0];if(body)body.material.color.set([p.avatar==="martin"?0x326b9b:0xb94e79,0x3c8a62,0x8c5aa8,0xd08a3d,0x34445c][(p.outfit||0)%5]);}
 for(const [id,o] of players)if(!present.has(id)){scene.remove(o);players.delete(id);}
 if(s.car){car.position.set(s.car.x,0,s.car.z);car.rotation.y=s.car.rot;}
 houseState=s.house||{};houseLights.intensity=houseState.lights?1.3:0;$("#status").textContent=`🍽️ Shared meals: ${houseState.mealCount||0} · 🏠 ${houseState.lights?"Home lights on":"Home lights off"}`;
}
function nearest(){const p=inCar?car.position:me.position;const places=[["car",car.position,5],["house",house.position,11],["pizza",new THREE.Vector3(-14,0,14),9],["burger",new THREE.Vector3(16,0,14),9],["cafe",new THREE.Vector3(-14,0,-16),9],["clothes",new THREE.Vector3(16,0,-16),9],["grocery",new THREE.Vector3(-44,0,14),9],["station",new THREE.Vector3(34,0,-30),13]];return places.find(a=>p.distanceTo(a[1])<a[2])?.[0]||"";}
function interact(){const n=nearest();if(n==="car"){if(!inCar){inCar=true;me.visible=false;send({type:"car",action:"enter"});toast("Shared date car: you are driving!");}else{inCar=false;me.visible=true;me.position.copy(car.position);me.position.x+=3;send({type:"car",action:"exit"});}}
 else if(n==="clothes"){outfit=(outfit+1)%5;const c=[0x326b9b,0x3c8a62,0x8c5aa8,0xd08a3d,0x34445c][outfit];me.children[0].material.color.set(c);send({type:"outfit",outfit});toast("New outfit selected! Both players can see the change.");}
 else if(n==="house"){send({type:"house",action:"lights"});toast("You changed the shared home's lights.");}
 else if(n==="pizza"||n==="burger"||n==="cafe"||n==="grocery"){send({type:"eat"});toast(n==="grocery"?"Groceries added to your shared date!":"Food ordered. Enjoy your date together!");}
 else if(n==="station")toast("Pune railway district — take a walk together.");
 else toast("Explore nearby shops, the shared house or the red car.");}
function toast(t){$("#toast").textContent=t;}
$("#interact").onclick=interact;$("#jump").onclick=()=>{if(vertical===0)jumpV=7;};
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);
 const f=(keys.ArrowUp||keys.w?1:0)-(keys.ArrowDown||keys.s?1:0)-joy.y,s=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0)+joy.x;
 if(Math.abs(f)+Math.abs(s)>.08){yaw+=s*dt*2.2;const v=f*(inCar?18:6),dx=Math.sin(yaw)*v*dt,dz=Math.cos(yaw)*v*dt;if(inCar){car.position.x+=dx;car.position.z+=dz;send({type:"move",x:car.position.x,z:car.position.z,rot:yaw,inCar:true});}else{me.position.x+=dx;me.position.z+=dz;me.rotation.y=yaw;send({type:"move",x:me.position.x,z:me.position.z,rot:yaw,inCar:false});}}
 if(!inCar){vertical+=jumpV*dt;jumpV-=18*dt;if(vertical<0){vertical=0;jumpV=0;}me.position.y=vertical;}
 // decorative NPC traffic on a looped road lane
 for(const n of npcs){n.position.x+=dt*4;if(n.position.x>110)n.position.x=-110;}
 const p=inCar?car.position:me.position,behind=new THREE.Vector3(Math.sin(yaw)*-10,7,Math.cos(yaw)*-10);camera.position.lerp(new THREE.Vector3(p.x+behind.x,p.y+behind.y+2,p.z+behind.z),.12);camera.lookAt(p.x,p.y+1.3,p.z);
 renderer.render(scene,camera);}
function bindJoy(){const pad=$("#joystick"),knob=$("#stick");let active=false;function update(e){const r=pad.getBoundingClientRect();let dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,max=42,l=Math.hypot(dx,dy);if(l>max){dx=dx/l*max;dy=dy/l*max;}knob.style.transform=`translate(${dx}px,${dy}px)`;joy={x:dx/max,y:dy/max};}pad.addEventListener("pointerdown",e=>{active=true;pad.setPointerCapture(e.pointerId);update(e);});pad.addEventListener("pointermove",e=>{if(active)update(e);});const stop=()=>{active=false;joy={x:0,y:0};knob.style.transform="";};pad.addEventListener("pointerup",stop);pad.addEventListener("pointercancel",stop);}
bindJoy();addEventListener("keydown",e=>keys[e.key.toLowerCase()]=true);addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
