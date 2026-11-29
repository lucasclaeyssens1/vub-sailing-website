/* VUB Sailing: connection settings for the coach login and the analysis server.
   These values are PUBLIC by design (they end up in every visitor's browser anyway):
   - SUPABASE_URL and SUPABASE_ANON_KEY: Supabase > Project settings > Data API ("Project URL") and API Keys (the "publishable" key).
     Never put a "secret" or "service_role" key here.
   - API_URL: the address Render gives the private analysis server, e.g. https://vub-sailing-analysis.onrender.com
   Security does not depend on hiding these: the analysis server checks every login token with Supabase,
   and the analysis code itself lives only on that server (private repository). */
window.VUB_CONFIG = {
  SUPABASE_URL: "https://hbgptyjcbvebwrmxiopm.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_Yql1iRzenJW76b0n1jRtHw_JrT0TT4Q",
  API_URL: "https://vub-sailing-analysis.onrender.com",
};
