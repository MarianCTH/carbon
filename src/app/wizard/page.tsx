"use client";
import { useForm, type Resolver } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { defaultFactors, compareScenarios, type Scenario, type Tillage } from "@/lib/calc";
import { BarChart } from "@/components/BarChart";
import { useEffect, useRef, useState } from "react";
import { load, save } from "@/lib/storage";
import { useReactToPrint } from "react-to-print";

const schema = z.object({
  // 1. Date de bază despre organizație/firma
  name: z.string().min(2), // Denumire
  location: z.string().default("România"), // Locație
  activityDomain: z.string().default("Agricultură"), // Domeniu de activitate
  cultivatedAreaHa: z.coerce.number().min(0), // Suprafață agricolă cultivată
  cropTypes: z.string().default("Grâu, porumb, floarea-soarelui"), // Tipuri de culturi
  animalCount: z.coerce.number().min(0).optional(), // Număr de animale
  infrastructure: z.string().default("Ferme, silozuri, utilaje agricole"), // Infrastructură
  
  // 2. Consum de energie (electricitate, combustibili)
  electricityKWh: z.coerce.number().min(0), // Facturi la curent electric
  renewableSharePct: z.coerce.number().min(0).max(100).default(0), // Surse de energie regenerabilă
  dieselL: z.coerce.number().min(0), // Consum motorină
  gasolineL: z.coerce.number().min(0).default(0), // Consum benzină
  
  // 3. Utilizarea inputurilor agricole
  fertilizerN_Kg: z.coerce.number().min(0), // Cantitate Azot (N)
  fertilizerN_Type: z.string().optional(), // Tip îngrășământ Azot
  fertilizerP2O5_Kg: z.coerce.number().min(0).optional(), // Cantitate Fosfor (P2O5)
  fertilizerP_Type: z.string().optional(), // Tip îngrășământ Fosfor
  fertilizerK2O_Kg: z.coerce.number().min(0).optional(), // Cantitate Potasiu (K2O)
  fertilizerK_Type: z.string().optional(), // Tip îngrășământ Potasiu
  pesticideType: z.string().optional(), // Tip pesticid
  pesticideDosePerHa: z.coerce.number().min(0).optional(), // Doză per hectar
  pesticideApplicationsPerSeason: z.coerce.number().min(0).optional(), // Frecvență
  seedType: z.string().optional(), // Tip semințe/material săditor
  importSharePct: z.coerce.number().min(0).max(100).optional(), // Proporția inputurilor importate
  
  // 4. Managementul terenului și solului
  soilType: z.string().optional(), // Tipul de sol
  previousUse: z.string().optional(), // Utilizare precedentă
  irrigationM3: z.coerce.number().min(0).optional(), // Irigare
  drainage: z.boolean().optional(), // Drenaj
  tillage: z.enum(["plough","min_till","no_till"]).default("plough"), // Arături / lucrare minimă a solului
  agroforestry: z.boolean().optional(), // Agroforestry
  coverCropsHa: z.coerce.number().min(0).default(0), // Acoperire vegetală / culturi intermediare
  erosionDegradationNotes: z.string().optional(), // Eroziune, degradare
  soilFertilityNotes: z.string().optional(), // Fertilitatea solului
  
  // 5. Transporte și lanț de aprovizionare
  internalTransportDistances: z.coerce.number().min(0).default(0), // Transporturi interne: distanțe
  internalTransportVehicleType: z.string().default("Tractor"), // tip de vehicule
  internalTransportFrequency: z.string().default("Zilnic"), // frecvență
  
  // 6. Emisii directe și indirecte
  onSiteEngines: z.string().default("Motoare utilaje agricole"), // Emisii directe la fața locului
  importedElectricity: z.string().default("Electricitate din rețea"), // Emisii indirecte prin electricitate
  
  // 7. Factori de emisie (emission factors) - vor fi predefiniți
  pricePerTonneEUR: z.coerce.number().min(0).default(30), // Preț per tonă CO2
  
  // 8. Date despre producție / output
  productionTonnage: z.coerce.number().min(0).default(1000), // Cantități produse (tonaje)
  productionVolume: z.coerce.number().min(0).default(500), // volume
  productionCalendar: z.string().default("Anual"), // Calendarul producției
  productionSeasons: z.string().default("Primăvară, toamnă"), // sezoane
  
  // 9. Date financiare relevante
  energyCosts: z.coerce.number().min(0).default(10000), // Costuri legate de energie
  fuelCosts: z.coerce.number().min(0).default(15000), // combustibili
  fertilizerCosts: z.coerce.number().min(0).default(8000), // fertilizanți
  sellingPrices: z.coerce.number().min(0).default(200), // Prețuri de vânzare
  margins: z.coerce.number().min(0).default(50), // marje
  
  // 10. Alte date auxiliare
  irrigationCalendar: z.string().default("Iunie-August"), // Calendar/regimul de irigare
  localClimate: z.string().default("Temperat continental"), // climă locală
  workingHours: z.coerce.number().min(0).default(2000), // ore de muncă
  
  // Scenariu proiect
  project_reductionN_pct: z.coerce.number().min(0).max(100).default(20),
  project_greenEnergy_pct: z.coerce.number().min(0).max(100).default(10),
  project_tillage: z.enum(["plough","min_till","no_till"]).default("no_till"),
  project_coverCropsHa: z.coerce.number().min(0).default(50),
});

type FormValues = z.infer<typeof schema>;

export default function WizardPage() {
  const { register, handleSubmit, watch } = useForm<FormValues>({
    resolver: zodResolver(schema) as Resolver<FormValues>,
    defaultValues: load<FormValues>("agricarbon-demo-form", {
      // 1. Date de bază despre organizație/firma
      name: "Fermă demo",
      location: "România",
      activityDomain: "Agricultură",
      cultivatedAreaHa: 100,
      cropTypes: "Grâu, porumb, floarea-soarelui",
      animalCount: 0,
      infrastructure: "Ferme, silozuri, utilaje agricole",
      
      // 2. Consum de energie
      electricityKWh: 50000,
      renewableSharePct: 0,
      dieselL: 12000,
      gasolineL: 0,
      
      // 3. Utilizarea inputurilor agricole
      fertilizerN_Kg: 15000,
      fertilizerN_Type: "Uree",
      fertilizerP2O5_Kg: 5000,
      fertilizerP_Type: "MAP",
      fertilizerK2O_Kg: 3000,
      fertilizerK_Type: "KCl",
      pesticideType: "Erbicid",
      pesticideDosePerHa: 2,
      pesticideApplicationsPerSeason: 2,
      seedType: "Grâu",
      importSharePct: 20,
      
      // 4. Managementul terenului și solului
      soilType: "Cernoziom",
      previousUse: "Monocultură",
      irrigationM3: 10000,
      drainage: false,
      tillage: "plough",
      agroforestry: false,
      coverCropsHa: 0,
      erosionDegradationNotes: "Eroziune ușoară",
      soilFertilityNotes: "Analize recente: pH 6.5",
      
      // 5. Transporte și lanț de aprovizionare
      internalTransportDistances: 50,
      internalTransportVehicleType: "Tractor",
      internalTransportFrequency: "Zilnic",
      
      // 6. Emisii directe și indirecte
      onSiteEngines: "Motoare utilaje agricole",
      importedElectricity: "Electricitate din rețea",
      
      // 7. Factori de emisie
      pricePerTonneEUR: 30,
      
      // 8. Date despre producție / output
      productionTonnage: 1000,
      productionVolume: 500,
      productionCalendar: "Anual",
      productionSeasons: "Primăvară, toamnă",
      
      // 9. Date financiare relevante
      energyCosts: 10000,
      fuelCosts: 15000,
      fertilizerCosts: 8000,
      sellingPrices: 200,
      margins: 50,
      
      // 10. Alte date auxiliare
      irrigationCalendar: "Iunie-August",
      localClimate: "Temperat continental",
      workingHours: 2000,
      
      // Scenariu proiect
      project_reductionN_pct: 20,
      project_greenEnergy_pct: 10,
      project_tillage: "no_till",
      project_coverCropsHa: 50,
    }),
  });

  // Persist form values
  const values = watch();
  useEffect(() => {
    save("agricarbon-demo-form", values);
  }, [values]);

  const [result, setResult] = useState<null | ReturnType<typeof compareScenarios>>(null);
  const [factors, setFactors] = useState(defaultFactors);

  const onSubmit = (v: FormValues) => {
    const baseline: Scenario = {
      // 1. Date de bază despre organizație/firma
      org: {
        name: v.name,
        location: v.location,
        activityDomain: v.activityDomain,
        cultivatedAreaHa: v.cultivatedAreaHa,
        cropTypes: v.cropTypes,
        animalCount: v.animalCount,
        infrastructure: v.infrastructure,
      },
      // 2. Consum de energie (electricitate, combustibili)
      energy: {
        electricityKWh: v.electricityKWh,
        renewableSharePct: v.renewableSharePct,
        fuels: [
          { type: "diesel", amount: v.dieselL, unit: "L" },
          { type: "gasoline", amount: v.gasolineL, unit: "L" },
        ],
      },
      // 3. Utilizarea inputurilor agricole
      agri: {
        fertilizerN_Kg: v.fertilizerN_Kg,
        fertilizerN_Type: v.fertilizerN_Type,
        fertilizerP2O5_Kg: v.fertilizerP2O5_Kg,
        fertilizerP_Type: v.fertilizerP_Type,
        fertilizerK2O_Kg: v.fertilizerK2O_Kg,
        fertilizerK_Type: v.fertilizerK_Type,
        pesticideType: v.pesticideType,
        pesticideDosePerHa: v.pesticideDosePerHa,
        pesticideApplicationsPerSeason: v.pesticideApplicationsPerSeason,
        seedType: v.seedType,
        importSharePct: v.importSharePct,
      },
      // 4. Managementul terenului și solului
      land: {
        soilType: v.soilType,
        previousUse: v.previousUse,
        irrigationM3: v.irrigationM3,
        drainage: v.drainage,
        tillage: v.tillage as Tillage,
        agroforestry: v.agroforestry,
        coverCropsHa: v.coverCropsHa,
        erosionDegradationNotes: v.erosionDegradationNotes,
        soilFertilityNotes: v.soilFertilityNotes,
      },
      // 5. Transporte și lanț de aprovizionare
      transport: {
        internalTransport: {
          distances: v.internalTransportDistances,
          vehicleType: v.internalTransportVehicleType,
          frequency: v.internalTransportFrequency,
        },
        inputTransport: {
          fuelTransport: "Transport combustibili",
          seedTransport: "Transport semințe",
          chemicalInputsTransport: "Transport inputuri chimice",
        },
        exportCollection: {
          productionExport: "Export producție",
        },
        storageProcessing: {
          storage: "Depozitare",
          processing: "Procesare",
          packaging: "Ambalare",
          equipment: "Utilaje",
          energyConsumed: 1000,
        },
      },
      // 6. Emisii directe și indirecte
      emissions: {
        directEmissions: {
          onSiteEngines: v.onSiteEngines,
        },
        indirectEmissions: {
          importedElectricity: v.importedElectricity,
          heating: "Încălzire",
        },
        fertilizerPesticideEmissions: {
          fertilizerEmissions: "Emisii din fertilizanți",
          pesticideEmissions: "Emisii din pesticide",
          lcaModels: "Modele LCA",
        },
      },
      // 7. Factori de emisie (emission factors)
      factors,
      // 8. Date despre producție / output
      production: {
        quantities: {
          tonnage: v.productionTonnage,
          volume: v.productionVolume,
        },
        productionCalendar: {
          annual: v.productionCalendar,
          seasons: v.productionSeasons,
        },
        productionType: {
          green: "Verdele",
          processing: "Procesare",
          rawMaterial: "Materie primă",
        },
        finishingDistribution: {
          finishing: "Finisare",
          packaging: "Ambalaj",
          distribution: "Distribuție",
        },
      },
      // 9. Date financiare relevante
      financial: {
        inputCosts: {
          energyCosts: v.energyCosts,
          fuelCosts: v.fuelCosts,
          fertilizerCosts: v.fertilizerCosts,
        },
        salesPrices: {
          sellingPrices: v.sellingPrices,
          margins: v.margins,
        },
        transitionCosts: {
          technologyInvestments: 5000,
          greenEquipment: 10000,
          modernization: 15000,
        },
      },
      // 10. Alte date auxiliare
      auxiliary: {
        irrigationClimate: {
          irrigationCalendar: v.irrigationCalendar,
          localClimate: v.localClimate,
        },
        wasteManagement: {
          agriculturalWaste: "Management deșeuri agricole",
          residues: "Management reziduuri",
        },
        personnelData: {
          workingHours: v.workingHours,
          personalTransport: "Transport personal",
        },
      },
      pricePerTonneEUR: v.pricePerTonneEUR,
    };

    const project: Scenario = {
      ...baseline,
      // Modificări pentru scenariul proiect
      energy: {
        ...baseline.energy,
        renewableSharePct: Math.min(100, v.renewableSharePct + v.project_greenEnergy_pct),
        fuels: [
          { type: "diesel", amount: v.dieselL * (v.project_tillage === "no_till" ? 0.7 : 1), unit: "L" },
          { type: "gasoline", amount: v.gasolineL, unit: "L" },
        ],
      },
      agri: {
        ...baseline.agri,
        fertilizerN_Kg: v.fertilizerN_Kg * (1 - v.project_reductionN_pct / 100),
      },
      land: {
        ...baseline.land,
        tillage: v.project_tillage as Tillage,
        coverCropsHa: v.project_coverCropsHa,
      },
    };

    setResult(compareScenarios(baseline, project));
  };

  const r = result;
  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({ contentRef: printRef });

  return (
    <div className="mx-auto max-w-5xl p-6">
      <h2 className="text-2xl font-semibold text-emerald-800">Calculator emisii – demo</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 card border border-color rounded-xl p-5 shadow">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium">Denumire</label>
          <input className="mt-1 w-full rounded border p-2" {...register("name")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Locația</label>
          <input className="mt-1 w-full rounded border p-2" {...register("location")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Domeniu de activitate</label>
          <input className="mt-1 w-full rounded border p-2" {...register("activityDomain")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Suprafață cultivată (ha)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("cultivatedAreaHa")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Tipuri de culturi</label>
          <input className="mt-1 w-full rounded border p-2" {...register("cropTypes")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Număr de animale (opțional)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("animalCount")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Infrastructură</label>
          <input className="mt-1 w-full rounded border p-2" {...register("infrastructure")} />
        </div>

        <div className="md:col-span-2 mt-4 font-semibold">Energie</div>
        <div>
          <label className="block text-sm font-medium">Electricitate (kWh/an)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("electricityKWh")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Energie verde (%)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("renewableSharePct")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Motorină (L/an)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("dieselL")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Benzină (L/an)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("gasolineL")} />
        </div>

        <div className="md:col-span-2 mt-4 font-semibold">3. Utilizarea inputurilor agricole</div>
        <div>
          <label className="block text-sm font-medium">Îngrășăminte N (kg/an)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("fertilizerN_Kg")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Tip îngrășământ N</label>
          <input className="mt-1 w-full rounded border p-2" {...register("fertilizerN_Type")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Fosfați P2O5 (kg/an)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("fertilizerP2O5_Kg")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Tip fosfați</label>
          <input className="mt-1 w-full rounded border p-2" {...register("fertilizerP_Type")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Potasiu K2O (kg/an)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("fertilizerK2O_Kg")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Tip potasiu</label>
          <input className="mt-1 w-full rounded border p-2" {...register("fertilizerK_Type")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Pesticide: tip</label>
          <input className="mt-1 w-full rounded border p-2" {...register("pesticideType")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Pesticide: doză/ha (kg sau L)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("pesticideDosePerHa")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Pesticide: frecvență (aplicări/sezon)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("pesticideApplicationsPerSeason")} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium">Semănături: semințe/material săditor (tip)</label>
          <input className="mt-1 w-full rounded border p-2" {...register("seedType")} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium">Proporție inputuri importate (%)</label>
          <input type="number" className="mt-1 w-full rounded border p-2 max-w-xs" {...register("importSharePct")} />
        </div>

        <div className="md:col-span-2 mt-4 font-semibold">4. Managementul terenului și solului</div>
        <div>
          <label className="block text-sm font-medium">Tipul de sol</label>
          <input className="mt-1 w-full rounded border p-2" {...register("soilType")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Utilizare precedentă</label>
          <input className="mt-1 w-full rounded border p-2" {...register("previousUse")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Irigare (m³/an)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("irrigationM3")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Drenaj</label>
          <input type="checkbox" className="mt-2 ml-2" {...register("drainage")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Agroforestry</label>
          <input type="checkbox" className="mt-2 ml-2" {...register("agroforestry")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Lucrare sol</label>
          <select className="mt-1 w-full rounded border p-2" {...register("tillage")}>
            <option value="plough">Arat</option>
            <option value="min_till">Min-till</option>
            <option value="no_till">No-till</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Acoperire vegetală / culturi intermediare (ha)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("coverCropsHa")} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium">Eroziune / degradare (note)</label>
          <input className="mt-1 w-full rounded border p-2" {...register("erosionDegradationNotes")} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium">Fertilitatea solului (analize/observații)</label>
          <input className="mt-1 w-full rounded border p-2" {...register("soilFertilityNotes")} />
        </div>

        <div className="md:col-span-2 mt-4 font-semibold">Scenariu proiect</div>
        <div>
          <label className="block text-sm font-medium">Reducere N (%)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("project_reductionN_pct")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Creștere energie verde (%)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("project_greenEnergy_pct")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Lucrare sol (proiect)</label>
          <select className="mt-1 w-full rounded border p-2" {...register("project_tillage")}>
            <option value="plough">Arat</option>
            <option value="min_till">Min-till</option>
            <option value="no_till">No-till</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Cover crops proiect (ha)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("project_coverCropsHa")} />
        </div>

        <div className="md:col-span-2 mt-4">
          <label className="block text-sm font-medium">Preț certificat (€/tCO2e)</label>
          <input type="number" className="mt-1 w-full rounded border p-2 max-w-xs" {...register("pricePerTonneEUR")} />
        </div>

        <div className="md:col-span-2 mt-6">
          <button type="submit" className="rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">Calculează</button>
          <Link href="/" className="ml-3 text-emerald-700 hover:underline">Înapoi</Link>
        </div>
        
      </form>

      {r && (
        <div ref={printRef} className="mt-10 space-y-6">
          {/* Amprenta de carbon (Carbon footprint) */}
          <div className="card border border-color rounded-xl p-5 shadow">
            <h2 className="text-xl font-semibold mb-4">Amprenta de carbon (Carbon footprint)</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="rounded border p-4">
                <div className="text-sm text-gray-500">Scope 1 - Emisii directe (tCO2e)</div>
                <div className="text-2xl font-semibold">{r.baseline.scope1.toFixed(2)}</div>
                <div className="text-sm text-emerald-600">→ {r.project.scope1.toFixed(2)}</div>
              </div>
              <div className="rounded border p-4">
                <div className="text-sm text-gray-500">Scope 2 - Electricitate (tCO2e)</div>
                <div className="text-2xl font-semibold">{r.baseline.scope2.toFixed(2)}</div>
                <div className="text-sm text-emerald-600">→ {r.project.scope2.toFixed(2)}</div>
              </div>
              <div className="rounded border p-4">
                <div className="text-sm text-gray-500">Scope 3 - Transport/Import (tCO2e)</div>
                <div className="text-2xl font-semibold">{r.baseline.scope3.toFixed(2)}</div>
                <div className="text-sm text-emerald-600">→ {r.project.scope3.toFixed(2)}</div>
              </div>
              <div className="rounded border p-4">
                <div className="text-sm text-gray-500">Total GHG (tCO2e)</div>
                <div className="text-2xl font-semibold">{r.baseline.total.toFixed(2)}</div>
                <div className="text-sm text-emerald-600">→ {r.project.total.toFixed(2)}</div>
              </div>
            </div>
          </div>

          {/* Identificarea "hotspoturilor" de emisii */}
          <div className="card border border-color rounded-xl p-5 shadow">
            <h2 className="text-xl font-semibold mb-4">Identificarea &quot;hotspoturilor&quot; de emisii</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
              <div className="rounded border p-4">
                <div className="text-sm text-gray-500">Energie (tCO2e)</div>
                <div className="text-lg font-semibold">{r.baseline.hotspots.energy.toFixed(2)}</div>
                <div className="text-sm text-emerald-600">→ {r.project.hotspots.energy.toFixed(2)}</div>
              </div>
              <div className="rounded border p-4">
                <div className="text-sm text-gray-500">Inputuri (tCO2e)</div>
                <div className="text-lg font-semibold">{r.baseline.hotspots.inputs.toFixed(2)}</div>
                <div className="text-sm text-emerald-600">→ {r.project.hotspots.inputs.toFixed(2)}</div>
              </div>
              <div className="rounded border p-4">
                <div className="text-sm text-gray-500">Transport (tCO2e)</div>
                <div className="text-lg font-semibold">{r.baseline.hotspots.transport.toFixed(2)}</div>
                <div className="text-sm text-emerald-600">→ {r.project.hotspots.transport.toFixed(2)}</div>
              </div>
              <div className="rounded border p-4">
                <div className="text-sm text-gray-500">Irigare (tCO2e)</div>
                <div className="text-lg font-semibold">{r.baseline.hotspots.irrigation.toFixed(2)}</div>
                <div className="text-sm text-emerald-600">→ {r.project.hotspots.irrigation.toFixed(2)}</div>
              </div>
              <div className="rounded border p-4">
                <div className="text-sm text-gray-500">Sechestrare sol (tCO2e)</div>
                <div className="text-lg font-semibold text-emerald-600">{r.baseline.hotspots.soil.toFixed(2)}</div>
                <div className="text-sm text-emerald-600">→ {r.project.hotspots.soil.toFixed(2)}</div>
              </div>
            </div>
          </div>

          {/* Rezultate financiare */}
          <div className="card border border-color rounded-xl p-5 shadow">
            <h2 className="text-xl font-semibold mb-4">Rezultate financiare</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded border p-4">
                <div className="text-sm text-gray-500">Reducere emisii (tCO2e)</div>
                <div className="text-2xl font-semibold text-emerald-700">{r.delta.toFixed(2)}</div>
              </div>
              <div className="rounded border p-4">
                <div className="text-sm text-gray-500">Certificate de carbon</div>
                <div className="text-2xl font-semibold">{r.certificates.toFixed(2)}</div>
              </div>
              <div className="rounded border p-4">
                <div className="text-sm text-gray-500">Venit estimat (€)</div>
                <div className="text-2xl font-semibold">{r.revenueEUR.toFixed(0)}</div>
              </div>
            </div>
          </div>

          {/* Graficul hotspoturilor */}
          <div className="card border border-color rounded-xl p-5 shadow">
            <h3 className="text-lg font-semibold mb-4">Hotspots pe categorii</h3>
            <BarChart
              labels={["Energie","Inputuri","Transport","Irigare","Sechestrare sol"]}
              baseline={[
                r.baseline.hotspots.energy,
                r.baseline.hotspots.inputs,
                r.baseline.hotspots.transport,
                r.baseline.hotspots.irrigation,
                Math.abs(r.baseline.hotspots.soil),
              ]}
              project={[
                r.project.hotspots.energy,
                r.project.hotspots.inputs,
                r.project.hotspots.transport,
                r.project.hotspots.irrigation,
                Math.abs(r.project.hotspots.soil),
              ]}
            />
          </div>

          <div className="flex justify-end">
            <button onClick={() => handlePrint()} className="rounded border px-4 py-2 text-sm hover:bg-gray-50">Export PDF</button>
          </div>
        </div>
      )}

      <div className="mt-12">
        <h3 className="text-lg font-semibold mb-2">Factori de emisie (editabili)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm">Electricitate (kgCO2e/kWh)</label>
            <input type="number" className="mt-1 w-full rounded border p-2" value={factors.electricity_kgCO2e_per_kWh}
              onChange={(e)=>setFactors({...factors, electricity_kgCO2e_per_kWh: Number(e.target.value)})} />
          </div>
          <div>
            <label className="block text-sm">Motorină (kgCO2e/L)</label>
            <input type="number" className="mt-1 w-full rounded border p-2" value={factors.fuel_kgCO2e_per_L.diesel}
              onChange={(e)=>setFactors({...factors, fuel_kgCO2e_per_L:{...factors.fuel_kgCO2e_per_L, diesel: Number(e.target.value)}})} />
          </div>
          <div>
            <label className="block text-sm">N2O per kg N (kgCO2e/kg)</label>
            <input type="number" className="mt-1 w-full rounded border p-2" value={factors.n2o_kgCO2e_per_kgN}
              onChange={(e)=>setFactors({...factors, n2o_kgCO2e_per_kgN: Number(e.target.value)})} />
          </div>
        </div>
      </div>
    </div>
  );
}


