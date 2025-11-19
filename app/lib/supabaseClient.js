import { createClient } from '@supabase/supabase-js';

// Tu URL base (extraída del curl)
const supabaseUrl = 'https://clxqtoxrdkvqewhwwsqd.supabase.co';

// Tu clave pública (anon key)
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNseHF0b3hyZGt2cWV3aHd3c3FkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1MTUwMTMsImV4cCI6MjA3OTA5MTAxM30.hPEi4QGVQvDLnh8Qoow9b_cona_O2kaHG3sYsa2mtWk';

// Inicializar el cliente
export const supabase = createClient(supabaseUrl, supabaseKey);