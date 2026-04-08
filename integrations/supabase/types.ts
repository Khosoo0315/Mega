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
      app_role: "user" | "vip" | "admin"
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
      app_role: ["user", "vip", "admin"],
    },
  },
} as const
