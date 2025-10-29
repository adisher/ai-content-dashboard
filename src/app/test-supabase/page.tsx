'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function TestSupabase() {
    const [status, setStatus] = useState('Testing...')

    useEffect(() => {
        async function testConnection() {
            try {
                const { data, error } = await supabase.from('history').select('count')

                if (error) {
                    setStatus(`❌ Error: ${error.message}`)
                } else {
                    setStatus('✅ Supabase connected successfully!')
                }
            } catch (err) {
                setStatus(`❌ Connection failed: ${err}`)
            }
        }

        testConnection()
    }, [])

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
                <h1 className="text-3xl font-bold mb-4">Supabase Connection Test</h1>
                <p className="text-xl">{status}</p>
            </div>
        </div>
    )
}