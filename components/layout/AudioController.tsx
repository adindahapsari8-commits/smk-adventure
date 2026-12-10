"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Music, Volume2, VolumeX } from "lucide-react";
import {
  getAudioState,
  setBgmTheme,
  startBgm,
  subscribeAudio,
  toggleGlobalMute,
  type BgmTheme,
} from "@/lib/audio/sfx";

function themeFromPath(pathname: string): BgmTheme {
  if (pathname.startsWith("/worlds/dpib")) return "dpib";
  if (pathname.startsWith("/worlds/titl")) return "titl";
  if (pathname.startsWith("/worlds/tp")) return "tp";
  return "lobby";
}

export function AudioController() {
  const pathname = usePathname();
  const [state, setState] = useState(getAudioState);

  useEffect(() => {
    const unsub = subscribeAudio(() => setState(getAudioState()));
    return unsub;
  }, []);

  // Switch BGM mood automatically per department / lobby
  useEffect(() => {
    const nextTheme = themeFromPath(pathname || "/");
    setBgmTheme(nextTheme);
  }, [pathname]);

  // Auto-unlock & start BGM on the user's very first tap/click (browser autoplay policy)
  useEffect(() => {
    const unlock = () => {
      const current = getAudioState();
      if (!current.muted && !current.playing) {
        startBgm(themeFromPath(window.location.pathname));
      }
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => toggleGlobalMute()}
      aria-label={state.muted ? "Nyalakan musik dan suara" : "Matikan musik dan suara"}
      className={`fixed bottom-20 right-3.5 z-50 px-3 py-2 rounded-full border-2 backdrop-blur-xl shadow-lg flex items-center gap-1.5 text-[11px] font-black transition active:scale-95 ${
        state.muted
          ? "bg-slate-900/90 border-rose-500/60 text-rose-300"
          : "bg-slate-900/90 border-cyan-400/70 text-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.3)]"
      }`}
    >
      {state.muted ? (
        <>
          <VolumeX className="w-4 h-4 text-rose-400" />
          <span>Suara OFF</span>
        </>
      ) : (
        <>
          <Music className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
          <Volume2 className="w-4 h-4 text-cyan-300" />
          <span>Musik ON</span>
        </>
      )}
    </button>
  );
}
