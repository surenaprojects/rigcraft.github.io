(() => {
const systemOverheadWatts = 100;

// Resolution factors adjust the CPU score before it is compared with the GPU score.
const resolutionCpuFactors = {
  "720p": 1.34,
  "1080p": 1.18,
  "1440p": 1,
  "4k": 0.78,
};

function estimateBottleneck(cpu, gpu, resolution = "1440p") {
  if (!cpu || !gpu || !Number.isFinite(cpu.score) || !Number.isFinite(gpu.score)) {
    return { percentage: null, limitingPart: null };
  }

  const factor = resolutionCpuFactors[resolution] ?? resolutionCpuFactors["1440p"];
  const effectiveCpuScore = cpu.score / factor;
  const difference = Math.abs(effectiveCpuScore - gpu.score);
  const percentage = Math.min(99, Math.round((difference / Math.max(effectiveCpuScore, gpu.score)) * 100));

  return {
    percentage,
    limitingPart: effectiveCpuScore < gpu.score ? "cpu" : effectiveCpuScore > gpu.score ? "gpu" : null,
  };
}

function checkCompatibility(build) {
  const issues = [];
  if (build.cpu && build.motherboard) {
    const cpuPlatform = build.cpu.platform ?? build.cpu.socket;
    const motherboardPlatforms = build.motherboard.cpuPlatforms
      ?? [build.motherboard.platform ?? build.motherboard.socket];
    if (build.cpu.socket !== build.motherboard.socket || !motherboardPlatforms.includes(cpuPlatform)) {
      issues.push("socket");
    }
  }
  if (build.memory && build.motherboard && build.memory.memoryType !== build.motherboard.memoryType) {
    issues.push("memory");
  }
  if (build.case && build.motherboard && !build.case.formFactors?.includes(build.motherboard.formFactor)) {
    issues.push("caseSize");
  }
  if (build.case && build.cooler?.radiatorMm && build.cooler.radiatorMm > (build.case.maxRadiatorMm ?? 0)) {
    issues.push("radiator");
  }
  if (build.psu && build.cpu && build.gpu) {
    // Include 20% headroom and round the recommendation up to a 50 W step.
    const recommendedWatts = Math.ceil((build.cpu.watts + build.gpu.watts + systemOverheadWatts) * 1.2 / 50) * 50;
    if (build.psu.watts < recommendedWatts) issues.push("power");
  }
  return issues;
}

function sumBuildPower(build) {
  const componentDraw = (build.cpu?.watts ?? 0) + (build.gpu?.watts ?? 0);
  // Keep an empty estimate at zero; otherwise include baseline system overhead.
  return componentDraw ? componentDraw + systemOverheadWatts : 0;
}

globalThis.RigcraftCalculator = { checkCompatibility, estimateBottleneck, sumBuildPower };
})();
