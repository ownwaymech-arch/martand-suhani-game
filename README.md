# Martand × Suhani — Pune City Date v2

A playable 3D mobile-browser multiplayer prototype with private two-player rooms.

## Run
Requires Node.js 18+.
```bash
npm install
npm start
```
Open `http://localhost:3000`. For two phones on the same Wi-Fi, use the computer's LAN IP and port 3000 on both devices. One player creates a private room and shares the six-character code.

## Included in v2
- Three.js 3D third-person scene and mobile joystick
- Two selectable player characters (Martand / Suhani)
- Private room creation/joining and WebSocket player synchronization
- Shared red date car; one room member can drive at a time
- Shared house with synchronized lights toggle
- Interactable pizza, burger, café and grocery destinations
- Food / shared meal counter
- Clothing shop with five outfit color choices synchronized to the other player
- Pune-inspired expandable blockout with Shivajinagar, Pune Station, Deccan, Kothrud and Dhayari labels
- Cosmetic NPC traffic vehicles

## Important limitations
This is an early playable prototype, not a full GTA-scale recreation. The map is a fictionalized Pune-inspired blockout, not a surveyed road network or a complete inventory of real Pune shops. NPC traffic is decorative and currently local to each client; it is not synchronized or intelligent. Shop interactions are prototype actions, not real purchases. The shared home is currently an exterior with a shared light-state interaction; a detailed walkable interior, furniture placement, inventory, collision, pathfinding, voice chat, persistence, secure server-side movement validation and production optimization remain future work.

## Playing from separate homes
The server must be deployed to a public Node.js host that supports persistent WebSocket connections. Share the deployed HTTPS address and room code. The included server keeps rooms in memory; they reset when the server restarts or both players leave. Use HTTPS/WSS for public deployment.

## Next expansion path
Build accurately measured Pune district tiles, interiors and storefronts; then add server-authoritative vehicle physics, synchronized NPC traffic, inventory/shop systems, house furnishing, missions, minimap and Android performance optimization.
