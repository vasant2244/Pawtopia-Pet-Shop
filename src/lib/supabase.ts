import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      products: {
        Row: {
          id: number
          name: string
          category: string
          price: number
          original_price: number
          rating: number
          reviews: number
          image_url: string
          description: string
          tag: string | null
          is_new: boolean
          is_active: boolean
        }
        Insert: {
          id?: number
          name: string
          category: string
          price: number
          original_price: number
          rating?: number
          reviews?: number
          image_url: string
          description: string
          tag?: string | null
          is_new?: boolean
          is_active?: boolean
        }
        Update: Partial<Database['public']['Tables']['products']['Insert']>
        Relationships: []
      }
      orders: {
        Row: {
          id: string
          user_id: string
          customer_name: string
          email: string
          delivery_address: string
          payment_method: string
          subtotal: number
          shipping: number
          discount: number
          total: number
          status: string
          created_at: string
        }
        Insert: never
        Update: never
        Relationships: []
      }
      order_items: {
        Row: {
          id: number
          order_id: string
          product_id: number
          product_name: string
          quantity: number
          unit_price: number
        }
        Insert: never
        Update: never
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      place_order: {
        Args: {
          p_customer_name: string
          p_email: string
          p_delivery_address: string
          p_payment_method: string
          p_coupon_code: string
          p_items: Json
        }
        Returns: string
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)
export const supabase: SupabaseClient<Database> | null = supabaseConfigured
  ? createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    })
  : null
