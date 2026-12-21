"use client";

import { useEffect, useState } from "react";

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

  if (failed || !forecast) return null;

  const todayMax = Math.round(forecast.maxTemps[0]);
  const hottest = Math.round(Math.max(...forecast.maxTemps));
  const rainSoon = forecast.rainMm[0] + (forecast.rainMm[1] ?? 0);

  let advice = `${todayMax}°C today, so only the trees below need water.`;
  if (rainSoon >= 5) {
    advice = `${rainSoon.toFixed(0)} mm of rain is due in the next 2 days, so you can skip the usual round and only visit the trees below.`;
  } else if (hottest >= 35) {
    advice = `Up to ${hottest}°C in the next 3 days, so water every young tree early or after sunset, starting with these.`;
  } else if (todayMax >= 28) {
    advice = `${todayMax}°C and dry today, start with the trees below and then do this year's saplings.`;
  }

  return (
    <p className={`mt-1 text-[15px] ${hottest >= 35 && rainSoon < 5 ? "text-alert-dark" : "text-muted"}`}>
      {advice}{" "}
      <a href="https://open-meteo.com/" className="underline underline-offset-2">
        Open-Meteo
      </a>
    </p>
  );
}
