import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import "../src/catalog.js";
import "../src/calculator.js";

const { categories, catalog, defaultBuild, getPart } = globalThis.RigcraftCatalog;
const { checkCompatibility } = globalThis.RigcraftCalculator;

test("every build category has a broad, uniquely identified part selection", () => {
  for (const { id } of categories) {
    assert.ok(catalog[id].length >= 10, `${id} should have at least 10 options`);
    const ids = catalog[id].map(({ id: partId }) => partId);
    assert.equal(new Set(ids).size, ids.length, `${id} should not contain duplicate part IDs`);
    assert.ok(catalog[id].every((part) => part.name && part.spec && !("price" in part)));
  }
});

test("all default parts exist and remain mutually compatible", () => {
  const build = Object.fromEntries(
    Object.entries(defaultBuild).map(([category, partId]) => [category, getPart(category, partId)]),
  );
  assert.ok(Object.values(build).every(Boolean));
  assert.deepEqual(checkCompatibility(build), []);
});

test("catalog entries include metadata required by live estimates and compatibility checks", () => {
  assert.ok(catalog.cpu.every(({ score, socket, watts }) => score > 0 && socket && watts > 0));
  assert.ok(catalog.gpu.every(({ score, watts }) => score > 0 && watts > 0));
  assert.ok(catalog.memory.every(({ capacity, memoryType }) => capacity > 0 && memoryType));
  assert.ok(catalog.storage.every(({ capacity }) => capacity > 0));
  assert.ok(catalog.motherboard.every(({ socket, memoryType, formFactor }) => socket && memoryType && formFactor));
  assert.ok(catalog.psu.every(({ watts }) => watts > 0));
  assert.ok(catalog.cooler.every(({ radiatorMm }) => radiatorMm === undefined || radiatorMm > 0));
});

test("legacy CPU platforms and DDR generations only pair with compatible boards", () => {
  const buildFor = (cpuId, motherboardId, memoryId) => ({
    cpu: getPart("cpu", cpuId),
    motherboard: getPart("motherboard", motherboardId),
    memory: getPart("memory", memoryId),
  });

  assert.deepEqual(checkCompatibility(buildFor("cpu-10500", "mb-b560", "ram-16-ddr4")), []);
  assert.deepEqual(checkCompatibility(buildFor("cpu-7700k", "mb-z390", "ram-16-ddr4")), ["socket"]);
  assert.deepEqual(checkCompatibility(buildFor("cpu-1700", "mb-b350", "ram-16-ddr4")), []);
  assert.deepEqual(checkCompatibility(buildFor("cpu-fx8350", "mb-970a", "ram-16-ddr3")), []);
  assert.deepEqual(checkCompatibility(buildFor("cpu-4790k", "mb-z97", "ram-16-ddr4")), ["memory"]);
});

test("Z490 TUF boards and RAM speed options are represented in the catalog", () => {
  const buildFor = (cpuId, motherboardId, memoryId) => ({
    cpu: getPart("cpu", cpuId),
    motherboard: getPart("motherboard", motherboardId),
    memory: getPart("memory", memoryId),
  });
  assert.deepEqual(checkCompatibility(buildFor("cpu-10500", "mb-tuf-z490-plus-wifi", "ram-16-ddr4-4000")), []);
  assert.deepEqual(checkCompatibility(buildFor("cpu-11600k", "mb-tuf-z490m-plus-wifi", "ram-16-ddr4-2400")), []);

  const memorySpecs = catalog.memory.map(({ spec }) => spec);
  for (const speed of ["DDR3-1333", "DDR4-2400", "DDR4-4000", "DDR5-4800", "DDR5-7200"]) {
    assert.ok(memorySpecs.some((spec) => spec.includes(speed)), `${speed} should be available`);
  }
});

test("DDR4-3200 capacities and SATA storage form factors are well represented", () => {
  const ddr4_3200 = catalog.memory.filter(
    ({ memoryType, spec }) => memoryType === "DDR4" && spec.includes("DDR4-3200"),
  );
  for (const capacity of [8, 16, 32, 64, 128]) {
    assert.ok(ddr4_3200.some((part) => part.capacity === capacity), `${capacity} GB DDR4-3200 kit should be available`);
  }
  assert.ok(ddr4_3200.some(({ name }) => name.includes("Patriot")));
  assert.ok(ddr4_3200.some(({ name }) => name.includes("TeamGroup")));

  const storageSpecs = catalog.storage.map(({ spec }) => spec);
  assert.ok(storageSpecs.some((spec) => spec.includes("2.5-inch SSD")));
  assert.ok(storageSpecs.some((spec) => spec.includes("3.5-inch SSD")));
  assert.ok(storageSpecs.some((spec) => spec.includes("3.5-inch HDD")));
  assert.ok(catalog.storage.some(({ name }) => name.includes("Toshiba")));
  assert.ok(catalog.storage.some(({ name }) => name.includes("WD Red Plus")));
  assert.ok(catalog.storage.some(({ name }) => name.includes("Samsung 870")));
  assert.ok(catalog.storage.some(({ name }) => name.includes("OCZ Vertex 3")));
  const samsungPm991 = catalog.storage.filter(({ name }) => name.startsWith("Samsung PM991"));
  assert.deepEqual(
    samsungPm991.map(({ capacity }) => capacity).sort((a, b) => a - b),
    [0.128, 0.256, 0.512, 1],
  );
  const samsung960Evo = catalog.storage.filter(({ name }) => name.startsWith("Samsung 960 EVO"));
  assert.deepEqual(
    samsung960Evo.map(({ capacity }) => capacity).sort((a, b) => a - b),
    [0.25, 0.5, 1, 2],
  );
  assert.ok([...samsungPm991, ...samsung960Evo].every(({ spec }) => (
    spec.includes("NVMe M.2") && spec.includes("PCIe 3.0")
  )));

  for (const brand of ["XPG", "Fractal Design", "SilverStone", "EVGA", "Thermaltake"]) {
    assert.ok(catalog.psu.some(({ name }) => name.includes(brand)), `${brand} PSU should be available`);
  }
});

test("Crucial memory covers its major product families, generations, capacities, and speeds", () => {
  const crucialMemory = catalog.memory.filter(({ name }) => name.includes("Crucial"));
  const ballistix = crucialMemory.filter(({ name }) => name.includes("Ballistix"));
  assert.ok(crucialMemory.some(({ name }) => name.includes("Pro")));
  assert.ok(crucialMemory.some(({ name }) => name.includes("Basics")));
  for (const family of ["Sport", "Sport LT", "Tactical", "Tactical Tracer RGB", "Elite", "RGB", "MAX"]) {
    assert.ok(ballistix.some(({ name }) => name.includes(`Ballistix ${family}`)), `${family} should be represented`);
  }
  assert.ok(ballistix.some(({ name }) => name.includes("MAX RGB")));
  for (const generation of ["DDR3", "DDR4", "DDR5"]) {
    assert.ok(crucialMemory.some(({ memoryType }) => memoryType === generation), `${generation} should be represented`);
  }
  for (const capacity of [4, 8, 16, 32, 64]) {
    assert.ok(ballistix.some(({ capacity: size }) => size === capacity), `${capacity} GB Ballistix kit should be represented`);
  }
  for (const speed of ["DDR3-1600", "DDR3-1866", "DDR3-2133", "DDR4-2400", "DDR4-2666", "DDR4-3000", "DDR4-3200", "DDR4-3600", "DDR4-4000", "DDR4-4400", "DDR4-5100"]) {
    assert.ok(ballistix.some(({ spec }) => spec.includes(speed)), `${speed} Ballistix memory should be represented`);
  }
  for (const speed of [
    "DDR3-1600", "DDR3-1866", "DDR4-2400", "DDR4-2666", "DDR4-3000",
    "DDR4-3200", "DDR4-3600", "DDR4-4000", "DDR5-5600", "DDR5-6000", "DDR5-6400",
  ]) {
    assert.ok(crucialMemory.some(({ spec }) => spec.includes(speed)), `${speed} Crucial memory should be represented`);
  }
  for (const capacity of [4, 8, 16, 24, 32, 48, 64, 96, 128]) {
    assert.ok(crucialMemory.some(({ capacity: size }) => size === capacity), `${capacity} GB Crucial capacity should be represented`);
  }
});

test("PSU catalog spans Cooler Master models and competing brands", () => {
  const coolerMasterUnits = catalog.psu.filter(({ name }) => name.includes("Cooler Master"));
  for (const model of ["MWE Bronze 550 V2", "MWE Gold 650 V2", "MWE Gold 850 V2", "V750 Gold V2", "V850 SFX Gold"]) {
    assert.ok(coolerMasterUnits.some(({ name }) => name.includes(model)), `${model} should be available`);
  }
  for (const wattage of [550, 650, 750, 850]) {
    assert.ok(coolerMasterUnits.some(({ watts }) => watts === wattage), `${wattage} W Cooler Master PSU should be available`);
  }
  for (const brand of ["Corsair", "ASUS", "Seasonic", "be quiet!", "MSI"]) {
    assert.ok(catalog.psu.some(({ name }) => name.includes(brand)), `${brand} PSU should be available`);
  }
});

test("browser scripts use classic-script syntax for direct file launch", async () => {
  for (const filename of ["catalog.js", "calculator.js", "i18n.js", "app.js"]) {
    const source = await readFile(new URL(`../src/${filename}`, import.meta.url), "utf8");
    assert.doesNotThrow(() => new vm.Script(source, { filename }));
  }
});
