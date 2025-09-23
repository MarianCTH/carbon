export type FuelType = 'diesel' | 'gasoline' | 'lpg' | 'natural_gas' | 'biomass';

export type Tillage = 'plough' | 'min_till' | 'no_till';

export interface Organization {
  name: string;
  country: string;
  areaHa: number;
}

export interface EnergyInputs {
  electricityKWh: number;
  renewableSharePct?: number; // 0..100
  fuels: Array<{ type: FuelType; amount: number; unit: 'L' | 'kg' }>;
}

export interface AgriInputs {
  fertilizerN_Kg: number; // kg N/an
  fertilizerP2O5_Kg?: number;
  fertilizerK2O_Kg?: number;
}

export interface LandManagement {
  tillage: Tillage;
  coverCropsHa?: number;
  irrigationM3?: number;
}

export interface Parcel {
  name: string;
  areaHa: number;
  tillage: Tillage;
  fertilizerN_Kg: number;
  fertilizerN_Type?: string; // tip îngrășământ azotos (ex. uree)
  fertilizerP2O5_Kg?: number;
  fertilizerP_Type?: string; // tip fosfați
  fertilizerK2O_Kg?: number;
  fertilizerK_Type?: string; // tip potasiu
  pesticideType?: string; // erbicid/fungicid/insecticid etc.
  pesticideDosePerHa?: number; // kg sau L per ha
  pesticideApplicationsPerSeason?: number; // frecvență (număr tratamente)
  seedType?: string; // semințe/material săditor
  coverCropsHa?: number;
  irrigationM3?: number;
  drainage?: boolean;
  agroforestry?: boolean;
  soilType?: string;
  previousUse?: string;
  erosionDegradationNotes?: string;
  soilFertilityNotes?: string; // analize sol / observații
  importSharePct?: number; // 0..100 for inputs, informational in MVP
}

export interface EmissionFactors {
  electricity_kgCO2e_per_kWh: number;
  fuel_kgCO2e_per_L: Record<FuelType, number>;
  n2o_kgCO2e_per_kgN: number; // IPCC Tier 1 conversion
  irrigation_kgCO2e_per_m3?: number;
  soil_sequestration_tCO2e_per_ha?: number; // negative for sequestration
}

export interface Scenario {
  org: Organization;
  energy: EnergyInputs;
  agri: AgriInputs;
  land: LandManagement;
  parcels?: Parcel[]; // optional parcel-level inputs; if present, overrides agri/land for N and cover crops aggregation
  factors: EmissionFactors;
  pricePerTonneEUR: number;
}

export interface EmissionsBreakdown {
  scope1: number; // tCO2e
  scope2: number; // tCO2e
  scope3: number; // tCO2e (not used in MVP)
  total: number; // tCO2e
  details: Record<string, number>; // tCO2e per category
}

export function computeEmissions(s: Scenario): EmissionsBreakdown {
  const re = (s.energy.renewableSharePct ?? 0) / 100;

  // Scope 2: electricity
  const scope2 = (s.energy.electricityKWh * (1 - re) * s.factors.electricity_kgCO2e_per_kWh) / 1000;

  // Scope 1: fuels
  const fuelsKgCO2e = s.energy.fuels.reduce((sum, f) => {
    const ef = s.factors.fuel_kgCO2e_per_L[f.type] ?? 0;
    const amountKg = f.unit === 'kg' ? f.amount : f.amount * ef; // here ef is already kgCO2e/L; convert later
    const kgCO2e = f.unit === 'kg' ? amountKg : f.amount * ef; // keep semantics simple
    return sum + kgCO2e;
  }, 0);
  const scope1Fuels = fuelsKgCO2e / 1000;

  // Scope 1: N2O from nitrogen fertilizer (aggregate parcels if provided)
  const totalN_Kg = (s.parcels && s.parcels.length > 0)
    ? s.parcels.reduce((sum, p) => sum + (p.fertilizerN_Kg || 0), 0)
    : s.agri.fertilizerN_Kg;
  const scope1N = (totalN_Kg * s.factors.n2o_kgCO2e_per_kgN) / 1000;

  // Optional irrigation electricity/diesel could be added; keep MVP simple

  // Soil sequestration from cover crops (aggregate parcels if provided)
  const coverHa = (s.parcels && s.parcels.length > 0)
    ? s.parcels.reduce((sum, p) => sum + (p.coverCropsHa || 0), 0)
    : (s.land.coverCropsHa ?? 0);
  const sequestrationT = coverHa * (s.factors.soil_sequestration_tCO2e_per_ha ?? 0);

  const scope1 = scope1Fuels + scope1N + Math.min(0, sequestrationT); // sequestration is negative in scope1 category
  const scope3 = 0; // not used in MVP

  const total = scope1 + scope2 + scope3;

  return {
    scope1,
    scope2,
    scope3,
    total,
    details: {
      fuels: scope1Fuels,
      fertilizerN2O: scope1N,
      soilSequestration: Math.min(0, sequestrationT),
      electricity: scope2,
    },
  };
}

export interface ComparisonResult {
  baseline: EmissionsBreakdown;
  project: EmissionsBreakdown;
  delta: number; // tCO2e reduced (positive means reduction)
  certificates: number; // tCO2e
  revenueEUR: number;
}

export function compareScenarios(baseline: Scenario, project: Scenario): ComparisonResult {
  const b = computeEmissions(baseline);
  const p = computeEmissions(project);
  const delta = Math.max(0, b.total - p.total);
  const certificates = delta; // 1 credit per tCO2e
  const revenueEUR = certificates * project.pricePerTonneEUR;
  return { baseline: b, project: p, delta, certificates, revenueEUR };
}

// Default emission factors for Romania/EU averages (editable in UI)
export const defaultFactors: EmissionFactors = {
  electricity_kgCO2e_per_kWh: 0.27,
  fuel_kgCO2e_per_L: {
    diesel: 2.68,
    gasoline: 2.31,
    lpg: 1.66,
    natural_gas: 2.05,
    biomass: 0,
  },
  n2o_kgCO2e_per_kgN: 5.96,
  irrigation_kgCO2e_per_m3: 0.15, // demo placeholder
  soil_sequestration_tCO2e_per_ha: -0.3,
};


