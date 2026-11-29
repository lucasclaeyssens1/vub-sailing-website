/* VUB Sailing: connection settings for the coach login and the analysis server.
   These values are PUBLIC by design (they end up in every visitor's browser anyway):
   - SUPABASE_URL and SUPABASE_ANON_KEY: Supabase > Project settings > API ("Project URL" and the "anon public" key).
     Never put the "service_role" key here.
   - API_URL: the address Render gives the private analysis server, e.g. https://vub-sailing-analysis.onrender.com
   Security does not depend on hiding these: the analysis server checks every login token with Supabase,
   and the analysis code itself lives only on that server (private repository). */
window.VUB_CONFIG = {
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",
  API_URL: "",
};
