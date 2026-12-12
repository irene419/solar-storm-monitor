import { useEffect, useState } from "react";

const URL = "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json";

export function useKpIndex() {
  const [state, setState] = useState({ data: null, status: "loading" });

  useEffect(() => {
    let cancelled = false;
    const load = () =>
      fetch(URL)
        .then((r) => {
          if (!r.ok) throw new Error("bad response");
          return r.json();
        })
        .then((raw) => {
          const rows = Array.isArray(raw[0])
            ? raw.slice(1).map((r) => Object.fromEntries(raw[0].map((k, i) => [k, r[i]])))
            : raw;
          const data = rows
            .map((r) => ({ ...r, Kp: r.Kp ?? r.kp ?? r.kp_index }))
            .filter((r) => r.Kp != null && r.Kp !== "" && Number.isFinite(Number(r.Kp)));
          if (!data.length) throw new Error("no readings");
          if (!cancelled) setState({ data, status: "success" });
        })
        .catch(() => !cancelled && setState((s) => (s.data ? s : { data: null, status: "error" })));
    load();
    const id = setInterval(load, 300000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return state;
}