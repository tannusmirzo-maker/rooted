"use client";

import { useEffect, useState } from "react";
import { CloudRain, Sun, Thermometer } from "lucide-motion";

interface Forecast {
  maxTemps: number[];
  rainMm: number[];
  dates: string[];
}

/**
 * Smart-watering hint from the free Open-Meteo forecast (no API key needed).
 * Heat makes the watering list urgent; expected rain means volunteers can skip
 * a round and save water.
 */
export function WeatherAdvice({ lat, lng }: { lat: number; lng: number }) {
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
      "&daily=temperature_2m_max,precipitation_sum&timezone=auto&forecast_days=3";
    fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("weather"))))
      .then((j: { daily: { time: string[]; temperature_2m_max: number[]; precipitation_sum: number[] } }) =>
        setForecast({
          dates: j.daily.time,
          maxTemps: j.daily.temperature_2m_max,
          rainMm: j.daily.precipitation_sum,
        })
      )
      .catch(() => setFailed(true));
  }, [lat, lng]);

  if (failed) return null;
  if (!forecast) {
    return <p className="mt-3 text-xs text-[#33597d]">Checking the 3-day weather forecast…</p>;
  }

  const todayMax = Math.round(forecast.maxTemps[0]);
  const hottest = Math.round(Math.max(...forecast.maxTemps));
  const rainSoon = forecast.rainMm[0] + (forecast.rainMm[1] ?? 0);

  let tone = "bg-white border-[#c5dcf0] text-[#1d4f80]";
  let Icon = Thermometer;
  let title: string;
  let text: string;

  if (rainSoon >= 5) {
    Icon = CloudRain;
    title = `Rain expected (${rainSoon.toFixed(1)} mm in the next 2 days)`;
    text = "Skip the routine watering round and save water. Only trees on the list below still need a visit.";
  } else if (hottest >= 35) {
    Icon = Sun;
    tone = "bg-[#fdeee6] border-[#e8b49c] text-[#8a3a1a]";
    title = `Heat alert: up to ${hottest}°C`;
    text = "Water every young tree early in the morning or after sunset, starting with the list below.";
  } else if (todayMax >= 28) {
    Icon = Sun;
    title = `Warm and dry: ${todayMax}°C today`;
    text = "Normal watering round: trees on the list below first, then saplings planted this year.";
  } else {
    title = `Mild weather: ${todayMax}°C today`;
    text = "Low evaporation, so only the trees on the list below need water today.";
  }

  return (
    <div className={`mt-3 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm ${tone}`}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <span>
        <strong>{title}.</strong> {text}
        <span className="block text-[11px] opacity-70">Forecast: Open-Meteo, updated live.</span>
      </span>
    </div>
  );
}
