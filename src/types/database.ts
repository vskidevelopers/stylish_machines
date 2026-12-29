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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          actor_admin_id: string | null
          after_data: Json | null
          before_data: Json | null
          created_at: string
          description: string | null
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: unknown
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_admin_id?: string | null
          after_data?: Json | null
          before_data?: Json | null
          created_at?: string
          description?: string | null
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: unknown
        }
        Update: {
          action?: string
          actor_admin_id?: string | null
          after_data?: Json | null
          before_data?: Json | null
          created_at?: string
          description?: string | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: unknown
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_actor_admin_id_fkey"
            columns: ["actor_admin_id"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_users: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          is_active: boolean
          last_login_at: string | null
          phone: string | null
          role: Database["public"]["Enums"]["admin_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id: string
          is_active?: boolean
          last_login_at?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["admin_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean
          last_login_at?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["admin_role"]
          updated_at?: string
        }
        Relationships: []
      }
      business_locations: {
        Row: {
          address: string
          city: string
          country: string
          county: string | null
          created_at: string
          email: string | null
          id: string
          is_active: boolean
          is_primary: boolean
          latitude: number | null
          longitude: number | null
          name: string
          opening_hours: Json | null
          phone: string | null
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address: string
          city: string
          country?: string
          county?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          is_primary?: boolean
          latitude?: number | null
          longitude?: number | null
          name: string
          opening_hours?: Json | null
          phone?: string | null
          slug: string
          updated_at?: string
        }
        Update: {
          address?: string
          city?: string
          country?: string
          county?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          is_primary?: boolean
          latitude?: number | null
          longitude?: number | null
          name?: string
          opening_hours?: Json | null
          phone?: string | null
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      communication_logs: {
        Row: {
          channel: Database["public"]["Enums"]["contact_channel"]
          communicated_at: string
          contact_id: string
          created_at: string
          direction: Database["public"]["Enums"]["communication_direction"]
          id: string
          logged_by: string | null
          related_entity_id: string | null
          related_entity_type: string | null
          subject: string | null
          summary: string
        }
        ComputedFields: never
        Insert: {
          channel: Database["public"]["Enums"]["contact_channel"]
          communicated_at?: string
          contact_id: string
          created_at?: string
          direction: Database["public"]["Enums"]["communication_direction"]
          id?: string
          logged_by?: string | null
          related_entity_id?: string | null
          related_entity_type?: string | null
          subject?: string | null
          summary: string
        }
        Update: {
          channel?: Database["public"]["Enums"]["contact_channel"]
          communicated_at?: string
          contact_id?: string
          created_at?: string
          direction?: Database["public"]["Enums"]["communication_direction"]
          id?: string
          logged_by?: string | null
          related_entity_id?: string | null
          related_entity_type?: string | null
          subject?: string | null
          summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "communication_logs_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communication_logs_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communication_logs_logged_by_fkey"
            columns: ["logged_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
      consent_records: {
        Row: {
          accepted: boolean
          accepted_at: string
          consent_type: string
          contact_id: string | null
          id: string
          policy_version: string
          source: string | null
          submission_id: string
          submission_type: string
        }
        ComputedFields: never
        Insert: {
          accepted: boolean
          accepted_at?: string
          consent_type: string
          contact_id?: string | null
          id?: string
          policy_version: string
          source?: string | null
          submission_id: string
          submission_type: string
        }
        Update: {
          accepted?: boolean
          accepted_at?: string
          consent_type?: string
          contact_id?: string | null
          id?: string
          policy_version?: string
          source?: string | null
          submission_id?: string
          submission_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "consent_records_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consent_records_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          location_text: string | null
          notes: string | null
          phone: string
          preferred_channel:
            | Database["public"]["Enums"]["contact_channel"]
            | null
          updated_at: string
          whatsapp_phone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          location_text?: string | null
          notes?: string | null
          phone: string
          preferred_channel?:
            | Database["public"]["Enums"]["contact_channel"]
            | null
          updated_at?: string
          whatsapp_phone?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          location_text?: string | null
          notes?: string | null
          phone?: string
          preferred_channel?:
            | Database["public"]["Enums"]["contact_channel"]
            | null
          updated_at?: string
          whatsapp_phone?: string | null
        }
        Relationships: []
      }
      content_pages: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          id: string
          og_image_path: string | null
          page_type: string
          published_at: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          status: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          og_image_path?: string | null
          page_type: string
          published_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          status?: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          og_image_path?: string | null
          page_type?: string
          published_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["content_status"]
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_pages_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
      enquiry_activities: {
        Row: {
          activity_type: Database["public"]["Enums"]["enquiry_activity_type"]
          created_at: string
          description: string
          enquiry_id: string
          id: string
          next_action_at: string | null
          outcome: string | null
          performed_by: string | null
        }
        ComputedFields: never
        Insert: {
          activity_type: Database["public"]["Enums"]["enquiry_activity_type"]
          created_at?: string
          description: string
          enquiry_id: string
          id?: string
          next_action_at?: string | null
          outcome?: string | null
          performed_by?: string | null
        }
        Update: {
          activity_type?: Database["public"]["Enums"]["enquiry_activity_type"]
          created_at?: string
          description?: string
          enquiry_id?: string
          id?: string
          next_action_at?: string | null
          outcome?: string | null
          performed_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "enquiry_activities_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "sales_enquiries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enquiry_activities_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_enquiries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enquiry_activities_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
      faqs: {
        Row: {
          answer: string
          category: string
          created_at: string
          display_order: number
          id: string
          is_published: boolean
          question: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          category: string
          created_at?: string
          display_order?: number
          id?: string
          is_published?: boolean
          question: string
          updated_at?: string
        }
        Update: {
          answer?: string
          category?: string
          created_at?: string
          display_order?: number
          id?: string
          is_published?: boolean
          question?: string
          updated_at?: string
        }
        Relationships: []
      }
      featured_vehicles: {
        Row: {
          created_at: string
          created_by: string | null
          display_order: number
          ends_at: string | null
          id: string
          is_active: boolean
          placement_key: string
          starts_at: string | null
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          display_order?: number
          ends_at?: string | null
          id?: string
          is_active?: boolean
          placement_key?: string
          starts_at?: string | null
          vehicle_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          display_order?: number
          ends_at?: string | null
          id?: string
          is_active?: boolean
          placement_key?: string
          starts_at?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "featured_vehicles_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "featured_vehicles_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "public_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "featured_vehicles_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      hire_availability_blocks: {
        Row: {
          block_type: Database["public"]["Enums"]["availability_block_type"]
          created_at: string
          created_by: string | null
          ends_at: string
          hire_request_id: string | null
          hire_vehicle_id: string
          id: string
          reason: string | null
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          block_type: Database["public"]["Enums"]["availability_block_type"]
          created_at?: string
          created_by?: string | null
          ends_at: string
          hire_request_id?: string | null
          hire_vehicle_id: string
          id?: string
          reason?: string | null
          starts_at: string
        }
        Update: {
          block_type?: Database["public"]["Enums"]["availability_block_type"]
          created_at?: string
          created_by?: string | null
          ends_at?: string
          hire_request_id?: string | null
          hire_vehicle_id?: string
          id?: string
          reason?: string | null
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hire_availability_blocks_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_availability_blocks_hire_request_id_fkey"
            columns: ["hire_request_id"]
            isOneToOne: false
            referencedRelation: "hire_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_availability_blocks_hire_request_id_fkey"
            columns: ["hire_request_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_hire_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_availability_blocks_hire_vehicle_id_fkey"
            columns: ["hire_vehicle_id"]
            isOneToOne: false
            referencedRelation: "hire_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_availability_blocks_hire_vehicle_id_fkey"
            columns: ["hire_vehicle_id"]
            isOneToOne: false
            referencedRelation: "public_hire_vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      hire_request_activities: {
        Row: {
          activity_type: string
          created_at: string
          description: string
          hire_request_id: string
          id: string
          performed_by: string | null
          status_after:
            | Database["public"]["Enums"]["hire_request_status"]
            | null
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          created_at?: string
          description: string
          hire_request_id: string
          id?: string
          performed_by?: string | null
          status_after?:
            | Database["public"]["Enums"]["hire_request_status"]
            | null
        }
        Update: {
          activity_type?: string
          created_at?: string
          description?: string
          hire_request_id?: string
          id?: string
          performed_by?: string | null
          status_after?:
            | Database["public"]["Enums"]["hire_request_status"]
            | null
        }
        Relationships: [
          {
            foreignKeyName: "hire_request_activities_hire_request_id_fkey"
            columns: ["hire_request_id"]
            isOneToOne: false
            referencedRelation: "hire_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_request_activities_hire_request_id_fkey"
            columns: ["hire_request_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_hire_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_request_activities_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
      hire_requests: {
        Row: {
          assigned_to: string | null
          cancelled_at: string | null
          confirmed_at: string | null
          created_at: string
          currency: string
          customer_contact_id: string
          driver_required: boolean
          estimated_days: number | null
          hire_vehicle_id: string
          id: string
          internal_notes: string | null
          pickup_at: string
          pickup_location: string | null
          quoted_amount: number | null
          request_code: string
          return_at: string
          return_location: string | null
          special_requests: string | null
          status: Database["public"]["Enums"]["hire_request_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          cancelled_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          currency?: string
          customer_contact_id: string
          driver_required?: boolean
          estimated_days?: number | null
          hire_vehicle_id: string
          id?: string
          internal_notes?: string | null
          pickup_at: string
          pickup_location?: string | null
          quoted_amount?: number | null
          request_code: string
          return_at: string
          return_location?: string | null
          special_requests?: string | null
          status?: Database["public"]["Enums"]["hire_request_status"]
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          cancelled_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          currency?: string
          customer_contact_id?: string
          driver_required?: boolean
          estimated_days?: number | null
          hire_vehicle_id?: string
          id?: string
          internal_notes?: string | null
          pickup_at?: string
          pickup_location?: string | null
          quoted_amount?: number | null
          request_code?: string
          return_at?: string
          return_location?: string | null
          special_requests?: string | null
          status?: Database["public"]["Enums"]["hire_request_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hire_requests_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_requests_customer_contact_id_fkey"
            columns: ["customer_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_requests_customer_contact_id_fkey"
            columns: ["customer_contact_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_requests_hire_vehicle_id_fkey"
            columns: ["hire_vehicle_id"]
            isOneToOne: false
            referencedRelation: "hire_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_requests_hire_vehicle_id_fkey"
            columns: ["hire_vehicle_id"]
            isOneToOne: false
            referencedRelation: "public_hire_vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      hire_vehicle_images: {
        Row: {
          alt_text: string | null
          created_at: string
          display_order: number
          hire_vehicle_id: string
          id: string
          is_cover: boolean
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          created_at?: string
          display_order?: number
          hire_vehicle_id: string
          id?: string
          is_cover?: boolean
          storage_path: string
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          display_order?: number
          hire_vehicle_id?: string
          id?: string
          is_cover?: boolean
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "hire_vehicle_images_hire_vehicle_id_fkey"
            columns: ["hire_vehicle_id"]
            isOneToOne: false
            referencedRelation: "hire_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_vehicle_images_hire_vehicle_id_fkey"
            columns: ["hire_vehicle_id"]
            isOneToOne: false
            referencedRelation: "public_hire_vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      hire_vehicles: {
        Row: {
          body_type: Database["public"]["Enums"]["vehicle_body_type"] | null
          created_at: string
          currency: string
          daily_rate: number
          description: string
          display_name: string
          driver_option: Database["public"]["Enums"]["driver_option"]
          extra_km_rate: number | null
          fuel_type: Database["public"]["Enums"]["fuel_type"] | null
          has_air_conditioning: boolean
          hire_code: string
          id: string
          included_daily_km: number | null
          is_featured: boolean
          location_text: string | null
          luggage_capacity: string | null
          minimum_days: number
          monthly_rate: number | null
          sales_vehicle_id: string | null
          seating_capacity: number | null
          security_deposit: number | null
          status: Database["public"]["Enums"]["hire_vehicle_status"]
          transmission: Database["public"]["Enums"]["transmission_type"] | null
          updated_at: string
          weekly_rate: number | null
        }
        ComputedFields: never
        Insert: {
          body_type?: Database["public"]["Enums"]["vehicle_body_type"] | null
          created_at?: string
          currency?: string
          daily_rate: number
          description: string
          display_name: string
          driver_option?: Database["public"]["Enums"]["driver_option"]
          extra_km_rate?: number | null
          fuel_type?: Database["public"]["Enums"]["fuel_type"] | null
          has_air_conditioning?: boolean
          hire_code: string
          id?: string
          included_daily_km?: number | null
          is_featured?: boolean
          location_text?: string | null
          luggage_capacity?: string | null
          minimum_days?: number
          monthly_rate?: number | null
          sales_vehicle_id?: string | null
          seating_capacity?: number | null
          security_deposit?: number | null
          status?: Database["public"]["Enums"]["hire_vehicle_status"]
          transmission?: Database["public"]["Enums"]["transmission_type"] | null
          updated_at?: string
          weekly_rate?: number | null
        }
        Update: {
          body_type?: Database["public"]["Enums"]["vehicle_body_type"] | null
          created_at?: string
          currency?: string
          daily_rate?: number
          description?: string
          display_name?: string
          driver_option?: Database["public"]["Enums"]["driver_option"]
          extra_km_rate?: number | null
          fuel_type?: Database["public"]["Enums"]["fuel_type"] | null
          has_air_conditioning?: boolean
          hire_code?: string
          id?: string
          included_daily_km?: number | null
          is_featured?: boolean
          location_text?: string | null
          luggage_capacity?: string | null
          minimum_days?: number
          monthly_rate?: number | null
          sales_vehicle_id?: string | null
          seating_capacity?: number | null
          security_deposit?: number | null
          status?: Database["public"]["Enums"]["hire_vehicle_status"]
          transmission?: Database["public"]["Enums"]["transmission_type"] | null
          updated_at?: string
          weekly_rate?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "hire_vehicles_sales_vehicle_id_fkey"
            columns: ["sales_vehicle_id"]
            isOneToOne: false
            referencedRelation: "public_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_vehicles_sales_vehicle_id_fkey"
            columns: ["sales_vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      import_request_activities: {
        Row: {
          activity_type: string
          created_at: string
          description: string
          id: string
          import_request_id: string
          performed_by: string | null
          status_after:
            | Database["public"]["Enums"]["import_request_status"]
            | null
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          created_at?: string
          description: string
          id?: string
          import_request_id: string
          performed_by?: string | null
          status_after?:
            | Database["public"]["Enums"]["import_request_status"]
            | null
        }
        Update: {
          activity_type?: string
          created_at?: string
          description?: string
          id?: string
          import_request_id?: string
          performed_by?: string | null
          status_after?:
            | Database["public"]["Enums"]["import_request_status"]
            | null
        }
        Relationships: [
          {
            foreignKeyName: "import_request_activities_import_request_id_fkey"
            columns: ["import_request_id"]
            isOneToOne: false
            referencedRelation: "import_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "import_request_activities_import_request_id_fkey"
            columns: ["import_request_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_import_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "import_request_activities_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
      import_requests: {
        Row: {
          assigned_to: string | null
          body_type: Database["public"]["Enums"]["vehicle_body_type"] | null
          budget_max: number | null
          budget_min: number | null
          closed_at: string | null
          created_at: string
          currency: string
          customer_contact_id: string
          engine_cc_max: number | null
          engine_cc_min: number | null
          fuel_type: Database["public"]["Enums"]["fuel_type"] | null
          id: string
          internal_notes: string | null
          max_year: number | null
          min_year: number | null
          next_follow_up_at: string | null
          preferred_colour: string | null
          preferred_condition:
            | Database["public"]["Enums"]["vehicle_condition"]
            | null
          preferred_make: string
          preferred_model: string | null
          preferred_trim: string | null
          request_code: string
          requirements: string | null
          source_country: string | null
          status: Database["public"]["Enums"]["import_request_status"]
          submitted_at: string
          transmission: Database["public"]["Enums"]["transmission_type"] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          body_type?: Database["public"]["Enums"]["vehicle_body_type"] | null
          budget_max?: number | null
          budget_min?: number | null
          closed_at?: string | null
          created_at?: string
          currency?: string
          customer_contact_id: string
          engine_cc_max?: number | null
          engine_cc_min?: number | null
          fuel_type?: Database["public"]["Enums"]["fuel_type"] | null
          id?: string
          internal_notes?: string | null
          max_year?: number | null
          min_year?: number | null
          next_follow_up_at?: string | null
          preferred_colour?: string | null
          preferred_condition?:
            | Database["public"]["Enums"]["vehicle_condition"]
            | null
          preferred_make: string
          preferred_model?: string | null
          preferred_trim?: string | null
          request_code: string
          requirements?: string | null
          source_country?: string | null
          status?: Database["public"]["Enums"]["import_request_status"]
          submitted_at?: string
          transmission?: Database["public"]["Enums"]["transmission_type"] | null
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          body_type?: Database["public"]["Enums"]["vehicle_body_type"] | null
          budget_max?: number
          budget_min?: number | null
          closed_at?: string | null
          created_at?: string
          currency?: string
          customer_contact_id?: string
          engine_cc_max?: number | null
          engine_cc_min?: number | null
          fuel_type?: Database["public"]["Enums"]["fuel_type"] | null
          id?: string
          internal_notes?: string | null
          max_year?: number | null
          min_year?: number | null
          next_follow_up_at?: string | null
          preferred_colour?: string | null
          preferred_condition?:
            | Database["public"]["Enums"]["vehicle_condition"]
            | null
          preferred_make?: string
          preferred_model?: string | null
          preferred_trim?: string | null
          request_code?: string
          requirements?: string | null
          source_country?: string | null
          status?: Database["public"]["Enums"]["import_request_status"]
          submitted_at?: string
          transmission?: Database["public"]["Enums"]["transmission_type"] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "import_requests_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "import_requests_customer_contact_id_fkey"
            columns: ["customer_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "import_requests_customer_contact_id_fkey"
            columns: ["customer_contact_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_payments: {
        Row: {
          amount: number
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          currency: string
          id: string
          notes: string | null
          payment_method: Database["public"]["Enums"]["payment_method"]
          payment_reference: string | null
          proof_storage_path: string | null
          status: Database["public"]["Enums"]["listing_payment_status"]
          submission_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          currency?: string
          id?: string
          notes?: string | null
          payment_method: Database["public"]["Enums"]["payment_method"]
          payment_reference?: string | null
          proof_storage_path?: string | null
          status?: Database["public"]["Enums"]["listing_payment_status"]
          submission_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          currency?: string
          id?: string
          notes?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"]
          payment_reference?: string | null
          proof_storage_path?: string | null
          status?: Database["public"]["Enums"]["listing_payment_status"]
          submission_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_payments_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_payments_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "owner_listing_submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_payments_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      media_assets: {
        Row: {
          alt_text: string | null
          category: string
          created_at: string
          file_size_bytes: number | null
          id: string
          mime_type: string
          original_filename: string | null
          storage_path: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          category: string
          created_at?: string
          file_size_bytes?: number | null
          id?: string
          mime_type: string
          original_filename?: string | null
          storage_path: string
          uploaded_by?: string | null
        }
        Update: {
          alt_text?: string | null
          category?: string
          created_at?: string
          file_size_bytes?: number | null
          id?: string
          mime_type?: string
          original_filename?: string | null
          storage_path?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "media_assets_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          entity_id: string | null
          entity_type: string | null
          id: string
          message: string
          notification_type: string
          read_at: string | null
          recipient_admin_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          message: string
          notification_type: string
          read_at?: string | null
          recipient_admin_id: string
          title: string
        }
        Update: {
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          message?: string
          notification_type?: string
          read_at?: string | null
          recipient_admin_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_recipient_admin_id_fkey"
            columns: ["recipient_admin_id"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_listing_submissions: {
        Row: {
          approved_at: string | null
          asking_price: number
          body_type: Database["public"]["Enums"]["vehicle_body_type"]
          condition: Database["public"]["Enums"]["vehicle_condition"]
          created_at: string
          currency: string
          description: string
          engine_cc: number | null
          exterior_colour: string | null
          fuel_type: Database["public"]["Enums"]["fuel_type"]
          id: string
          location_text: string | null
          make: string
          mileage: number
          mileage_unit: Database["public"]["Enums"]["mileage_unit"]
          model: string
          owner_contact_id: string
          published_vehicle_id: string | null
          registration_number: string | null
          rejected_at: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["owner_submission_status"]
          submission_code: string
          transmission: Database["public"]["Enums"]["transmission_type"]
          trim: string | null
          updated_at: string
          vin: string | null
          year: number
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          asking_price: number
          body_type: Database["public"]["Enums"]["vehicle_body_type"]
          condition: Database["public"]["Enums"]["vehicle_condition"]
          created_at?: string
          currency?: string
          description: string
          engine_cc?: number | null
          exterior_colour?: string | null
          fuel_type: Database["public"]["Enums"]["fuel_type"]
          id?: string
          location_text?: string | null
          make: string
          mileage: number
          mileage_unit?: Database["public"]["Enums"]["mileage_unit"]
          model: string
          owner_contact_id: string
          published_vehicle_id?: string | null
          registration_number?: string | null
          rejected_at?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["owner_submission_status"]
          submission_code: string
          transmission: Database["public"]["Enums"]["transmission_type"]
          trim?: string | null
          updated_at?: string
          vin?: string | null
          year: number
        }
        Update: {
          approved_at?: string | null
          asking_price?: number
          body_type?: Database["public"]["Enums"]["vehicle_body_type"]
          condition?: Database["public"]["Enums"]["vehicle_condition"]
          created_at?: string
          currency?: string
          description?: string
          engine_cc?: number | null
          exterior_colour?: string | null
          fuel_type?: Database["public"]["Enums"]["fuel_type"]
          id?: string
          location_text?: string | null
          make?: string
          mileage?: number
          mileage_unit?: Database["public"]["Enums"]["mileage_unit"]
          model?: string
          owner_contact_id?: string
          published_vehicle_id?: string | null
          registration_number?: string | null
          rejected_at?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["owner_submission_status"]
          submission_code?: string
          transmission?: Database["public"]["Enums"]["transmission_type"]
          trim?: string | null
          updated_at?: string
          vin?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "owner_listing_submissions_owner_contact_id_fkey"
            columns: ["owner_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_listing_submissions_owner_contact_id_fkey"
            columns: ["owner_contact_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_listing_submissions_published_vehicle_id_fkey"
            columns: ["published_vehicle_id"]
            isOneToOne: true
            referencedRelation: "public_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_listing_submissions_published_vehicle_id_fkey"
            columns: ["published_vehicle_id"]
            isOneToOne: true
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_listing_submissions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_submission_images: {
        Row: {
          alt_text: string | null
          created_at: string
          display_order: number
          id: string
          is_cover: boolean
          storage_path: string
          submission_id: string
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          created_at?: string
          display_order?: number
          id?: string
          is_cover?: boolean
          storage_path: string
          submission_id: string
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          display_order?: number
          id?: string
          is_cover?: boolean
          storage_path?: string
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "owner_submission_images_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "owner_listing_submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_submission_images_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      submission_correction_tokens: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          submission_id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          submission_id: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          submission_id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "submission_correction_tokens_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "owner_listing_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_enquiries: {
        Row: {
          assigned_to: string | null
          buyer_contact_id: string | null
          contact_channel: Database["public"]["Enums"]["contact_channel"]
          created_at: string
          currency: string
          enquiry_code: string
          follow_up_at: string | null
          id: string
          internal_notes: string | null
          message: string | null
          outcome: Database["public"]["Enums"]["enquiry_outcome"]
          sale_confirmed: boolean
          sale_confirmed_at: string | null
          sale_price: number | null
          status: Database["public"]["Enums"]["enquiry_status"]
          updated_at: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          buyer_contact_id?: string | null
          contact_channel: Database["public"]["Enums"]["contact_channel"]
          created_at?: string
          currency?: string
          enquiry_code: string
          follow_up_at?: string | null
          id?: string
          internal_notes?: string | null
          message?: string | null
          outcome?: Database["public"]["Enums"]["enquiry_outcome"]
          sale_confirmed?: boolean
          sale_confirmed_at?: string | null
          sale_price?: number | null
          status?: Database["public"]["Enums"]["enquiry_status"]
          updated_at?: string
          vehicle_id: string
        }
        Update: {
          assigned_to?: string | null
          buyer_contact_id?: string | null
          contact_channel?: Database["public"]["Enums"]["contact_channel"]
          created_at?: string
          currency?: string
          enquiry_code?: string
          follow_up_at?: string | null
          id?: string
          internal_notes?: string | null
          message?: string | null
          outcome?: Database["public"]["Enums"]["enquiry_outcome"]
          sale_confirmed?: boolean
          sale_confirmed_at?: string | null
          sale_price?: number | null
          status?: Database["public"]["Enums"]["enquiry_status"]
          updated_at?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_enquiries_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_enquiries_buyer_contact_id_fkey"
            columns: ["buyer_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_enquiries_buyer_contact_id_fkey"
            columns: ["buyer_contact_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_enquiries_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "public_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_enquiries_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          description: string | null
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          description?: string | null
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "site_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_features: {
        Row: {
          created_at: string
          feature_group: string | null
          feature_key: string
          feature_name: string
          id: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feature_group?: string | null
          feature_key: string
          feature_name: string
          id?: string
          vehicle_id: string
        }
        Update: {
          created_at?: string
          feature_group?: string | null
          feature_key?: string
          feature_name?: string
          id?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_features_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "public_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_features_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_images: {
        Row: {
          alt_text: string | null
          created_at: string
          display_order: number
          id: string
          image_category: Database["public"]["Enums"]["vehicle_image_category"]
          is_cover: boolean
          storage_path: string
          uploaded_by: string | null
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          created_at?: string
          display_order?: number
          id?: string
          image_category?: Database["public"]["Enums"]["vehicle_image_category"]
          is_cover?: boolean
          storage_path: string
          uploaded_by?: string | null
          vehicle_id: string
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          display_order?: number
          id?: string
          image_category?: Database["public"]["Enums"]["vehicle_image_category"]
          is_cover?: boolean
          storage_path?: string
          uploaded_by?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_images_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_images_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "public_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_images_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_sales: {
        Row: {
          buyer_contact_id: string | null
          created_at: string
          currency: string
          enquiry_id: string | null
          id: string
          notes: string | null
          recorded_by: string | null
          sale_price: number
          sales_channel: Database["public"]["Enums"]["contact_channel"]
          sold_at: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          buyer_contact_id?: string | null
          created_at?: string
          currency?: string
          enquiry_id?: string | null
          id?: string
          notes?: string | null
          recorded_by?: string | null
          sale_price: number
          sales_channel: Database["public"]["Enums"]["contact_channel"]
          sold_at?: string
          vehicle_id: string
        }
        Update: {
          buyer_contact_id?: string | null
          created_at?: string
          currency?: string
          enquiry_id?: string | null
          id?: string
          notes?: string | null
          recorded_by?: string | null
          sale_price?: number
          sales_channel?: Database["public"]["Enums"]["contact_channel"]
          sold_at?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_sales_buyer_contact_id_fkey"
            columns: ["buyer_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_sales_buyer_contact_id_fkey"
            columns: ["buyer_contact_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_sales_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "sales_enquiries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_sales_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_enquiries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_sales_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_sales_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: true
            referencedRelation: "public_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_sales_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: true
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_status_history: {
        Row: {
          changed_by: string | null
          created_at: string
          id: string
          new_listing_status:
            | Database["public"]["Enums"]["vehicle_listing_status"]
            | null
          new_sale_status:
            | Database["public"]["Enums"]["vehicle_sale_status"]
            | null
          old_listing_status:
            | Database["public"]["Enums"]["vehicle_listing_status"]
            | null
          old_sale_status:
            | Database["public"]["Enums"]["vehicle_sale_status"]
            | null
          reason: string | null
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          created_at?: string
          id?: string
          new_listing_status?:
            | Database["public"]["Enums"]["vehicle_listing_status"]
            | null
          new_sale_status?:
            | Database["public"]["Enums"]["vehicle_sale_status"]
            | null
          old_listing_status?:
            | Database["public"]["Enums"]["vehicle_listing_status"]
            | null
          old_sale_status?:
            | Database["public"]["Enums"]["vehicle_sale_status"]
            | null
          reason?: string | null
          vehicle_id: string
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          id?: string
          new_listing_status?:
            | Database["public"]["Enums"]["vehicle_listing_status"]
            | null
          new_sale_status?:
            | Database["public"]["Enums"]["vehicle_sale_status"]
            | null
          old_listing_status?:
            | Database["public"]["Enums"]["vehicle_listing_status"]
            | null
          old_sale_status?:
            | Database["public"]["Enums"]["vehicle_sale_status"]
            | null
          reason?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_status_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_status_history_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "public_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_status_history_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          body_type: Database["public"]["Enums"]["vehicle_body_type"]
          business_location_id: string | null
          condition: Database["public"]["Enums"]["vehicle_condition"]
          created_at: string
          created_by: string | null
          currency: string
          description: string
          doors: number | null
          drivetrain: Database["public"]["Enums"]["drivetrain_type"] | null
          engine_cc: number | null
          exterior_colour: string | null
          fuel_type: Database["public"]["Enums"]["fuel_type"]
          id: string
          interior_colour: string | null
          is_featured: boolean
          listing_code: string
          listing_source: Database["public"]["Enums"]["listing_source"]
          listing_status: Database["public"]["Enums"]["vehicle_listing_status"]
          make: string
          mileage: number
          mileage_unit: Database["public"]["Enums"]["mileage_unit"]
          model: string
          owner_contact_id: string | null
          price_amount: number
          price_negotiable: boolean
          published_at: string | null
          reserved_at: string | null
          sale_status: Database["public"]["Enums"]["vehicle_sale_status"]
          seats: number | null
          slug: string
          sold_at: string | null
          steering_position:
            | Database["public"]["Enums"]["steering_position"]
            | null
          title: string
          transmission: Database["public"]["Enums"]["transmission_type"]
          trim: string | null
          updated_at: string
          updated_by: string | null
          withdrawn_at: string | null
          year: number
        }
        ComputedFields: never
        Insert: {
          body_type: Database["public"]["Enums"]["vehicle_body_type"]
          business_location_id?: string | null
          condition: Database["public"]["Enums"]["vehicle_condition"]
          created_at?: string
          created_by?: string | null
          currency?: string
          description: string
          doors?: number | null
          drivetrain?: Database["public"]["Enums"]["drivetrain_type"] | null
          engine_cc?: number | null
          exterior_colour?: string | null
          fuel_type: Database["public"]["Enums"]["fuel_type"]
          id?: string
          interior_colour?: string | null
          is_featured?: boolean
          listing_code: string
          listing_source: Database["public"]["Enums"]["listing_source"]
          listing_status?: Database["public"]["Enums"]["vehicle_listing_status"]
          make: string
          mileage: number
          mileage_unit?: Database["public"]["Enums"]["mileage_unit"]
          model: string
          owner_contact_id?: string | null
          price_amount: number
          price_negotiable?: boolean
          published_at?: string | null
          reserved_at?: string | null
          sale_status?: Database["public"]["Enums"]["vehicle_sale_status"]
          seats?: number | null
          slug: string
          sold_at?: string | null
          steering_position?:
            | Database["public"]["Enums"]["steering_position"]
            | null
          title: string
          transmission: Database["public"]["Enums"]["transmission_type"]
          trim?: string | null
          updated_at?: string
          updated_by?: string | null
          withdrawn_at?: string | null
          year: number
        }
        Update: {
          body_type?: Database["public"]["Enums"]["vehicle_body_type"]
          business_location_id?: string | null
          condition?: Database["public"]["Enums"]["vehicle_condition"]
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string
          doors?: number | null
          drivetrain?: Database["public"]["Enums"]["drivetrain_type"] | null
          engine_cc?: number | null
          exterior_colour?: string | null
          fuel_type?: Database["public"]["Enums"]["fuel_type"]
          id?: string
          interior_colour?: string | null
          is_featured?: boolean
          listing_code?: string
          listing_source?: Database["public"]["Enums"]["listing_source"]
          listing_status?: Database["public"]["Enums"]["vehicle_listing_status"]
          make?: string
          mileage?: number
          mileage_unit?: Database["public"]["Enums"]["mileage_unit"]
          model?: string
          owner_contact_id?: string | null
          price_amount?: number
          price_negotiable?: boolean
          published_at?: string | null
          reserved_at?: string | null
          sale_status?: Database["public"]["Enums"]["vehicle_sale_status"]
          seats?: number | null
          slug?: string
          sold_at?: string | null
          steering_position?:
            | Database["public"]["Enums"]["steering_position"]
            | null
          title?: string
          transmission?: Database["public"]["Enums"]["transmission_type"]
          trim?: string | null
          updated_at?: string
          updated_by?: string | null
          withdrawn_at?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_business_location_id_fkey"
            columns: ["business_location_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_business_location_id_fkey"
            columns: ["business_location_id"]
            isOneToOne: false
            referencedRelation: "public_business_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_owner_contact_id_fkey"
            columns: ["owner_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_owner_contact_id_fkey"
            columns: ["owner_contact_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_business_locations: {
        Row: {
          address: string | null
          city: string | null
          country: string | null
          county: string | null
          created_at: string | null
          email: string | null
          id: string | null
          is_active: boolean | null
          is_primary: boolean | null
          latitude: number | null
          longitude: number | null
          name: string | null
          opening_hours: Json | null
          phone: string | null
          slug: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          country?: string | null
          county?: string | null
          created_at?: string | null
          email?: string | null
          id?: string | null
          is_active?: boolean | null
          is_primary?: boolean | null
          latitude?: number | null
          longitude?: number | null
          name?: string | null
          opening_hours?: Json | null
          phone?: string | null
          slug?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          country?: string | null
          county?: string | null
          created_at?: string | null
          email?: string | null
          id?: string | null
          is_active?: boolean | null
          is_primary?: boolean | null
          latitude?: number | null
          longitude?: number | null
          name?: string | null
          opening_hours?: Json | null
          phone?: string | null
          slug?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      public_content_pages: {
        Row: {
          content: Json | null
          created_at: string | null
          id: string | null
          og_image_path: string | null
          page_type: string | null
          published_at: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string | null
          status: Database["public"]["Enums"]["content_status"] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          content?: Json | null
          created_at?: string | null
          id?: string | null
          og_image_path?: string | null
          page_type?: string | null
          published_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          status?: Database["public"]["Enums"]["content_status"] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          content?: Json | null
          created_at?: string | null
          id?: string | null
          og_image_path?: string | null
          page_type?: string | null
          published_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          status?: Database["public"]["Enums"]["content_status"] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      public_faqs: {
        Row: {
          answer: string | null
          category: string | null
          created_at: string | null
          display_order: number | null
          id: string | null
          is_published: boolean | null
          question: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          category?: string | null
          created_at?: string | null
          display_order?: number | null
          id?: string | null
          is_published?: boolean | null
          question?: string | null
          updated_at?: string | null
        }
        Update: {
          answer?: string | null
          category?: string | null
          created_at?: string | null
          display_order?: number | null
          id?: string | null
          is_published?: boolean | null
          question?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      public_featured_vehicles: {
        Row: {
          created_at: string | null
          display_order: number | null
          ends_at: string | null
          id: string | null
          is_active: boolean | null
          placement_key: string | null
          starts_at: string | null
          vehicle_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "featured_vehicles_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "public_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "featured_vehicles_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      public_hire_vehicle_images: {
        Row: {
          alt_text: string | null
          created_at: string | null
          display_order: number | null
          hire_vehicle_id: string | null
          id: string | null
          is_cover: boolean | null
          storage_path: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "hire_vehicle_images_hire_vehicle_id_fkey"
            columns: ["hire_vehicle_id"]
            isOneToOne: false
            referencedRelation: "hire_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_vehicle_images_hire_vehicle_id_fkey"
            columns: ["hire_vehicle_id"]
            isOneToOne: false
            referencedRelation: "public_hire_vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      public_hire_vehicles: {
        Row: {
          body_type: Database["public"]["Enums"]["vehicle_body_type"] | null
          created_at: string | null
          currency: string | null
          daily_rate: number | null
          description: string | null
          display_name: string | null
          driver_option: Database["public"]["Enums"]["driver_option"] | null
          extra_km_rate: number | null
          fuel_type: Database["public"]["Enums"]["fuel_type"] | null
          has_air_conditioning: boolean | null
          hire_code: string | null
          id: string | null
          included_daily_km: number | null
          is_featured: boolean | null
          location_text: string | null
          luggage_capacity: string | null
          minimum_days: number | null
          monthly_rate: number | null
          seating_capacity: number | null
          security_deposit: number | null
          status: Database["public"]["Enums"]["hire_vehicle_status"] | null
          transmission: Database["public"]["Enums"]["transmission_type"] | null
          updated_at: string | null
          weekly_rate: number | null
        }
        ComputedFields: never
        Insert: {
          body_type?: Database["public"]["Enums"]["vehicle_body_type"] | null
          created_at?: string | null
          currency?: string | null
          daily_rate?: number | null
          description?: string | null
          display_name?: string | null
          driver_option?: Database["public"]["Enums"]["driver_option"] | null
          extra_km_rate?: number | null
          fuel_type?: Database["public"]["Enums"]["fuel_type"] | null
          has_air_conditioning?: boolean | null
          hire_code?: string | null
          id?: string | null
          included_daily_km?: number | null
          is_featured?: boolean | null
          location_text?: string | null
          luggage_capacity?: string | null
          minimum_days?: number | null
          monthly_rate?: number | null
          seating_capacity?: number | null
          security_deposit?: number | null
          status?: Database["public"]["Enums"]["hire_vehicle_status"] | null
          transmission?: Database["public"]["Enums"]["transmission_type"] | null
          updated_at?: string | null
          weekly_rate?: number | null
        }
        Update: {
          body_type?: Database["public"]["Enums"]["vehicle_body_type"] | null
          created_at?: string | null
          currency?: string | null
          daily_rate?: number | null
          description?: string | null
          display_name?: string | null
          driver_option?: Database["public"]["Enums"]["driver_option"] | null
          extra_km_rate?: number | null
          fuel_type?: Database["public"]["Enums"]["fuel_type"] | null
          has_air_conditioning?: boolean | null
          hire_code?: string | null
          id?: string | null
          included_daily_km?: number | null
          is_featured?: boolean | null
          location_text?: string | null
          luggage_capacity?: string | null
          minimum_days?: number | null
          monthly_rate?: number | null
          seating_capacity?: number | null
          security_deposit?: number | null
          status?: Database["public"]["Enums"]["hire_vehicle_status"] | null
          transmission?: Database["public"]["Enums"]["transmission_type"] | null
          updated_at?: string | null
          weekly_rate?: number | null
        }
        Relationships: []
      }
      public_media_assets: {
        Row: {
          alt_text: string | null
          category: string | null
          created_at: string | null
          file_size_bytes: number | null
          id: string | null
          mime_type: string | null
          original_filename: string | null
          storage_path: string | null
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          category?: string | null
          created_at?: string | null
          file_size_bytes?: number | null
          id?: string | null
          mime_type?: string | null
          original_filename?: string | null
          storage_path?: string | null
        }
        Update: {
          alt_text?: string | null
          category?: string | null
          created_at?: string | null
          file_size_bytes?: number | null
          id?: string | null
          mime_type?: string | null
          original_filename?: string | null
          storage_path?: string | null
        }
        Relationships: []
      }
      public_vehicle_features: {
        Row: {
          created_at: string | null
          feature_group: string | null
          feature_key: string | null
          feature_name: string | null
          id: string | null
          vehicle_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "vehicle_features_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "public_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_features_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      public_vehicle_images: {
        Row: {
          alt_text: string | null
          created_at: string | null
          display_order: number | null
          id: string | null
          image_category:
            | Database["public"]["Enums"]["vehicle_image_category"]
            | null
          is_cover: boolean | null
          storage_path: string | null
          vehicle_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "vehicle_images_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "public_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_images_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      public_vehicles: {
        Row: {
          body_type: Database["public"]["Enums"]["vehicle_body_type"] | null
          business_location_id: string | null
          condition: Database["public"]["Enums"]["vehicle_condition"] | null
          created_at: string | null
          currency: string | null
          description: string | null
          doors: number | null
          drivetrain: Database["public"]["Enums"]["drivetrain_type"] | null
          engine_cc: number | null
          exterior_colour: string | null
          fuel_type: Database["public"]["Enums"]["fuel_type"] | null
          id: string | null
          interior_colour: string | null
          is_featured: boolean | null
          listing_code: string | null
          listing_source: Database["public"]["Enums"]["listing_source"] | null
          listing_status:
            | Database["public"]["Enums"]["vehicle_listing_status"]
            | null
          make: string | null
          mileage: number | null
          mileage_unit: Database["public"]["Enums"]["mileage_unit"] | null
          model: string | null
          price_amount: number | null
          price_negotiable: boolean | null
          published_at: string | null
          sale_status: Database["public"]["Enums"]["vehicle_sale_status"] | null
          seats: number | null
          slug: string | null
          steering_position:
            | Database["public"]["Enums"]["steering_position"]
            | null
          title: string | null
          transmission: Database["public"]["Enums"]["transmission_type"] | null
          trim: string | null
          updated_at: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          body_type?: Database["public"]["Enums"]["vehicle_body_type"] | null
          business_location_id?: string | null
          condition?: Database["public"]["Enums"]["vehicle_condition"] | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          doors?: number | null
          drivetrain?: Database["public"]["Enums"]["drivetrain_type"] | null
          engine_cc?: number | null
          exterior_colour?: string | null
          fuel_type?: Database["public"]["Enums"]["fuel_type"] | null
          id?: string | null
          interior_colour?: string | null
          is_featured?: boolean | null
          listing_code?: string | null
          listing_source?: Database["public"]["Enums"]["listing_source"] | null
          listing_status?:
            | Database["public"]["Enums"]["vehicle_listing_status"]
            | null
          make?: string | null
          mileage?: number | null
          mileage_unit?: Database["public"]["Enums"]["mileage_unit"] | null
          model?: string | null
          price_amount?: number | null
          price_negotiable?: boolean | null
          published_at?: string | null
          sale_status?:
            | Database["public"]["Enums"]["vehicle_sale_status"]
            | null
          seats?: number | null
          slug?: string | null
          steering_position?:
            | Database["public"]["Enums"]["steering_position"]
            | null
          title?: string | null
          transmission?: Database["public"]["Enums"]["transmission_type"] | null
          trim?: string | null
          updated_at?: string | null
          year?: number | null
        }
        Update: {
          body_type?: Database["public"]["Enums"]["vehicle_body_type"] | null
          business_location_id?: string | null
          condition?: Database["public"]["Enums"]["vehicle_condition"] | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          doors?: number | null
          drivetrain?: Database["public"]["Enums"]["drivetrain_type"] | null
          engine_cc?: number | null
          exterior_colour?: string | null
          fuel_type?: Database["public"]["Enums"]["fuel_type"] | null
          id?: string | null
          interior_colour?: string | null
          is_featured?: boolean | null
          listing_code?: string | null
          listing_source?: Database["public"]["Enums"]["listing_source"] | null
          listing_status?:
            | Database["public"]["Enums"]["vehicle_listing_status"]
            | null
          make?: string | null
          mileage?: number | null
          mileage_unit?: Database["public"]["Enums"]["mileage_unit"] | null
          model?: string | null
          price_amount?: number | null
          price_negotiable?: boolean | null
          published_at?: string | null
          sale_status?:
            | Database["public"]["Enums"]["vehicle_sale_status"]
            | null
          seats?: number | null
          slug?: string | null
          steering_position?:
            | Database["public"]["Enums"]["steering_position"]
            | null
          title?: string | null
          transmission?: Database["public"]["Enums"]["transmission_type"] | null
          trim?: string | null
          updated_at?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_business_location_id_fkey"
            columns: ["business_location_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_business_location_id_fkey"
            columns: ["business_location_id"]
            isOneToOne: false
            referencedRelation: "public_business_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_admin_contacts: {
        Row: {
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string | null
          location_text: string | null
          notes: string | null
          phone: string | null
          preferred_channel:
            | Database["public"]["Enums"]["contact_channel"]
            | null
          updated_at: string | null
          whatsapp_phone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string | null
          location_text?: string | null
          notes?: string | null
          phone?: string | null
          preferred_channel?:
            | Database["public"]["Enums"]["contact_channel"]
            | null
          updated_at?: string | null
          whatsapp_phone?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string | null
          location_text?: string | null
          notes?: string | null
          phone?: string | null
          preferred_channel?:
            | Database["public"]["Enums"]["contact_channel"]
            | null
          updated_at?: string | null
          whatsapp_phone?: string | null
        }
        Relationships: []
      }
      staff_admin_enquiries: {
        Row: {
          assigned_to: string | null
          buyer_contact_id: string | null
          contact_channel: Database["public"]["Enums"]["contact_channel"] | null
          created_at: string | null
          currency: string | null
          enquiry_code: string | null
          follow_up_at: string | null
          id: string | null
          internal_notes: string | null
          message: string | null
          outcome: Database["public"]["Enums"]["enquiry_outcome"] | null
          sale_confirmed: boolean | null
          sale_confirmed_at: string | null
          sale_price: number | null
          status: Database["public"]["Enums"]["enquiry_status"] | null
          updated_at: string | null
          vehicle_id: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          buyer_contact_id?: string | null
          contact_channel?:
            | Database["public"]["Enums"]["contact_channel"]
            | null
          created_at?: string | null
          currency?: string | null
          enquiry_code?: string | null
          follow_up_at?: string | null
          id?: string | null
          internal_notes?: string | null
          message?: string | null
          outcome?: Database["public"]["Enums"]["enquiry_outcome"] | null
          sale_confirmed?: boolean | null
          sale_confirmed_at?: string | null
          sale_price?: number | null
          status?: Database["public"]["Enums"]["enquiry_status"] | null
          updated_at?: string | null
          vehicle_id?: string | null
        }
        Update: {
          assigned_to?: string | null
          buyer_contact_id?: string | null
          contact_channel?:
            | Database["public"]["Enums"]["contact_channel"]
            | null
          created_at?: string | null
          currency?: string | null
          enquiry_code?: string | null
          follow_up_at?: string | null
          id?: string | null
          internal_notes?: string | null
          message?: string | null
          outcome?: Database["public"]["Enums"]["enquiry_outcome"] | null
          sale_confirmed?: boolean | null
          sale_confirmed_at?: string | null
          sale_price?: number | null
          status?: Database["public"]["Enums"]["enquiry_status"] | null
          updated_at?: string | null
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_enquiries_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_enquiries_buyer_contact_id_fkey"
            columns: ["buyer_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_enquiries_buyer_contact_id_fkey"
            columns: ["buyer_contact_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_enquiries_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "public_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_enquiries_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_admin_hire_requests: {
        Row: {
          assigned_to: string | null
          cancelled_at: string | null
          confirmed_at: string | null
          created_at: string | null
          currency: string | null
          customer_contact_id: string | null
          driver_required: boolean | null
          estimated_days: number | null
          hire_vehicle_id: string | null
          id: string | null
          internal_notes: string | null
          pickup_at: string | null
          pickup_location: string | null
          quoted_amount: number | null
          request_code: string | null
          return_at: string | null
          return_location: string | null
          special_requests: string | null
          status: Database["public"]["Enums"]["hire_request_status"] | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          cancelled_at?: string | null
          confirmed_at?: string | null
          created_at?: string | null
          currency?: string | null
          customer_contact_id?: string | null
          driver_required?: boolean | null
          estimated_days?: number | null
          hire_vehicle_id?: string | null
          id?: string | null
          internal_notes?: string | null
          pickup_at?: string | null
          pickup_location?: string | null
          quoted_amount?: number | null
          request_code?: string | null
          return_at?: string | null
          return_location?: string | null
          special_requests?: string | null
          status?: Database["public"]["Enums"]["hire_request_status"] | null
          updated_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          cancelled_at?: string | null
          confirmed_at?: string | null
          created_at?: string | null
          currency?: string | null
          customer_contact_id?: string | null
          driver_required?: boolean | null
          estimated_days?: number | null
          hire_vehicle_id?: string | null
          id?: string | null
          internal_notes?: string | null
          pickup_at?: string | null
          pickup_location?: string | null
          quoted_amount?: number | null
          request_code?: string | null
          return_at?: string | null
          return_location?: string | null
          special_requests?: string | null
          status?: Database["public"]["Enums"]["hire_request_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hire_requests_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_requests_customer_contact_id_fkey"
            columns: ["customer_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_requests_customer_contact_id_fkey"
            columns: ["customer_contact_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_requests_hire_vehicle_id_fkey"
            columns: ["hire_vehicle_id"]
            isOneToOne: false
            referencedRelation: "hire_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hire_requests_hire_vehicle_id_fkey"
            columns: ["hire_vehicle_id"]
            isOneToOne: false
            referencedRelation: "public_hire_vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_admin_import_requests: {
        Row: {
          assigned_to: string | null
          body_type: Database["public"]["Enums"]["vehicle_body_type"] | null
          budget_max: number | null
          budget_min: number | null
          closed_at: string | null
          created_at: string | null
          currency: string | null
          customer_contact_id: string | null
          engine_cc_max: number | null
          engine_cc_min: number | null
          fuel_type: Database["public"]["Enums"]["fuel_type"] | null
          id: string | null
          internal_notes: string | null
          max_year: number | null
          min_year: number | null
          preferred_colour: string | null
          preferred_make: string | null
          preferred_model: string | null
          preferred_trim: string | null
          request_code: string | null
          requirements: string | null
          source_country: string | null
          status: Database["public"]["Enums"]["import_request_status"] | null
          submitted_at: string | null
          transmission: Database["public"]["Enums"]["transmission_type"] | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          body_type?: Database["public"]["Enums"]["vehicle_body_type"] | null
          budget_max?: number | null
          budget_min?: number | null
          closed_at?: string | null
          created_at?: string | null
          currency?: string | null
          customer_contact_id?: string | null
          engine_cc_max?: number | null
          engine_cc_min?: number | null
          fuel_type?: Database["public"]["Enums"]["fuel_type"] | null
          id?: string | null
          internal_notes?: string | null
          max_year?: number | null
          min_year?: number | null
          preferred_colour?: string | null
          preferred_make?: string | null
          preferred_model?: string | null
          preferred_trim?: string | null
          request_code?: string | null
          requirements?: string | null
          source_country?: string | null
          status?: Database["public"]["Enums"]["import_request_status"] | null
          submitted_at?: string | null
          transmission?: Database["public"]["Enums"]["transmission_type"] | null
          updated_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          body_type?: Database["public"]["Enums"]["vehicle_body_type"] | null
          budget_max?: number | null
          budget_min?: number | null
          closed_at?: string | null
          created_at?: string | null
          currency?: string | null
          customer_contact_id?: string | null
          engine_cc_max?: number | null
          engine_cc_min?: number | null
          fuel_type?: Database["public"]["Enums"]["fuel_type"] | null
          id?: string | null
          internal_notes?: string | null
          max_year?: number | null
          min_year?: number | null
          preferred_colour?: string | null
          preferred_make?: string | null
          preferred_model?: string | null
          preferred_trim?: string | null
          request_code?: string | null
          requirements?: string | null
          source_country?: string | null
          status?: Database["public"]["Enums"]["import_request_status"] | null
          submitted_at?: string | null
          transmission?: Database["public"]["Enums"]["transmission_type"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "import_requests_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "import_requests_customer_contact_id_fkey"
            columns: ["customer_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "import_requests_customer_contact_id_fkey"
            columns: ["customer_contact_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_admin_payments: {
        Row: {
          amount: number | null
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string | null
          currency: string | null
          id: string | null
          notes: string | null
          payment_method: Database["public"]["Enums"]["payment_method"] | null
          payment_reference: string | null
          proof_storage_path: string | null
          status: Database["public"]["Enums"]["listing_payment_status"] | null
          submission_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string | null
          currency?: string | null
          id?: string | null
          notes?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
          payment_reference?: string | null
          proof_storage_path?: string | null
          status?: Database["public"]["Enums"]["listing_payment_status"] | null
          submission_id?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string | null
          currency?: string | null
          id?: string | null
          notes?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
          payment_reference?: string | null
          proof_storage_path?: string | null
          status?: Database["public"]["Enums"]["listing_payment_status"] | null
          submission_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_payments_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_payments_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "owner_listing_submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_payments_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_admin_submissions: {
        Row: {
          approved_at: string | null
          asking_price: number | null
          body_type: Database["public"]["Enums"]["vehicle_body_type"] | null
          condition: Database["public"]["Enums"]["vehicle_condition"] | null
          created_at: string | null
          currency: string | null
          description: string | null
          engine_cc: number | null
          exterior_colour: string | null
          fuel_type: Database["public"]["Enums"]["fuel_type"] | null
          id: string | null
          location_text: string | null
          make: string | null
          mileage: number | null
          mileage_unit: Database["public"]["Enums"]["mileage_unit"] | null
          model: string | null
          owner_contact_id: string | null
          published_vehicle_id: string | null
          rejected_at: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["owner_submission_status"] | null
          submission_code: string | null
          transmission: Database["public"]["Enums"]["transmission_type"] | null
          trim: string | null
          updated_at: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          asking_price?: number | null
          body_type?: Database["public"]["Enums"]["vehicle_body_type"] | null
          condition?: Database["public"]["Enums"]["vehicle_condition"] | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          engine_cc?: number | null
          exterior_colour?: string | null
          fuel_type?: Database["public"]["Enums"]["fuel_type"] | null
          id?: string | null
          location_text?: string | null
          make?: string | null
          mileage?: number | null
          mileage_unit?: Database["public"]["Enums"]["mileage_unit"] | null
          model?: string | null
          owner_contact_id?: string | null
          published_vehicle_id?: string | null
          rejected_at?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["owner_submission_status"] | null
          submission_code?: string | null
          transmission?: Database["public"]["Enums"]["transmission_type"] | null
          trim?: string | null
          updated_at?: string | null
          year?: number | null
        }
        Update: {
          approved_at?: string | null
          asking_price?: number | null
          body_type?: Database["public"]["Enums"]["vehicle_body_type"] | null
          condition?: Database["public"]["Enums"]["vehicle_condition"] | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          engine_cc?: number | null
          exterior_colour?: string | null
          fuel_type?: Database["public"]["Enums"]["fuel_type"] | null
          id?: string | null
          location_text?: string | null
          make?: string | null
          mileage?: number | null
          mileage_unit?: Database["public"]["Enums"]["mileage_unit"] | null
          model?: string | null
          owner_contact_id?: string | null
          published_vehicle_id?: string | null
          rejected_at?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["owner_submission_status"] | null
          submission_code?: string | null
          transmission?: Database["public"]["Enums"]["transmission_type"] | null
          trim?: string | null
          updated_at?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "owner_listing_submissions_owner_contact_id_fkey"
            columns: ["owner_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_listing_submissions_owner_contact_id_fkey"
            columns: ["owner_contact_id"]
            isOneToOne: false
            referencedRelation: "staff_admin_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_listing_submissions_published_vehicle_id_fkey"
            columns: ["published_vehicle_id"]
            isOneToOne: true
            referencedRelation: "public_vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_listing_submissions_published_vehicle_id_fkey"
            columns: ["published_vehicle_id"]
            isOneToOne: true
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_listing_submissions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      check_enquiry_rate_limit: {
        Args: {
          p_ip_fingerprint: string
          p_max_attempts: number
          p_window_minutes: number
        }
        Returns: boolean
      }
      convert_submission_to_vehicle: {
        Args: { p_staff_id: string; p_submission_id: string }
        Returns: Json
      }
      create_import_request: {
        Args: {
          p_full_name: string
          p_phone: string
          p_whatsapp?: string | null
          p_email?: string | null
          p_location?: string | null
          p_make?: string | null
          p_model?: string | null
          p_min_year?: number | null
          p_max_year?: number | null
          p_body_type?: string | null
          p_transmission?: string | null
          p_fuel_type?: string | null
          p_condition?: string | null
          p_budget_min?: number | null
          p_budget_max?: number | null
          p_currency?: string
          p_requirements?: string | null
          p_idempotency_key?: string | null
          p_ip_fingerprint?: string | null
        }
        Returns: Json
      }
      create_owner_submission: {
        Args: {
          p_asking_price: number
          p_body_type: string
          p_condition: string
          p_description: string
          p_email: string | null
          p_engine_cc: number | null
          p_exterior_colour: string | null
          p_full_name: string
          p_fuel_type: string
          p_idempotency_key: string
          p_ip_fingerprint: string
          p_location: string | null
          p_make: string
          p_mileage: number
          p_model: string
          p_phone: string
          p_registration_number: string | null
          p_transmission: string
          p_trim: string | null
          p_vin: string | null
          p_year: number
        }
        Returns: Json
      }
      get_current_admin_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["admin_role"]
      }
      is_active_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      log_sensitive_access: {
        Args: { p_category: string; p_entity_id: string; p_entity_type: string }
        Returns: undefined
      }
      rpc_get_submission_identity_details: {
        Args: { p_submission_id: string }
        Returns: {
          registration_number: string
          vin: string
        }[]
      }
      rpc_get_submission_identity_details_batch: {
        Args: { p_submission_ids: string[] }
        Returns: {
          registration_number: string
          submission_id: string
          vin: string
        }[]
      }
      validate_correction_token: {
        Args: { p_token: string }
        Returns: Json
      }
      mark_correction_token_used: {
        Args: { p_token: string }
        Returns: undefined
      }
    }
    Enums: {
      admin_role:
        | "super_admin"
        | "staff_admin"
        | "inventory_manager"
        | "sales_manager"
        | "hire_manager"
      availability_block_type:
        | "confirmed_booking"
        | "maintenance"
        | "manual_block"
        | "other"
      communication_direction: "incoming" | "outgoing"
      contact_channel:
        | "whatsapp"
        | "phone"
        | "website_form"
        | "email"
        | "walk_in"
        | "referral"
        | "other"
      content_status: "draft" | "published" | "archived"
      driver_option: "with_or_without" | "with_driver_only" | "self_drive_only"
      drivetrain_type: "fwd" | "rwd" | "awd" | "four_wd" | "other"
      enquiry_activity_type:
        | "whatsapp_click"
        | "phone_call"
        | "email"
        | "follow_up"
        | "customer_contacted"
        | "seller_contacted"
        | "status_change"
        | "sale_confirmation"
        | "note"
      enquiry_outcome:
        | "pending"
        | "successful"
        | "unsuccessful"
        | "no_response"
        | "not_interested"
        | "vehicle_sold_to_other"
        | "unknown"
      enquiry_status:
        | "new"
        | "contact_initiated"
        | "follow_up"
        | "in_progress"
        | "closed"
      fuel_type:
        | "petrol"
        | "diesel"
        | "hybrid"
        | "plug_in_hybrid"
        | "electric"
        | "lpg"
        | "other"
      hire_payment_type:
        | "deposit"
        | "rental_fee"
        | "balance"
        | "extra_charge"
        | "refund"
      hire_request_status:
        | "new"
        | "reviewing"
        | "availability_check"
        | "quoted"
        | "awaiting_customer"
        | "confirmed"
        | "active_hire"
        | "completed"
        | "cancelled"
        | "rejected"
      hire_vehicle_status:
        | "active"
        | "inactive"
        | "maintenance"
        | "unavailable"
        | "archived"
      import_request_status:
        | "new"
        | "reviewing"
        | "contacted"
        | "sourcing"
        | "options_provided"
        | "quotation_provided"
        | "awaiting_customer"
        | "confirmed"
        | "in_progress"
        | "completed"
        | "cancelled"
        | "closed_no_response"
      listing_payment_status:
        | "awaiting_payment"
        | "pending_confirmation"
        | "paid"
        | "rejected"
        | "refunded"
        | "waived"
      listing_source: "dealer_owned" | "owner_listed"
      mileage_unit: "km" | "mi"
      owner_submission_status:
        | "submitted"
        | "under_review"
        | "changes_requested"
        | "approved_awaiting_payment"
        | "payment_pending_confirmation"
        | "ready_to_publish"
        | "published"
        | "rejected"
        | "withdrawn"
      payment_method: "mpesa" | "bank_transfer" | "cash" | "other"
      payment_record_status: "pending" | "paid" | "rejected" | "refunded"
      steering_position: "right_hand_drive" | "left_hand_drive"
      transmission_type:
        | "automatic"
        | "manual"
        | "cvt"
        | "semi_automatic"
        | "other"
      vehicle_body_type:
        | "suv"
        | "sedan"
        | "hatchback"
        | "wagon"
        | "coupe"
        | "convertible"
        | "pickup"
        | "van"
        | "minibus"
        | "truck"
        | "other"
      vehicle_condition: "new" | "used" | "reconditioned"
      vehicle_image_category: "exterior" | "interior" | "detail" | "document"
      vehicle_listing_status:
        | "draft"
        | "pending_review"
        | "approved"
        | "published"
        | "rejected"
        | "withdrawn"
        | "archived"
      vehicle_sale_status: "available" | "reserved" | "sold" | "unavailable"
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
      admin_role: [
        "super_admin",
        "staff_admin",
        "inventory_manager",
        "sales_manager",
        "hire_manager",
      ],
      availability_block_type: [
        "confirmed_booking",
        "maintenance",
        "manual_block",
        "other",
      ],
      communication_direction: ["incoming", "outgoing"],
      contact_channel: [
        "whatsapp",
        "phone",
        "website_form",
        "email",
        "walk_in",
        "referral",
        "other",
      ],
      content_status: ["draft", "published", "archived"],
      driver_option: ["with_or_without", "with_driver_only", "self_drive_only"],
      drivetrain_type: ["fwd", "rwd", "awd", "four_wd", "other"],
      enquiry_activity_type: [
        "whatsapp_click",
        "phone_call",
        "email",
        "follow_up",
        "customer_contacted",
        "seller_contacted",
        "status_change",
        "sale_confirmation",
        "note",
      ],
      enquiry_outcome: [
        "pending",
        "successful",
        "unsuccessful",
        "no_response",
        "not_interested",
        "vehicle_sold_to_other",
        "unknown",
      ],
      enquiry_status: [
        "new",
        "contact_initiated",
        "follow_up",
        "in_progress",
        "closed",
      ],
      fuel_type: [
        "petrol",
        "diesel",
        "hybrid",
        "plug_in_hybrid",
        "electric",
        "lpg",
        "other",
      ],
      hire_payment_type: [
        "deposit",
        "rental_fee",
        "balance",
        "extra_charge",
        "refund",
      ],
      hire_request_status: [
        "new",
        "reviewing",
        "availability_check",
        "quoted",
        "awaiting_customer",
        "confirmed",
        "active_hire",
        "completed",
        "cancelled",
        "rejected",
      ],
      hire_vehicle_status: [
        "active",
        "inactive",
        "maintenance",
        "unavailable",
        "archived",
      ],
      import_request_status: [
        "new",
        "reviewing",
        "contacted",
        "sourcing",
        "options_provided",
        "quotation_provided",
        "awaiting_customer",
        "confirmed",
        "in_progress",
        "completed",
        "cancelled",
        "closed_no_response",
      ],
      listing_payment_status: [
        "awaiting_payment",
        "pending_confirmation",
        "paid",
        "rejected",
        "refunded",
        "waived",
      ],
      listing_source: ["dealer_owned", "owner_listed"],
      mileage_unit: ["km", "mi"],
      owner_submission_status: [
        "submitted",
        "under_review",
        "changes_requested",
        "approved_awaiting_payment",
        "payment_pending_confirmation",
        "ready_to_publish",
        "published",
        "rejected",
        "withdrawn",
      ],
      payment_method: ["mpesa", "bank_transfer", "cash", "other"],
      payment_record_status: ["pending", "paid", "rejected", "refunded"],
      steering_position: ["right_hand_drive", "left_hand_drive"],
      transmission_type: [
        "automatic",
        "manual",
        "cvt",
        "semi_automatic",
        "other",
      ],
      vehicle_body_type: [
        "suv",
        "sedan",
        "hatchback",
        "wagon",
        "coupe",
        "convertible",
        "pickup",
        "van",
        "minibus",
        "truck",
        "other",
      ],
      vehicle_condition: ["new", "used", "reconditioned"],
      vehicle_image_category: ["exterior", "interior", "detail", "document"],
      vehicle_listing_status: [
        "draft",
        "pending_review",
        "approved",
        "published",
        "rejected",
        "withdrawn",
        "archived",
      ],
      vehicle_sale_status: ["available", "reserved", "sold", "unavailable"],
    },
  },
} as const
