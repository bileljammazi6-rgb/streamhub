// Environment configuration - Direct API keys for guaranteed functionality
export const config = {
  GEMINI_API_KEY: 'AIzaSyDgwpq2i6hUBCkP3JDtKRlmGJUM6jXFPAM',
  TMDB_API_KEY: '0a7ef230ab60a26cca44c7d8a6d24c25',
  SUPABASE_URL: 'https://aoqjhewcjnbqftmwztmj.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvcWpoZXdjam5icWZ0bXd6dG1qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ5MjMzMDYsImV4cCI6MjA3MDQ5OTMwNn0.Fv_ckBeTVfFxv519nVjsudGAxznGJJvCNsjG-sDgTzA'
};

// Debug environment variables
console.log('🔧 Environment Configuration (Direct Keys):');
console.log('GEMINI_API_KEY:', config.GEMINI_API_KEY ? '✅ Set' : '❌ Missing');
console.log('TMDB_API_KEY:', config.TMDB_API_KEY ? '✅ Set' : '❌ Missing');
console.log('SUPABASE_URL:', config.SUPABASE_URL ? '✅ Set' : '❌ Missing');
console.log('SUPABASE_ANON_KEY:', config.SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing');
console.log('SUPABASE_URL Value:', config.SUPABASE_URL);
console.log('SUPABASE_ANON_KEY (first 50 chars):', config.SUPABASE_ANON_KEY.substring(0, 50) + '...');
