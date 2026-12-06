# Data Model — 013

## LoadState<T>
| Champ | Type | Règle |
|---|---|---|
| status | `'loading' \| 'error' \| 'ready'` | `loading` uniquement avant la première lecture réussie |
| data | `T \| null` | conservée lors d'un rechargement au focus |
| reload | `() => void` | « Réessayer » : repasse en `loading` |

## SyncStatus
| Membre | Rôle |
|---|---|
| `isOffline(): boolean` | dernière passe échouée |
| `subscribe(l): () => void` | notifié à chaque changement |
| `report(ok: boolean)` | appelé par le dépôt synchronisé après chaque passe |
| `retry(): Promise<void>` | relance `sync()` du compte courant |

## DeleteResult
`{ ok: true } | { ok: false; reason: 'offline' | 'failed' }`

## Clés locales purgées
| Clé | Origine |
|---|---|
| `prise.session`, `prise.profile` | Store |
| `prise.{practice,prefs,topic,stats,atelier,history,prepSeen}` | dépôt de l'appareil |
| `prise.u.<uid>.{…7 domaines}`, `.dirty`, `.syncedAt` | copie du compte (010) |
| `prise.uid` | dernier uid connu |
| conservée : `prise.theme` | préférence d'appareil |

## Serveur
- `public.delete_own_account() returns void` — `security definer`, `search_path = public` ; `auth.uid()` nul ⇒ exception `42501`.
- Cascade : `user_stats`, `user_settings`, `atelier_progress`, `prises` (`on delete cascade`, 010).
