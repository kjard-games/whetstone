// Whetstone hero + stage + knife sprite plates — Psychoscript for Baku (headless Blender).
// One scene, nine renders, all from the same camera so the CSS stage and knife layers align 1:1:
//   stage.png           bench + wet slate whetstone + beads + rust flakes
//   knife-0..6.png      the knife alone on transparent film, polishing from rust to mirror
//   hero-knife.png      the original combined still used in the page gallery
// Run: tools/baku/build-hero.sh

const scene = C.scene;
const W = 1280;
const H = 720;
const dir = params.dir;
scene.render.resolution_x = W;
scene.render.resolution_y = H;
scene.render.resolution_percentage = 100;

// ── helpers ────────────────────────────────────────────────────────────────

function principled(name) {
  const mat = D.materials.new(name);
  mat.use_nodes = true;
  const nt = mat.node_tree;
  const bsdf = Array.from(nt.nodes).find(n => n.type === 'BSDF_PRINCIPLED');
  return { mat, nt, bsdf };
}

function node(nt, type, x, y) {
  const n = nt.nodes.new(type);
  n.location = [x, y];
  return n;
}

function facOf(n) {
  return n.outputs.get('Fac') || n.outputs.get('Factor') || n.outputs[0];
}

function ramp(nt, stops) {
  const n = node(nt, 'ShaderNodeValToRGB', 0, 0);
  const r = n.color_ramp;
  while (r.elements.length > 1) r.elements.remove(r.elements[r.elements.length - 1]);
  r.elements[0].position = stops[0][0];
  r.elements[0].color = stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const e = r.elements.new(stops[i][0]);
    e.color = stops[i][1];
  }
  return n;
}

function rgba(r, g, b, a = 1) { return [r, g, b, a]; }
function lerp3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, 1]; }
function lerp(a, b, t) { return a + (b - a) * t; }

// ── materials ──────────────────────────────────────────────────────────────

// Rusted blade steel: blotchy iron-oxide patches over dark spring steel.
const blade = principled('Rusted steel');
const bladeCol = ramp(blade.nt, [
  [0.44, rgba(0.012, 0.015, 0.021)],
  [0.53, rgba(0.060, 0.068, 0.080)],
  [0.575, rgba(0.085, 0.035, 0.011)],
  [0.65, rgba(0.21, 0.080, 0.020)],
  [0.78, rgba(0.34, 0.150, 0.038)],
]);
const bladeRough = node(blade.nt, 'ShaderNodeMapRange', -250, -60);
const bladeMetal = ramp(blade.nt, [[0.53, rgba(1, 1, 1)], [0.57, rgba(0, 0, 0)]]);
const bladeBumpA = node(blade.nt, 'ShaderNodeBump', -420, -260);
const bladeBumpB = node(blade.nt, 'ShaderNodeBump', -220, -320);
{
  const { nt, bsdf } = blade;
  const noise = node(nt, 'ShaderNodeTexNoise', -700, 200);
  noise.inputs.get('Scale').default_value = 5.5;
  noise.inputs.get('Detail').default_value = 12.0;
  noise.inputs.get('Roughness').default_value = 0.68;
  noise.inputs.get('Distortion').default_value = 1.4;
  nt.links.new(facOf(noise), bladeCol.inputs.get('Fac'));
  nt.links.new(bladeCol.outputs.get('Color'), bsdf.inputs.get('Base Color'));

  bladeRough.inputs.get('From Min').default_value = 0.45;
  bladeRough.inputs.get('From Max').default_value = 0.58;
  bladeRough.inputs.get('To Min').default_value = 0.24;
  bladeRough.inputs.get('To Max').default_value = 0.94;
  nt.links.new(facOf(noise), bladeRough.inputs.get('Value'));
  nt.links.new(bladeRough.outputs.get('Result'), bsdf.inputs.get('Roughness'));

  nt.links.new(facOf(noise), bladeMetal.inputs.get('Fac'));
  nt.links.new(bladeMetal.outputs.get('Color'), bsdf.inputs.get('Metallic'));

  const grain = node(nt, 'ShaderNodeTexNoise', -700, -260);
  grain.inputs.get('Scale').default_value = 42.0;
  grain.inputs.get('Detail').default_value = 8.0;
  grain.inputs.get('Roughness').default_value = 0.6;
  bladeBumpA.inputs.get('Strength').default_value = 0.35;
  bladeBumpA.inputs.get('Distance').default_value = 0.012;
  nt.links.new(facOf(grain), bladeBumpA.inputs.get('Height'));
  bladeBumpB.inputs.get('Strength').default_value = 0.22;
  bladeBumpB.inputs.get('Distance').default_value = 0.004;
  nt.links.new(facOf(noise), bladeBumpB.inputs.get('Height'));
  nt.links.new(bladeBumpA.outputs.get('Normal'), bladeBumpB.inputs.get('Normal'));
  nt.links.new(bladeBumpB.outputs.get('Normal'), bsdf.inputs.get('Normal'));
}

// Honed edge bevel: cleaner, brighter, still pitted near the rust.
const bevelEdge = principled('Honed bevel');
const bevelCol = ramp(bevelEdge.nt, [
  [0.50, rgba(0.42, 0.44, 0.48)],
  [0.60, rgba(0.24, 0.095, 0.026)],
  [0.72, rgba(0.34, 0.14, 0.036)],
]);
const bevelBump = node(bevelEdge.nt, 'ShaderNodeBump', -320, -140);
{
  const { nt, bsdf } = bevelEdge;
  const noise = node(nt, 'ShaderNodeTexNoise', -600, 100);
  noise.inputs.get('Scale').default_value = 9.0;
  noise.inputs.get('Detail').default_value = 10.0;
  noise.inputs.get('Roughness').default_value = 0.6;
  nt.links.new(facOf(noise), bevelCol.inputs.get('Fac'));
  nt.links.new(bevelCol.outputs.get('Color'), bsdf.inputs.get('Base Color'));
  bsdf.inputs.get('Metallic').default_value = 0.92;
  bsdf.inputs.get('Roughness').default_value = 0.22;
  bevelBump.inputs.get('Strength').default_value = 0.12;
  bevelBump.inputs.get('Distance').default_value = 0.003;
  nt.links.new(facOf(noise), bevelBump.inputs.get('Height'));
  nt.links.new(bevelBump.outputs.get('Normal'), bsdf.inputs.get('Normal'));
}

const RUST_STOPS = [
  rgba(0.012, 0.015, 0.021),
  rgba(0.060, 0.068, 0.080),
  rgba(0.085, 0.035, 0.011),
  rgba(0.21, 0.080, 0.020),
  rgba(0.34, 0.150, 0.038),
];
const STEEL_STOPS = [
  rgba(0.045, 0.052, 0.065),
  rgba(0.30, 0.33, 0.38),
  rgba(0.52, 0.56, 0.62),
  rgba(0.72, 0.77, 0.83),
  rgba(0.88, 0.91, 0.95),
];
const RUST_BEVEL = [
  rgba(0.42, 0.44, 0.48),
  rgba(0.24, 0.095, 0.026),
  rgba(0.34, 0.14, 0.036),
];
const STEEL_BEVEL = [
  rgba(0.62, 0.65, 0.70),
  rgba(0.80, 0.84, 0.88),
  rgba(0.94, 0.97, 0.99),
];

function applyPolish(p) {
  const b = bladeCol.color_ramp.elements;
  for (let i = 0; i < 5; i++) b[i].color = lerp3(RUST_STOPS[i], STEEL_STOPS[i], p);
  bladeRough.inputs.get('To Min').default_value = lerp(0.24, 0.07, p);
  bladeRough.inputs.get('To Max').default_value = lerp(0.94, 0.20, p);
  const m = bladeMetal.color_ramp.elements;
  for (let i = 0; i < 2; i++) m[i].color = lerp3(i === 0 ? rgba(1, 1, 1) : rgba(0, 0, 0), rgba(1, 1, 1), p);
  bladeBumpA.inputs.get('Strength').default_value = lerp(0.35, 0.08, p);
  bladeBumpB.inputs.get('Strength').default_value = lerp(0.22, 0.04, p);

  const e = bevelCol.color_ramp.elements;
  for (let i = 0; i < 3; i++) e[i].color = lerp3(RUST_BEVEL[i], STEEL_BEVEL[i], p);
  bevelEdge.bsdf.inputs.get('Metallic').default_value = lerp(0.92, 1.0, p);
  bevelEdge.bsdf.inputs.get('Roughness').default_value = lerp(0.22, 0.045, p);
  bevelBump.inputs.get('Strength').default_value = lerp(0.12, 0.02, p);
}

// Walnut handle: warm dark wood with subtle wave grain.
function wood(name, c0, c1, scale, rough) {
  const p = principled(name);
  const wave = node(p.nt, 'ShaderNodeTexWave', -650, 100);
  wave.inputs.get('Scale').default_value = scale;
  wave.inputs.get('Distortion').default_value = 5.0;
  wave.inputs.get('Detail').default_value = 3.0;
  wave.inputs.get('Detail Scale').default_value = 1.4;
  wave.bands_direction = 'Y';
  const col = ramp(p.nt, [
    [0.15, c0],
    [0.78, c1],
  ]);
  p.nt.links.new(facOf(wave), col.inputs.get('Fac'));
  p.nt.links.new(col.outputs.get('Color'), p.bsdf.inputs.get('Base Color'));
  p.bsdf.inputs.get('Roughness').default_value = rough;
  p.bsdf.inputs.get('Coat Weight').default_value = 0.18;
  p.bsdf.inputs.get('Coat Roughness').default_value = 0.25;
  const bump = node(p.nt, 'ShaderNodeBump', -320, -160);
  bump.inputs.get('Strength').default_value = 0.10;
  bump.inputs.get('Distance').default_value = 0.004;
  p.nt.links.new(facOf(wave), bump.inputs.get('Height'));
  p.nt.links.new(bump.outputs.get('Normal'), p.bsdf.inputs.get('Normal'));
  return p.mat;
}

const walnut = wood('Oiled walnut', rgba(0.014, 0.006, 0.003), rgba(0.065, 0.027, 0.010), 4.2, 0.34);
const benchWood = wood('Bench oak', rgba(0.004, 0.003, 0.0025), rgba(0.016, 0.010, 0.006), 2.0, 0.56);

let brassMat;
{
  const p = principled('Brass');
  p.bsdf.inputs.get('Base Color').default_value = rgba(0.72, 0.50, 0.19);
  p.bsdf.inputs.get('Metallic').default_value = 1.0;
  p.bsdf.inputs.get('Roughness').default_value = 0.26;
  brassMat = p.mat;
}

let slateMat;
{
  const p = principled('Wet slate');
  const noise = node(p.nt, 'ShaderNodeTexNoise', -650, 120);
  noise.inputs.get('Scale').default_value = 14.0;
  noise.inputs.get('Detail').default_value = 14.0;
  noise.inputs.get('Roughness').default_value = 0.72;
  const col = ramp(p.nt, [
    [0.30, rgba(0.006, 0.008, 0.012)],
    [0.52, rgba(0.020, 0.026, 0.034)],
    [0.74, rgba(0.060, 0.074, 0.090)],
  ]);
  p.nt.links.new(facOf(noise), col.inputs.get('Fac'));
  p.nt.links.new(col.outputs.get('Color'), p.bsdf.inputs.get('Base Color'));
  const rough = node(p.nt, 'ShaderNodeMapRange', -380, -120);
  rough.inputs.get('From Min').default_value = 0.36;
  rough.inputs.get('From Max').default_value = 0.62;
  rough.inputs.get('To Min').default_value = 0.08;
  rough.inputs.get('To Max').default_value = 0.58;
  p.nt.links.new(facOf(noise), rough.inputs.get('Value'));
  p.nt.links.new(rough.outputs.get('Result'), p.bsdf.inputs.get('Roughness'));
  p.bsdf.inputs.get('Coat Weight').default_value = 0.45;
  p.bsdf.inputs.get('Coat Roughness').default_value = 0.04;
  const bump = node(p.nt, 'ShaderNodeBump', -380, -340);
  bump.inputs.get('Strength').default_value = 0.28;
  bump.inputs.get('Distance').default_value = 0.01;
  p.nt.links.new(facOf(noise), bump.inputs.get('Height'));
  p.nt.links.new(bump.outputs.get('Normal'), p.bsdf.inputs.get('Normal'));
  slateMat = p.mat;
}

{
  const p = principled('Water bead');
  p.bsdf.inputs.get('Base Color').default_value = rgba(0.42, 0.56, 0.62);
  p.bsdf.inputs.get('Roughness').default_value = 0.04;
  p.bsdf.inputs.get('IOR').default_value = 1.33;
  p.bsdf.inputs.get('Coat Weight').default_value = 1.0;
  p.bsdf.inputs.get('Coat Roughness').default_value = 0.02;
  p.bsdf.inputs.get('Transmission Weight').default_value = 0.55;
}
const beadMat = D.materials.get('Water bead');

{
  const p = principled('Rust flake');
  p.bsdf.inputs.get('Base Color').default_value = rgba(0.36, 0.135, 0.04);
  p.bsdf.inputs.get('Roughness').default_value = 0.85;
}
const flakeMat = D.materials.get('Rust flake');

// ── geometry helpers ───────────────────────────────────────────────────────

async function box(name, loc, dims, mat, bevel = 0.0, segments = 5) {
  await bpy.ops.mesh.primitive_cube_add({ size: 1.0, location: loc });
  const ob = C.active_object;
  ob.name = name;
  ob.scale = [dims[0], dims[1], dims[2]];
  await bpy.ops.object.transform_apply({ location: false, rotation: false, scale: true });
  if (bevel > 0.0) {
    const md = ob.modifiers.new('Bevel', 'BEVEL');
    md.width = bevel;
    md.segments = segments;
    md.limit_method = 'ANGLE';
    md.angle_limit = 0.45;
  }
  ob.data.materials.append(mat);
  ob.data.shade_smooth();
  if (bevel > 0.0) {
    const wn = ob.modifiers.new('Weighted', 'WEIGHTED_NORMAL');
    wn.keep_sharp = true;
  }
  return ob;
}

// ── bench and whetstone (stage plate) ──────────────────────────────────────

const stageObjs = [];
stageObjs.push(await box('Bench', [0.0, 0.15, -0.10], [10.0, 6.4, 0.20], benchWood, 0.0));

const STONE_TOP = 0.16;
stageObjs.push(await box('Whetstone', [0.0, 0.05, STONE_TOP - 0.08], [2.96, 0.78, 0.16], slateMat, 0.035, 6));

// ── the knife ──────────────────────────────────────────────────────────────

const knife = D.objects.new('Knife', null);
scene.collection.objects.link(knife);
knife.location = [0.0, 0.05, STONE_TOP + 0.004];
knife.rotation_euler = [0.0, 0.0, -0.30];
knife.scale = [0.84, 0.84, 0.84];

const knifeObjs = [knife];

function bladeMesh() {
  const N = 34;
  const L = 1.30;
  const tipY = 0.035;
  const verts = [];
  const faces = [];
  const kinds = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = 0.035 - L * t;
    let ys, ye;
    if (t < 0.78) {
      ys = -0.17;
    } else {
      const s = (t - 0.78) / 0.22;
      ys = -0.17 + (tipY - 0.004 + 0.17) * Math.pow(s, 1.55);
    }
    if (t < 0.88) {
      ye = 0.176 + 0.03 * Math.sin(Math.PI * t / 0.88);
    } else {
      const s = (t - 0.88) / 0.12;
      ye = 0.176 + (tipY + 0.004 - 0.176) * Math.pow(s, 0.85);
    }
    const ysh = ys + 0.70 * (ye - ys);
    verts.push([x, ys, 0.017]);
    verts.push([x, ysh, 0.0155]);
    verts.push([x, ye, 0.0012]);
    verts.push([x, ys, 0.0022]);
    verts.push([x, ye, 0.0022]);
  }
  const at = (i, k) => i * 5 + k;
  for (let i = 0; i < N; i++) {
    const a = i, b = i + 1;
    faces.push([at(a, 0), at(a, 1), at(b, 1), at(b, 0)]); kinds.push(0);
    faces.push([at(a, 1), at(a, 2), at(b, 2), at(b, 1)]); kinds.push(1);
    faces.push([at(a, 4), at(a, 3), at(b, 3), at(b, 4)]); kinds.push(0);
    faces.push([at(a, 0), at(b, 0), at(b, 3), at(a, 3)]); kinds.push(0);
  }
  faces.push([at(0, 0), at(0, 3), at(0, 4), at(0, 2), at(0, 1)]); kinds.push(0);
  const mesh = D.meshes.new('Blade');
  mesh.from_pydata(verts, [], faces);
  mesh.update();
  mesh.materials.append(blade.mat);
  mesh.materials.append(bevelEdge.mat);
  for (let i = 0; i < mesh.polygons.length; i++) mesh.polygons[i].material_index = kinds[i];
  mesh.shade_smooth();
  const ob = D.objects.new('Blade', mesh);
  scene.collection.objects.link(ob);
  return ob;
}

const bladeOb = bladeMesh();
bladeOb.parent = knife;
knifeObjs.push(bladeOb);

const handleOb = await box('Handle', [0.535, 0.0, 0.070], [1.04, 0.205, 0.128], walnut, 0.052, 8);
handleOb.parent = knife;
knifeObjs.push(handleOb);

const bolsterOb = await box('Bolster', [0.052, 0.0, 0.071], [0.070, 0.222, 0.146], brassMat, 0.022, 6);
bolsterOb.parent = knife;
knifeObjs.push(bolsterOb);

for (const [i, rx] of [0.24, 0.55, 0.86].entries()) {
  await bpy.ops.mesh.primitive_cylinder_add({ vertices: 32, radius: 0.024, depth: 0.016, location: [rx, 0.0, 0.136] });
  const rv = C.active_object;
  rv.name = `Rivet${i + 1}`;
  rv.data.materials.append(brassMat);
  rv.data.shade_smooth();
  rv.parent = knife;
  knifeObjs.push(rv);
}

// ── water beads and rust flakes on the stone ───────────────────────────────

const beads = [
  [0.86, -0.20, 0.042], [1.02, 0.14, 0.028], [0.62, 0.25, 0.034],
  [-0.84, -0.22, 0.032], [-1.02, 0.18, 0.044], [-0.52, 0.28, 0.024],
  [0.24, -0.29, 0.022], [-0.26, -0.30, 0.028], [0.46, -0.28, 0.018],
  [-1.16, -0.12, 0.024], [1.22, -0.06, 0.020],
];
for (const [i, b] of beads.entries()) {
  await bpy.ops.mesh.primitive_uv_sphere_add({ segments: 28, ring_count: 14, radius: b[2], location: [b[0], b[1], STONE_TOP + b[2] * 0.22] });
  const ob = C.active_object;
  ob.name = `Bead${i + 1}`;
  ob.scale = [1.0, 0.86, 0.36];
  ob.data.materials.append(beadMat);
  ob.data.shade_smooth();
  stageObjs.push(ob);
}

const flakes = [
  [0.50, -0.16, 0.012], [0.72, 0.18, 0.010], [0.34, 0.24, 0.009], [0.92, -0.04, 0.008],
  [1.08, 0.21, 0.011], [0.02, -0.22, 0.008], [0.64, -0.25, 0.007], [1.18, -0.16, 0.009],
  [-0.34, 0.12, 0.010], [-0.60, -0.10, 0.008],
];
for (const [i, f] of flakes.entries()) {
  await bpy.ops.mesh.primitive_ico_sphere_add({ subdivisions: 2, radius: f[2], location: [f[0], f[1], STONE_TOP + f[2] * 0.3] });
  const ob = C.active_object;
  ob.name = `Flake${i + 1}`;
  ob.scale = [1.25, 0.8, 0.35];
  ob.rotation_euler = [0.0, 0.0, i * 1.3];
  ob.data.materials.append(flakeMat);
  ob.data.shade_flat();
  stageObjs.push(ob);
}

// ── lights ─────────────────────────────────────────────────────────────────

function aim(ob, target) {
  const loc = Vector(ob.location);
  const dir = Vector(target).sub(loc);
  ob.rotation_euler = dir.to_track_quat('-Z', 'Y').to_euler();
}

function area(name, loc, target, energy, color, size) {
  const light = D.lights.new(name, 'AREA');
  light.energy = energy;
  light.color = color;
  light.shape = 'DISK';
  light.size = size;
  const ob = D.objects.new(name, light);
  ob.location = loc;
  scene.collection.objects.link(ob);
  aim(ob, target);
  return ob;
}

area('Key', [2.6, -1.6, 2.4], [0.15, 0.05, 0.2], 210.0, [1.0, 0.76, 0.52], 2.2);
area('Rim', [-2.4, 1.8, 2.0], [-0.05, 0.05, 0.2], 190.0, [0.42, 0.58, 1.0], 1.8);
area('Kicker', [0.1, -2.4, 1.0], [-0.2, 0.0, 0.25], 24.0, [1.0, 0.68, 0.40], 1.0);
area('Fill', [-0.2, -0.4, 3.6], [0.05, 0.05, 0.16], 7.0, [0.55, 0.64, 0.95], 3.0);

const world = scene.world || D.worlds.new('World');
scene.world = world;
world.use_nodes = true;
const bg = world.node_tree.nodes.get('Background');
bg.inputs.get('Color').default_value = rgba(0.004, 0.006, 0.012);
bg.inputs.get('Strength').default_value = 0.35;

// ── camera ─────────────────────────────────────────────────────────────────

const camData = D.cameras.new('Camera');
camData.lens = 50.0;
camData.sensor_width = 36.0;
const cam = D.objects.new('Camera', camData);
cam.location = [0.0, -2.9, 3.45];
scene.collection.objects.link(cam);
aim(cam, [0.0, 0.06, 0.12]);
scene.camera = cam;

// ── render settings ────────────────────────────────────────────────────────

scene.render.engine = 'BLENDER_EEVEE';
scene.eevee.taa_render_samples = 48;
scene.render.image_settings.file_format = 'PNG';
scene.view_settings.view_transform = 'AgX';
scene.view_settings.look = 'AgX - Medium High Contrast';
scene.view_settings.exposure = -0.15;

// ── plates ─────────────────────────────────────────────────────────────────

function show(objs, visible) {
  for (const ob of objs) ob.hide_render = !visible;
}

// 1. Stage: bench, stone, beads and rust crumbs, no knife.
show(knifeObjs, false);
scene.render.film_transparent = false;
scene.render.image_settings.color_mode = 'RGB';
await ba.render.frame({ path: `${dir}/stage.png`, width: W, height: H, attach: 'none' });

// 2. Knife sprites: transparent film, seven polish states.
show(stageObjs, false);
show(knifeObjs, true);
scene.render.film_transparent = true;
scene.render.image_settings.color_mode = 'RGBA';
// Without the slate beneath it, mirror steel would reflect the near-black world. Lift the
// world to a cool studio sky for the sprite pass so polished states catch blue-grey light.
bg.inputs.get('Color').default_value = rgba(0.085, 0.105, 0.145);
bg.inputs.get('Strength').default_value = 1.6;
for (let k = 0; k <= 6; k++) {
  applyPolish(k / 6);
  await ba.render.frame({ path: `${dir}/knife-${k}.png`, width: W, height: H, attach: 'none' });
}

// 3. Combined hero still for the page gallery.
applyPolish(0);
bg.inputs.get('Color').default_value = rgba(0.004, 0.006, 0.012);
bg.inputs.get('Strength').default_value = 0.35;
show(stageObjs, true);
scene.render.film_transparent = false;
scene.render.image_settings.color_mode = 'RGB';
await ba.render.frame({ path: `${dir}/../hero-knife.png`, width: W, height: H, attach: 'none' });

return { plates: 9, dir };
