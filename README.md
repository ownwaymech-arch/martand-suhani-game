# MARTAND × SUHANI — Realistic Visual Pass v5

A browser-based two-player 3D prototype for mobile landscape play. This update improves the visual treatment of the existing prototype; it does **not** turn it into a finished photorealistic GTA-scale game.

## Run locally
Requires Node.js 18+.

```bash
npm install
npm start
```

Open `http://localhost:3000`. For play from separate homes, deploy this Node service to a host that supports persistent WebSockets and use the same HTTPS address on both phones. One player creates a private room and shares the room code.

## v5 visual pass
- More natural daylight, atmospheric fog, shadow quality and physically based material settings.
- Procedural asphalt and concrete surface textures with roughness-based materials.
- More detailed building facades, window recesses, balcony rails, roof parapets and shopfront glazing.
- Improved street layout with sidewalks, lane markings and street-edge details.
- More human-shaped character proportions with separate head, neck, torso, arms, hands, legs, shoes and simple facial details.
- Improved car paint, glass, rubber and metallic trim; wheel rotation while driving.
- Keeps the landscape layout, left movement joystick, right-finger camera drag, separate sit/drive and interact controls.

## Multiplayer included
- Two-player private room creation/joining using room codes.
- WebSocket player position and outfit synchronization.
- Shared car ownership/driver state and shared house light/meal state.

## Important limitations
This is still a **prototype with procedural geometry and generated textures**. It is not photorealistic, and it does not contain scanned or hand-authored production-quality Pune assets. The current Pune districts and railway-station landmark are approximate game-space representations, not an accurate geospatial reconstruction. Characters do not yet have professional skeletal animation or realistic faces. NPC traffic is decorative and not synchronized. There is no complete interior system, realistic traffic AI, robust collision/vehicle physics, persistent accounts, server-authoritative movement validation, or production-grade security/performance testing.

To approach high-end realism, the next production stage needs custom or properly licensed assets: realistic rigged characters and animations, detailed vehicle models, real Pune building/station references and environment meshes, PBR albedo/normal/roughness maps, interior assets, optimized LODs, occlusion culling and device testing. GTA V-level quality cannot be produced by a code-only visual tweak.

## Hosting notes
The server stores room state in memory. Rooms reset if the server restarts or both players leave. Use HTTPS/WSS for public deployment. The host must support persistent WebSocket connections.
