
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabaseUrl = 'https://jicrnkcgipegosksqpsp.supabase.co';

const supabaseKey = 'PASTE_YOUR_SUPABASE_PUBLISHABLE_KEY_HERE';

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);
