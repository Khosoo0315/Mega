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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      banners: {
        Row: {
          created_at: string
          id: string
          image_url: string
          is_active: boolean
          link_url: string | null
          sort_order: number
          title: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          is_active?: boolean
          link_url?: string | null
          sort_order?: number
          title?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          is_active?: boolean
          link_url?: string | null
          sort_order?: number
          title?: string | null
        }
        Relationships: []
      }
      bans: {
        Row: {
          admin_name: string
          avatar: string | null
          banned_at: string | null
          created_at: string | null
          duration: string
          expires_at: string | null
          id: string
          is_active: boolean | null
          player_name: string
          reason: string
          steam_id: string
        }
        Insert: {
          admin_name: string
          avatar?: string | null
          banned_at?: string | null
          created_at?: string | null
          duration: string
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          player_name: string
          reason: string
          steam_id: string
        }
        Update: {
          admin_name?: string
          avatar?: string | null
          banned_at?: string | null
          created_at?: string | null
          duration?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          player_name?: string
          reason?: string
          steam_id?: string
        }
        Relationships: []
      }
      billing_orders: {
        Row: {
          amount: number
          created_at: string
          currency: string
          discount_amount: number
          expires_at: string | null
          id: string
          metadata: Json | null
          paid_at: string | null
          payment_method: string | null
          product_id: string | null
          promo_code: string | null
          quantity: number
          reference_no: string | null
          status: Database["public"]["Enums"]["order_status"]
          total_amount: number
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          discount_amount?: number
          expires_at?: string | null
          id?: string
          metadata?: Json | null
          paid_at?: string | null
          payment_method?: string | null
          product_id?: string | null
          promo_code?: string | null
          quantity?: number
          reference_no?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          total_amount: number
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          discount_amount?: number
          expires_at?: string | null
          id?: string
          metadata?: Json | null
          paid_at?: string | null
          payment_method?: string | null
          product_id?: string | null
          promo_code?: string | null
          quantity?: number
          reference_no?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          total_amount?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "billing_orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "billing_products"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_payments: {
        Row: {
          created_at: string
          gateway: string
          gateway_invoice_id: string | null
          gateway_txn_id: string | null
          id: string
          order_id: string | null
          request_payload: Json | null
          response_payload: Json | null
          status: Database["public"]["Enums"]["payment_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          gateway: string
          gateway_invoice_id?: string | null
          gateway_txn_id?: string | null
          id?: string
          order_id?: string | null
          request_payload?: Json | null
          response_payload?: Json | null
          status?: Database["public"]["Enums"]["payment_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          gateway?: string
          gateway_invoice_id?: string | null
          gateway_txn_id?: string | null
          id?: string
          order_id?: string | null
          request_payload?: Json | null
          response_payload?: Json | null
          status?: Database["public"]["Enums"]["payment_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "billing_payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "billing_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_products: {
        Row: {
          code: string
          created_at: string
          currency: string
          description: string | null
          duration_unit: string | null
          duration_value: number | null
          id: string
          is_active: boolean
          metadata: Json | null
          name: string
          price: number
          type: Database["public"]["Enums"]["product_type"]
          updated_at: string
        }
        Insert: {
          code: string
          created_at?: string
          currency?: string
          description?: string | null
          duration_unit?: string | null
          duration_value?: number | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          name: string
          price?: number
          type: Database["public"]["Enums"]["product_type"]
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          currency?: string
          description?: string | null
          duration_unit?: string | null
          duration_value?: number | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          name?: string
          price?: number
          type?: Database["public"]["Enums"]["product_type"]
          updated_at?: string
        }
        Relationships: []
      }
      mutes: {
        Row: {
          admin_name: string
          avatar: string | null
          created_at: string | null
          duration: string
          expires_at: string | null
          id: string
          is_active: boolean | null
          muted_at: string | null
          player_name: string
          reason: string
          steam_id: string
          type: string | null
        }
        Insert: {
          admin_name: string
          avatar?: string | null
          created_at?: string | null
          duration: string
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          muted_at?: string | null
          player_name: string
          reason: string
          steam_id: string
          type?: string | null
        }
        Update: {
          admin_name?: string
          avatar?: string | null
          created_at?: string | null
          duration?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          muted_at?: string | null
          player_name?: string
          reason?: string
          steam_id?: string
          type?: string | null
        }
        Relationships: []
      }
      payment_settings: {
        Row: {
          config: Json
          created_at: string
          gateway: string
          id: string
          is_enabled: boolean
          updated_at: string
        }
        Insert: {
          config?: Json
          created_at?: string
          gateway: string
          id?: string
          is_enabled?: boolean
          updated_at?: string
        }
        Update: {
          config?: Json
          created_at?: string
          gateway?: string
          id?: string
          is_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          method: string
          status: string | null
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          method: string
          status?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          method?: string
          status?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          balance: number | null
          created_at: string | null
          id: string
          steam_id: string | null
          updated_at: string | null
          user_id: string
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          balance?: number | null
          created_at?: string | null
          id?: string
          steam_id?: string | null
          updated_at?: string | null
          user_id: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          balance?: number | null
          created_at?: string | null
          id?: string
          steam_id?: string | null
          updated_at?: string | null
          user_id?: string
          username?: string | null
        }
        Relationships: []
      }
      promo_codes: {
        Row: {
          code: string
          created_at: string
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean
          max_uses: number | null
          used_count: number
        }
        Insert: {
          code: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          used_count?: number
        }
        Update: {
          code?: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          used_count?: number
        }
        Relationships: []
      }
      refund_requests: {
        Row: {
          admin_note: string | null
          created_at: string
          id: string
          order_id: string | null
          reason: string
          status: Database["public"]["Enums"]["refund_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_note?: string | null
          created_at?: string
          id?: string
          order_id?: string | null
          reason: string
          status?: Database["public"]["Enums"]["refund_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          created_at?: string
          id?: string
          order_id?: string | null
          reason?: string
          status?: Database["public"]["Enums"]["refund_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "refund_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "billing_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      rentals: {
        Row: {
          created_at: string | null
          duration: number
          expires_at: string
          id: string
          price: number
          server_name: string
          status: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          duration: number
          expires_at: string
          id?: string
          price: number
          server_name: string
          status?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          duration?: number
          expires_at?: string
          id?: string
          price?: number
          server_name?: string
          status?: string | null
          user_id?: string
        }
        Relationships: []
      }
      server_favorites: {
        Row: {
          created_at: string | null
          id: string
          server_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          server_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          server_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "server_favorites_server_id_fkey"
            columns: ["server_id"]
            isOneToOne: false
            referencedRelation: "servers"
            referencedColumns: ["id"]
          },
        ]
      }
      servers: {
        Row: {
          category: string | null
          created_at: string | null
          current_players: number | null
          id: string
          image_url: string | null
          ip: string
          map: string | null
          max_players: number | null
          name: string
          port: number
          rcon_password: string | null
          status: string | null
          tags: string[] | null
          updated_at: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          current_players?: number | null
          id?: string
          image_url?: string | null
          ip: string
          map?: string | null
          max_players?: number | null
          name: string
          port?: number
          rcon_password?: string | null
          status?: string | null
          tags?: string[] | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          current_players?: number | null
          id?: string
          image_url?: string | null
          ip?: string
          map?: string | null
          max_players?: number | null
          name?: string
          port?: number
          rcon_password?: string | null
          status?: string | null
          tags?: string[] | null
          updated_at?: string | null
        }
        Relationships: []
      }
      skin_loadouts: {
        Row: {
          created_at: string | null
          equipped: boolean | null
          id: string
          image_url: string | null
          skin_name: string
          user_id: string
          weapon_name: string
          wear: string
        }
        Insert: {
          created_at?: string | null
          equipped?: boolean | null
          id?: string
          image_url?: string | null
          skin_name: string
          user_id: string
          weapon_name: string
          wear: string
        }
        Update: {
          created_at?: string | null
          equipped?: boolean | null
          id?: string
          image_url?: string | null
          skin_name?: string
          user_id?: string
          weapon_name?: string
          wear?: string
        }
        Relationships: []
      }
      user_entitlements: {
        Row: {
          created_at: string
          ends_at: string | null
          entitlement_type: string
          id: string
          metadata: Json | null
          source_order_id: string | null
          starts_at: string | null
          status: Database["public"]["Enums"]["entitlement_status"]
          user_id: string
        }
        Insert: {
          created_at?: string
          ends_at?: string | null
          entitlement_type: string
          id?: string
          metadata?: Json | null
          source_order_id?: string | null
          starts_at?: string | null
          status?: Database["public"]["Enums"]["entitlement_status"]
          user_id: string
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          entitlement_type?: string
          id?: string
          metadata?: Json | null
          source_order_id?: string | null
          starts_at?: string | null
          status?: Database["public"]["Enums"]["entitlement_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_entitlements_source_order_id_fkey"
            columns: ["source_order_id"]
            isOneToOne: false
            referencedRelation: "billing_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vip_users: {
        Row: {
          avatar: string | null
          created_at: string | null
          deaths: number | null
          expires_at: string
          id: string
          kills: number | null
          player_name: string
          steam_id: string
          tier: string | null
          total_playtime: number | null
        }
        Insert: {
          avatar?: string | null
          created_at?: string | null
          deaths?: number | null
          expires_at: string
          id?: string
          kills?: number | null
          player_name: string
          steam_id: string
          tier?: string | null
          total_playtime?: number | null
        }
        Update: {
          avatar?: string | null
          created_at?: string | null
          deaths?: number | null
          expires_at?: string
          id?: string
          kills?: number | null
          player_name?: string
          steam_id?: string
          tier?: string | null
          total_playtime?: number | null
        }
        Relationships: []
      }
      wallet_accounts: {
        Row: {
          balance: number
          updated_at: string
          user_id: string
        }
        Insert: {
          balance?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wallet_transactions: {
        Row: {
          amount: number
          balance_after: number
          balance_before: number
          created_at: string
          id: string
          note: string | null
          source_order_id: string | null
          type: Database["public"]["Enums"]["wallet_txn_type"]
          user_id: string
        }
        Insert: {
          amount: number
          balance_after?: number
          balance_before?: number
          created_at?: string
          id?: string
          note?: string | null
          source_order_id?: string | null
          type: Database["public"]["Enums"]["wallet_txn_type"]
          user_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          balance_before?: number
          created_at?: string
          id?: string
          note?: string | null
          source_order_id?: string | null
          type?: Database["public"]["Enums"]["wallet_txn_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_source_order_id_fkey"
            columns: ["source_order_id"]
            isOneToOne: false
            referencedRelation: "billing_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "wallet_accounts"
            referencedColumns: ["user_id"]
          },
        ]
      }
      webhook_logs: {
        Row: {
          created_at: string
          error_message: string | null
          event_type: string | null
          gateway: string
          id: string
          payload: Json | null
          processing_status: string | null
          verification_status: string | null
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          event_type?: string | null
          gateway: string
          id?: string
          payload?: Json | null
          processing_status?: string | null
          verification_status?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          event_type?: string | null
          gateway?: string
          id?: string
          payload?: Json | null
          processing_status?: string | null
          verification_status?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      payment_gateways_public: {
        Row: {
          gateway: string | null
          id: string | null
          is_enabled: boolean | null
        }
        Insert: {
          gateway?: string | null
          id?: string | null
          is_enabled?: boolean | null
        }
        Update: {
          gateway?: string | null
          id?: string | null
          is_enabled?: boolean | null
        }
        Relationships: []
      }
    }
    Functions: {
      billing_admin_mark_order_paid: {
        Args: { p_gateway?: string; p_order_id: string }
        Returns: Json
      }
      billing_apply_order_effects: {
        Args: { p_order_id: string }
        Returns: Json
      }
      billing_create_payment_session: {
        Args: { p_gateway: string; p_order_id: string }
        Returns: Json
      }
      billing_process_balance_payment: {
        Args: { p_order_id: string }
        Returns: Json
      }
      billing_seed_products: { Args: never; Returns: number }
      get_server_rcon_password: {
        Args: { p_server_id: string }
        Returns: string
      }
      grant_user_role: {
        Args: {
          target_role: Database["public"]["Enums"]["app_role"]
          target_user_id: string
        }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      list_admin_users: {
        Args: never
        Returns: {
          avatar_url: string
          roles: Database["public"]["Enums"]["app_role"][]
          steam_id: string
          user_id: string
          username: string
        }[]
      }
      revoke_user_role: {
        Args: {
          target_role: Database["public"]["Enums"]["app_role"]
          target_user_id: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role:
        | "user"
        | "vip"
        | "admin"
        | "super_admin"
        | "moderator"
        | "banner_manager"
        | "server_manager"
      entitlement_status: "active" | "expired" | "revoked" | "pending"
      order_status:
        | "pending"
        | "paid"
        | "failed"
        | "expired"
        | "refunded"
        | "cancelled"
      payment_status: "pending" | "success" | "failed" | "expired"
      product_type:
        | "vip"
        | "server_rental"
        | "tournament"
        | "topup"
        | "premium_unlock"
      refund_status: "pending" | "approved" | "rejected"
      wallet_txn_type:
        | "topup"
        | "purchase"
        | "refund"
        | "admin_adjust"
        | "bonus"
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
      app_role: [
        "user",
        "vip",
        "admin",
        "super_admin",
        "moderator",
        "banner_manager",
        "server_manager",
      ],
      entitlement_status: ["active", "expired", "revoked", "pending"],
      order_status: [
        "pending",
        "paid",
        "failed",
        "expired",
        "refunded",
        "cancelled",
      ],
      payment_status: ["pending", "success", "failed", "expired"],
      product_type: [
        "vip",
        "server_rental",
        "tournament",
        "topup",
        "premium_unlock",
      ],
      refund_status: ["pending", "approved", "rejected"],
      wallet_txn_type: ["topup", "purchase", "refund", "admin_adjust", "bonus"],
    },
  },
} as const
