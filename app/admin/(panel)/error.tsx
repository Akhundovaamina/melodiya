"use client";
// Xəta halı: AZ dilində aydın mesaj + "Yenidən cəhd et"
import { useEffect } from "react";
import { RetryButton } from "./form";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="max-w-[640px]">
      <p className="a-label">Xəta</p>
      <h1 className="a-h1 mt-2">Səhifə yüklənmədi</h1>
      <div className="a-card p-6 mt-8 grid gap-4">
        <p className="text-[16px]">Məlumatları bazadan almaq alınmadı. Bu, adətən internet bağlantısı və ya qısa server fasiləsi ilə bağlı olur — məlumatların itməyib.</p>
        <p className="text-[14px] text-[var(--slate)]">Problem təkrarlansa, səhifəni bir neçə dəqiqə sonra yenilə.{error.digest && <> Kod: <span className="a-mono">{error.digest}</span></>}</p>
        <div className="flex gap-2"><RetryButton reset={reset} /><a href="/admin" className="a-btn-2">Dashboard-a qayıt</a></div>
      </div>
    </div>
  );
}
