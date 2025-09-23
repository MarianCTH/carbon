"use client";
import { useForm, type Resolver, FormProvider } from "react-hook-form";
import ParcelList from "./ParcelList";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { defaultFactors, compareScenarios, type Scenario, type Tillage, type Parcel } from "@/lib/calc";
import { BarChart } from "@/components/BarChart";
import { useEffect, useRef, useState } from "react";
import { load, save } from "@/lib/storage";
import { useReactToPrint } from "react-to-print";

const parcelSchema = z.object({
  name: z.string().min(1, 'Nume parcelă obligatoriu'),
  areaHa: z.coerce.number().min(0),
  tillage: z.enum(["plough","min_till","no_till"]).default("plough"),
  fertilizerN_Kg: z.coerce.number().min(0).default(0),
  fertilizerP2O5_Kg: z.coerce.number().min(0).optional(),
  fertilizerK2O_Kg: z.coerce.number().min(0).optional(),
  pesticidesKg: z.coerce.number().min(0).optional(),
  coverCropsHa: z.coerce.number().min(0).default(0),
  irrigationM3: z.coerce.number().min(0).optional(),
  soilType: z.string().optional(),
  previousUse: z.string().optional(),
  importSharePct: z.coerce.number().min(0).max(100).optional(),
});

const schema = z.object({
  name: z.string().min(2),
  country: z.string().default("RO"),
  areaHa: z.coerce.number().min(0),
  electricityKWh: z.coerce.number().min(0),
  renewableSharePct: z.coerce.number().min(0).max(100).default(0),
  dieselL: z.coerce.number().min(0),
  gasolineL: z.coerce.number().min(0).default(0),
  fertilizerN_Kg: z.coerce.number().min(0),
  tillage: z.enum(["plough","min_till","no_till"]).default("plough"),
  coverCropsHa: z.coerce.number().min(0).default(0),
  pricePerTonneEUR: z.coerce.number().min(0).default(30),
  project_reductionN_pct: z.coerce.number().min(0).max(100).default(20),
  project_greenEnergy_pct: z.coerce.number().min(0).max(100).default(10),
  project_tillage: z.enum(["plough","min_till","no_till"]).default("no_till"),
  project_coverCropsHa: z.coerce.number().min(0).default(0),
  parcels: z.array(parcelSchema).default([]),
});

type FormValues = z.infer<typeof schema>;

export default function WizardPage() {
  const { register, handleSubmit, watch } = useForm<FormValues>({
    resolver: zodResolver(schema) as Resolver<FormValues>,
    defaultValues: load<FormValues>("econos-demo-form", {
      name: "Fermă demo",
      country: "RO",
      areaHa: 100,
      electricityKWh: 50000,
      renewableSharePct: 0,
      dieselL: 12000,
      gasolineL: 0,
      fertilizerN_Kg: 15000,
      tillage: "plough",
      coverCropsHa: 0,
      pricePerTonneEUR: 30,
      project_reductionN_pct: 20,
      project_greenEnergy_pct: 10,
      project_tillage: "no_till",
      project_coverCropsHa: 50,
      parcels: [
        { name: "Parcela 1", areaHa: 50, tillage: "plough", fertilizerN_Kg: 8000, coverCropsHa: 0 },
        { name: "Parcela 2", areaHa: 50, tillage: "plough", fertilizerN_Kg: 7000, coverCropsHa: 0 },
      ],
    }),
  });

  // Persist form values
  const values = watch();
  useEffect(() => {
    save("econos-demo-form", values);
  }, [values]);

  const methods = useForm<FormValues>({ resolver: zodResolver(schema) as Resolver<FormValues> });

  const [result, setResult] = useState<null | ReturnType<typeof compareScenarios>>(null);
  const [factors, setFactors] = useState(defaultFactors);

  const onSubmit = (v: FormValues) => {
    const baseline: Scenario = {
      org: { name: v.name, country: v.country, areaHa: v.areaHa },
      energy: {
        electricityKWh: v.electricityKWh,
        renewableSharePct: v.renewableSharePct,
        fuels: [
          { type: "diesel", amount: v.dieselL, unit: "L" },
          { type: "gasoline", amount: v.gasolineL, unit: "L" },
        ],
      },
      agri: { fertilizerN_Kg: v.fertilizerN_Kg },
      land: { tillage: v.tillage as Tillage, coverCropsHa: v.coverCropsHa },
      parcels: v.parcels as Parcel[],
      factors,
      pricePerTonneEUR: v.pricePerTonneEUR,
    };

    // Build project parcels by applying reductions uniformly
    const totalArea = (v.parcels?.reduce((s,p)=>s + (p.areaHa||0), 0)) || 0;
    const reducedParcels: Parcel[] = (v.parcels || []).map(p => ({
      ...p,
      tillage: v.project_tillage as Tillage,
      fertilizerN_Kg: p.fertilizerN_Kg * (1 - v.project_reductionN_pct / 100),
    }));
    if (totalArea > 0) {
      // Distribute target cover crops ha proportionally by area
      reducedParcels.forEach(p => {
        p.coverCropsHa = (v.project_coverCropsHa * (p.areaHa / totalArea));
      });
    }

    const project: Scenario = {
      org: baseline.org,
      energy: {
        electricityKWh: v.electricityKWh,
        renewableSharePct: Math.min(100, v.renewableSharePct + v.project_greenEnergy_pct),
        fuels: [
          // assume 30% diesel reduction when switching to no-till
          { type: "diesel", amount: v.dieselL * (v.project_tillage === "no_till" ? 0.7 : 1), unit: "L" },
          { type: "gasoline", amount: v.gasolineL, unit: "L" },
        ],
      },
      agri: { fertilizerN_Kg: v.fertilizerN_Kg * (1 - v.project_reductionN_pct / 100) },
      land: { tillage: v.project_tillage as Tillage, coverCropsHa: v.project_coverCropsHa },
      parcels: reducedParcels,
      factors,
      pricePerTonneEUR: v.pricePerTonneEUR,
    };

    setResult(compareScenarios(baseline, project));
  };

  const r = result;
  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({ contentRef: printRef });

  return (
    <div className="mx-auto max-w-5xl p-6">
      <h2 className="text-2xl font-semibold text-emerald-800">Calculator emisii – demo</h2>

      <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 card border border-color rounded-xl p-5 shadow">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium">Denumire</label>
          <input className="mt-1 w-full rounded border p-2" {...register("name")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Țara</label>
          <input className="mt-1 w-full rounded border p-2" {...register("country")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Suprafață (ha)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("areaHa")} />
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

        <div className="md:col-span-2 mt-4 font-semibold">Inputuri</div>
        <div>
          <label className="block text-sm font-medium">Îngrășăminte N (kg/an)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("fertilizerN_Kg")} />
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
          <label className="block text-sm font-medium">Cover crops (ha)</label>
          <input type="number" className="mt-1 w-full rounded border p-2" {...register("coverCropsHa")} />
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
        <div className="md:col-span-2">
          <ParcelList />
        </div>
      </form>
      </FormProvider>

      {r && (
        <div ref={printRef} className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 card border border-color rounded-xl p-5 shadow">
          <div className="rounded border p-4">
            <div className="text-sm text-gray-500">Emisii baseline (tCO2e)</div>
            <div className="text-2xl font-semibold">{r.baseline.total.toFixed(2)}</div>
          </div>
          <div className="rounded border p-4">
            <div className="text-sm text-gray-500">Emisii proiect (tCO2e)</div>
            <div className="text-2xl font-semibold">{r.project.total.toFixed(2)}</div>
          </div>
          <div className="rounded border p-4">
            <div className="text-sm text-gray-500">Reducere (tCO2e)</div>
            <div className="text-2xl font-semibold text-emerald-700">{r.delta.toFixed(2)}</div>
          </div>
          <div className="rounded border p-4 md:col-span-3">
            <div className="text-sm text-gray-500">Venit estimat (€)</div>
            <div className="text-2xl font-semibold">{r.revenueEUR.toFixed(0)}</div>
          </div>

          <div className="md:col-span-3 space-y-6">
            <h3 className="text-lg font-semibold">Hotspots pe categorii</h3>
            <BarChart
              labels={["Fuels","N2O din N","Sechestrare sol","Electricitate"]}
              baseline={[
                r.baseline.details.fuels ?? 0,
                r.baseline.details.fertilizerN2O ?? 0,
                Math.abs(r.baseline.details.soilSequestration ?? 0),
                r.baseline.details.electricity ?? 0,
              ]}
              project={[
                r.project.details.fuels ?? 0,
                r.project.details.fertilizerN2O ?? 0,
                Math.abs(r.project.details.soilSequestration ?? 0),
                r.project.details.electricity ?? 0,
              ]}
            />
          </div>
          <div className="md:col-span-3 flex justify-end">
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


