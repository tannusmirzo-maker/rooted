"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Camera,
  CircleCheck,
  Crosshair,
  Save,
  Sparkles,
} from "lucide-motion";
import { siteContent } from "@/content/siteContent";
import {
  DIEBACK_LABELS,
  DIEBACK_OPTIONS,
  HEALTH_CLASSES,
  HEALTH_META,
  IRRIGATION_METHOD_LABELS,
  IRRIGATION_METHODS,
  LEAF_CONDITION_LABELS,
  LEAF_CONDITIONS,
  MEASUREMENT_TIPS,
  PLANTING_METHOD_LABELS,
  PLANTING_METHODS,
  SOIL_CONDITION_LABELS,
  SOIL_CONDITIONS,
  SURVIVAL_STATUSES,
  SURVIVAL_STATUS_META,
  type DiebackLevel,
  type HealthClass,
  type IrrigationMethod,
  type LeafCondition,
  type PlantingMethod,
  type SoilCondition,
  type SurvivalStatus,
} from "@/lib/constants";
import { calculateAgeYears } from "@/lib/format";
import { suggestOverallHealth } from "@/lib/health";
import { HealthBadge, Tip } from "./Badges";
import { DuplicateCheck, type DuplicateVerdict } from "./DuplicateCheck";
import type { PickerKnownPoint } from "./CoordinatePickerMap";

const CoordinatePickerMap = dynamic(() => import("./CoordinatePickerMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 w-full items-center justify-center rounded-xl border border-sand-dark bg-mint/40 text-sm text-muted">
      Loading map picker…
    </div>
  ),
});

export interface FormSpeciesOption {
  id: number;
  code: string;
  scientificName: string;
  commonName: string;
}

export interface TreeFormInitialValues {
  recordedAt: string;
  speciesId: number;
  survivalStatus: SurvivalStatus;
  plantedAt: string;
  ageYears: number;
  heightM: string;
  latitude: number;
  longitude: number;
  parkZone: string;
  areaDescription: string;
  plantingMethod: PlantingMethod;
  irrigationMethod: IrrigationMethod;
  crownHeightM: string;
  crownWidthM: string;
  trunkCircumferenceCm: string;
  leafCondition: LeafCondition;
  diseaseOrPests: boolean;
  diseaseOrPestsNote: string;
  visibleDamage: boolean;
  visibleDamageNote: string;
  dieback: DiebackLevel;
  soilCondition: SoilCondition;
  waterStress: boolean;
  waterStressNote: string;
  overallHealth: HealthClass;
  notes: string;
}

interface TreePassportFormProps {
  mode: "create" | "update";
  treeCode?: string;
  species: FormSpeciesOption[];
  initialValues?: TreeFormInitialValues;
}

/**
 * Shared mobile-friendly form for registering a new tree OR adding a follow-up update.
 * When adding an update, fields come pre-filled from the previous record so
 * volunteers standing next to a tree only need to change what changed.
 */
export function TreePassportForm({
  mode,
  treeCode,
  species,
  initialValues,
}: TreePassportFormProps) {
  const router = useRouter();
  const todayStr = new Date().toISOString().slice(0, 10);

  const defaultPlanted = initialValues?.plantedAt ?? todayStr;
  const [recordedAt, setRecordedAt] = useState(
    initialValues?.recordedAt ?? todayStr
  );
  const [speciesId, setSpeciesId] = useState<number>(
    initialValues?.speciesId ?? species[0]?.id ?? 0
  );
  const [survivalStatus, setSurvivalStatus] = useState<SurvivalStatus>(
    initialValues?.survivalStatus ?? "alive"
  );
  const [plantedAt, setPlantedAt] = useState(defaultPlanted);
  const [ageYears, setAgeYears] = useState<string>(
    initialValues
      ? String(initialValues.ageYears)
      : String(calculateAgeYears(defaultPlanted, todayStr))
  );
  const [ageEditedManually, setAgeEditedManually] = useState(false);

  const [heightM, setHeightM] = useState(initialValues?.heightM ?? "");
  const [crownHeightM, setCrownHeightM] = useState(
    initialValues?.crownHeightM ?? ""
  );
  const [crownWidthM, setCrownWidthM] = useState(
    initialValues?.crownWidthM ?? ""
  );
  const [trunkCircumferenceCm, setTrunkCircumferenceCm] = useState(
    initialValues?.trunkCircumferenceCm ?? ""
  );

  const [latitude, setLatitude] = useState<number>(
    initialValues?.latitude ?? siteContent.map.center.lat
  );
  const [longitude, setLongitude] = useState<number>(
    initialValues?.longitude ?? siteContent.map.center.lng
  );
  const [parkZone, setParkZone] = useState(initialValues?.parkZone ?? "");
  const [areaDescription, setAreaDescription] = useState(
    initialValues?.areaDescription ?? ""
  );
  const [plantingMethod, setPlantingMethod] = useState<PlantingMethod>(
    initialValues?.plantingMethod ?? "nursery_sapling"
  );
  const [irrigationMethod, setIrrigationMethod] = useState<IrrigationMethod>(
    initialValues?.irrigationMethod ?? "hand_watering"
  );

  // Health checklist
  const [leafCondition, setLeafCondition] = useState<LeafCondition>(
    initialValues?.leafCondition ?? "healthy"
  );
  const [diseaseOrPests, setDiseaseOrPests] = useState(
    initialValues?.diseaseOrPests ?? false
  );
  const [diseaseOrPestsNote, setDiseaseOrPestsNote] = useState(
    initialValues?.diseaseOrPestsNote ?? ""
  );
  const [visibleDamage, setVisibleDamage] = useState(
    initialValues?.visibleDamage ?? false
  );
  const [visibleDamageNote, setVisibleDamageNote] = useState(
    initialValues?.visibleDamageNote ?? ""
  );
  const [dieback, setDieback] = useState<DiebackLevel>(
    initialValues?.dieback ?? "none"
  );
  const [soilCondition, setSoilCondition] = useState<SoilCondition>(
    initialValues?.soilCondition ?? "healthy_moist"
  );
  const [waterStress, setWaterStress] = useState(
    initialValues?.waterStress ?? false
  );
  const [waterStressNote, setWaterStressNote] = useState(
    initialValues?.waterStressNote ?? ""
  );

  // Live suggested health class based on checklist
  const suggestion = useMemo(
    () =>
      suggestOverallHealth({
        survivalStatus,
        leafCondition,
        diseaseOrPests,
        visibleDamage,
        dieback,
        soilCondition,
        waterStress,
      }),
    [
      survivalStatus,
      leafCondition,
      diseaseOrPests,
      visibleDamage,
      dieback,
      soilCondition,
      waterStress,
    ]
  );

  const [overrideHealth, setOverrideHealth] = useState<HealthClass | null>(null);
  const finalOverallHealth = overrideHealth ?? suggestion.suggested;

  const [notes, setNotes] = useState(initialValues?.notes ?? "");
  const [photos, setPhotos] = useState<File[]>([]);
  const [locating, setLocating] = useState(false);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // Automatic duplicate check (only for brand-new trees).
  const [duplicateVerdict, setDuplicateVerdict] = useState<DuplicateVerdict>("checking");
  const [notDuplicateConfirmed, setNotDuplicateConfirmed] = useState(false);
  const [knownPoints, setKnownPoints] = useState<PickerKnownPoint[]>([]);

  function handlePlantedDateChange(nextDate: string) {
    setPlantedAt(nextDate);
    if (!ageEditedManually) {
      setAgeYears(String(calculateAgeYears(nextDate, recordedAt)));
    }
  }

  function handleRecordedDateChange(nextDate: string) {
    setRecordedAt(nextDate);
    if (!ageEditedManually) {
      setAgeYears(String(calculateAgeYears(plantedAt, nextDate)));
    }
  }

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setGeoMessage("GPS location is not supported in this browser. Tap the map instead.");
      return;
    }
    setLocating(true);
    setGeoMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Number(pos.coords.latitude.toFixed(6)));
        setLongitude(Number(pos.coords.longitude.toFixed(6)));
        setGeoMessage(
          `Location updated (±${Math.round(pos.coords.accuracy)} m accuracy).`
        );
        setLocating(false);
      },
      () => {
        setGeoMessage(
          "Could not get your location (permission denied or unavailable). Tap the map to place the pin."
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function handlePhotoSelect(files: FileList | null) {
    if (!files) return;
    const list = Array.from(files);
    if (list.length > 6) {
      setError("Please select at most 6 photos for one update.");
      return;
    }
    const oversized = list.find((f) => f.size > 5 * 1024 * 1024);
    if (oversized) {
      setError(`"${oversized.name}" exceeds the 5 MB limit.`);
      return;
    }
    setError(null);
    setPhotos(list);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!speciesId) {
      setError("Please select a tree species.");
      return;
    }
    if (areaDescription.trim().length < 3) {
      setError("Please add a short description of the area around the tree.");
      return;
    }
    if (mode === "create" && duplicateVerdict === "duplicate" && !notDuplicateConfirmed) {
      setError(
        "The automatic check found a Rooted passport within a few meters. Add a check-up to that tree, or confirm that this is a different tree."
      );
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.set("recordedAt", recordedAt);
      fd.set("speciesId", String(speciesId));
      fd.set("survivalStatus", survivalStatus);
      fd.set("plantedAt", plantedAt);
      fd.set("ageYears", ageYears || "0");
      fd.set("heightM", heightM);
      fd.set("latitude", String(latitude));
      fd.set("longitude", String(longitude));
      fd.set("parkZone", parkZone);
      fd.set("areaDescription", areaDescription);
      fd.set("plantingMethod", plantingMethod);
      fd.set("irrigationMethod", irrigationMethod);
      fd.set("crownHeightM", crownHeightM);
      fd.set("crownWidthM", crownWidthM);
      fd.set("trunkCircumferenceCm", trunkCircumferenceCm);
      fd.set("leafCondition", leafCondition);
      fd.set("diseaseOrPests", String(diseaseOrPests));
      fd.set("diseaseOrPestsNote", diseaseOrPestsNote);
      fd.set("visibleDamage", String(visibleDamage));
      fd.set("visibleDamageNote", visibleDamageNote);
      fd.set("dieback", dieback);
      fd.set("soilCondition", soilCondition);
      fd.set("waterStress", String(waterStress));
      fd.set("waterStressNote", waterStressNote);
      fd.set("overallHealth", finalOverallHealth);
      fd.set("notes", notes);
      fd.set("confirmNotDuplicate", String(notDuplicateConfirmed));
      for (const file of photos) {
        fd.append("photos", file);
      }

      const endpoint =
        mode === "create"
          ? "/api/admin/trees"
          : `/api/admin/trees/${encodeURIComponent(treeCode ?? "")}/updates`;

      const res = await fetch(endpoint, { method: "POST", body: fd });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error ?? "Could not save record.");
        return;
      }

      router.push(`/admin/trees/${encodeURIComponent(json.treeCode)}`);
      router.refresh();
    } catch {
      setError("Network error while saving. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-terracotta bg-[#f7e6de] px-4 py-3 text-sm font-bold text-terracotta-dark"
        >
          {error}
        </div>
      )}

      {/* Step 1: Identity & dates */}
      <section className="paper-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold text-forest">1. Species, status & dates</h2>
          {mode === "create" && (
            <Link
              href="/admin/species"
              className="text-xs font-bold text-teal-dark underline hover:text-forest"
            >
              + Add a new species
            </Link>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="f-species" className="field-label">
              Tree species *
            </label>
            <select
              id="f-species"
              value={speciesId}
              onChange={(e) => setSpeciesId(Number(e.target.value))}
              className="field-input"
            >
              {species.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.commonName} — {sp.scientificName} ({sp.code})
                </option>
              ))}
            </select>
            {mode === "create" && (
              <p className="mt-1 text-xs text-muted">
                The passport ID (e.g.{" "}
                <code>
                  {species.find((s) => s.id === speciesId)?.code ?? "PLAORI"}-
                  {plantedAt.slice(0, 4)}-0001
                </code>
                ) is generated automatically when you save.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="f-status" className="field-label">
              Survival status *
            </label>
            <select
              id="f-status"
              value={survivalStatus}
              onChange={(e) => {
                setSurvivalStatus(e.target.value as SurvivalStatus);
                setOverrideHealth(null);
              }}
              className="field-input"
            >
              {SURVIVAL_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {SURVIVAL_STATUS_META[st].label} — {SURVIVAL_STATUS_META[st].description}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="f-recorded" className="field-label">
              Update date *
            </label>
            <input
              id="f-recorded"
              type="date"
              required
              value={recordedAt}
              onChange={(e) => handleRecordedDateChange(e.target.value)}
              className="field-input"
            />
          </div>

          <div>
            <label htmlFor="f-planted" className="field-label">
              Date planted / restored *
            </label>
            <input
              id="f-planted"
              type="date"
              required
              value={plantedAt}
              onChange={(e) => handlePlantedDateChange(e.target.value)}
              className="field-input"
            />
          </div>

          <div>
            <label htmlFor="f-age" className="field-label">
              Age (years) *
              <Tip text={MEASUREMENT_TIPS.ageYears} label="Tip" />
            </label>
            <input
              id="f-age"
              type="number"
              step="0.1"
              min="0"
              max="500"
              required
              value={ageYears}
              onChange={(e) => {
                setAgeYears(e.target.value);
                setAgeEditedManually(true);
              }}
              className="field-input"
            />
          </div>
        </div>
      </section>

      {/* Step 2: Location & environment */}
      <section className="paper-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold text-forest">
            2. Location & care setup
          </h2>
          <button data-motion-icon-group
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating}
            className="btn-secondary py-2 px-3.5 text-sm"
          >
            <Crosshair className="h-4 w-4" aria-hidden="true" />
            {locating ? "Locating…" : "Use my location"}
          </button>
        </div>

        <Tip text={MEASUREMENT_TIPS.coordinates} label="Tip for placing the pin" />

        {geoMessage && (
          <p className="rounded-xl bg-mint px-3.5 py-2 text-xs font-bold text-forest">
            {geoMessage}
          </p>
        )}

        <CoordinatePickerMap
          latitude={latitude}
          longitude={longitude}
          onChange={(lat, lng) => {
            setLatitude(lat);
            setLongitude(lng);
          }}
          knownPoints={mode === "create" ? knownPoints : undefined}
        />

        {mode === "create" && (
          <DuplicateCheck
            latitude={latitude}
            longitude={longitude}
            confirmed={notDuplicateConfirmed}
            onConfirmedChange={setNotDuplicateConfirmed}
            onVerdictChange={setDuplicateVerdict}
            onKnownPointsChange={setKnownPoints}
          />
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="f-lat" className="field-label">
              Latitude *
            </label>
            <input
              id="f-lat"
              type="number"
              step="0.000001"
              required
              value={latitude}
              onChange={(e) => setLatitude(Number(e.target.value))}
              className="field-input"
            />
          </div>
          <div>
            <label htmlFor="f-lng" className="field-label">
              Longitude *
            </label>
            <input
              id="f-lng"
              type="number"
              step="0.000001"
              required
              value={longitude}
              onChange={(e) => setLongitude(Number(e.target.value))}
              className="field-input"
            />
          </div>
          <div>
            <label htmlFor="f-zone" className="field-label">
              Park zone / spot
            </label>
            <input
              id="f-zone"
              type="text"
              value={parkZone}
              onChange={(e) => setParkZone(e.target.value)}
              placeholder="e.g. North Promenade"
              className="field-input"
            />
          </div>
        </div>

        <div>
          <label htmlFor="f-area" className="field-label">
            Description of the area around the tree *
          </label>
          <textarea
            id="f-area"
            rows={2}
            required
            value={areaDescription}
            onChange={(e) => setAreaDescription(e.target.value)}
            placeholder="e.g. Sunny lawn strip next to stone footpath, 2 m from an aryk channel."
            className="field-input"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="f-planting" className="field-label">
              Planting method *
            </label>
            <select
              id="f-planting"
              value={plantingMethod}
              onChange={(e) => setPlantingMethod(e.target.value as PlantingMethod)}
              className="field-input"
            >
              {PLANTING_METHODS.map((m) => (
                <option key={m} value={m}>
                  {PLANTING_METHOD_LABELS[m]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="f-irrigation" className="field-label">
              Irrigation method *
              <Tip text={MEASUREMENT_TIPS.arykNote} label="What is an aryk?" />
            </label>
            <select
              id="f-irrigation"
              value={irrigationMethod}
              onChange={(e) => setIrrigationMethod(e.target.value as IrrigationMethod)}
              className="field-input"
            >
              {IRRIGATION_METHODS.map((m) => (
                <option key={m} value={m}>
                  {IRRIGATION_METHOD_LABELS[m]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Step 3: Measurements */}
      <section className="paper-card p-5 sm:p-6 space-y-4">
        <h2 className="text-2xl font-bold text-forest">3. Size measurements</h2>
        <p className="text-sm text-muted">
          Leave a field blank if you could not measure it safely during this visit.
        </p>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="f-height" className="field-label">
              Total height (m)
              <Tip text={MEASUREMENT_TIPS.heightM} />
            </label>
            <input
              id="f-height"
              type="number"
              step="0.1"
              min="0"
              max="120"
              value={heightM}
              onChange={(e) => setHeightM(e.target.value)}
              placeholder="e.g. 3.2"
              className="field-input"
            />
          </div>

          <div>
            <label htmlFor="f-trunk" className="field-label">
              Trunk circumference at 1.3 m (cm)
              <Tip text={MEASUREMENT_TIPS.trunkCircumferenceCm} />
            </label>
            <input
              id="f-trunk"
              type="number"
              step="0.1"
              min="0"
              max="2000"
              value={trunkCircumferenceCm}
              onChange={(e) => setTrunkCircumferenceCm(e.target.value)}
              placeholder="e.g. 14.5"
              className="field-input"
            />
          </div>

          <div>
            <label htmlFor="f-crown-h" className="field-label">
              Crown height (m)
              <Tip text={MEASUREMENT_TIPS.crownHeightM} />
            </label>
            <input
              id="f-crown-h"
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={crownHeightM}
              onChange={(e) => setCrownHeightM(e.target.value)}
              placeholder="e.g. 1.8"
              className="field-input"
            />
          </div>

          <div>
            <label htmlFor="f-crown-w" className="field-label">
              Crown width (m)
              <Tip text={MEASUREMENT_TIPS.crownWidthM} />
            </label>
            <input
              id="f-crown-w"
              type="number"
              step="0.1"
              min="0"
              max="80"
              value={crownWidthM}
              onChange={(e) => setCrownWidthM(e.target.value)}
              placeholder="e.g. 2.1"
              className="field-input"
            />
          </div>
        </div>
      </section>

      {/* Step 4: Health checklist & suggestion */}
      <section className="paper-card p-5 sm:p-6 space-y-5">
        <h2 className="text-2xl font-bold text-forest">4. Health checklist</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="f-leaf" className="field-label">
              Leaf condition
            </label>
            <select
              id="f-leaf"
              value={leafCondition}
              onChange={(e) => {
                setLeafCondition(e.target.value as LeafCondition);
                setOverrideHealth(null);
              }}
              className="field-input"
            >
              {LEAF_CONDITIONS.map((c) => (
                <option key={c} value={c}>
                  {LEAF_CONDITION_LABELS[c]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="f-dieback" className="field-label">
              Dead branches / crown dieback
              <Tip text={MEASUREMENT_TIPS.dieback} label="Tip" />
            </label>
            <select
              id="f-dieback"
              value={dieback}
              onChange={(e) => {
                setDieback(e.target.value as DiebackLevel);
                setOverrideHealth(null);
              }}
              className="field-input"
            >
              {DIEBACK_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {DIEBACK_LABELS[d]}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="f-soil" className="field-label">
              Soil condition around the tree
            </label>
            <select
              id="f-soil"
              value={soilCondition}
              onChange={(e) => {
                setSoilCondition(e.target.value as SoilCondition);
                setOverrideHealth(null);
              }}
              className="field-input"
            >
              {SOIL_CONDITIONS.map((s) => (
                <option key={s} value={s}>
                  {SOIL_CONDITION_LABELS[s]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Toggle checkboxes for yes/no stress signs */}
        <div className="space-y-3">
          <div className="rounded-xl border border-sand-dark bg-cream/60 p-4 space-y-2">
            <label className="flex cursor-pointer items-center gap-3 text-base font-bold text-ink">
              <input
                type="checkbox"
                checked={diseaseOrPests}
                onChange={(e) => {
                  setDiseaseOrPests(e.target.checked);
                  setOverrideHealth(null);
                }}
                className="h-5 w-5 rounded accent-terracotta"
              />
              Signs of disease or pests
            </label>
            {diseaseOrPests && (
              <input
                type="text"
                value={diseaseOrPestsNote}
                onChange={(e) => setDiseaseOrPestsNote(e.target.value)}
                placeholder="Describe briefly (e.g. aphids, mildew spots, webbing)..."
                className="field-input text-sm"
              />
            )}
          </div>

          <div className="rounded-xl border border-sand-dark bg-cream/60 p-4 space-y-2">
            <label className="flex cursor-pointer items-center gap-3 text-base font-bold text-ink">
              <input
                type="checkbox"
                checked={visibleDamage}
                onChange={(e) => {
                  setVisibleDamage(e.target.checked);
                  setOverrideHealth(null);
                }}
                className="h-5 w-5 rounded accent-terracotta"
              />
              Visible damage to trunk, roots, or branches
            </label>
            {visibleDamage && (
              <input
                type="text"
                value={visibleDamageNote}
                onChange={(e) => setVisibleDamageNote(e.target.value)}
                placeholder="Describe briefly (e.g. bark scrape, broken limb, exposed roots)..."
                className="field-input text-sm"
              />
            )}
          </div>

          <div className="rounded-xl border border-sand-dark bg-cream/60 p-4 space-y-2">
            <label className="flex cursor-pointer items-center gap-3 text-base font-bold text-ink">
              <input
                type="checkbox"
                checked={waterStress}
                onChange={(e) => {
                  setWaterStress(e.target.checked);
                  setOverrideHealth(null);
                }}
                className="h-5 w-5 rounded accent-terracotta"
              />
              Evidence of drought or water stress
            </label>
            {waterStress && (
              <input
                type="text"
                value={waterStressNote}
                onChange={(e) => setWaterStressNote(e.target.value)}
                placeholder="Describe briefly (e.g. wilted leaves, cracked dry soil)..."
                className="field-input text-sm"
              />
            )}
          </div>
        </div>

        {/* Suggested overall health panel */}
        <div className="rounded-2xl border-2 border-teal/40 bg-mint p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-forest">
              <Sparkles className="h-4 w-4 text-teal-dark" aria-hidden="true" />
              Suggested overall health (score: {suggestion.score} pts)
            </div>
            <HealthBadge health={suggestion.suggested} />
          </div>
          <ul className="list-disc pl-5 text-xs text-ink space-y-0.5">
            {suggestion.reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>

          <div className="pt-2 border-t border-teal/25">
            <div className="text-xs font-bold text-forest mb-2">
              Final health rating (keep suggested or choose another):
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {HEALTH_CLASSES.map((h) => {
                const active = finalOverallHealth === h;
                const meta = HEALTH_META[h];
                return (
                  <button data-motion-icon-group
                    key={h}
                    type="button"
                    onClick={() => setOverrideHealth(h)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition ${
                      active
                        ? "border-forest bg-white shadow-card"
                        : "border-sand-dark bg-cream/70 opacity-80 hover:opacity-100"
                    }`}
                  >
                    {active && (
                      <CircleCheck
                        className="h-4 w-4 shrink-0"
                        style={{ color: meta.color }}
                        aria-hidden="true"
                      />
                    )}
                    <span style={{ color: meta.textColor }}>
                      {meta.code} · {meta.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Step 5: Photos & notes */}
      <section className="paper-card p-5 sm:p-6 space-y-4">
        <h2 className="text-2xl font-bold text-forest">5. Photos & notes</h2>

        <div>
          <label htmlFor="f-photos" className="field-label flex items-center gap-2">
            <Camera className="h-4 w-4 text-terracotta" aria-hidden="true" />
            Upload photos (JPG, PNG, or WebP · max 5 MB each · up to 6)
          </label>
          <input
            id="f-photos"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => handlePhotoSelect(e.target.files)}
            className="block w-full rounded-xl border-2 border-dashed border-sand-dark bg-cream/60 p-4 text-sm text-ink file:mr-4 file:rounded-lg file:border-0 file:bg-forest file:px-4 file:py-2 file:text-sm file:font-bold file:text-cream hover:border-teal"
          />
          {photos.length > 0 && (
            <p className="mt-2 text-xs font-bold text-forest">
              Selected {photos.length} photo(s):{" "}
              {photos.map((p) => p.name).join(", ")}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="f-notes" className="field-label">
            Field notes
          </label>
          <textarea
            id="f-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Anything worth remembering for the next check-up (watering done, stake adjusted, pruning needed...)."
            className="field-input"
          />
        </div>
      </section>

      {/* Sticky-friendly submit bar for phones */}
      <div className="flex flex-wrap items-center gap-3">
        <button data-motion-icon-group type="submit" disabled={submitting} className="btn-primary flex-1 sm:flex-none">
          <Save className="h-5 w-5" aria-hidden="true" />
          {submitting
            ? "Saving…"
            : mode === "create"
              ? "Register Tree & Generate ID"
              : "Save Update"}
        </button>
        <Link
          href={mode === "create" ? "/admin/trees" : `/admin/trees/${treeCode}`}
          className="btn-secondary"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
