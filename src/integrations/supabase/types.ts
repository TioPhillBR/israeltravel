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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      company_info: {
        Row: {
          about: string | null
          address: string | null
          bairro: string | null
          cep: string | null
          cidade: string | null
          company_name: string
          complemento: string | null
          email: string | null
          id: string
          logradouro: string | null
          numero: string | null
          phone: string | null
          uf: string | null
          updated_at: string
          whatsapp: string | null
        }
        Insert: {
          about?: string | null
          address?: string | null
          bairro?: string | null
          cep?: string | null
          cidade?: string | null
          company_name?: string
          complemento?: string | null
          email?: string | null
          id?: string
          logradouro?: string | null
          numero?: string | null
          phone?: string | null
          uf?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          about?: string | null
          address?: string | null
          bairro?: string | null
          cep?: string | null
          cidade?: string | null
          company_name?: string
          complemento?: string | null
          email?: string | null
          id?: string
          logradouro?: string | null
          numero?: string | null
          phone?: string | null
          uf?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      contact_leads: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          whatsapp: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          whatsapp?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      faqs: {
        Row: {
          answer: string
          created_at: string
          id: string
          order_index: number | null
          question: string
          updated_at: string
        }
        Insert: {
          answer: string
          created_at?: string
          id?: string
          order_index?: number | null
          question: string
          updated_at?: string
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          order_index?: number | null
          question?: string
          updated_at?: string
        }
        Relationships: []
      }
      flight_leads: {
        Row: {
          adults: number
          children: number
          children_ages: string | null
          created_at: string
          departure_date: string
          destination: string
          email: string
          id: string
          name: string
          origin: string
          return_date: string
          total_people: number
          whatsapp: string
        }
        Insert: {
          adults: number
          children?: number
          children_ages?: string | null
          created_at?: string
          departure_date: string
          destination: string
          email: string
          id?: string
          name: string
          origin: string
          return_date: string
          total_people: number
          whatsapp: string
        }
        Update: {
          adults?: number
          children?: number
          children_ages?: string | null
          created_at?: string
          departure_date?: string
          destination?: string
          email?: string
          id?: string
          name?: string
          origin?: string
          return_date?: string
          total_people?: number
          whatsapp?: string
        }
        Relationships: []
      }
      gallery_images: {
        Row: {
          alt_text: string | null
          category: string | null
          created_at: string
          group_id: string | null
          id: string
          order_index: number | null
          url: string
          year: number | null
        }
        Insert: {
          alt_text?: string | null
          category?: string | null
          created_at?: string
          group_id?: string | null
          id?: string
          order_index?: number | null
          url: string
          year?: number | null
        }
        Update: {
          alt_text?: string | null
          category?: string | null
          created_at?: string
          group_id?: string | null
          id?: string
          order_index?: number | null
          url?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "gallery_images_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "travel_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      pages: {
        Row: {
          content: string
          id: string
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          content: string
          id?: string
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          id?: string
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      social_media: {
        Row: {
          created_at: string
          icon_name: string
          id: string
          order_index: number | null
          platform: string
          url: string
        }
        Insert: {
          created_at?: string
          icon_name: string
          id?: string
          order_index?: number | null
          platform: string
          url: string
        }
        Update: {
          created_at?: string
          icon_name?: string
          id?: string
          order_index?: number | null
          platform?: string
          url?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          created_at: string
          id: string
          thumbnail_url: string | null
          title: string
          video_url: string
        }
        Insert: {
          created_at?: string
          id?: string
          thumbnail_url?: string | null
          title: string
          video_url: string
        }
        Update: {
          created_at?: string
          id?: string
          thumbnail_url?: string | null
          title?: string
          video_url?: string
        }
        Relationships: []
      }
      travel_group_costs: {
        Row: {
          aereo_domestico: number
          aereo_internacional: number
          ajuda_ministerial: number
          created_at: string
          custo_operacional: number
          group_id: string
          id: string
          lucro: number
          markup_percentual: number
          outros_custos: Json
          preco_venda: number
          seguro_viagem: number
          taxas_terceiros: number
          terrestre: number
          total_custos: number
          updated_at: string
        }
        Insert: {
          aereo_domestico?: number
          aereo_internacional?: number
          ajuda_ministerial?: number
          created_at?: string
          custo_operacional?: number
          group_id: string
          id?: string
          lucro?: number
          markup_percentual?: number
          outros_custos?: Json
          preco_venda?: number
          seguro_viagem?: number
          taxas_terceiros?: number
          terrestre?: number
          total_custos?: number
          updated_at?: string
        }
        Update: {
          aereo_domestico?: number
          aereo_internacional?: number
          ajuda_ministerial?: number
          created_at?: string
          custo_operacional?: number
          group_id?: string
          id?: string
          lucro?: number
          markup_percentual?: number
          outros_custos?: Json
          preco_venda?: number
          seguro_viagem?: number
          taxas_terceiros?: number
          terrestre?: number
          total_custos?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "travel_group_costs_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: true
            referencedRelation: "travel_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      travel_groups: {
        Row: {
          created_at: string
          daily_schedule: Json | null
          description: string | null
          destinations: Json | null
          documents_requirements: string | null
          gallery_images: Json | null
          id: string
          image_url: string | null
          included_items: Json | null
          itinerary: string | null
          not_included_items: Json | null
          price: number | null
          status: string
          testimonials: Json | null
          title: string
          updated_at: string
          year: number
        }
        Insert: {
          created_at?: string
          daily_schedule?: Json | null
          description?: string | null
          destinations?: Json | null
          documents_requirements?: string | null
          gallery_images?: Json | null
          id?: string
          image_url?: string | null
          included_items?: Json | null
          itinerary?: string | null
          not_included_items?: Json | null
          price?: number | null
          status?: string
          testimonials?: Json | null
          title: string
          updated_at?: string
          year: number
        }
        Update: {
          created_at?: string
          daily_schedule?: Json | null
          description?: string | null
          destinations?: Json | null
          documents_requirements?: string | null
          gallery_images?: Json | null
          id?: string
          image_url?: string | null
          included_items?: Json | null
          itinerary?: string | null
          not_included_items?: Json | null
          price?: number | null
          status?: string
          testimonials?: Json | null
          title?: string
          updated_at?: string
          year?: number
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
          role?: Database["public"]["Enums"]["app_role"]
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user" | "cliente"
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
      app_role: ["admin", "user", "cliente"],
    },
  },
} as const
