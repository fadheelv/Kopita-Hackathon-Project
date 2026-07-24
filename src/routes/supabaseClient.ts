import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://hveenmejhpeqvmrbahcw.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2ZWVubWVqaHBlcXZtcmJhaGN3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1MTQzOTgsImV4cCI6MjA5OTA5MDM5OH0.L9vypF9Mwyw-oPdtR4SCyOPDtf5PTCuP8VIIuD5OTj4'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)