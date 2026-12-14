export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      portal_medical_documents: {
        Row: {
          id: string
          assessment_id: string
          uploader_id: string
          kind: "lab-report" | "prescription"
          file_name: string
          content_type: string
          size_bytes: number
          consent_version: string
          created_at: string
        }
        Insert: Omit<Database["public"]["Tables"]["portal_medical_documents"]["Row"], "created_at">
        Update: never
        Relationships: []
      }
      portal_medical_document_access: {
        Row: { id: string; document_id: string; actor_id: string; action: "upload" | "download"; created_at: string }
        Insert: { document_id: string; actor_id: string; action: "upload" | "download" }
        Update: never
        Relationships: []
      }
      portal_accounts: {
        Row: {
          active: boolean
          auth_user_id: string
          can_switch_demo_roles: boolean
          created_at: string
          portal_user_id: string
        }
        Insert: {
          active?: boolean
          auth_user_id: string
          can_switch_demo_roles?: boolean
          created_at?: string
          portal_user_id: string
        }
        Update: {
          active?: boolean
          auth_user_id?: string
          can_switch_demo_roles?: boolean
          created_at?: string
          portal_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_accounts_portal_user_id_fkey"
            columns: ["portal_user_id"]
            isOneToOne: false
            referencedRelation: "portal_users"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_appointments: {
        Row: {
          data: Json
          id: string
          patient_id: string | null
          position: number
          professional_id: string | null
          status: string | null
          updated_at: string
        }
        Insert: {
          data: Json
          id: string
          patient_id?: string | null
          position?: number
          professional_id?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          data?: Json
          id?: string
          patient_id?: string | null
          position?: number
          professional_id?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_appointments_patient_id_fk"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "portal_patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_appointments_professional_id_fk"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "portal_users"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_assessment_consents: {
        Row: {
          accepted_at: string
          assessment_id: string
          auth_user_id: string
          notice: string
          patient_id: string
          version: string
        }
        Insert: {
          accepted_at?: string
          assessment_id: string
          auth_user_id: string
          notice: string
          patient_id: string
          version: string
        }
        Update: {
          accepted_at?: string
          assessment_id?: string
          auth_user_id?: string
          notice?: string
          patient_id?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_assessment_consents_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: true
            referencedRelation: "portal_assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_assessment_consents_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "portal_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_assessment_reviews: {
        Row: {
          assessment_id: string
          auth_user_id: string
          created_at: string
          doctor_id: string
          id: string
          patient_summary: string
        }
        Insert: {
          assessment_id: string
          auth_user_id: string
          created_at?: string
          doctor_id: string
          id?: string
          patient_summary: string
        }
        Update: {
          assessment_id?: string
          auth_user_id?: string
          created_at?: string
          doctor_id?: string
          id?: string
          patient_summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_assessment_reviews_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "portal_assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_assessment_reviews_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "portal_users"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_assessments: {
        Row: {
          answers: Json
          assigned_doctor_id: string | null
          auth_user_id: string
          id: string
          patient_id: string
          patient_summary: string | null
          plan_interest: string | null
          report_preparation: Json
          request_id: string
          reviewed_at: string | null
          status: string
          submitted_at: string
        }
        Insert: {
          answers: Json
          assigned_doctor_id?: string | null
          auth_user_id: string
          id?: string
          patient_id: string
          patient_summary?: string | null
          plan_interest?: string | null
          report_preparation: Json
          request_id: string
          reviewed_at?: string | null
          status?: string
          submitted_at?: string
        }
        Update: {
          answers?: Json
          assigned_doctor_id?: string | null
          auth_user_id?: string
          id?: string
          patient_id?: string
          patient_summary?: string | null
          plan_interest?: string | null
          report_preparation?: Json
          request_id?: string
          reviewed_at?: string | null
          status?: string
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_assessments_assigned_doctor_id_fkey"
            columns: ["assigned_doctor_id"]
            isOneToOne: false
            referencedRelation: "portal_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_assessments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "portal_patient_profiles"
            referencedColumns: ["patient_id"]
          },
        ]
      }
      portal_assignments: {
        Row: {
          data: Json
          id: string
          patient_id: string | null
          position: number
          professional_id: string | null
          role: string | null
          status: string | null
          updated_at: string
        }
        Insert: {
          data: Json
          id: string
          patient_id?: string | null
          position?: number
          professional_id?: string | null
          role?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          data?: Json
          id?: string
          patient_id?: string | null
          position?: number
          professional_id?: string | null
          role?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_assignments_patient_id_fk"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "portal_patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_assignments_professional_id_fk"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "portal_users"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_audit_events: {
        Row: {
          actor_id: string | null
          data: Json
          id: string
          position: number
          updated_at: string
        }
        Insert: {
          actor_id?: string | null
          data: Json
          id: string
          position?: number
          updated_at?: string
        }
        Update: {
          actor_id?: string | null
          data?: Json
          id?: string
          position?: number
          updated_at?: string
        }
        Relationships: []
      }
      portal_consents: {
        Row: {
          data: Json
          id: string
          patient_id: string | null
          position: number
          status: string | null
          updated_at: string
        }
        Insert: {
          data: Json
          id: string
          patient_id?: string | null
          position?: number
          status?: string | null
          updated_at?: string
        }
        Update: {
          data?: Json
          id?: string
          patient_id?: string | null
          position?: number
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_consents_patient_id_fk"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "portal_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_consultations: {
        Row: {
          appointment_id: string | null
          data: Json
          doctor_id: string | null
          id: string
          patient_id: string | null
          position: number
          status: string | null
          updated_at: string
        }
        Insert: {
          appointment_id?: string | null
          data: Json
          doctor_id?: string | null
          id: string
          patient_id?: string | null
          position?: number
          status?: string | null
          updated_at?: string
        }
        Update: {
          appointment_id?: string | null
          data?: Json
          doctor_id?: string | null
          id?: string
          patient_id?: string | null
          position?: number
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_consultations_appointment_id_fk"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "portal_appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_consultations_doctor_id_fk"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "portal_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_consultations_patient_id_fk"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "portal_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_fitness_plans: {
        Row: {
          data: Json
          id: string
          patient_id: string | null
          position: number
          status: string | null
          trainer_id: string | null
          updated_at: string
        }
        Insert: {
          data: Json
          id: string
          patient_id?: string | null
          position?: number
          status?: string | null
          trainer_id?: string | null
          updated_at?: string
        }
        Update: {
          data?: Json
          id?: string
          patient_id?: string | null
          position?: number
          status?: string | null
          trainer_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_fitness_plans_patient_id_fk"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "portal_patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_fitness_plans_trainer_id_fk"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "portal_users"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_memberships: {
        Row: {
          data: Json
          id: string
          patient_id: string | null
          position: number
          status: string | null
          updated_at: string
        }
        Insert: {
          data: Json
          id: string
          patient_id?: string | null
          position?: number
          status?: string | null
          updated_at?: string
        }
        Update: {
          data?: Json
          id?: string
          patient_id?: string | null
          position?: number
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_memberships_patient_id_fk"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "portal_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_meta: {
        Row: {
          id: number
          is_demo: boolean
          revision: number
          updated_at: string
        }
        Insert: {
          id: number
          is_demo?: boolean
          revision?: number
          updated_at?: string
        }
        Update: {
          id?: number
          is_demo?: boolean
          revision?: number
          updated_at?: string
        }
        Relationships: []
      }
      portal_nutrition_plans: {
        Row: {
          data: Json
          id: string
          nutritionist_id: string | null
          patient_id: string | null
          position: number
          status: string | null
          updated_at: string
        }
        Insert: {
          data: Json
          id: string
          nutritionist_id?: string | null
          patient_id?: string | null
          position?: number
          status?: string | null
          updated_at?: string
        }
        Update: {
          data?: Json
          id?: string
          nutritionist_id?: string | null
          patient_id?: string | null
          position?: number
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_nutrition_plans_nutritionist_id_fk"
            columns: ["nutritionist_id"]
            isOneToOne: false
            referencedRelation: "portal_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_nutrition_plans_patient_id_fk"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "portal_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_patient_profiles: {
        Row: {
          age: number
          auth_user_id: string
          city: string
          created_at: string
          full_name: string
          height_cm: number
          patient_id: string
          phone: string
          preferred_language: string
          weight_kg: number
        }
        Insert: {
          age: number
          auth_user_id: string
          city: string
          created_at?: string
          full_name: string
          height_cm: number
          patient_id: string
          phone?: string
          preferred_language: string
          weight_kg: number
        }
        Update: {
          age?: number
          auth_user_id?: string
          city?: string
          created_at?: string
          full_name?: string
          height_cm?: number
          patient_id?: string
          phone?: string
          preferred_language?: string
          weight_kg?: number
        }
        Relationships: [
          {
            foreignKeyName: "portal_patient_profiles_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: true
            referencedRelation: "portal_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_patients: {
        Row: {
          data: Json
          id: string
          name: string | null
          position: number
          updated_at: string
        }
        Insert: {
          data: Json
          id: string
          name?: string | null
          position?: number
          updated_at?: string
        }
        Update: {
          data?: Json
          id?: string
          name?: string | null
          position?: number
          updated_at?: string
        }
        Relationships: []
      }
      portal_pharmacist_reviews: {
        Row: {
          data: Json
          id: string
          patient_id: string | null
          pharmacist_id: string | null
          position: number
          status: string | null
          updated_at: string
        }
        Insert: {
          data: Json
          id: string
          patient_id?: string | null
          pharmacist_id?: string | null
          position?: number
          status?: string | null
          updated_at?: string
        }
        Update: {
          data?: Json
          id?: string
          patient_id?: string | null
          pharmacist_id?: string | null
          position?: number
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_pharmacist_reviews_patient_id_fk"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "portal_patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_pharmacist_reviews_pharmacist_id_fk"
            columns: ["pharmacist_id"]
            isOneToOne: false
            referencedRelation: "portal_users"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_prescription_requests: {
        Row: {
          data: Json
          id: string
          patient_id: string | null
          pharmacy_organization: string | null
          position: number
          status: string | null
          updated_at: string
        }
        Insert: {
          data: Json
          id: string
          patient_id?: string | null
          pharmacy_organization?: string | null
          position?: number
          status?: string | null
          updated_at?: string
        }
        Update: {
          data?: Json
          id?: string
          patient_id?: string | null
          pharmacy_organization?: string | null
          position?: number
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_prescription_requests_patient_id_fk"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "portal_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_questionnaire_submissions: {
        Row: {
          data: Json
          id: string
          patient_id: string | null
          position: number
          updated_at: string
        }
        Insert: {
          data: Json
          id: string
          patient_id?: string | null
          position?: number
          updated_at?: string
        }
        Update: {
          data?: Json
          id?: string
          patient_id?: string | null
          position?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_questionnaire_submissions_patient_id_fk"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "portal_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_quotations: {
        Row: {
          data: Json
          id: string
          position: number
          request_id: string | null
          status: string | null
          updated_at: string
        }
        Insert: {
          data: Json
          id: string
          position?: number
          request_id?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          data?: Json
          id?: string
          position?: number
          request_id?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_quotations_request_id_fk"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "portal_prescription_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_referrals: {
        Row: {
          assigned_to: string | null
          consultation_id: string | null
          created_by: string | null
          data: Json
          id: string
          patient_id: string | null
          position: number
          status: string | null
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          consultation_id?: string | null
          created_by?: string | null
          data: Json
          id: string
          patient_id?: string | null
          position?: number
          status?: string | null
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          consultation_id?: string | null
          created_by?: string | null
          data?: Json
          id?: string
          patient_id?: string | null
          position?: number
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_referrals_assigned_to_fk"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "portal_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_referrals_consultation_id_fk"
            columns: ["consultation_id"]
            isOneToOne: false
            referencedRelation: "portal_consultations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_referrals_created_by_fk"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "portal_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_referrals_patient_id_fk"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "portal_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_safety_escalations: {
        Row: {
          assigned_doctor_id: string | null
          data: Json
          id: string
          patient_id: string | null
          position: number
          raised_by: string | null
          status: string | null
          updated_at: string
        }
        Insert: {
          assigned_doctor_id?: string | null
          data: Json
          id: string
          patient_id?: string | null
          position?: number
          raised_by?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          assigned_doctor_id?: string | null
          data?: Json
          id?: string
          patient_id?: string | null
          position?: number
          raised_by?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_safety_escalations_assigned_doctor_id_fk"
            columns: ["assigned_doctor_id"]
            isOneToOne: false
            referencedRelation: "portal_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_safety_escalations_patient_id_fk"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "portal_patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_safety_escalations_raised_by_fk"
            columns: ["raised_by"]
            isOneToOne: false
            referencedRelation: "portal_users"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_service_payments: {
        Row: {
          data: Json
          id: string
          patient_id: string | null
          position: number
          status: string | null
          updated_at: string
        }
        Insert: {
          data: Json
          id: string
          patient_id?: string | null
          position?: number
          status?: string | null
          updated_at?: string
        }
        Update: {
          data?: Json
          id?: string
          patient_id?: string | null
          position?: number
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_service_payments_patient_id_fk"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "portal_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_users: {
        Row: {
          data: Json
          id: string
          name: string | null
          patient_id: string | null
          position: number
          role: string | null
          updated_at: string
        }
        Insert: {
          data: Json
          id: string
          name?: string | null
          patient_id?: string | null
          position?: number
          role?: string | null
          updated_at?: string
        }
        Update: {
          data?: Json
          id?: string
          name?: string | null
          patient_id?: string | null
          position?: number
          role?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_users_patient_id_fk"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "portal_patients"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      portal_consultation_note: { Args: { p_booking_id: string; p_change?: Json }; Returns: Json }
      portal_consultation_orders: { Args: { p_booking_id: string; p_change?: Json }; Returns: Json }
      portal_referral_handoffs: { Args: { p_change?: Json }; Returns: Json }
      portal_notification_inbox: { Args: { p_read_id?: string; p_read_all?: boolean }; Returns: Json }
      kyn_saved_results: { Args: { p_action?: string; p_payload?: Json }; Returns: Json }
      portal_schedule: { Args: { p_change?: Json }; Returns: Json }
      portal_can_upload_medical_document: { Args: { p_assessment_id: string }; Returns: boolean }
      assessment_list: { Args: { p_role?: string }; Returns: Json }
      assessment_submit: { Args: { submission: Json }; Returns: Json }
      assessment_update: {
        Args: { change: Json; p_role: string }
        Returns: Json
      }
      patient_onboard: { Args: { profile: Json }; Returns: Json }
      patient_profile: { Args: never; Returns: Json }
      portal_live_snapshot: { Args: { p_role?: string }; Returns: Json }
      portal_manage_staff: { Args: { change?: Json }; Returns: Json }
      portal_staff_invitations: { Args: { change?: Json }; Returns: Json }
      portal_record_staff_invite_delivery: { Args: { invitation_id: string; recipient_id: string }; Returns: boolean }
      portal_accept_staff_invite: { Args: { activate?: boolean }; Returns: string | null }
      portal_mutate: { Args: { mutation: Json; p_role: string }; Returns: Json }
      portal_session: { Args: { p_role?: string }; Returns: Json }
      portal_snapshot: { Args: { p_role?: string }; Returns: Json }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
