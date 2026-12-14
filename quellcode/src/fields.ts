// ─────────────────────────────────────────────────────────────────────────────
// Eingabe-Limits der Formulare – exakt dieselben Werte wie in den
// Zod-Schemas der Server-Aktionen (server/src/actions.ts), damit
// Browser und Server nie auseinanderlaufen. Wer ein Limit ändert,
// ändert es an beiden Stellen.
// ─────────────────────────────────────────────────────────────────────────────

export const FIELDS = {
  registerAccount: {
    // z.string().trim().min(3).max(24)
    username: { minLength: 3, maxLength: 24, required: true },
    // z.string().trim().min(5).max(80)
    email: { minLength: 5, maxLength: 80, required: true },
    // z.string().min(6).max(64)
    password: { minLength: 6, maxLength: 64, required: true },
  },
  loginAccount: {
    // z.string().trim().min(1).max(80)
    identifier: { minLength: 1, maxLength: 80, required: true },
  },
  changePassword: {
    // z.string().min(1).max(64)
    currentPassword: { minLength: 1, maxLength: 64, required: true },
    // z.string().min(6).max(64)
    newPassword: { minLength: 6, maxLength: 64, required: true },
  },
  deleteAccount: {
    // z.string().min(1).max(64)
    password: { minLength: 1, maxLength: 64, required: true },
  },
  searchPlayers: {
    // z.string().trim().min(2).max(24)
    query: { minLength: 2, maxLength: 24 },
  },
  createOnlineGuild: {
    // z.string().trim().min(3).max(28)
    name: { minLength: 3, maxLength: 28, required: true },
    // z.string().trim().max(160)
    description: { maxLength: 160 },
  },
  createGroupListing: {
    // z.string().trim().max(120)
    note: { maxLength: 120 },
  },
  syncCraftHouse: {
    // z.string().trim().max(40)
    houseName: { maxLength: 40 },
  },
  grantPlotAccess: {
    // z.string().trim().min(1).max(24)
    charName: { minLength: 1, maxLength: 24, required: true },
  },
} as const;
