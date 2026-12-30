// Pure calculator functions. All results are estimates for home winemaking/distilling.

const THEORETICAL_AS_PER_KG_SUGAR = 0.683; // litres of pure ethanol, sucrose fermentation
const SUGAR_SOLUTION_VOLUME = 0.63; // approximate litres added by 1 kg dissolved sugar
const ETHANOL_DENSITY = 0.789; // kg per litre at 20 °C

function readNumber(value, label) {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error(`Поле «${label}» должно быть числом.`);
    return value;
  }
  const cleaned = String(value ?? "").trim().replace(/\s+/g, "").replace(",", ".");
  if (!cleaned) throw new Error(`Заполните поле «${label}».`);
  const number = Number(cleaned);
  if (!Number.isFinite(number)) throw new Error(`Поле «${label}» должно быть числом.`);
  return number;
}

function positive(value, label) {
  const number = readNumber(value, label);
  if (number <= 0) throw new Error(`Поле «${label}» должно быть больше нуля.`);
  return number;
}

function nonNegative(value, label) {
  const number = readNumber(value, label);
  if (number < 0) throw new Error(`Поле «${label}» не может быть отрицательным.`);
  return number;
}

function percent(value, label, { allowZero = true, allowHundred = true } = {}) {
  const number = readNumber(value, label);
  if (number < 0 || (!allowZero && number === 0) || number > 100 || (!allowHundred && number === 100)) {
    const range = allowZero
      ? allowHundred
        ? "от 0 до 100%"
        : "от 0 до 100% (не включая 100%)"
      : "больше 0 и не более 100%";
    throw new Error(`Поле «${label}» должно быть ${range}.`);
  }
  return number;
}

/**
 * Sugar wash: expected alcohol, approximate mash volume and strength.
 * Formula for theoretical yield: C12H22O11 + H2O -> 4 C2H5OH + 4 CO2,
 * i.e. ~0.683 L of pure ethanol per 1 kg of sucrose at 20 °C.
 */
export function sugarMash({ sugarKg, waterL, yeastG = 0, lossPct = 15 }) {
  const sugar = positive(sugarKg, "Сахар, кг");
  const water = positive(waterL, "Вода, л");
  const yeast = nonNegative(yeastG, "Дрожжи, г");
  const loss = percent(lossPct, "Потери, %");
  const theoreticalAsL = sugar * THEORETICAL_AS_PER_KG_SUGAR;
  const practicalAsL = theoreticalAsL * (1 - loss / 100);
  const mashVolumeL = water + sugar * SUGAR_SOLUTION_VOLUME;
  const estimatedAbv = (practicalAsL / mashVolumeL) * 100;
  return {
    sugarKg: sugar,
    waterL: water,
    yeastG: yeast,
    lossPct: loss,
    hydration: water / sugar,
    theoreticalAsL,
    practicalAsL,
    mashVolumeL,
    estimatedAbv,
    yield40L: practicalAsL / 0.4,
    yeastPerKgG: yeast / sugar
  };
}

/**
 * Dilution with water (or another zero-strength liquid) to a target strength.
 * V_target = V1 * C1 / C2, ignoring volume contraction.
 */
export function dilute({ volumeL, strengthPct, targetPct }) {
  const volume = positive(volumeL, "Объём, л");
  const strength = percent(strengthPct, "Исходная крепость, %", { allowZero: false });
  const target = percent(targetPct, "Целевая крепость, %", { allowZero: false });
  if (target > strength) {
    throw new Error("Целевая крепость должна быть ниже исходной: разбавлением водой крепость не повысить.");
  }
  const targetVolumeL = (volume * strength) / target;
  return {
    volumeL: volume,
    strengthPct: strength,
    targetPct: target,
    targetVolumeL,
    waterToAddL: targetVolumeL - volume,
    absoluteL: (volume * strength) / 100
  };
}

/**
 * Mix two known volumes of spirit (or spirit and water) and get the result.
 */
export function mixTwo({ volume1L, strength1Pct, volume2L, strength2Pct }) {
  const v1 = positive(volume1L, "Объём первого, л");
  const c1 = percent(strength1Pct, "Крепость первого, %", { allowZero: false });
  const v2 = nonNegative(volume2L, "Объём второго, л");
  const c2 = percent(strength2Pct, "Крепость второго, %");
  const totalVolumeL = v1 + v2;
  const absoluteL = (v1 * c1 + v2 * c2) / 100;
  return {
    totalVolumeL,
    resultStrengthPct: (absoluteL / totalVolumeL) * 100,
    absoluteL
  };
}

/**
 * How much of a second liquid (water or weaker/stronger spirit) must be added
 * to the first one to reach the target strength.
 * V2 = V1 * (C1 - Ctarget) / (Ctarget - C2)
 */
export function addToReach({ volume1L, strength1Pct, strength2Pct, targetPct }) {
  const v1 = positive(volume1L, "Объём исходного, л");
  const c1 = percent(strength1Pct, "Крепость исходного, %", { allowZero: false });
  const c2 = percent(strength2Pct, "Крепость добавляемого, %");
  const target = percent(targetPct, "Целевая крепость, %", { allowZero: false });
  if ((c1 - target) * (target - c2) < 0) {
    throw new Error("Целевая крепость должна находиться между крепостью исходного спирта и добавляемого раствора.");
  }
  const denominator = target - c2;
  if (Math.abs(denominator) < 1e-9) {
    throw new Error("Целевая крепость совпадает с крепостью добавляемого раствора — расчёт невозможен.");
  }
  const volume2L = (v1 * (c1 - target)) / denominator;
  const absoluteL = (v1 * c1) / 100;
  return {
    volume2L: Math.max(0, volume2L),
    totalVolumeL: v1 + Math.max(0, volume2L),
    targetPct: target,
    resultStrengthPct: target,
    absoluteL
  };
}

/**
 * Pure (absolute) alcohol in a spirit solution.
 */
export function absoluteAlcohol({ volumeL, strengthPct }) {
  const volume = positive(volumeL, "Объём, л");
  const strength = percent(strengthPct, "Крепость, %", { allowZero: false });
  const absoluteL = (volume * strength) / 100;
  return {
    absoluteL,
    pureAlcoholMassKg: absoluteL * ETHANOL_DENSITY
  };
}

/**
 * Fraction cut planning: heads/body/tails as percentages of absolute alcohol.
 * Volume equivalents are shown at the original strength; in practice heads and
 * tails are selected at different strengths, so use the absolute-alcohol figures.
 */
export function fractionCut({ volumeL, strengthPct, headsPct, tailsPct }) {
  const volume = positive(volumeL, "Объём спирта, л");
  const strength = percent(strengthPct, "Крепость, %", { allowZero: false });
  const heads = nonNegative(headsPct, "Головы, % от АС");
  const tails = nonNegative(tailsPct, "Хвосты, % от АС");
  if (heads + tails > 100 + 1e-9) {
    throw new Error("Сумма голов и хвостов не может превышать 100% абсолютного спирта.");
  }
  const totalAsL = (volume * strength) / 100;
  const headsAsL = (totalAsL * heads) / 100;
  const tailsAsL = (totalAsL * tails) / 100;
  const bodyAsL = Math.max(0, totalAsL - headsAsL - tailsAsL);
  return {
    totalAsL,
    headsAsL,
    bodyAsL,
    tailsAsL,
    headsPct: heads,
    bodyPct: Math.max(0, 100 - heads - tails),
    tailsPct: tails,
    headsEqL: (volume * heads) / 100,
    bodyEqL: (volume * Math.max(0, 100 - heads - tails)) / 100,
    tailsEqL: (volume * tails) / 100
  };
}

/**
 * Expected product volume after distillation losses and dilution to target strength.
 */
export function yieldAfter({ volumeL, strengthPct, targetPct, lossPct }) {
  const volume = positive(volumeL, "Объём исходного, л");
  const strength = percent(strengthPct, "Крепость исходного, %", { allowZero: false });
  const target = percent(targetPct, "Крепость продукта, %", { allowZero: false });
  const loss = percent(lossPct, "Потери, %", { allowHundred: false });
  const inputAsL = (volume * strength) / 100;
  const retainedAsL = inputAsL * (1 - loss / 100);
  return {
    inputAsL,
    retainedAsL,
    lostAsL: Math.max(0, inputAsL - retainedAsL),
    productL: retainedAsL / (target / 100),
    productPct: target,
    lossPct: loss
  };
}
