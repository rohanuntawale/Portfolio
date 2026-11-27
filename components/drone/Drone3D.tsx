"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function Drone3D({ className = "" }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hudState, setHudState] = useState({
    altitude: "14.8m",
    battery: "94%",
    mode: "GUIDED_SITL",
    status: "ARMED",
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 3.5, 9);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Lighting - Enhanced for depth and realism
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(8, 12, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 30;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const cyanSpot = new THREE.SpotLight(0x5fd4f4, 8, 25, Math.PI / 3, 0.3, 1);
    cyanSpot.position.set(5, 10, 5);
    scene.add(cyanSpot);

    const violetRim = new THREE.DirectionalLight(0xa78bfa, 2.5);
    violetRim.position.set(-6, 5, -6);
    scene.add(violetRim);

    const bottomFill = new THREE.DirectionalLight(0x93c5fd, 1.2);
    bottomFill.position.set(0, -8, 2);
    scene.add(bottomFill);

    // Ground plane for shadows
    const groundGeo = new THREE.PlaneGeometry(50, 50);
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.15 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -3;
    ground.receiveShadow = true;
    scene.add(ground);

    // Drone Root Group
    const droneGroup = new THREE.Group();
    scene.add(droneGroup);

    // Materials - Realistic tactical carbon/metallic finish
    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x1e232e, // Darker, richer carbon color
      roughness: 0.1,
      metalness: 0.9,
      emissive: new THREE.Color(0x080a12), // Subtle dark emissive
      emissiveIntensity: 0.1,
    });

    const armMat = new THREE.MeshStandardMaterial({
      color: 0x2c3543, // Subtly lighter than fuselage
      roughness: 0.2,
      metalness: 0.85,
      emissive: new THREE.Color(0x060810),
      emissiveIntensity: 0.1,
    });

    const motorMat = new THREE.MeshStandardMaterial({
      color: 0xf5b85f, // Retain amber/gold for motor detail
      roughness: 0.1,
      metalness: 0.95,
    });

    // Dynamic status lights (subtle indicator, not intense glow)
    const statusIndicatorMat = new THREE.MeshBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.8 });
    const warningIndicatorMat = new THREE.MeshBasicMaterial({ color: 0xf87171, transparent: true, opacity: 0.8 });

    // Lighting - Cinematic & Realistic
    const ambientLight = new THREE.AmbientLight(0x404040, 1.5); // Soft overall fill
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffe0c6, 3.0); // Warmer, directional key light
    keyLight.position.set(8, 12, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 50;
    keyLight.shadow.camera.left = -15;
    keyLight.shadow.camera.right = 15;
    keyLight.shadow.camera.top = 15;
    keyLight.shadow.camera.bottom = -15;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa78bfa, 2.5); // Violet rim
    rimLight.position.set(-10, 5, -10);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 1.0); // Blue-ish fill
    fillLight.position.set(0, -8, 2);
    scene.add(fillLight);

    // Ground plane for shadows
    const groundGeo = new THREE.PlaneGeometry(50, 50);
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.1 }); // Less intense shadow material
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -3;
    ground.receiveShadow = true;
    scene.add(ground);

    // Drone Root Group
    const droneGroup = new THREE.Group();
    scene.add(droneGroup);

    // Central Fuselage
    const bodyGeo = new THREE.BoxGeometry(1.3, 0.32, 1.6);
    const bodyMesh = new THREE.Mesh(bodyGeo, carbonMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    droneGroup.add(bodyMesh);

    // Pixhawk unit plate
    const pixhawkGeo = new THREE.BoxGeometry(0.65, 0.11, 0.9);
    const pixhawkMesh = new THREE.Mesh(pixhawkGeo, armMat);
    pixhawkMesh.position.y = 0.16;
    pixhawkMesh.castShadow = true;
    droneGroup.add(pixhawkMesh);

    // GPS mast & puck
    const mastGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.6, 8);
    const mastMesh = new THREE.Mesh(mastGeo, armMat);
    mastMesh.position.set(-0.35, 0.45, -0.35);
    mastMesh.castShadow = true;
    droneGroup.add(mastMesh);

    const puckGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.08, 16);
    const puckMesh = new THREE.Mesh(puckGeo, carbonMat);
    puckMesh.position.set(-0.35, 0.85, -0.35);
    puckMesh.castShadow = true;
    droneGroup.add(puckMesh);

    // First-aid payload box (underslung)
    const payloadGeo = new THREE.BoxGeometry(0.7, 0.4, 0.75);
    const payloadMesh = new THREE.Mesh(payloadGeo, carbonMat);
    payloadMesh.position.y = -0.35;
    payloadMesh.castShadow = true;
    payloadMesh.receiveShadow = true;
    droneGroup.add(payloadMesh);

    // Safety/Status indicators
    const indicatorGeo = new THREE.SphereGeometry(0.15, 16, 16);
    const indicator1 = new THREE.Mesh(indicatorGeo, statusIndicatorMat);
    indicator1.position.set(0, -0.35, 0.44);
    droneGroup.add(indicator1);

    const indicator2 = new THREE.Mesh(indicatorGeo, warningIndicatorMat);
    indicator2.position.set(0, -0.35, 0.44);
    droneGroup.add(indicator2);

    // Arms & Rotors
    const rotors: THREE.Mesh[] = [];
    const motors: THREE.Mesh[] = [];
    const navLeds: THREE.Mesh[] = [];

    const armPositions = [
      { x: 1.3, z: 1.3, status: statusIndicatorMat },   // Front Right
      { x: -1.3, z: 1.3, status: warningIndicatorMat },    // Front Left
      { x: 1.3, z: -1.3, status: statusIndicatorMat },  // Rear Right
      { x: -1.3, z: -1.3, status: warningIndicatorMat },   // Rear Left
    ];

    armPositions.forEach((pos, idx) => {
      // Carbon arm tube
      const armGeo = new THREE.CylinderGeometry(0.07, 0.07, 1.5, 8);
      const arm = new THREE.Mesh(armGeo, armMat);
      arm.position.set(pos.x * 0.4, 0, pos.z * 0.4);
      arm.rotation.z = Math.PI / 2;
      arm.rotation.y = idx % 2 === 0 ? -Math.PI / 4 : Math.PI / 4;
      arm.castShadow = true;
      droneGroup.add(arm);

      // Motor pod
      const motorGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.3, 16);
      const motor = new THREE.Mesh(motorGeo, motorMat);
      motor.position.set(pos.x, 0.13, pos.z);
      motor.castShadow = true;
      droneGroup.add(motor);
      motors.push(motor);

      // Blinking Navigation LED
      const ledGeo = new THREE.SphereGeometry(0.07, 8, 8);
      const led = new THREE.Mesh(ledGeo, pos.status);
      led.position.set(pos.x, -0.13, pos.z);
      droneGroup.add(led);
      navLeds.push(led);

      // Spinning Propeller disc
      const propGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.02, 32);
      const prop = new THREE.Mesh(propGeo, new THREE.MeshBasicMaterial({ color: 0x5fd4f4, transparent: true, opacity: 0.2 }));
      prop.position.set(pos.x, 0.32, pos.z);
      droneGroup.add(prop);
      rotors.push(prop);
    });

    // Camera gimbal (front)
    const cameraGeo = new THREE.SphereGeometry(0.18, 16, 16);
    const cameraMesh = new THREE.Mesh(cameraGeo, carbonMat);
    cameraMesh.position.set(0, -0.13, 0.85);
    cameraMesh.castShadow = true;
    droneGroup.add(cameraMesh);

    const lensGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.1, 16);
    const lensMesh = new THREE.Mesh(lensGeo, statusIndicatorMat); // Use status color for lens
    lensMesh.rotation.x = Math.PI / 2;
    lensMesh.position.set(0, -0.13, 1.05);
    droneGroup.add(lensMesh);

    // Landing gear struts
    const strutGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8);
    const strutPositions = [
      { x: 1.2, z: 1.2 },
      { x: -1.2, z: 1.2 },
      { x: 1.2, z: -1.2 },
      { x: -1.2, z: -1.2 },
    ];
    strutPositions.forEach((p) => {
      const strut = new THREE.Mesh(strutGeo, armMat);
      strut.position.set(p.x, -0.58, p.z);
      strut.castShadow = true;
      droneGroup.add(strut);

      const footGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.04, 16);
      const foot = new THREE.Mesh(footGeo, armMat);
      foot.position.set(p.x, -0.88, p.z);
      foot.castShadow = true;
      droneGroup.add(foot);
    });
// End of setup...


    // 2. Arms & Rotors
    const rotors: THREE.Mesh[] = [];
    const motors: THREE.Mesh[] = [];
    const engineGlows: THREE.Mesh[] = [];
    const navLeds: THREE.Mesh[] = [];

    const armPositions = [
      { x: 1.4, z: 1.4, led: glowGreenMat, color: 0x6ee7b7 },   // Front Right (Green)
      { x: -1.4, z: 1.4, led: glowRedMat, color: 0xf87171 },    // Front Left (Red)
      { x: 1.4, z: -1.4, led: glowGreenMat, color: 0x6ee7b7 },  // Rear Right (Green)
      { x: -1.4, z: -1.4, led: glowRedMat, color: 0xf87171 },   // Rear Left (Red)
    ];

    armPositions.forEach((pos, idx) => {
      // Carbon arm tube
      const armGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.8, 8);
      const arm = new THREE.Mesh(armGeo, armMat);
      arm.position.set(pos.x * 0.5, 0, pos.z * 0.5);
      arm.rotation.z = Math.PI / 2;
      arm.rotation.y = idx % 2 === 0 ? -Math.PI / 4 : Math.PI / 4;
      arm.castShadow = true;
      droneGroup.add(arm);

      // Motor pod
      const motorGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.35, 16);
      const motor = new THREE.Mesh(motorGeo, motorMat);
      motor.position.set(pos.x, 0.15, pos.z);
      motor.castShadow = true;
      droneGroup.add(motor);
      motors.push(motor);

      // Engine glow ring
      const glowGeo = new THREE.RingGeometry(0.22, 0.35, 32);
      const glow = new THREE.Mesh(glowGeo, engineGlowMat(pos.color));
      glow.rotation.x = -Math.PI / 2;
      glow.position.set(pos.x, 0.38, pos.z);
      droneGroup.add(glow);
      engineGlows.push(glow);

      // Blinking Navigation LED
      const ledGeo = new THREE.SphereGeometry(0.08, 8, 8);
      const led = new THREE.Mesh(ledGeo, pos.led);
      led.position.set(pos.x, -0.15, pos.z);
      droneGroup.add(led);
      navLeds.push(led);

      // Spinning Propeller disc (translucent blur)
      const propGeo = new THREE.CylinderGeometry(1.05, 1.05, 0.02, 32);
      const prop = new THREE.Mesh(propGeo, rotorMat);
      prop.position.set(pos.x, 0.34, pos.z);
      droneGroup.add(prop);
      rotors.push(prop);

      // Propeller blade tips (for motion blur effect)
      const tipGeo = new THREE.RingGeometry(1.0, 1.08, 16);
      const tipMat = new THREE.MeshBasicMaterial({
        color: 0x5fd4f4,
        transparent: true,
        opacity: 0.15,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const tip = new THREE.Mesh(tipGeo, tipMat);
      tip.rotation.x = -Math.PI / 2;
      tip.position.set(pos.x, 0.34, pos.z);
      droneGroup.add(tip);
    });

    // Camera gimbal (front)
    const cameraGeo = new THREE.SphereGeometry(0.2, 16, 16);
    const cameraMesh = new THREE.Mesh(cameraGeo, carbonMat);
    cameraMesh.position.set(0, -0.15, 0.95);
    cameraMesh.castShadow = true;
    droneGroup.add(cameraMesh);

    const lensGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.1, 16);
    const lensMesh = new THREE.Mesh(lensGeo, glowCyanMat);
    lensMesh.rotation.x = Math.PI / 2;
    lensMesh.position.set(0, -0.15, 1.1);
    droneGroup.add(lensMesh);

    // Landing gear struts
    const strutGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.6, 8);
    const strutPositions = [
      { x: 1.0, z: 1.0 },
      { x: -1.0, z: 1.0 },
      { x: 1.0, z: -1.0 },
      { x: -1.0, z: -1.0 },
    ];
    strutPositions.forEach((p) => {
      const strut = new THREE.Mesh(strutGeo, armMat);
      strut.position.set(p.x, -0.6, p.z);
      strut.castShadow = true;
      droneGroup.add(strut);

      const footGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.05, 16);
      const foot = new THREE.Mesh(footGeo, armMat);
      foot.position.set(p.x, -0.9, p.z);
      foot.castShadow = true;
      droneGroup.add(foot);
    });

    // Initial scale and position
    droneGroup.scale.set(0.85, 0.85, 0.85);

    // Mouse Tracking for Interactive Banking & Pitch
    let mouseX = 0;
    let mouseY = 0;
    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mouseX = Math.max(-1, Math.min(1, nx));
      mouseY = Math.max(-1, Math.min(1, ny));
    };
    window.addEventListener("mousemove", handleMouseMove);

    // Agile Throttle Bump on Click
    let throttleBump = 0;
    const handleClick = () => {
      throttleBump = 1.0;
    };
    container.addEventListener("click", handleClick);

    // Animation Loop
    let animId: number;
    let clock = new THREE.Clock();
    let lastTime = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const dt = t - lastTime;
      lastTime = t;

      // Spin propellers rapidly with throttle response
      rotors.forEach((r, i) => {
        const direction = i % 2 === 0 ? 1 : -1;
        const baseSpeed = 0.65;
        const throttleMult = 1 + throttleBump * 1.2;
        r.rotation.y += direction * baseSpeed * throttleMult * dt * 60;
      });

      // Engine glow pulse with throttle
      engineGlows.forEach((g, i) => {
        const pulse = Math.sin(t * 40 + i) * 0.3 + 0.5;
        const throttleGlow = throttleBump * 0.8;
        (g.material as THREE.MeshBasicMaterial).opacity = Math.max(0, pulse * 0.4 + throttleGlow);
      });

      // Motor body glow
      motors.forEach((m, i) => {
        const pulse = Math.sin(t * 40 + i) * 0.15 + 0.85;
        (m.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.3 * pulse * (1 + throttleBump * 0.5);
      });

      // Nav LED blink
      navLeds.forEach((led, i) => {
        const blink = Math.sin(t * 3 + i * Math.PI / 2) > 0.5 ? 1 : 0.15;
        (led.material as THREE.MeshBasicMaterial).opacity = blink;
      });

      // Cross indicator pulse
      crossMesh1.scale.setScalar(0.9 + Math.sin(t * 2) * 0.1);
      crossMesh2.scale.setScalar(0.9 + Math.sin(t * 2) * 0.1);

      // Hover physics (organic sine wave + subtle dampening)
      const hoverY = Math.sin(t * 1.8) * 0.22 + throttleBump * 0.4;
      const hoverRoll = Math.sin(t * 1.2) * 0.05;

      // Cursor tracking bank & yaw
      const targetRotX = -mouseY * 0.45;
      const targetRotY = mouseX * 0.75;
      const targetRotZ = -mouseX * 0.35 + hoverRoll;

      droneGroup.position.y += (hoverY - droneGroup.position.y) * 0.08;
      droneGroup.position.x += (mouseX * 0.3 - droneGroup.position.x) * 0.06;
      droneGroup.position.z += (-mouseY * 0.2 - droneGroup.position.z) * 0.06;

      droneGroup.rotation.x += (targetRotX - droneGroup.rotation.x) * 0.07;
      droneGroup.rotation.y += (targetRotY - droneGroup.rotation.y) * 0.07;
      droneGroup.rotation.z += (targetRotZ - droneGroup.rotation.z) * 0.07;

      // Camera follow with smooth damping
      camera.position.x += (mouseX * 1.5 - camera.position.x) * 0.03;
      camera.position.z += (9 - camera.position.z) * 0.02;
      camera.lookAt(droneGroup.position.x, droneGroup.position.y, droneGroup.position.z);

      // Spotlight follows drone
      cyanSpot.target.position.set(droneGroup.position.x, droneGroup.position.y, droneGroup.position.z);

      // Throttle bump decay
      if (throttleBump > 0) throttleBump = Math.max(0, throttleBump - 0.025);

      // Update HUD state
      if (Math.floor(t) !== Math.floor(t - dt)) {
        const alt = (14.8 + Math.sin(t * 0.5) * 0.3 + throttleBump * 0.5).toFixed(1);
        const bat = Math.max(85, 94 - Math.floor(t / 30)).toString() + "%";
        setHudState({ altitude: `${alt}m`, battery: bat, mode: "GUIDED_SITL", status: "ARMED" });
      }

      renderer.render(scene, camera);
    };

    animate();

    // Resize handler
    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      container.removeEventListener("click", handleClick);
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className={`relative w-full pointer-events-auto flex items-center justify-center ${className || "h-[260px] md:h-[300px]"}`}>
      {/* 3D WebGL Canvas Container */}
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        title="Interactive 3D Pixhawk Drone (F450) — Move mouse to bank & click for throttle burst"
      />

      {/* Futuristic Tactical HUD Overlay — top-left of drone box */}
      <div className="absolute top-3 left-3 z-20 pointer-events-none font-data text-[9px] bg-ink/80 backdrop-blur-xl border border-node-cyan/30 p-3 rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
        <div className="flex items-center gap-2 mb-2">
          <span className="w-2 h-2 rounded-full bg-node-cyan animate-ping" />
          <span className="text-paper font-semibold tracking-wider text-[10px] uppercase">
            VANNIKAWACHH // F450
          </span>
        </div>
        <div className="space-y-1 text-dim">
          <div className="flex justify-between gap-4">
            <span>ALT</span>
            <strong className="text-node-cyan font-mono">{hudState.altitude}</strong>
          </div>
          <div className="flex justify-between gap-4">
            <span>BAT</span>
            <strong className="text-node-mint font-mono">{hudState.battery}</strong>
          </div>
          <div className="flex justify-between gap-4">
            <span>SPD</span>
            <strong className="text-node-amber font-mono">0.0 m/s</strong>
          </div>
          <div className="flex justify-between gap-4">
            <span>MODE</span>
            <strong className="text-node-violet font-mono">{hudState.mode}</strong>
          </div>
        </div>
        <div className="mt-2 pt-2 border-t border-node-cyan/20">
          <div className="flex items-center gap-2 text-[8px] text-node-cyan/80">
            <span className="w-1.5 h-1.5 rounded-full bg-node-green animate-pulse" />
            <span>TELEMETRY LINK OK</span>
          </div>
        </div>
        <span className="block mt-2 text-[7px] text-node-cyan/60 tracking-widest border-t border-hairline/30 pt-1">
          DRAG TO BANK · CLICK THROTTLE
        </span>
      </div>

      {/* Mini compass - bottom right */}
      <div className="absolute bottom-3 right-3 z-20 pointer-events-none">
        <div className="w-16 h-16 rounded-full bg-ink/60 backdrop-blur-xl border border-node-cyan/20 flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0" style={{
            background: "conic-gradient(from 0deg, transparent 0%, rgba(95,212,244,0.1) 25%, transparent 50%)",
            animation: "rotate 20s linear infinite"
          }} />
          <svg className="relative w-10 h-10 text-node-cyan/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
            <path d="M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          </svg>
          <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[7px] text-node-cyan/50 font-data tracking-widest">N</span>
        </div>
      </div>
    </div>
  );
}