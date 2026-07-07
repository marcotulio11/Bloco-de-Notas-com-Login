import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://cxaesavsrivklfydptgz.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_i90k5vlcIMnS51SNdNiAzg_74dqGzN-';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
