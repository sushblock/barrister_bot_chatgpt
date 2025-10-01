export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      tenants: {
        Row: {
          id: string
          name: string
          type: 'solo' | 'chamber' | 'firm'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          type?: 'solo' | 'chamber' | 'firm'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          type?: 'solo' | 'chamber' | 'firm'
          created_at?: string
          updated_at?: string
        }
      }
      users: {
        Row: {
          id: string
          tenant_id: string
          full_name: string
          email: string
          role: 'admin' | 'advocate' | 'clerk'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          tenant_id: string
          full_name: string
          email: string
          role?: 'admin' | 'advocate' | 'clerk'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          full_name?: string
          email?: string
          role?: 'admin' | 'advocate' | 'clerk'
          created_at?: string
          updated_at?: string
        }
      }
      matters: {
        Row: {
          id: string
          tenant_id: string
          title: string
          case_number: string | null
          court_name: string
          court_type: 'high_court' | 'district' | 'tribunal' | 'supreme_court'
          status: 'active' | 'pending' | 'disposed' | 'archived'
          filing_date: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          title: string
          case_number?: string | null
          court_name: string
          court_type?: 'high_court' | 'district' | 'tribunal' | 'supreme_court'
          status?: 'active' | 'pending' | 'disposed' | 'archived'
          filing_date?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          title?: string
          case_number?: string | null
          court_name?: string
          court_type?: 'high_court' | 'district' | 'tribunal' | 'supreme_court'
          status?: 'active' | 'pending' | 'disposed' | 'archived'
          filing_date?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      hearings: {
        Row: {
          id: string
          matter_id: string
          hearing_date: string
          hearing_time: string | null
          courtroom: string | null
          judge: string | null
          status: 'urgent' | 'scheduled' | 'completed' | 'adjourned' | 'cancelled'
          notes: string | null
          next_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          matter_id: string
          hearing_date: string
          hearing_time?: string | null
          courtroom?: string | null
          judge?: string | null
          status?: 'urgent' | 'scheduled' | 'completed' | 'adjourned' | 'cancelled'
          notes?: string | null
          next_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          matter_id?: string
          hearing_date?: string
          hearing_time?: string | null
          courtroom?: string | null
          judge?: string | null
          status?: 'urgent' | 'scheduled' | 'completed' | 'adjourned' | 'cancelled'
          notes?: string | null
          next_date?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      alerts: {
        Row: {
          id: string
          tenant_id: string
          user_id: string | null
          matter_id: string | null
          hearing_id: string | null
          type: 'hearing_reminder' | 'deadline' | 'court_order' | 'custom'
          priority: 'high' | 'medium' | 'low'
          title: string
          message: string | null
          scheduled_for: string
          sent_at: string | null
          status: 'pending' | 'sent' | 'failed' | 'cancelled'
          created_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          user_id?: string | null
          matter_id?: string | null
          hearing_id?: string | null
          type: 'hearing_reminder' | 'deadline' | 'court_order' | 'custom'
          priority?: 'high' | 'medium' | 'low'
          title: string
          message?: string | null
          scheduled_for: string
          sent_at?: string | null
          status?: 'pending' | 'sent' | 'failed' | 'cancelled'
          created_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          user_id?: string | null
          matter_id?: string | null
          hearing_id?: string | null
          type?: 'hearing_reminder' | 'deadline' | 'court_order' | 'custom'
          priority?: 'high' | 'medium' | 'low'
          title?: string
          message?: string | null
          scheduled_for?: string
          sent_at?: string | null
          status?: 'pending' | 'sent' | 'failed' | 'cancelled'
          created_at?: string
        }
      }
      webpush_subscriptions: {
        Row: {
          id: string
          user_id: string
          endpoint: string
          keys: Json
          created_at: string
          last_used: string
        }
        Insert: {
          id?: string
          user_id: string
          endpoint: string
          keys: Json
          created_at?: string
          last_used?: string
        }
        Update: {
          id?: string
          user_id?: string
          endpoint?: string
          keys?: Json
          created_at?: string
          last_used?: string
        }
      }
    }
  }
}
