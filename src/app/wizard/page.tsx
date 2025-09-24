"use client";
import { useForm, type Resolver } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { defaultFactors, extendedFactors, compareScenarios, type Scenario, type Tillage } from "@/lib/calc";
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
  inputTransportFuel: z.string().default("Transport combustibili"), // Transporturile de inputuri - combustibili
  inputTransportSeeds: z.string().default("Transport semințe"), // Transporturile de inputuri - semințe
  inputTransportChemicals: z.string().default("Transport inputuri chimice"), // Transporturile de inputuri - chimice
  exportCollectionProduction: z.string().default("Export/colectare producție"), // Exporturile/colectările producției
  storageProcessingStorage: z.string().default("Depozitare"), // Depozitare
  storageProcessingProcessing: z.string().default("Procesare"), // Procesare
  storageProcessingPackaging: z.string().default("Ambalare"), // Ambalare
  storageProcessingEquipment: z.string().default("Utilaje"), // Utilaje
  storageProcessingEnergyConsumed: z.coerce.number().min(0).default(1000), // Energie consumată
  
  // 6. Emisii directe și indirecte
  onSiteEngines: z.string().default("Motoare utilaje agricole"), // Emisii directe la fața locului
  onSiteGenerators: z.string().default("Generatoare"), // Generatoare
  onSiteEquipment: z.string().default("Echipamente"), // Echipamente
  importedElectricity: z.string().default("Electricitate importată"), // Emisii indirecte prin electricitate importată
  heating: z.string().default("Încălzire"), // Încălzire
  fertilizerEmissions: z.string().default("Emisii din fertilizanți"), // Emisii din fertilizanți
  pesticideEmissions: z.string().default("Emisii din pesticide"), // Emisii din pesticide
  lcaModels: z.string().default("Modele LCA"), // Modele LCA și emisie globale
  
  // 7. Factori de emisie (emission factors)
  emissionFactorsLocalized: z.string().default("Factori românești/UE"), // Factori localizați
  emissionFactorsGeneric: z.string().default("IPCC, baze de date EU"), // Factori generici recunoscuți
  fuelEmissionFactors: z.string().default("Factori combustibili"), // Factori pentru combustibili
  energyEmissionFactors: z.string().default("Factori energie"), // Factori pentru energie
  inputEmissionFactors: z.string().default("Factori inputuri"), // Factori pentru inputuri
  pricePerTonneEUR: z.coerce.number().min(0).default(30), // Preț per tonă CO2
  
  // 8. Date despre producție / output
  productionTonnage: z.coerce.number().min(0).default(1000), // Cantități produse (tonaje)
  productionVolume: z.coerce.number().min(0).default(500), // volume
  productionCalendar: z.string().default("Anual"), // Calendarul producției
  productionSeasons: z.string().default("Primăvară, toamnă"), // sezoane
  productionTypeGreen: z.string().default("Verdele"), // Tipul de producție - verdele
  productionTypeProcessing: z.string().default("Procesare"), // Tipul de producție - procesare
  productionTypeRawMaterial: z.string().default("Materie primă"), // Tipul de producție - materie primă
  finishingPackaging: z.string().default("Finisare/ambalaj"), // Finisare/ambalaj
  distribution: z.string().default("Distribuție"), // Distribuție
  
  // 9. Date financiare relevante
  energyCosts: z.coerce.number().min(0).default(10000), // Costuri legate de energie
  fuelCosts: z.coerce.number().min(0).default(15000), // combustibili
  fertilizerCosts: z.coerce.number().min(0).default(8000), // fertilizanți
  sellingPrices: z.coerce.number().min(0).default(200), // Prețuri de vânzare
  margins: z.coerce.number().min(0).default(50), // marje
  transitionCostsTechnology: z.coerce.number().min(0).default(5000), // Costuri tranziție - tehnologii
  transitionCostsGreenEquipment: z.coerce.number().min(0).default(10000), // Costuri tranziție - echipamente verzi
  transitionCostsModernization: z.coerce.number().min(0).default(15000), // Costuri tranziție - modernizare
  
  // 10. Alte date auxiliare
  irrigationCalendar: z.string().default("Iunie-August"), // Calendar/regimul de irigare
  localClimate: z.string().default("Temperat continental"), // climă locală
  temperatureData: z.string().default("Temperaturi medii"), // Temperaturi
  precipitationData: z.string().default("Precipitații medii"), // Precipitații
  agriculturalWasteManagement: z.string().default("Management deșeuri agricole"), // Managementul deșeurilor agricole
  residueManagement: z.string().default("Management reziduuri"), // Managementul reziduurilor
  workingHours: z.coerce.number().min(0).default(2000), // ore de muncă
  personalTransport: z.string().default("Transport personal"), // Transport personal
  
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
      inputTransportFuel: "Transport combustibili",
      inputTransportSeeds: "Transport semințe",
      inputTransportChemicals: "Transport inputuri chimice",
      exportCollectionProduction: "Export/colectare producție",
      storageProcessingStorage: "Depozitare",
      storageProcessingProcessing: "Procesare",
      storageProcessingPackaging: "Ambalare",
      storageProcessingEquipment: "Utilaje",
      storageProcessingEnergyConsumed: 1000,
      
      // 6. Emisii directe și indirecte
      onSiteEngines: "Motoare utilaje agricole",
      onSiteGenerators: "Generatoare",
      onSiteEquipment: "Echipamente",
      importedElectricity: "Electricitate importată",
      heating: "Încălzire",
      fertilizerEmissions: "Emisii din fertilizanți",
      pesticideEmissions: "Emisii din pesticide",
      lcaModels: "Modele LCA",
      
      // 7. Factori de emisie
      emissionFactorsLocalized: "Factori românești/UE",
      emissionFactorsGeneric: "IPCC, baze de date EU",
      fuelEmissionFactors: "Factori combustibili",
      energyEmissionFactors: "Factori energie",
      inputEmissionFactors: "Factori inputuri",
      pricePerTonneEUR: 30,
      
      // 8. Date despre producție / output
      productionTonnage: 1000,
      productionVolume: 500,
      productionCalendar: "Anual",
      productionSeasons: "Primăvară, toamnă",
      productionTypeGreen: "Verdele",
      productionTypeProcessing: "Procesare",
      productionTypeRawMaterial: "Materie primă",
      finishingPackaging: "Finisare/ambalaj",
      distribution: "Distribuție",
      
      // 9. Date financiare relevante
      energyCosts: 10000,
      fuelCosts: 15000,
      fertilizerCosts: 8000,
      sellingPrices: 200,
      margins: 50,
      transitionCostsTechnology: 5000,
      transitionCostsGreenEquipment: 10000,
      transitionCostsModernization: 15000,
      
      // 10. Alte date auxiliare
      irrigationCalendar: "Iunie-August",
      localClimate: "Temperat continental",
      temperatureData: "Temperaturi medii",
      precipitationData: "Precipitații medii",
      agriculturalWasteManagement: "Management deșeuri agricole",
      residueManagement: "Management reziduuri",
      workingHours: 2000,
      personalTransport: "Transport personal",
      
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
  const [factors, setFactors] = useState(extendedFactors);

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
          fuelTransport: v.inputTransportFuel,
          seedTransport: v.inputTransportSeeds,
          chemicalInputsTransport: v.inputTransportChemicals,
        },
        exportCollection: {
          productionExport: v.exportCollectionProduction,
        },
        storageProcessing: {
          storage: v.storageProcessingStorage,
          processing: v.storageProcessingProcessing,
          packaging: v.storageProcessingPackaging,
          equipment: v.storageProcessingEquipment,
          energyConsumed: v.storageProcessingEnergyConsumed,
        },
      },
      // 6. Emisii directe și indirecte
      emissions: {
        directEmissions: {
          onSiteEngines: v.onSiteEngines,
          onSiteGenerators: v.onSiteGenerators,
          onSiteEquipment: v.onSiteEquipment,
        },
        indirectEmissions: {
          importedElectricity: v.importedElectricity,
          heating: v.heating,
        },
        fertilizerPesticideEmissions: {
          fertilizerEmissions: v.fertilizerEmissions,
          pesticideEmissions: v.pesticideEmissions,
          lcaModels: v.lcaModels,
        },
      },
      // 7. Factori de emisie (emission factors)
      factors,
      emissionFactors: {
        localized: v.emissionFactorsLocalized,
        generic: v.emissionFactorsGeneric,
        fuelFactors: v.fuelEmissionFactors,
        energyFactors: v.energyEmissionFactors,
        inputFactors: v.inputEmissionFactors,
      },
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
          green: v.productionTypeGreen,
          processing: v.productionTypeProcessing,
          rawMaterial: v.productionTypeRawMaterial,
        },
        finishingDistribution: {
          finishing: v.finishingPackaging,
          packaging: v.finishingPackaging,
          distribution: v.distribution,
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
          technologyInvestments: v.transitionCostsTechnology,
          greenEquipment: v.transitionCostsGreenEquipment,
          modernization: v.transitionCostsModernization,
        },
      },
      // 10. Alte date auxiliare
      auxiliary: {
        irrigationClimate: {
          irrigationCalendar: v.irrigationCalendar,
          localClimate: v.localClimate,
          temperatureData: v.temperatureData,
          precipitationData: v.precipitationData,
        },
        wasteManagement: {
          agriculturalWaste: v.agriculturalWasteManagement,
          residues: v.residueManagement,
        },
        personnelData: {
          workingHours: v.workingHours,
          personalTransport: v.personalTransport,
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

        <div className="md:col-span-2 mt-4 font-semibold">5. Transporte și lanț de aprovizionare</div>
        <div>
          <label className="block text-sm font-medium">Transporturi interne: distanțe (km)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("internalTransportDistances")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Tip de vehicule</label>
          <input className="mt-1 w-full rounded border p-2" {...register("internalTransportVehicleType")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Frecvență</label>
          <input className="mt-1 w-full rounded border p-2" {...register("internalTransportFrequency")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Transport combustibili</label>
          <input className="mt-1 w-full rounded border p-2" {...register("inputTransportFuel")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Transport semințe</label>
          <input className="mt-1 w-full rounded border p-2" {...register("inputTransportSeeds")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Transport inputuri chimice</label>
          <input className="mt-1 w-full rounded border p-2" {...register("inputTransportChemicals")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Export/colectare producție</label>
          <input className="mt-1 w-full rounded border p-2" {...register("exportCollectionProduction")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Depozitare</label>
          <input className="mt-1 w-full rounded border p-2" {...register("storageProcessingStorage")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Procesare</label>
          <input className="mt-1 w-full rounded border p-2" {...register("storageProcessingProcessing")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Ambalare</label>
          <input className="mt-1 w-full rounded border p-2" {...register("storageProcessingPackaging")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Utilaje</label>
          <input className="mt-1 w-full rounded border p-2" {...register("storageProcessingEquipment")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Energie consumată (kWh)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("storageProcessingEnergyConsumed")} />
        </div>

        <div className="md:col-span-2 mt-4 font-semibold">6. Emisii directe și indirecte</div>
        <div>
          <label className="block text-sm font-medium">Emisii directe: motoare utilaje</label>
          <input className="mt-1 w-full rounded border p-2" {...register("onSiteEngines")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Emisii directe: generatoare</label>
          <input className="mt-1 w-full rounded border p-2" {...register("onSiteGenerators")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Emisii directe: echipamente</label>
          <input className="mt-1 w-full rounded border p-2" {...register("onSiteEquipment")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Emisii indirecte: electricitate importată</label>
          <input className="mt-1 w-full rounded border p-2" {...register("importedElectricity")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Emisii indirecte: încălzire</label>
          <input className="mt-1 w-full rounded border p-2" {...register("heating")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Emisii din fertilizanți</label>
          <input className="mt-1 w-full rounded border p-2" {...register("fertilizerEmissions")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Emisii din pesticide</label>
          <input className="mt-1 w-full rounded border p-2" {...register("pesticideEmissions")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Modele LCA și emisie globale</label>
          <input className="mt-1 w-full rounded border p-2" {...register("lcaModels")} />
        </div>

        <div className="md:col-span-2 mt-4 font-semibold">7. Factori de emisie (emission factors)</div>
        <div>
          <label className="block text-sm font-medium">Factori localizați (românești/UE)</label>
          <input className="mt-1 w-full rounded border p-2" {...register("emissionFactorsLocalized")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Factori generici recunoscuți (IPCC, EU)</label>
          <input className="mt-1 w-full rounded border p-2" {...register("emissionFactorsGeneric")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Factori pentru combustibili</label>
          <input className="mt-1 w-full rounded border p-2" {...register("fuelEmissionFactors")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Factori pentru energie</label>
          <input className="mt-1 w-full rounded border p-2" {...register("energyEmissionFactors")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Factori pentru inputuri</label>
          <input className="mt-1 w-full rounded border p-2" {...register("inputEmissionFactors")} />
        </div>

        <div className="md:col-span-2 mt-4 font-semibold">8. Date despre producție / output</div>
        <div>
          <label className="block text-sm font-medium">Cantități produse: tonaje (t)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("productionTonnage")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Cantități produse: volume (m³)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("productionVolume")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Calendarul producției</label>
          <input className="mt-1 w-full rounded border p-2" {...register("productionCalendar")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Sezoane</label>
          <input className="mt-1 w-full rounded border p-2" {...register("productionSeasons")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Tip producție: verdele</label>
          <input className="mt-1 w-full rounded border p-2" {...register("productionTypeGreen")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Tip producție: procesare</label>
          <input className="mt-1 w-full rounded border p-2" {...register("productionTypeProcessing")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Tip producție: materie primă</label>
          <input className="mt-1 w-full rounded border p-2" {...register("productionTypeRawMaterial")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Finisare/ambalaj</label>
          <input className="mt-1 w-full rounded border p-2" {...register("finishingPackaging")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Distribuție</label>
          <input className="mt-1 w-full rounded border p-2" {...register("distribution")} />
        </div>

        <div className="md:col-span-2 mt-4 font-semibold">9. Date financiare relevante</div>
        <div>
          <label className="block text-sm font-medium">Costuri energie (€)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("energyCosts")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Costuri combustibili (€)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("fuelCosts")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Costuri fertilizanți (€)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("fertilizerCosts")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Prețuri de vânzare (€/t)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("sellingPrices")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Marje (€/t)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("margins")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Costuri tranziție: tehnologii (€)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("transitionCostsTechnology")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Costuri tranziție: echipamente verzi (€)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("transitionCostsGreenEquipment")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Costuri tranziție: modernizare (€)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("transitionCostsModernization")} />
        </div>

        <div className="md:col-span-2 mt-4 font-semibold">10. Alte date auxiliare</div>
        <div>
          <label className="block text-sm font-medium">Calendar/regimul de irigare</label>
          <input className="mt-1 w-full rounded border p-2" {...register("irrigationCalendar")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Climă locală</label>
          <input className="mt-1 w-full rounded border p-2" {...register("localClimate")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Temperaturi</label>
          <input className="mt-1 w-full rounded border p-2" {...register("temperatureData")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Precipitații</label>
          <input className="mt-1 w-full rounded border p-2" {...register("precipitationData")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Management deșeuri agricole</label>
          <input className="mt-1 w-full rounded border p-2" {...register("agriculturalWasteManagement")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Management reziduuri</label>
          <input className="mt-1 w-full rounded border p-2" {...register("residueManagement")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Ore de muncă (anual)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("workingHours")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Transport personal</label>
          <input className="mt-1 w-full rounded border p-2" {...register("personalTransport")} />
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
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
                <div className="text-sm text-gray-500">Procesare (tCO2e)</div>
                <div className="text-lg font-semibold">{r.baseline.hotspots.processing.toFixed(2)}</div>
                <div className="text-sm text-emerald-600">→ {r.project.hotspots.processing.toFixed(2)}</div>
              </div>
              <div className="rounded border p-4">
                <div className="text-sm text-gray-500">Deșeuri (tCO2e)</div>
                <div className="text-lg font-semibold">{r.baseline.hotspots.waste.toFixed(2)}</div>
                <div className="text-sm text-emerald-600">→ {r.project.hotspots.waste.toFixed(2)}</div>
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
              labels={["Energie","Inputuri","Transport","Irigare","Procesare","Deșeuri","Sechestrare sol"]}
              baseline={[
                r.baseline.hotspots.energy,
                r.baseline.hotspots.inputs,
                r.baseline.hotspots.transport,
                r.baseline.hotspots.irrigation,
                r.baseline.hotspots.processing,
                r.baseline.hotspots.waste,
                Math.abs(r.baseline.hotspots.soil),
              ]}
              project={[
                r.project.hotspots.energy,
                r.project.hotspots.inputs,
                r.project.hotspots.transport,
                r.project.hotspots.irrigation,
                r.project.hotspots.processing,
                r.project.hotspots.waste,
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
          <div>
            <label className="block text-sm">Transport (kgCO2e/km)</label>
            <input type="number" className="mt-1 w-full rounded border p-2" value={factors.transport_kgCO2e_per_km || 0.15}
              onChange={(e)=>setFactors({...factors, transport_kgCO2e_per_km: Number(e.target.value)})} />
          </div>
          <div>
            <label className="block text-sm">Pesticide (kgCO2e/kg)</label>
            <input type="number" className="mt-1 w-full rounded border p-2" value={factors.pesticide_kgCO2e_per_kg || 0.5}
              onChange={(e)=>setFactors({...factors, pesticide_kgCO2e_per_kg: Number(e.target.value)})} />
          </div>
          <div>
            <label className="block text-sm">Semințe (kgCO2e/kg)</label>
            <input type="number" className="mt-1 w-full rounded border p-2" value={factors.seed_kgCO2e_per_kg || 0.1}
              onChange={(e)=>setFactors({...factors, seed_kgCO2e_per_kg: Number(e.target.value)})} />
          </div>
        </div>
      </div>
    </div>
  );
}


