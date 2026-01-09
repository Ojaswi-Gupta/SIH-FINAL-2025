// ojas pest_predictor
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://omxbgcuhxoijbnjaddle.supabase.co' // Paste your URL here
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9teGJnY3VoeG9pamJuamFkZGxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc5MzU1ODYsImV4cCI6MjA3MzUxMTU4Nn0.WAeIa-nklyt_mPf3kYNSVUcPpuhiHS9J6kb2Rz5qsnk' // Paste your anon key here

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
