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
      customer_reviews: {
        Row: {
          city: string | null
          created_at: string
          id: string
          name: string
          product: string | null
          rating: number
          text: string
        }
        Insert: {
          city?: string | null
          created_at?: string
          id?: string
          name: string
          product?: string | null
          rating: number
          text: string
        }
        Update: {
          city?: string | null
          created_at?: string
          id?: string
          name?: string
          product?: string | null
          rating?: number
          text?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_name: string
          quantity: number
          size_label: string
          unit_price_paise: number
          variant_id: string | null
        }
        Insert: {
          id?: string
          order_id: string
          product_name: string
          quantity: number
          size_label: string
          unit_price_paise: number
          variant_id?: string | null
        }
        Update: {
          id?: string
          order_id?: string
          product_name?: string
          quantity?: number
          size_label?: string
          unit_price_paise?: number
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          access_code: string
          customer_id: string | null
          reward_number: number | null
          address_line1: string
          address_line2: string
          city: string
          created_at: string
          email: string
          failure_reason: string
          fulfilment_status: string
          full_name: string
          id: string
          order_number: string
          paid_at: string | null
          phone: string
          pincode: string
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          shipping_paise: number
          state: string
          status: string
          subtotal_paise: number
          tax_paise: number
          total_paise: number
          updated_at: string
        }
        Insert: {
          access_code?: string
          customer_id?: string | null
          reward_number?: number | null
          address_line1: string
          address_line2?: string
          city: string
          created_at?: string
          email: string
          failure_reason?: string
          fulfilment_status?: string
          full_name: string
          id?: string
          order_number?: string
          paid_at?: string | null
          phone: string
          pincode: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          shipping_paise: number
          state: string
          status?: string
          subtotal_paise: number
          tax_paise: number
          total_paise: number
          updated_at?: string
        }
        Update: {
          access_code?: string
          customer_id?: string | null
          reward_number?: number | null
          address_line1?: string
          address_line2?: string
          city?: string
          created_at?: string
          email?: string
          failure_reason?: string
          fulfilment_status?: string
          full_name?: string
          id?: string
          order_number?: string
          paid_at?: string | null
          phone?: string
          pincode?: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          shipping_paise?: number
          state?: string
          status?: string
          subtotal_paise?: number
          tax_paise?: number
          total_paise?: number
          updated_at?: string
        }
        Relationships: []
      }
      product_variants: {
        Row: {
          created_at: string
          id: string
          price_paise: number
          product_id: string
          size_label: string
          sort_order: number
          stock: number
        }
        Insert: {
          created_at?: string
          id?: string
          price_paise: number
          product_id: string
          size_label: string
          sort_order?: number
          stock?: number
        }
        Update: {
          created_at?: string
          id?: string
          price_paise?: number
          product_id?: string
          size_label?: string
          sort_order?: number
          stock?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          active: boolean
          base_notes: string
          character: string
          concentration: string
          created_at: string
          description: string
          family: string
          gallery: string[]
          heart_notes: string
          id: string
          image_url: string
          ingredients: string
          name: string
          occasion: string
          performance: string
          safety: string
          short_description: string
          slug: string
          sort_order: number
          top_notes: string
          updated_at: string
          usage: string
        }
        Insert: {
          active?: boolean
          base_notes?: string
          character?: string
          concentration?: string
          created_at?: string
          description?: string
          family?: string
          gallery?: string[]
          heart_notes?: string
          id?: string
          image_url?: string
          ingredients?: string
          name: string
          occasion?: string
          performance?: string
          safety?: string
          short_description?: string
          slug: string
          sort_order?: number
          top_notes?: string
          updated_at?: string
          usage?: string
        }
        Update: {
          active?: boolean
          base_notes?: string
          character?: string
          concentration?: string
          created_at?: string
          description?: string
          family?: string
          gallery?: string[]
          heart_notes?: string
          id?: string
          image_url?: string
          ingredients?: string
          name?: string
          occasion?: string
          performance?: string
          safety?: string
          short_description?: string
          slug?: string
          sort_order?: number
          top_notes?: string
          updated_at?: string
          usage?: string
        }
        Relationships: []
      }
      store_settings: {
        Row: {
          address: string
          business_name: string
          facebook_url: string
          free_shipping_over_paise: number
          gstin: string
          id: number
          instagram_url: string
          phone: string
          shipping_fee_paise: number
          support_email: string
          tax_percent: number
          updated_at: string
        }
        Insert: {
          address?: string
          business_name?: string
          facebook_url?: string
          free_shipping_over_paise?: number
          gstin?: string
          id?: number
          instagram_url?: string
          phone?: string
          shipping_fee_paise?: number
          support_email?: string
          tax_percent?: number
          updated_at?: string
        }
        Update: {
          address?: string
          business_name?: string
          facebook_url?: string
          free_shipping_over_paise?: number
          gstin?: string
          id?: number
          instagram_url?: string
          phone?: string
          shipping_fee_paise?: number
          support_email?: string
          tax_percent?: number
          updated_at?: string
        }
        Relationships: []
      }
      support_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          thread_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          thread_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "support_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      support_threads: {
        Row: {
          created_at: string
          handoff_email: string | null
          handoff_note: string
          id: string
          order_number: string | null
          status: string
          title: string
          updated_at: string
          visitor_key: string
        }
        Insert: {
          created_at?: string
          handoff_email?: string | null
          handoff_note?: string
          id?: string
          order_number?: string | null
          status?: string
          title?: string
          updated_at?: string
          visitor_key: string
        }
        Update: {
          created_at?: string
          handoff_email?: string | null
          handoff_note?: string
          id?: string
          order_number?: string | null
          status?: string
          title?: string
          updated_at?: string
          visitor_key?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      customer_balance: {
        Args: { _customer: string }
        Returns: { spent: number; redeemed: number }[]
      }
      claim_bottle: {
        Args: { _customer: string; _variant: string; _ship_to: string; _expected: number }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      mark_order_paid: {
        Args: { _payment_id: string; _razorpay_order_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
