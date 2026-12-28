import * as THREE from "three";

/**
 * Builds a 3D bust from the portrait cutout and a baked depth map.
 * Depth map: red is the front surface, green the back, blue the silhouette.
 */
export function buildBust(photo: HTMLImageElement, depth: HTMLImageElement, height: number, low: boolean) {
  const c = document.createElement("canvas");
  c.width = depth.width;
  c.height = depth.height;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(depth, 0, 0);
  const px = ctx.getImageData(0, 0, c.width, c.height).data;
  const sample = (u: number, v: number, ch: number) => {
    const x = Math.min(c.width - 1, Math.max(0, u * (c.width - 1)));
    const y = Math.min(c.height - 1, Math.max(0, v * (c.height - 1)));
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = Math.min(c.width - 1, x0 + 1);
    const y1 = Math.min(c.height - 1, y0 + 1);
    const fx = x - x0;
    const fy = y - y0;
    const at = (i: number, j: number) => px[(j * c.width + i) * 4 + ch] / 255;
    return (at(x0, y0) * (1 - fx) + at(x1, y0) * fx) * (1 - fy) + (at(x0, y1) * (1 - fx) + at(x1, y1) * fx) * fy;
  };

  // Crop the empty band above the head so the bust fills its space.
  const top = 0.09;
  const width = height * (photo.width / (photo.height * (1 - top)));
  const cols = low ? 70 : 120;
  const rows = Math.round((cols * height) / width);
  const front = height * 0.22;
  const back = height * 0.1;

  const make = (side: 1 | -1) => {
    const pos: number[] = [];
    const uv: number[] = [];
    const mask: number[] = [];
    for (let j = 0; j <= rows; j++) {
      const v = top + ((1 - top) * j) / rows;
      for (let i = 0; i <= cols; i++) {
        const u = i / cols;
        const d = side > 0 ? sample(u, v, 0) * front : -sample(u, v, 1) * back;
        pos.push((u - 0.5) * width, (1 - j / rows) * height, d);
        uv.push(u, 1 - v);
        mask.push(sample(u, v, 2));
      }
    }
    const index: number[] = [];
    const stride = cols + 1;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const a = j * stride + i;
        const b = a + 1;
        const d = a + stride;
        const e = d + 1;
        if (Math.max(mask[a], mask[b], mask[d], mask[e]) < 0.02) continue;
        if (side > 0) index.push(a, d, b, b, d, e);
        else index.push(a, b, d, b, e, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  };

  const tex = new THREE.Texture(photo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;

  // Keep the photo's own lighting and add gentle shading so the volume reads.
  const skin = new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, uTint: { value: new THREE.Color(0xffc49a) } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vUv = uv;
        vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      uniform vec3 uTint;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec4 t = texture2D(map, vUv);
        if (t.a < 0.5) discard;
        vec3 n = normalize(vN);
        float l = dot(n, normalize(vec3(-0.5, 0.6, 0.8)));
        float rim = pow(1.0 - max(dot(n, normalize(vV)), 0.0), 3.0);
        vec3 col = t.rgb * (0.8 + 0.32 * clamp(l, 0.0, 1.0)) + uTint * rim * 0.2;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });

  // The back is painted from the silhouette: hair on the head, suit below.
  const shell = new THREE.ShaderMaterial({
    uniforms: { map: { value: tex } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vN;
      void main() {
        vUv = uv;
        vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      varying vec2 vUv;
      varying vec3 vN;
      void main() {
        if (texture2D(map, vUv).a < 0.95) discard;
        float y = 1.0 - vUv.y;
        vec3 hair = vec3(0.05, 0.035, 0.03);
        vec3 neck = vec3(0.35, 0.17, 0.1);
        vec3 suit = vec3(0.1, 0.14, 0.25);
        vec3 col = mix(hair, neck, smoothstep(0.42, 0.46, y));
        col = mix(col, suit, smoothstep(0.52, 0.56, y));
        float l = 0.55 + 0.45 * max(dot(normalize(vN), normalize(vec3(-0.5, 0.6, 0.8))), 0.0);
        gl_FragColor = vec4(col * l, 1.0);
        #include <colorspace_fragment>
      }`,
  });

  const group = new THREE.Group();
  group.add(new THREE.Mesh(make(1), skin), new THREE.Mesh(make(-1), shell));
  return { group, texture: tex };
}
