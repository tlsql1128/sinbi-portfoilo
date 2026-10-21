export type KvExperience = 'original' | 'new'

/** Default stays on the existing KV. Switch to `new` only via the DEV test control. */
export const KV_EXPERIENCE_DEFAULT: KvExperience = 'original'

export const KV_EXPERIENCE_STORAGE_KEY = 'sinbi-kv-experience'
