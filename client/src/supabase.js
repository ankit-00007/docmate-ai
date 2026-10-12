import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const configured = Boolean(supabaseUrl && supabasePublishableKey);

const configurationError = () => ({
  error: new Error(
    "DocMate is not fully configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to the Vercel project environment variables."
  ),
});

export const supabase = configured
  ? createClient(supabaseUrl, supabasePublishableKey)
  : {
      auth: {
        getSession: async () => ({ data: { session: null }, error: null }),
        onAuthStateChange: () => ({
          data: { subscription: { unsubscribe() {} } },
        }),
        signInWithPassword: async () => configurationError(),
        signUp: async () => configurationError(),
        signOut: async () => configurationError(),
      },
    };
