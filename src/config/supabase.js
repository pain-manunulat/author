
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabaseUrl = 'https://jicrnkcgipegosksqpsp.supabase.co';

const supabaseKey = 'sb_publishable_RjmBAQR1TLRM11bSGoSSCA_bmxUbbpY';

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);
