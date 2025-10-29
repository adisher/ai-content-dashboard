import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Client-side Supabase (for browser/auth)
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Server-side Supabase (for API routes - bypasses RLS)
export const supabaseAdmin = createClient(
    supabaseUrl,
    process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey,
    {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
        }
    }
)

// Type-safe database types
export type Database = {
    public: {
        Tables: {
            history: {
                Row: {
                    id: string
                    user_id: string
                    project_type: 'content' | 'analytics' | 'automation'
                    input_type: string | null
                    input_data: string
                    output_data: string
                    created_at: string
                }
                Insert: {
                    id?: string
                    user_id: string
                    project_type: 'content' | 'analytics' | 'automation'
                    input_type?: string | null
                    input_data: string
                    output_data: string
                    created_at?: string
                }
            }
        }
    }
}