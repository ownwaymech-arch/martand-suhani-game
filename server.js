const express=require("express"), http=require("http"), WebSocket=require("ws"), crypto=require("crypto");
const app=express(); app.use(express.static("public"));
const server=http.createServer(app), wss=new WebSocket.Server({server}), rooms=new Map();
const makeCode=()=>crypto.randomBytes(3).toString("hex").toUpperCase();
const clamp=(n,a,b)=>Number.isFinite(n)?Math.max(a,Math.min(b,n)):0;
function send(ws,data){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(data));}
function snapshot(room){return {type:"state",players:[...room.players.values()].map(p=>({id:p.id,name:p.name,avatar:p.avatar,outfit:p.outfit,x:p.x,z:p.z,rot:p.rot,inCar:p.inCar,food:p.food})),car:room.car,house:room.house};}
function broadcast(room){const s=snapshot(room);for(const p of room.players.values())send(p.ws,s);}
wss.on("connection",ws=>{
 ws.on("message",raw=>{
  let m;try{m=JSON.parse(raw)}catch{return}
  if(m.type==="create"||m.type==="join"){
   let code=m.type==="create"?makeCode():String(m.code||"").trim().toUpperCase(),room=rooms.get(code);
   if(m.type==="create"){while(rooms.has(code))code=makeCode();room={players:new Map(),car:{x:0,z:6,rot:0,driver:null},house:{lights:true,mealCount:0,doorOpen:false}};rooms.set(code,room);}
   if(!room)return send(ws,{type:"error",message:"Room not found. Check the code."});
   if(room.players.size>=2)return send(ws,{type:"error",message:"Private room is full (2 players maximum)."});
   const id=crypto.randomUUID(),p={id,ws,name:String(m.name||"Player").slice(0,18),avatar:m.avatar==="suhani"?"suhani":"martin",outfit:0,x:room.players.size?-2:2,z:0,rot:0,inCar:false,food:0};
   room.players.set(id,p);ws.roomCode=code;ws.playerId=id;send(ws,{type:"joined",code,id});broadcast(room);return;
  }
  const room=rooms.get(ws.roomCode),p=room?.players.get(ws.playerId);if(!p)return;
  if(m.type==="move"){p.x=clamp(Number(m.x),-500,500);p.z=clamp(Number(m.z),-500,500);p.rot=Number(m.rot)||0;p.inCar=!!m.inCar;if(p.inCar&&room.car.driver===p.id){room.car.x=p.x;room.car.z=p.z;room.car.rot=p.rot;}broadcast(room);}
  else if(m.type==="car"){if(m.action==="enter"&&(!room.car.driver||room.car.driver===p.id)){room.car.driver=p.id;p.inCar=true;}else if(m.action==="exit"&&room.car.driver===p.id){room.car.driver=null;p.inCar=false;}broadcast(room);}
  else if(m.type==="outfit"){p.outfit=(Number(m.outfit)||0)%5;broadcast(room);}
  else if(m.type==="eat"){p.food++;room.house.mealCount++;broadcast(room);}
  else if(m.type==="house"){if(m.action==="lights")room.house.lights=!room.house.lights;else if(m.action==="door")room.house.doorOpen=!room.house.doorOpen;broadcast(room);}
 });
 ws.on("close",()=>{const r=rooms.get(ws.roomCode);if(!r)return;const p=r.players.get(ws.playerId);if(p&&r.car.driver===p.id)r.car.driver=null;r.players.delete(ws.playerId);if(!r.players.size)rooms.delete(ws.roomCode);else broadcast(r);});
});
const PORT=process.env.PORT||3000;server.listen(PORT,()=>console.log("Martand x Suhani v2 listening on "+PORT));
