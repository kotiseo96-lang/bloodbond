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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      blog_posts: {
        Row: {
          content: string
          cover_image_url: string | null
          created_at: string
          excerpt: string
          id: string
          meta_description: string | null
          meta_title: string | null
          published_at: string | null
          slug: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          content: string
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      camp_volunteers: {
        Row: {
          camp_id: string
          created_at: string
          email: string
          experience: string
          id: string
          name: string
          phone: string
          profession: string
          status: string
        }
        Insert: {
          camp_id: string
          created_at?: string
          email: string
          experience?: string
          id?: string
          name: string
          phone: string
          profession: string
          status?: string
        }
        Update: {
          camp_id?: string
          created_at?: string
          email?: string
          experience?: string
          id?: string
          name?: string
          phone?: string
          profession?: string
          status?: string
        }
        Relationships: []
      }
      cms_pages: {
        Row: {
          content: string
          created_at: string | null
          created_by: string | null
          id: string
          slug: string
          status: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          content: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          slug: string
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          content?: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          slug?: string
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      donation_camps: {
        Row: {
          city: string
          created_at: string
          description: string
          ends_at: string
          id: string
          starts_at: string
          status: string
          title: string
          updated_at: string
          venue: string
          volunteers_required: number
          volunteers_selected: number
        }
        Insert: {
          city: string
          created_at?: string
          description?: string
          ends_at: string
          id?: string
          starts_at: string
          status?: string
          title: string
          updated_at?: string
          venue: string
          volunteers_required: number
          volunteers_selected?: number
        }
        Update: {
          city?: string
          created_at?: string
          description?: string
          ends_at?: string
          id?: string
          starts_at?: string
          status?: string
          title?: string
          updated_at?: string
          venue?: string
          volunteers_required?: number
          volunteers_selected?: number
        }
        Relationships: []
      }
      job_applications: {
        Row: {
          created_at: string
          email: string
          experience: string
          id: string
          name: string
          phone: string
          resume_url: string | null
          status: string
          vacancy_id: string
        }
        Insert: {
          created_at?: string
          email: string
          experience?: string
          id?: string
          name: string
          phone: string
          resume_url?: string | null
          status?: string
          vacancy_id: string
        }
        Update: {
          created_at?: string
          email?: string
          experience?: string
          id?: string
          name?: string
          phone?: string
          resume_url?: string | null
          status?: string
          vacancy_id?: string
        }
        Relationships: []
      }
      job_vacancies: {
        Row: {
          closes_on: string | null
          created_at: string
          description: string
          employment_type: string
          experience: string
          id: string
          location: string
          openings: number
          salary: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          closes_on?: string | null
          created_at?: string
          description: string
          employment_type: string
          experience?: string
          id?: string
          location: string
          openings?: number
          salary?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          closes_on?: string | null
          created_at?: string
          description?: string
          employment_type?: string
          experience?: string
          id?: string
          location?: string
          openings?: number
          salary?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      page_sections: {
        Row: {
          content: Json
          page: string
          section: string
          updated_at: string
        }
        Insert: {
          content: Json
          page: string
          section: string
          updated_at?: string
        }
        Update: {
          content?: Json
          page?: string
          section?: string
          updated_at?: string
        }
        Relationships: []
      }
      seo_metadata: {
        Row: {
          canonical_url: string | null
          created_at: string | null
          id: string
          meta_description: string | null
          meta_keywords: string[] | null
          meta_title: string | null
          og_image: string | null
          page_id: string | null
          page_type: string
          schema_json: Json | null
        }
        Insert: {
          canonical_url?: string | null
          created_at?: string | null
          id?: string
          meta_description?: string | null
          meta_keywords?: string[] | null
          meta_title?: string | null
          og_image?: string | null
          page_id?: string | null
          page_type: string
          schema_json?: Json | null
        }
        Update: {
          canonical_url?: string | null
          created_at?: string | null
          id?: string
          meta_description?: string | null
          meta_keywords?: string[] | null
          meta_title?: string | null
          og_image?: string | null
          page_id?: string | null
          page_type?: string
          schema_json?: Json | null
        }
        Relationships: []
      }
      blood_banks: {
        Row: {
          address: string
          city: string
          created_at: string
          email: string
          id: string
          is_active: boolean
          latitude: number | null
          longitude: number | null
          name: string
          operating_hours: string | null
          phone: string
          state: string | null
          state_id: string | null
          city_id: string | null
          area_id: string | null
          updated_at: string
          user_id: string
          zip_code: string | null
        }
        Insert: {
          address: string
          city?: string
          created_at?: string
          email: string
          id?: string
          is_active?: boolean
          latitude?: number | null
          longitude?: number | null
          name: string
          operating_hours?: string | null
          phone: string
          state?: string | null
          state_id?: string | null
          city_id?: string | null
          area_id?: string | null
          updated_at?: string
          user_id: string
          zip_code?: string | null
        }
        Update: {
          address?: string
          city?: string
          created_at?: string
          email?: string
          id?: string
          is_active?: boolean
          latitude?: number | null
          longitude?: number | null
          name?: string
          operating_hours?: string | null
          phone?: string
          state?: string | null
          state_id?: string | null
          city_id?: string | null
          area_id?: string | null
          updated_at?: string
          user_id?: string
          zip_code?: string | null
        }
        Relationships: []
      }
      blood_stock: {
        Row: {
          blood_bank_id: string
          blood_group: Database["public"]["Enums"]["blood_group"]
          created_at: string
          id: string
          last_updated_at: string
          units_available: number
        }
        Insert: {
          blood_bank_id: string
          blood_group: Database["public"]["Enums"]["blood_group"]
          created_at?: string
          id?: string
          last_updated_at?: string
          units_available?: number
        }
        Update: {
          blood_bank_id?: string
          blood_group?: Database["public"]["Enums"]["blood_group"]
          created_at?: string
          id?: string
          last_updated_at?: string
          units_available?: number
        }
        Relationships: [
          {
            foreignKeyName: "blood_stock_blood_bank_id_fkey"
            columns: ["blood_bank_id"]
            isOneToOne: false
            referencedRelation: "blood_banks"
            referencedColumns: ["id"]
          },
        ]
      }
      hospitals: {
        Row: {
          address: string
          city: string
          created_at: string
          email: string
          id: string
          is_active: boolean
          latitude: number | null
          longitude: number | null
          name: string
          phone: string
          state: string | null
          state_id: string | null
          city_id: string | null
          area_id: string | null
          operating_hours: string | null
          updated_at: string
          user_id: string
          zip_code: string | null
        }
        Insert: {
          address: string
          city?: string
          created_at?: string
          email: string
          id?: string
          is_active?: boolean
          latitude?: number | null
          longitude?: number | null
          name: string
          phone: string
          state?: string | null
          state_id?: string | null
          city_id?: string | null
          area_id?: string | null
          operating_hours?: string | null
          updated_at?: string
          user_id: string
          zip_code?: string | null
        }
        Update: {
          address?: string
          city?: string
          created_at?: string
          email?: string
          id?: string
          is_active?: boolean
          latitude?: number | null
          longitude?: number | null
          name?: string
          phone?: string
          state?: string | null
          state_id?: string | null
          city_id?: string | null
          area_id?: string | null
          operating_hours?: string | null
          updated_at?: string
          user_id?: string
          zip_code?: string | null
        }
        Relationships: []
      }
      orders: {
        Row: {
          blood_bank_id: string
          blood_group: Database["public"]["Enums"]["blood_group"]
          created_at: string
          hospital_id: string | null
          guest_id: string | null
          id: string
          notes: string | null
          patient_name: string | null
          patient_age: number | null
          patient_gender: string | null
          doctor_name: string | null
          doctor_registration_number: string | null
          prescription_image_url: string | null
          approved_at: string | null
          ready_at: string | null
          dispatched_at: string | null
          delivered_at: string | null
          status: Database["public"]["Enums"]["order_status"]
          status_updated_at: string
          units_requested: number
          updated_at: string
          urgency: Database["public"]["Enums"]["urgency_level"]
        }
        Insert: {
          blood_bank_id: string
          blood_group: Database["public"]["Enums"]["blood_group"]
          created_at?: string
          hospital_id?: string | null
          guest_id?: string | null
          id?: string
          notes?: string | null
          patient_name?: string | null
          patient_age?: number | null
          patient_gender?: string | null
          doctor_name?: string | null
          doctor_registration_number?: string | null
          prescription_image_url?: string | null
          approved_at?: string | null
          ready_at?: string | null
          dispatched_at?: string | null
          delivered_at?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          status_updated_at?: string
          units_requested: number
          updated_at?: string
          urgency?: Database["public"]["Enums"]["urgency_level"]
        }
        Update: {
          blood_bank_id?: string
          blood_group?: Database["public"]["Enums"]["blood_group"]
          created_at?: string
          hospital_id?: string | null
          guest_id?: string | null
          id?: string
          notes?: string | null
          patient_name?: string | null
          patient_age?: number | null
          patient_gender?: string | null
          doctor_name?: string | null
          doctor_registration_number?: string | null
          prescription_image_url?: string | null
          approved_at?: string | null
          ready_at?: string | null
          dispatched_at?: string | null
          delivered_at?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          status_updated_at?: string
          units_requested?: number
          updated_at?: string
          urgency?: Database["public"]["Enums"]["urgency_level"]
        }
        Relationships: [
          {
            foreignKeyName: "orders_blood_bank_id_fkey"
            columns: ["blood_bank_id"]
            isOneToOne: false
            referencedRelation: "blood_banks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      cms_content: {
        Row: {
          id: string
          section: string
          title: string
          subtitle: string | null
          content: string
          description: string | null
          is_published: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          section: string
          title: string
          subtitle?: string | null
          content: string
          description?: string | null
          is_published?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          section?: string
          title?: string
          subtitle?: string | null
          content?: string
          description?: string | null
          is_published?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      donors: {
        Row: {
          id: string
          name: string
          email: string
          phone: string
          city: string
          area: string
          blood_group: string
          last_donation_date: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          phone: string
          city: string
          area: string
          blood_group: string
          last_donation_date: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          phone?: string
          city?: string
          area?: string
          blood_group?: string
          last_donation_date?: string
          created_at?: string
        }
        Relationships: []
      }
      guests: {
        Row: {
          id: string
          name: string
          phone: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          phone: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          phone?: string
          created_at?: string
        }
        Relationships: []
      }
      inquiries: {
        Row: {
          id: string
          donor_id: string | null
          sender_name: string
          sender_email: string
          sender_phone: string
          category: string
          subject: string
          message: string
          status: string
          priority: string
          admin_response: string | null
          responded_by: string | null
          responded_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          donor_id?: string | null
          sender_name: string
          sender_email: string
          sender_phone: string
          category: string
          subject: string
          message: string
          status?: string
          priority?: string
          admin_response?: string | null
          responded_by?: string | null
          responded_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          donor_id?: string | null
          sender_name?: string
          sender_email?: string
          sender_phone?: string
          category?: string
          subject?: string
          message?: string
          status?: string
          priority?: string
          admin_response?: string | null
          responded_by?: string | null
          responded_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      states: {
        Row: {
          id: string
          name: string
        }
        Insert: {
          id?: string
          name: string
        }
        Update: {
          id?: string
          name?: string
        }
        Relationships: []
      }
      cities: {
        Row: {
          id: string
          name: string
          state_id: string
        }
        Insert: {
          id?: string
          name: string
          state_id: string
        }
        Update: {
          id?: string
          name?: string
          state_id?: string
        }
        Relationships: []
      }
      areas: {
        Row: {
          id: string
          name: string
          city_id: string
        }
        Insert: {
          id?: string
          name: string
          city_id: string
        }
        Update: {
          id?: string
          name?: string
          city_id?: string
        }
        Relationships: []
      }
      theme_settings: {
        Row: {
          id: string
          primary_color: string
          secondary_color: string
          accent_color: string
          background_color: string
          text_color: string
          card_background: string
          border_color: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          primary_color: string
          secondary_color: string
          accent_color: string
          background_color: string
          text_color: string
          card_background: string
          border_color: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          primary_color?: string
          secondary_color?: string
          accent_color?: string
          background_color?: string
          text_color?: string
          card_background?: string
          border_color?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_to_camp: {
        Args: {
          p_camp_id: string
          p_email: string
          p_experience: string
          p_name: string
          p_phone: string
          p_profession: string
        }
        Returns: undefined
      }
      apply_to_vacancy: {
        Args: {
          p_email: string
          p_experience: string
          p_name: string
          p_phone: string
          p_resume_url: string
          p_vacancy_id: string
        }
        Returns: undefined
      }
      get_user_blood_bank_id: { Args: { _user_id: string }; Returns: string }
      get_user_hospital_id: { Args: { _user_id: string }; Returns: string }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "blood_bank" | "hospital"
      blood_group: "A+" | "A-" | "B+" | "B-" | "O+" | "O-" | "AB+" | "AB-"
      order_status:
        | "pending"
        | "approved"
        | "ready"
        | "dispatched"
        | "delivered"
        | "cancelled"
      urgency_level: "routine" | "urgent" | "emergency"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "blood_bank", "hospital"],
      blood_group: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"],
      order_status: [
        "pending",
        "approved",
        "ready",
        "dispatched",
        "delivered",
        "cancelled",
      ],
      urgency_level: ["routine", "urgent", "emergency"],
    },
  },
} as const
