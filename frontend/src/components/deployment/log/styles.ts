/* Shared translucent dark-glass input style matching the Login palette */
export const FIELD_INPUT_CLASS =
  'h-10 rounded-xl border-white/12 bg-black/35 text-[13.5px] text-[#e9e9e6] placeholder:text-[#5a5a58] transition-colors focus-visible:border-white/35 focus-visible:ring-1 focus-visible:ring-white/25 [color-scheme:dark] dark:border-white/12 dark:bg-black/35'

/* Rounded pill primary action button matching EdenSignIn's Continue button */
export const PRIMARY_PILL_BUTTON_CLASS =
  'h-11 min-w-44 cursor-pointer rounded-full border-0 bg-[#dcdcd8] px-7 text-[14px] font-semibold text-[#1a1a1a] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-white hover:shadow-[0_10px_28px_rgba(255,255,255,0.16)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:pointer-events-none disabled:bg-white/10 disabled:text-[#6f6f6d] disabled:hover:translate-y-0 disabled:hover:scale-100 disabled:hover:shadow-none'

/* Secondary subtle pill button for Verify, Filter, and Refresh actions */
export const SECONDARY_PILL_BUTTON_CLASS =
  'cursor-pointer rounded-full border border-white/12 bg-white/[0.06] text-[12px] font-medium text-[#dcdcd8] transition-all duration-200 ease-out hover:border-white/25 hover:bg-white/[0.12] hover:text-[#ececea] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 dark:border-white/12 dark:bg-white/[0.06] dark:hover:bg-white/[0.12]'

/* Translucent glass card surface shared by the form and logged-entries panels */
export const PANEL_SURFACE_CLASS =
  'rounded-2xl border border-white/10 bg-white/[0.03] shadow-[0_24px_70px_rgba(0,0,0,0.45)] backdrop-blur-md'
