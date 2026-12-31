import { readFileSync, readdirSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import {
  FALLBACK_PALETTE, LEGACY_MOBS, LEGACY_SPECIES, MOB, MOBS, SPECIES, SPECIES_BY_NO,
  fallbackModelSpec, findNearDuplicateSilhouettes, floatingExceptions, generateSpeciesModel,
  modelBounds, speciesArtFromEntry, speciesModelMeta, validateModelCollection, validateSpeciesModel,
  validateSpeciesPalette,
  type CompactArtEntry, type SpeciesModelSpec,
} from '@marcocraft/shared';
import { buildSpeciesMobModel, CLASSIC_TILE } from '../packages/client/src/species/render.js';
import {
  batchForKind, loadSpeciesModel, modelLoaderStats, resetModelLoaderCache,
} from '../packages/client/src/species/loader.js';
import {
  clearSpeciesRegistry, registerSpeciesModel, registerSpeciesPalette, registerSpeciesPortrait,
  registryStats, speciesArt, speciesModel, speciesPalette,
} from '../packages/client/src/species/registry.js';
import {
  PORTRAIT_CACHE_LIMIT, clearPortraitCache, portraitCacheStats,
} from '../packages/client/src/species/portrait.js';
import {
  clearSharedGeometryCache, disposeModel, sharedGeometryStats,
} from '../packages/client/src/voxels.js';
import { EntityView, portrait } from '../packages/client/src/entities.js';
import { createParticles } from '../packages/client/src/particles.js';
import { ClientWorld } from '../packages/client/src/world.js';
import { cachedPortrait as dexPortrait, clearPortraitCache as clearDexPortraitCache } from '../packages/client/src/ui/pokedex-model.js';

interface FakeCanvas {
  width: number; height: number; ops: unknown[][];
  getContext(kind: string): unknown;
}

function fakeCanvas(): FakeCanvas {
  const ops: unknown[][] = [];
  const state: Record<string, unknown> = {};
  const ctx = new Proxy(state, {
    get(target, key: string) {
      if (key === 'fillRect' || key === 'clearRect' || key === 'drawImage') {
        return (...args: unknown[]) => { ops.push([key, ...args]); };
      }
      return key in target ? target[key] : () => {};
    },
    set(target, key: string, value: unknown) { target[key] = value; return true; },
  });
  return {
    width: 0, height: 0, ops, getContext: () => ctx,
    classList: { add() {} }, setAttribute() {},
  };
}

beforeEach(() => {
  vi.stubGlobal('document', { createElement: () => fakeCanvas() });
});
afterEach(() => { vi.unstubAllGlobals(); });

const snap = (kind: number) => ({
  id: 1, kind, name: '', x: 0, y: 64, z: 0, yaw: 0, headYaw: 0, pitch: 0, flags: 0,
  anim: 0, itemId: 0, itemCount: 0, offhandId: 0,
});

function sceneStats(root: THREE.Object3D) {
  const meshes: THREE.Mesh[] = [];
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  root.traverse(object => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    meshes.push(mesh);
    geometries.add(mesh.geometry);
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) materials.add(material);
  });
  return { meshes, geometries, materials };
}

describe('catálogo de modelos voxel das 1025 espécies', () => {
  it('1025 espécies: modelos concluídos, validação, silhuetas e retratos', async () => {
    resetModelLoaderCache();
    clearSpeciesRegistry();
    clearPortraitCache();
    clearSharedGeometryCache(true);
    // Arte autoral por lote (chunks lazy gerados + exceções documentadas na
    // fonte data/art): descoberta automática para não editar o teste por lote.
    const artwork = new Map<number, CompactArtEntry>();
    for (const file of readdirSync('packages/client/src/species/models')) {
      if (!/^art-b\d{2}\.ts$/.test(file)) continue;
      const module = await import(`../packages/client/src/species/models/${file.replace(/\.ts$/, '.js')}`);
      const chunk = module.default ?? Object.values(module)[0];
      for (const [no, entry] of Object.entries(chunk as Record<string, CompactArtEntry>)) {
        artwork.set(Number(no), entry);
      }
    }
    const fewerBoxesExceptions = new Set<number>();
    for (const file of readdirSync('data/art')) {
      if (!/^b\d{2}\.ts$/.test(file)) continue;
      const module = await import(`../data/art/${file.replace(/\.ts$/, '.js')}`);
      const table = module[`ART_B${file.slice(1, 3)}`] ?? module.default;
      for (const [no, art] of Object.entries(table as Record<string, { allowFewerBoxes?: string }>)) {
        if (art.allowFewerBoxes) fewerBoxesExceptions.add(Number(no));
      }
    }
    const specs = new Map<number, SpeciesModelSpec>();
    const entries: { kind: number; spec: SpeciesModelSpec; complete: boolean; minBoxes?: number }[] = [];
    for (const species of SPECIES) {
      expect(validateSpeciesPalette(species.palette), species.name).toEqual([]);
      expect(species.palette.length, species.name).toBe(4);
      const meta = speciesModelMeta(species);
      if (species.legacy) {
        expect(await loadSpeciesModel(species.kind), species.name).toBeUndefined();
        expect(LEGACY_MOBS[species.kind], species.name).toBeDefined();
        expect(MOBS[species.kind]!.bodyParts.length, species.name).toBeGreaterThan(1);
        continue;
      }
      const authored = artwork.get(species.no);
      const art = authored ? speciesArtFromEntry(authored) : undefined;
      const spec = await loadSpeciesModel(species.kind);
      expect(spec, species.name).toBeDefined();
      expect(spec!.plan, species.name).toBe(species.plan);
      expect(spec!.palette, species.name).toEqual(species.palette);
      // Espécies com arte autoral podem ter menos de 10 caixas SOMENTE com
      // exceção documentada na fonte (allowFewerBoxes); as demais seguem no
      // piso do gerador procedural.
      const exception = fewerBoxesExceptions.has(species.no);
      if (!art || !exception) expect(spec!.boxes.length, species.name).toBeGreaterThanOrEqual(10);
      expect(spec!.boxes.length, species.name).toBeLessThanOrEqual(30);
      const minBoxes = art && exception ? 1 : undefined;
      expect(validateSpeciesModel(spec!, { complete: true, minBoxes }), species.name).toEqual([]);
      expect(spec!, species.name).toEqual(generateSpeciesModel(meta, art));
      expect(floatingExceptions(spec!.boxes), species.name).toEqual([]);
      expect(spec!.boxes.some(b => b.part === 'body'), species.name).toBe(true);
      expect(spec!.boxes.some(b => b.part === 'head'), species.name).toBe(true);
      // Membros/cauda: heurística do plano procedural — não se aplica à arte
      // autoral (Ditto não tem membro nenhum, por desenho da espécie).
      if (!art) {
        expect(spec!.boxes.filter(b => b.part === 'limb').length + spec!.boxes.filter(b => b.part === 'tail').length, species.name)
          .toBeGreaterThan(0);
      }
      specs.set(species.kind, spec!);
      entries.push({ kind: species.kind, spec: spec!, complete: true, minBoxes });
      // Fallback válido não reprova a fundação e fica fora das regras de silhueta.
      const fallback = fallbackModelSpec(meta);
      expect(validateSpeciesModel(fallback, { complete: false }), species.name).toEqual([]);
      expect(validateSpeciesModel(fallback, { complete: true }).length, species.name).toBeGreaterThan(0);
    }
    expect(specs.size).toBe(1013);
    expect(LEGACY_SPECIES.size).toBe(12);
    expect(registryStats().models).toBe(1013);
    expect(modelLoaderStats().loadedBatches).toBe(32);
    const collection = validateModelCollection(entries, { complete: true });
    expect(collection.errors).toEqual([]);
    expect(collection.duplicates).toEqual([]);
    // Os fallbacks idênticos não entram na comparação de silhuetas.
    const fallbacks = [...specs.entries()].slice(0, 3).map(([kind, spec]) => ({
      kind: 900000 + kind,
      spec: fallbackModelSpec({ plan: spec.plan, width: spec.width, height: spec.height, palette: spec.palette, seed: spec.seed }),
      complete: false,
    }));
    const fallbackCollection = validateModelCollection(fallbacks, { complete: false });
    expect(fallbackCollection.errors).toEqual([]);
    expect(fallbackCollection.duplicates).toEqual([]);

    // Retratos de todas as 1025 espécies, com cache limitado.
    for (const species of SPECIES) {
      const canvas = portrait(species.kind) as unknown as FakeCanvas;
      expect(canvas.width, species.name).toBe(96);
      expect(canvas.height, species.name).toBe(96);
      expect(canvas.ops.filter(op => op[0] === 'fillRect').length, species.name).toBeGreaterThan(0);
    }
    const portraitStats = portraitCacheStats();
    expect(portraitStats.size).toBeLessThanOrEqual(PORTRAIT_CACHE_LIMIT);
    expect(portraitStats.size).toBeGreaterThan(0);
    expect(PORTRAIT_CACHE_LIMIT).toBeLessThan(1025);
    clearSharedGeometryCache(true);
  }, 60_000);

  it('detecta silhuetas quase idênticas, peça solta, paleta vazia e porte incoerente', () => {
    const species = SPECIES_BY_NO.get(8)!;
    const spec = generateSpeciesModel(speciesModelMeta(species));
    const duplicate = validateModelCollection([
      { kind: 1, spec, complete: true },
      { kind: 2, spec: { ...spec, boxes: [...spec.boxes] }, complete: true },
    ], { complete: true });
    expect(duplicate.duplicates.length).toBeGreaterThan(0);
    expect(findNearDuplicateSilhouettes([{ kind: 1, spec }, { kind: 2, spec }], 0.99).length).toBe(1);

    const eyeIndex = spec.boxes.findIndex(b => b.part === 'head' && b.color === spec.palette[3]);
    expect(eyeIndex).toBeGreaterThanOrEqual(0);
    const displaced = spec.boxes.map((box, i) => i === eyeIndex ? { ...box, z: box.z + 5 } : box);
    const looseSpec = { ...spec, boxes: displaced };
    expect(validateSpeciesModel(looseSpec).join(' ')).toContain('caixas soltas');
    expect(floatingExceptions(displaced)).toContain(eyeIndex);
    const justified = { ...spec, boxes: displaced.map((box, i) => i === eyeIndex ? { ...box, floating: true } : box) };
    expect(validateSpeciesModel(justified)).toEqual([]);
    expect(floatingExceptions(justified.boxes)).toEqual([]);

    expect(validateSpeciesPalette([]).length).toBeGreaterThan(0);
    expect(validateSpeciesPalette(['', '#fff', 'x', '']).length).toBeGreaterThan(0);
    expect(validateSpeciesModel({ ...spec, palette: [] }).join(' ')).toContain('paleta');
    expect(validateSpeciesModel({ ...spec, boxes: spec.boxes.slice(0, 9) }).join(' ')).toContain('quantidade de caixas');
    expect(validateSpeciesModel({ ...spec, boxes: [...spec.boxes, ...spec.boxes, ...spec.boxes] }).join(' ')).toContain('quantidade de caixas');

    const squashed = {
      ...spec,
      boxes: spec.boxes.map(b => ({ ...b, x: b.x * 0.4, y: b.y * 0.4, w: b.w * 0.4, h: b.h * 0.4 })),
    };
    // O bbox também encolhe em y; o mínimo y continua no chão ou próximo, mas o porte não confere.
    expect(validateSpeciesModel(squashed).join(' ')).toContain('porte incoerente');
    const fallback = fallbackModelSpec(speciesModelMeta(species));
    expect(validateSpeciesModel(fallback, { complete: false })).toEqual([]);
    expect(modelBounds(fallback.boxes).height).toBeCloseTo(species.size[1], 3);
  });

  it('fronteira lazy: 32 chunks dinâmicos, sem caixas no shared', () => {
    const entitiesSrc = readFileSync('packages/client/src/entities.ts', 'utf8');
    expect(entitiesSrc).not.toMatch(/from ['"][^'"]*species\/models/);
    expect(entitiesSrc).not.toMatch(/import\(['"][^'"]*species\/models/);
    const indexSrc = readFileSync('packages/client/src/species/models/index.ts', 'utf8');
    expect([...indexSrc.matchAll(/import\('\.\/b\d+\.js'\)/g)]).toHaveLength(32);
    expect(indexSrc).not.toMatch(/from ['"]\.\/b\d+\.js['"]/);
    const mobsSrc = readFileSync('packages/shared/src/mobs.ts', 'utf8');
    expect(mobsSrc).not.toMatch(/generateSpeciesModel|species\/models|SpeciesModelSpec/);
    const sharedIndex = readFileSync('packages/shared/src/index.ts', 'utf8');
    expect(sharedIndex).toContain("export * from './mobs.js'");
    for (const def of Object.values(MOBS)) {
      if (!LEGACY_MOBS[def.kind]) {
        expect(def.bodyParts, def.name).toHaveLength(1);
      }
    }
    expect(CLASSIC_TILE).toBe(236);

    resetModelLoaderCache();
    clearSpeciesRegistry();
    const first = batchForKind(1008)!;
    expect(first.id).toBe(1);
    expect(batchForKind(MOB.VUVU)).toBeUndefined();
    expect(batchForKind(999999)).toBeUndefined();
    // API de registro/consulta de modelo, paleta e retrato do lote.
    const species = SPECIES_BY_NO.get(2)!;
    const spec = generateSpeciesModel(speciesModelMeta(species));
    registerSpeciesModel(species.kind, spec);
    expect(speciesModel(species.kind)).toBe(spec);
    const palette = ['#010203', '#040506', '#070809', '#0a0b0c'] as const;
    registerSpeciesPalette(species.kind, palette);
    expect(speciesPalette(species.kind)).toEqual(palette);
    expect(speciesPalette(1008)).toEqual(SPECIES_BY_NO.get(8)!.palette);
    const customPortrait = fakeCanvas();
    registerSpeciesPortrait(species.kind, customPortrait as unknown as HTMLCanvasElement);
    expect(registryStats().models).toBe(1);
    expect(registryStats().palettes).toBe(1);
    expect(registryStats().portraits).toBe(1);
    expect(speciesArt(species.kind)).toEqual({ model: spec, palette, portrait: customPortrait });
  });

  it('carrega cada geração uma vez e deduplica chamadas concorrentes', async () => {
    resetModelLoaderCache();
    clearSpeciesRegistry();
    const [a, b] = await Promise.all([loadSpeciesModel(1008), loadSpeciesModel(1008)]);
    expect(a).toBeDefined();
    expect(a).toBe(b);
    expect(modelLoaderStats().loadedBatches).toBe(1);
    expect(registryStats().models).toBe(21); // B01: 31 números - 10 legados
    const other = await loadSpeciesModel(1050); // B02
    expect(other).toBeDefined();
    expect(modelLoaderStats().loadedBatches).toBe(2);
    expect(await loadSpeciesModel(MOB.VUVU)).toBeUndefined();
    expect(await loadSpeciesModel(4242)).toBeUndefined();
    clearSpeciesRegistry();
    clearSharedGeometryCache(true);
  });

  it('Classic usa tile do atlas + tint; Aurora usa voxels coloridos; geometria compartilhada', () => {
    const species = SPECIES_BY_NO.get(8)!;
    const spec = generateSpeciesModel(speciesModelMeta(species));
    const atlas = new THREE.Texture();
    const classic = buildSpeciesMobModel(spec, { kind: species.kind, theme: 'classic', atlas });
    const classicStats = sceneStats(classic.group);
    expect(classicStats.meshes.length).toBeGreaterThan(1);
    expect(classicStats.geometries.size).toBe(classicStats.meshes.length);
    expect(classicStats.materials.size).toBe(1); // um material por indivíduo, compartilhado pelas peças
    const classicMaterial = [...classicStats.materials][0] as THREE.MeshBasicMaterial;
    expect(classicMaterial.map).toBe(atlas);
    expect(classicMaterial.vertexColors).toBe(true);
    for (const mesh of classicStats.meshes) {
      expect(mesh.geometry.attributes.uv).toBeDefined();
      expect(mesh.geometry.attributes.color).toBeDefined();
      expect(mesh.geometry.userData.shared).toBe(true);
    }
    const classicAgain = buildSpeciesMobModel(spec, { kind: species.kind, theme: 'classic', atlas });
    const classicAgainMesh = sceneStats(classicAgain.group).meshes[0]!;
    const classicFirstMesh = classicStats.meshes.find(m => m.name === classicAgainMesh.name)!;
    expect(classicAgainMesh.geometry).toBe(classicFirstMesh.geometry);
    expect((classicAgainMesh.material as THREE.Material)).not.toBe(classicFirstMesh.material);
    disposeModel(classicAgain.group);
    disposeModel(classic.group);
    expect(sharedGeometryStats().activeRefs).toBe(0);

    const aurora = buildSpeciesMobModel(spec, { kind: species.kind, theme: 'aurora', atlas });
    const auroraStats = sceneStats(aurora.group);
    expect(auroraStats.materials.size).toBe(1);
    const auroraMaterial = [...auroraStats.materials][0] as THREE.MeshBasicMaterial;
    expect(auroraMaterial.map).toBeNull();
    expect(auroraMaterial.vertexColors).toBe(true);
    const colors = auroraStats.meshes[0]!.geometry.attributes.color!;
    expect(colors.count).toBeGreaterThan(0);
    disposeModel(aurora.group);
    expect(sharedGeometryStats().activeRefs).toBe(0);
    clearSharedGeometryCache(true);
  });

  it('EntityView: fallback -> troca após carregar, geometria compartilhada e materiais por indivíduo', async () => {
    resetModelLoaderCache();
    clearSpeciesRegistry();
    clearSharedGeometryCache(true);
    const species = SPECIES_BY_NO.get(2)!;
    const spec = generateSpeciesModel(speciesModelMeta(species));
    let resolveLoader!: (value: SpeciesModelSpec) => void;
    const pending = new Promise<SpeciesModelSpec>(resolve => { resolveLoader = resolve; });
    const view = new EntityView(snap(species.kind), 1, new THREE.Texture(), { loadModel: () => pending });
    expect(view.modelIsFallback).toBe(true);
    expect(view.modelLoaded).toBe(false);
    expect(sceneStats(view.group).meshes.length).toBe(1); // fallback de 1 caixa
    resolveLoader(spec);
    await view.whenModelReady();
    expect(view.modelIsFallback).toBe(false);
    expect(view.modelLoaded).toBe(true);
    const loaded = sceneStats(view.group);
    expect(loaded.meshes.length).toBeGreaterThan(1);
    expect(view.group.children.length).toBe(1);
    view.dispose();
    expect(sharedGeometryStats().activeRefs).toBe(0);

    clearSpeciesRegistry();
    clearSharedGeometryCache(true);
    await loadSpeciesModel(species.kind);
    const a = new EntityView(snap(species.kind), 1, new THREE.Texture());
    const b = new EntityView(snap(species.kind), 1, new THREE.Texture());
    await Promise.all([a.whenModelReady(), b.whenModelReady()]);
    const sa = sceneStats(a.group), sb = sceneStats(b.group);
    const bodyA = sa.meshes.find(m => m.name === 'body')!;
    const bodyB = sb.meshes.find(m => m.name === 'body')!;
    expect(bodyA.geometry).toBe(bodyB.geometry);
    expect(sa.materials.size).toBe(1);
    expect(sb.materials.size).toBe(1);
    expect([...sa.materials][0]).not.toBe([...sb.materials][0]);
    const activeBoth = sharedGeometryStats().activeRefs;
    a.dispose();
    const activeOne = sharedGeometryStats().activeRefs;
    expect(activeOne).toBeLessThan(activeBoth);
    expect(activeOne).toBeGreaterThan(0);
    expect(bodyB.geometry.attributes.position.count).toBeGreaterThan(0);
    b.dispose();
    expect(sharedGeometryStats().activeRefs).toBe(0);
    clearSharedGeometryCache(true);
  });

  it('atualiza o Gyarados mesmo com as duas barbatanas no mesmo lado do eixo do modelo', async () => {
    const species = SPECIES_BY_NO.get(130)!;
    const atlas = new THREE.Texture();
    const scene = new THREE.Scene();
    const world = new ClientWorld();
    const particles = createParticles({ scene, atlas, getBlock: () => 0, brightness: () => 1 });
    const view = new EntityView(snap(species.kind), 1, atlas);
    try {
      await view.whenModelReady();
      expect(view.modelIsFallback).toBe(false);
      expect(sceneStats(view.group).meshes.filter(mesh => mesh.userData.part === 'wing')).toHaveLength(1);
      expect(() => view.update(0.05, world, 1, particles)).not.toThrow();
    } finally {
      view.dispose();
      disposeModel(scene);
      atlas.dispose();
    }
  });

  it('remove entidade durante o carregamento e mantém fallback em falha', async () => {
    resetModelLoaderCache();
    clearSpeciesRegistry();
    clearSharedGeometryCache(true);
    const species = SPECIES_BY_NO.get(2)!;
    const spec = generateSpeciesModel(speciesModelMeta(species));
    let resolveLoader!: (value: SpeciesModelSpec) => void;
    const pending = new Promise<SpeciesModelSpec>(resolve => { resolveLoader = resolve; });
    const view = new EntityView(snap(species.kind), 1, new THREE.Texture(), { loadModel: () => pending });
    expect(sharedGeometryStats().activeRefs).toBeGreaterThan(0);
    view.dispose();
    expect(sharedGeometryStats().activeRefs).toBe(0);
    const cachedAfterDispose = sharedGeometryStats().cached;
    resolveLoader(spec);
    await view.whenModelReady();
    expect(view.modelIsFallback).toBe(true);
    expect(view.modelLoaded).toBe(false);
    expect(sharedGeometryStats().activeRefs).toBe(0);
    expect(sharedGeometryStats().cached).toBeLessThanOrEqual(cachedAfterDispose);

    const failed = new EntityView(snap(species.kind), 1, new THREE.Texture(), {
      loadModel: () => Promise.reject(new Error('offline')),
    });
    await failed.whenModelReady();
    expect(failed.modelIsFallback).toBe(true);
    expect(failed.modelLoaded).toBe(false);
    failed.dispose();
    const missing = new EntityView(snap(species.kind), 1, new THREE.Texture(), {
      loadModel: () => Promise.resolve(undefined),
    });
    await missing.whenModelReady();
    expect(missing.modelIsFallback).toBe(true);
    missing.dispose();
    clearSharedGeometryCache(true);
  });

  it('carrega e atualiza o retrato já montado na Pokédex sem invocar a espécie', async () => {
    resetModelLoaderCache();
    clearSpeciesRegistry();
    clearPortraitCache();
    clearDexPortraitCache();
    const kind = SPECIES_BY_NO.get(12)!.kind;
    const card = dexPortrait(kind) as unknown as FakeCanvas;
    const initial = card.ops.filter(op => op[0] === 'fillRect').length;
    // O pedido do cartão já iniciou o carregamento; aguarda o mesmo lote.
    const loading = modelLoaderStats().pendingBatches;
    await loadSpeciesModel(kind);
    expect(card.ops.filter(op => op[0] === 'fillRect').length).toBeGreaterThan(initial);
    expect(dexPortrait(kind)).toBe(card);
    expect(loading).toBe(1);
  });

  it('retrato data-driven atualiza após registrar modelo e respeita cache LRU', () => {
    clearSpeciesRegistry();
    clearPortraitCache();
    const species = SPECIES_BY_NO.get(2)!;
    const kind = species.kind;
    const before = portrait(kind) as unknown as FakeCanvas;
    const fallbackRects = before.ops.filter(op => op[0] === 'fillRect').length;
    expect(fallbackRects).toBeGreaterThan(0);
    const spec = generateSpeciesModel(speciesModelMeta(species));
    registerSpeciesModel(kind, spec);
    const after = portrait(kind) as unknown as FakeCanvas;
    expect(after).toBe(before); // o canvas em cache é redesenhado no lugar
    const modelRects = after.ops.filter(op => op[0] === 'fillRect').length;
    expect(modelRects).toBeGreaterThan(fallbackRects);
    expect(modelRects).toBeGreaterThanOrEqual(spec.boxes.length);

    clearPortraitCache();
    for (const entry of SPECIES.slice(0, 180)) portrait(entry.kind);
    expect(portraitCacheStats().size).toBeLessThanOrEqual(PORTRAIT_CACHE_LIMIT);
    expect(portraitCacheStats().size).toBeGreaterThan(0);

    const legacy = portrait(1) as unknown as FakeCanvas;
    expect(legacy.ops.filter(op => op[0] === 'fillRect').length).toBeGreaterThan(1);
    const custom = fakeCanvas();
    registerSpeciesPortrait(kind, custom as unknown as HTMLCanvasElement);
    const overridden = portrait(kind) as unknown as FakeCanvas;
    expect(overridden.ops.some(op => op[0] === 'drawImage')).toBe(true);
    clearPortraitCache();
  });

  it('Aurora: modelo lazy e 12 legados preservados sem regressão', async () => {
    vi.stubGlobal('localStorage', { getItem: () => 'aurora' });
    vi.resetModules();
    try {
      const { EntityView: AuroraView } = await import('../packages/client/src/entities.js');
      const sprite: FakeCanvas = fakeCanvas();
      vi.stubGlobal('document', { createElement: () => sprite });
      const legacyKinds = [...LEGACY_SPECIES.values()].map(info => info.kind);
      expect(new Set(legacyKinds).size).toBe(12);
      for (const kind of legacyKinds) {
        const view = new AuroraView(snap(kind), 1, new THREE.Texture()) as unknown as EntityView;
        expect(view.modelIsFallback, `legado ${kind}`).toBe(false);
        const stats = sceneStats(view.group);
        expect(stats.meshes.length, `legado ${kind}`).toBeGreaterThan(1);
        expect(stats.materials.size, `legado ${kind}`).toBeGreaterThan(0);
        view.dispose();
      }
      const species = SPECIES_BY_NO.get(8)!;
      const spec = generateSpeciesModel(speciesModelMeta(species));
      const view = new AuroraView(snap(species.kind), 1, new THREE.Texture(), {
        loadModel: () => Promise.resolve(spec),
      }) as unknown as EntityView;
      expect(view.modelIsFallback).toBe(true);
      await view.whenModelReady();
      expect(view.modelLoaded).toBe(true);
      const material = [...sceneStats(view.group).materials][0] as THREE.MeshBasicMaterial;
      expect(material.map).toBeNull();
      expect(material.vertexColors).toBe(true);
      view.dispose();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('não cria 1025 materiais únicos nem materiais por peça', () => {
    clearSpeciesRegistry();
    clearSharedGeometryCache(true);
    const species = SPECIES_BY_NO.get(8)!;
    const spec = generateSpeciesModel(speciesModelMeta(species));
    const views = Array.from({ length: 12 }, () => buildSpeciesMobModel(spec, { kind: species.kind, theme: 'aurora' }));
    const materials = new Set<THREE.Material>();
    for (const view of views) for (const material of sceneStats(view.group).materials) materials.add(material);
    expect(materials.size).toBe(views.length); // 1 por criatura, não por peça nem por espécie
    for (const view of views) disposeModel(view.group);
    expect(sharedGeometryStats().activeRefs).toBe(0);
    clearSharedGeometryCache(true);
  });
  it('folha de contato fixa vistas, escala comum, aprovador e só lê imagens com --refs', () => {
    const src = readFileSync('scripts/contact-sheet.mjs', 'utf8');
    expect(src).toContain("args.get('views') ?? 'front,side,back'");
    expect(src).toContain('--aprovador');
    expect(src).toContain('pxPerBlock');
    expect(src).toContain('floatingExceptions');
    expect(src).toContain('Aprovação responsável');
    // Sem --refs a folha não lê nenhuma imagem: a leitura de refs/ícones fica
    // condicionada à opção dentro de refDataUri, e a saída carrega apenas o
    // data URI transitório (imagens nunca versionadas).
    expect(src).toContain("args.has('refs')");
    expect(src).toContain('if (!useRefs || blind) return null');
    expect(src).toContain('/tmp/opencode/refs');
    expect(src).toContain('base64');
    expect(src).not.toContain('writeFileSync(outPath, svg,');
  });

});
