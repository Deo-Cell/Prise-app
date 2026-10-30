# Interfaces — 007

- `src/features/atelier/stations.ts` : `STATIONS`, `DEFAULT_PROGRESS`, `defiStatus`, `completeDefi`, `isUnlocked`, `initialStation`.
- `src/features/atelier/memory.ts` : `signature(seed, n?, max?)`, `shortDate(date, today)`, `demoHistory(today)`.
- `PracticeRepository` += `getAtelier(): Promise<AtelierProgress>`, `setAtelier(p): Promise<void>`, `getHistory(): Promise<PastPrise[]>`.
- `PriseParams` += `defi?: DefiRef`.
- `src/navigation/useSealState.ts` : `useSealState(): { progress: number; initial: string }`.
- `src/screens/AtelierScreen.tsx` : `AtelierScreen({ progress, history, today, sealProgress, initial, onSelect, onStartDefi, onOpenProfile })`.
- `src/ui/StationCard.tsx`, `src/ui/DefiRow.tsx`, `src/ui/MemoryCard.tsx`.
