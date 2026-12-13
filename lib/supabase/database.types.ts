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
      editorial_audit_log: {
        Row: { action: string; actor_id: string | null; changed_at: string; id: number; new_record: Json | null; old_record: Json | null; record_id: string; table_name: string }
        Insert: { action: string; actor_id?: string | null; changed_at?: string; id?: number; new_record?: Json | null; old_record?: Json | null; record_id: string; table_name: string }
        Update: { action?: string; actor_id?: string | null; changed_at?: string; id?: number; new_record?: Json | null; old_record?: Json | null; record_id?: string; table_name?: string }
        Relationships: []
      }
      notification_preferences: {
        Row: { course_updates: boolean; deadline_reminders: boolean; email_enabled: boolean; in_app_enabled: boolean; updated_at: string; user_id: string; weekly_learning_summary: boolean }
        Insert: { course_updates?: boolean; deadline_reminders?: boolean; email_enabled?: boolean; in_app_enabled?: boolean; updated_at?: string; user_id: string; weekly_learning_summary?: boolean }
        Update: { course_updates?: boolean; deadline_reminders?: boolean; email_enabled?: boolean; in_app_enabled?: boolean; updated_at?: string; user_id?: string; weekly_learning_summary?: boolean }
        Relationships: []
      }
      course_enrollments: {
        Row: { course_id: string; enrolled_at: string; id: string; status: string; user_id: string }
        Insert: { course_id: string; enrolled_at?: string; id?: string; status?: string; user_id: string }
        Update: { course_id?: string; enrolled_at?: string; id?: string; status?: string; user_id?: string }
        Relationships: [{ foreignKeyName: "course_enrollments_course_id_fkey"; columns: ["course_id"]; isOneToOne: false; referencedRelation: "courses"; referencedColumns: ["id"] }]
      }
      course_sections: {
        Row: { course_id: string; created_at: string; description: string; id: string; position: number; title: string; updated_at: string }
        Insert: { course_id: string; created_at?: string; description?: string; id?: string; position?: number; title: string; updated_at?: string }
        Update: { course_id?: string; created_at?: string; description?: string; id?: string; position?: number; title?: string; updated_at?: string }
        Relationships: [{ foreignKeyName: "course_sections_course_id_fkey"; columns: ["course_id"]; isOneToOne: false; referencedRelation: "courses"; referencedColumns: ["id"] }]
      }
      course_lessons: {
        Row: { body_markdown: string; content_url: string | null; created_at: string; duration_minutes: number; id: string; is_preview: boolean; lesson_type: string; position: number; published: boolean; section_id: string; title: string; updated_at: string }
        Insert: { body_markdown?: string; content_url?: string | null; created_at?: string; duration_minutes?: number; id?: string; is_preview?: boolean; lesson_type?: string; position?: number; published?: boolean; section_id: string; title: string; updated_at?: string }
        Update: { body_markdown?: string; content_url?: string | null; created_at?: string; duration_minutes?: number; id?: string; is_preview?: boolean; lesson_type?: string; position?: number; published?: boolean; section_id?: string; title?: string; updated_at?: string }
        Relationships: [{ foreignKeyName: "course_lessons_section_id_fkey"; columns: ["section_id"]; isOneToOne: false; referencedRelation: "course_sections"; referencedColumns: ["id"] }]
      }
      lesson_progress: {
        Row: { completed_at: string; lesson_id: string; user_id: string }
        Insert: { completed_at?: string; lesson_id: string; user_id: string }
        Update: { completed_at?: string; lesson_id?: string; user_id?: string }
        Relationships: [{ foreignKeyName: "lesson_progress_lesson_id_fkey"; columns: ["lesson_id"]; isOneToOne: false; referencedRelation: "course_lessons"; referencedColumns: ["id"] }]
      }
      courses: {
        Row: {
          access_type: string
          created_at: string
          delivery_mode: string
          description: string
          enrollment_url: string
          id: string
          instructor_id: string | null
          level: string
          price_inr: number
          published_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          subject: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_type: string
          created_at?: string
          delivery_mode: string
          description: string
          enrollment_url: string
          id?: string
          instructor_id?: string | null
          level: string
          price_inr?: number
          published_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          subject: string
          title: string
          updated_at?: string
        }
        Update: {
          access_type?: string
          created_at?: string
          delivery_mode?: string
          description?: string
          enrollment_url?: string
          id?: string
          instructor_id?: string | null
          level?: string
          price_inr?: number
          published_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          subject?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_instructor_id_fkey"
            columns: ["instructor_id"]
            isOneToOne: false
            referencedRelation: "teacher_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      exam_events: {
        Row: {
          created_at: string
          date_status: string
          event_date: string | null
          event_type: string
          exam_name: string
          id: string
          official_notice_url: string
          publication_date: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source_id: string
          status: string
          title: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_status: string
          event_date?: string | null
          event_type: string
          exam_name: string
          id?: string
          official_notice_url: string
          publication_date?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id: string
          status?: string
          title: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          date_status?: string
          event_date?: string | null
          event_type?: string
          exam_name?: string
          id?: string
          official_notice_url?: string
          publication_date?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id?: string
          status?: string
          title?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exam_events_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
ype Json =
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
      editorial_audit_log: {
        Row: { action: string; actor_id: string | null; changed_at: string; id: number; new_record: Json | null; old_record: Json | null; record_id: string; table_name: string }
        Insert: { action: string; actor_id?: string | null; changed_at?: string; id?: number; new_record?: Json | null; old_record?: Json | null; record_id: string; table_name: string }
        Update: { action?: string; actor_id?: string | null; changed_at?: string; id?: number; new_record?: Json | null; old_record?: Json | null; record_id?: string; table_name?: string }
        Relationships: []
      }
      notification_preferences: {
        Row: { course_updates: boolean; deadline_reminders: boolean; email_enabled: boolean; in_app_enabled: boolean; updated_at: string; user_id: string; weekly_learning_summary: boolean }
        Insert: { course_updates?: boolean; deadline_reminders?: boolean; email_enabled?: boolean; in_app_enabled?: boolean; updated_at?: string; user_id: string; weekly_learning_summary?: boolean }
        Update: { course_updates?: boolean; deadline_reminders?: boolean; email_enabled?: boolean; in_app_enabled?: boolean; updated_at?: string; user_id?: string; weekly_learning_summary?: boolean }
        Relationships: []
      }
      course_enrollments: {
        Row: { course_id: string; enrolled_at: string; id: string; status: string; user_id: string }
        Insert: { course_id: string; enrolled_at?: string; id?: string; status?: string; user_id: string }
        Update: { course_id?: string; enrolled_at?: string; id?: string; status?: string; user_id?: string }
        Relationships: [{ foreignKeyName: "course_enrollments_course_id_fkey"; columns: ["course_id"]; isOneToOne: false; referencedRelation: "courses"; referencedColumns: ["id"] }]
      }
      course_sections: {
        Row: { course_id: string; created_at: string; description: string; id: string; position: number; title: string; updated_at: string }
        Insert: { course_id: string; created_at?: string; description?: string; id?: string; position?: number; title: string; updated_at?: string }
        Update: { course_id?: string; created_at?: string; description?: string; id?: string; position?: number; title?: string; updated_at?: string }
        Relationships: [{ foreignKeyName: "course_sections_course_id_fkey"; columns: ["course_id"]; isOneToOne: false; referencedRelation: "courses"; referencedColumns: ["id"] }]
      }
      course_lessons: {
        Row: { body_markdown: string; content_url: string | null; created_at: string; duration_minutes: number; id: string; is_preview: boolean; lesson_type: string; position: number; published: boolean; section_id: string; title: string; updated_at: string }
        Insert: { body_markdown?: string; content_url?: string | null; created_at?: string; duration_minutes?: number; id?: string; is_preview?: boolean; lesson_type?: string; position?: number; published?: boolean; section_id: string; title: string; updated_at?: string }
        Update: { body_markdown?: string; content_url?: string | null; created_at?: string; duration_minutes?: number; id?: string; is_preview?: boolean; lesson_type?: string; position?: number; published?: boolean; section_id?: string; title?: string; updated_at?: string }
        Relationships: [{ foreignKeyName: "course_lessons_section_id_fkey"; columns: ["section_id"]; isOneToOne: false; referencedRelation: "course_sections"; referencedColumns: ["id"] }]
      }
      lesson_progress: {
        Row: { completed_at: string; lesson_id: string; user_id: string }
        Insert: { completed_at?: string; lesson_id: string; user_id: string }
        Update: { completed_at?: string; lesson_id?: string; user_id?: string }
        Relationships: [{ foreignKeyName: "lesson_progress_lesson_id_fkey"; columns: ["lesson_id"]; isOneToOne: false; referencedRelation: "course_lessons"; referencedColumns: ["id"] }]
      }
      courses: {
        Row: {
          access_type: string
          created_at: string
          delivery_mode: string
          description: string
          enrollment_url: string
          id: string
          instructor_id: string | null
          level: string
          price_inr: number
          published_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          subject: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_type: string
          created_at?: string
          delivery_mode: string
          description: string
          enrollment_url: string
          id?: string
          instructor_id?: string | null
          level: string
          price_inr?: number
          published_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          subject: string
          title: string
          updated_at?: string
        }
        Update: {
          access_type?: string
          created_at?: string
          delivery_mode?: string
          description?: string
          enrollment_url?: string
          id?: string
          instructor_id?: string | null
          level?: string
          price_inr?: number
          published_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          subject?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_instructor_id_fkey"
            columns: ["instructor_id"]
            isOneToOne: false
            referencedRelation: "teacher_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      exam_events: {
        Row: {
          created_at: string
          date_status: string
          event_date: string | null
          event_type: string
          exam_name: string
          id: string
          official_notice_url: string
          publication_date: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source_id: string
          status: string
          title: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_status: string
          event_date?: string | null
          event_type: string
          exam_name: string
          id?: string
          official_notice_url: string
          publication_date?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id: string
          status?: string
          title: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          date_status?: string
          event_date?: string | null
          event_type?: string
          exam_name?: string
          id?: string
          official_notice_url?: string
          publication_date?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id?: string
          status?: string
          title?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exam_events_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunities: {
        Row: {
          age_maximum: number | null
          age_minimum: number | null
          eligible_categories: string[]
          minimum_qualification: string | null
          created_at: string
          deadline: string | null
          eligibility: string
          id: string
          location: string | null
          official_notice_url: string
          publication_date: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source_id: string
          status: string
          summary: string
          title: string
          updated_at: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          age_maximum?: number | null
          age_minimum?: number | null
          eligible_categories?: string[]
          minimum_qualification?: string | null
          created_at?: string
          deadline?: string | null
          eligibility: string
          id?: string
          location?: string | null
          official_notice_url: string
          publication_date?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id: string
          status: string
          summary: string
          title: string
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          age_maximum?: number | null
          age_minimum?: number | null
          eligible_categories?: string[]
          minimum_qualification?: string | null
          created_at?: string
          deadline?: string | null
          eligibility?: string
          id?: string
          location?: string | null
          official_notice_url?: string
          publication_date?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id?: string
          status?: string
          summary?: string
          title?: string
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "opportunities_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunity_applications: {
        Row: {
          created_at: string
          id: string
          manual_deadline: string | null
          manual_organisation: string | null
          manual_source_url: string | null
          manual_title: string | null
          notes: string | null
          opportunity_id: string | null
          stage: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          manual_deadline?: string | null
          manual_organisation?: string | null
          manual_source_url?: string | null
          manual_title?: string | null
          notes?: string | null
          opportunity_id?: string | null
          stage?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          manual_deadline?: string | null
          manual_organisation?: string | null
          manual_source_url?: string | null
          manual_title?: string | null
          notes?: string | null
          opportunity_id?: string | null
          stage?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "opportunity_applications_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_attempts: {
        Row: {
          answers: Json
          completed_at: string
          created_at: string
          duration_seconds: number
          id: string
          quiz_key: string
          score: number
          total_questions: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers: Json
          completed_at?: string
          created_at?: string
          duration_seconds: number
          id?: string
          quiz_key: string
          score: number
          total_questions: number
          user_id: string
        }
        Update: {
          answers?: Json
          completed_at?: string
          created_at?: string
          duration_seconds?: number
          id?: string
          quiz_key?: string
          score?: number
          total_questions?: number
          user_id?: string
        }
        Relationships: []
      }
      course_saves: {
        Row: { course_id: string; created_at: string; id: string; user_id: string }
        ComputedFields: never
        Insert: { course_id: string; created_at?: string; id?: string; user_id: string }
        Update: { course_id?: string; created_at?: string; id?: string; user_id?: string }
        Relationships: [
          {
            foreignKeyName: "course_saves_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          }
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          education_level: string | null
          id: string
          state: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          education_level?: string | null
          id: string
          state?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          education_level?: string | null
          id?: string
          state?: string | null
          updated_at?: string
        }
        Relationships: []
      }
ype Json =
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
      editorial_audit_log: {
        Row: { action: string; actor_id: string | null; changed_at: string; id: number; new_record: Json | null; old_record: Json | null; record_id: string; table_name: string }
        Insert: { action: string; actor_id?: string | null; changed_at?: string; id?: number; new_record?: Json | null; old_record?: Json | null; record_id: string; table_name: string }
        Update: { action?: string; actor_id?: string | null; changed_at?: string; id?: number; new_record?: Json | null; old_record?: Json | null; record_id?: string; table_name?: string }
        Relationships: []
      }
      notification_preferences: {
        Row: { course_updates: boolean; deadline_reminders: boolean; email_enabled: boolean; in_app_enabled: boolean; updated_at: string; user_id: string; weekly_learning_summary: boolean }
        Insert: { course_updates?: boolean; deadline_reminders?: boolean; email_enabled?: boolean; in_app_enabled?: boolean; updated_at?: string; user_id: string; weekly_learning_summary?: boolean }
        Update: { course_updates?: boolean; deadline_reminders?: boolean; email_enabled?: boolean; in_app_enabled?: boolean; updated_at?: string; user_id?: string; weekly_learning_summary?: boolean }
        Relationships: []
      }
      course_enrollments: {
        Row: { course_id: string; enrolled_at: string; id: string; status: string; user_id: string }
        Insert: { course_id: string; enrolled_at?: string; id?: string; status?: string; user_id: string }
        Update: { course_id?: string; enrolled_at?: string; id?: string; status?: string; user_id?: string }
        Relationships: [{ foreignKeyName: "course_enrollments_course_id_fkey"; columns: ["course_id"]; isOneToOne: false; referencedRelation: "courses"; referencedColumns: ["id"] }]
      }
      course_sections: {
        Row: { course_id: string; created_at: string; description: string; id: string; position: number; title: string; updated_at: string }
        Insert: { course_id: string; created_at?: string; description?: string; id?: string; position?: number; title: string; updated_at?: string }
        Update: { course_id?: string; created_at?: string; description?: string; id?: string; position?: number; title?: string; updated_at?: string }
        Relationships: [{ foreignKeyName: "course_sections_course_id_fkey"; columns: ["course_id"]; isOneToOne: false; referencedRelation: "courses"; referencedColumns: ["id"] }]
      }
      course_lessons: {
        Row: { body_markdown: string; content_url: string | null; created_at: string; duration_minutes: number; id: string; is_preview: boolean; lesson_type: string; position: number; published: boolean; section_id: string; title: string; updated_at: string }
        Insert: { body_markdown?: string; content_url?: string | null; created_at?: string; duration_minutes?: number; id?: string; is_preview?: boolean; lesson_type?: string; position?: number; published?: boolean; section_id: string; title: string; updated_at?: string }
        Update: { body_markdown?: string; content_url?: string | null; created_at?: string; duration_minutes?: number; id?: string; is_preview?: boolean; lesson_type?: string; position?: number; published?: boolean; section_id?: string; title?: string; updated_at?: string }
        Relationships: [{ foreignKeyName: "course_lessons_section_id_fkey"; columns: ["section_id"]; isOneToOne: false; referencedRelation: "course_sections"; referencedColumns: ["id"] }]
      }
      lesson_progress: {
        Row: { completed_at: string; lesson_id: string; user_id: string }
        Insert: { completed_at?: string; lesson_id: string; user_id: string }
        Update: { completed_at?: string; lesson_id?: string; user_id?: string }
        Relationships: [{ foreignKeyName: "lesson_progress_lesson_id_fkey"; columns: ["lesson_id"]; isOneToOne: false; referencedRelation: "course_lessons"; referencedColumns: ["id"] }]
      }
      courses: {
        Row: {
          access_type: string
          created_at: string
          delivery_mode: string
          description: string
          enrollment_url: string
          id: string
          instructor_id: string | null
          level: string
          price_inr: number
          published_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          subject: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_type: string
          created_at?: string
          delivery_mode: string
          description: string
          enrollment_url: string
          id?: string
          instructor_id?: string | null
          level: string
          price_inr?: number
          published_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          subject: string
          title: string
          updated_at?: string
        }
        Update: {
          access_type?: string
          created_at?: string
          delivery_mode?: string
          description?: string
          enrollment_url?: string
          id?: string
          instructor_id?: string | null
          level?: string
          price_inr?: number
          published_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          subject?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_instructor_id_fkey"
            columns: ["instructor_id"]
            isOneToOne: false
            referencedRelation: "teacher_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      exam_events: {
        Row: {
          created_at: string
          date_status: string
          event_date: string | null
          event_type: string
          exam_name: string
          id: string
          official_notice_url: string
          publication_date: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source_id: string
          status: string
          title: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_status: string
          event_date?: string | null
          event_type: string
          exam_name: string
          id?: string
          official_notice_url: string
          publication_date?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id: string
          status?: string
          title: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          date_status?: string
          event_date?: string | null
          event_type?: string
          exam_name?: string
          id?: string
          official_notice_url?: string
          publication_date?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id?: string
          status?: string
          title?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exam_events_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
ype Json =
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
      editorial_audit_log: {
        Row: { action: string; actor_id: string | null; changed_at: string; id: number; new_record: Json | null; old_record: Json | null; record_id: string; table_name: string }
        Insert: { action: string; actor_id?: string | null; changed_at?: string; id?: number; new_record?: Json | null; old_record?: Json | null; record_id: string; table_name: string }
        Update: { action?: string; actor_id?: string | null; changed_at?: string; id?: number; new_record?: Json | null; old_record?: Json | null; record_id?: string; table_name?: string }
        Relationships: []
      }
      notification_preferences: {
        Row: { course_updates: boolean; deadline_reminders: boolean; email_enabled: boolean; in_app_enabled: boolean; updated_at: string; user_id: string; weekly_learning_summary: boolean }
        Insert: { course_updates?: boolean; deadline_reminders?: boolean; email_enabled?: boolean; in_app_enabled?: boolean; updated_at?: string; user_id: string; weekly_learning_summary?: boolean }
        Update: { course_updates?: boolean; deadline_reminders?: boolean; email_enabled?: boolean; in_app_enabled?: boolean; updated_at?: string; user_id?: string; weekly_learning_summary?: boolean }
        Relationships: []
      }
      course_enrollments: {
        Row: { course_id: string; enrolled_at: string; id: string; status: string; user_id: string }
        Insert: { course_id: string; enrolled_at?: string; id?: string; status?: string; user_id: string }
        Update: { course_id?: string; enrolled_at?: string; id?: string; status?: string; user_id?: string }
        Relationships: [{ foreignKeyName: "course_enrollments_course_id_fkey"; columns: ["course_id"]; isOneToOne: false; referencedRelation: "courses"; referencedColumns: ["id"] }]
      }
      course_sections: {
        Row: { course_id: string; created_at: string; description: string; id: string; position: number; title: string; updated_at: string }
        Insert: { course_id: string; created_at?: string; description?: string; id?: string; position?: number; title: string; updated_at?: string }
        Update: { course_id?: string; created_at?: string; description?: string; id?: string; position?: number; title?: string; updated_at?: string }
        Relationships: [{ foreignKeyName: "course_sections_course_id_fkey"; columns: ["course_id"]; isOneToOne: false; referencedRelation: "courses"; referencedColumns: ["id"] }]
      }
      course_lessons: {
        Row: { body_markdown: string; content_url: string | null; created_at: string; duration_minutes: number; id: string; is_preview: boolean; lesson_type: string; position: number; published: boolean; section_id: string; title: string; updated_at: string }
        Insert: { body_markdown?: string; content_url?: string | null; created_at?: string; duration_minutes?: number; id?: string; is_preview?: boolean; lesson_type?: string; position?: number; published?: boolean; section_id: string; title: string; updated_at?: string }
        Update: { body_markdown?: string; content_url?: string | null; created_at?: string; duration_minutes?: number; id?: string; is_preview?: boolean; lesson_type?: string; position?: number; published?: boolean; section_id?: string; title?: string; updated_at?: string }
        Relationships: [{ foreignKeyName: "course_lessons_section_id_fkey"; columns: ["section_id"]; isOneToOne: false; referencedRelation: "course_sections"; referencedColumns: ["id"] }]
      }
      lesson_progress: {
        Row: { completed_at: string; lesson_id: string; user_id: string }
        Insert: { completed_at?: string; lesson_id: string; user_id: string }
        Update: { completed_at?: string; lesson_id?: string; user_id?: string }
        Relationships: [{ foreignKeyName: "lesson_progress_lesson_id_fkey"; columns: ["lesson_id"]; isOneToOne: false; referencedRelation: "course_lessons"; referencedColumns: ["id"] }]
      }
      courses: {
        Row: {
          access_type: string
          created_at: string
          delivery_mode: string
          description: string
          enrollment_url: string
          id: string
          instructor_id: string | null
          level: string
          price_inr: number
          published_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          subject: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_type: string
          created_at?: string
          delivery_mode: string
          description: string
          enrollment_url: string
          id?: string
          instructor_id?: string | null
          level: string
          price_inr?: number
          published_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          subject: string
          title: string
          updated_at?: string
        }
        Update: {
          access_type?: string
          created_at?: string
          delivery_mode?: string
          description?: string
          enrollment_url?: string
          id?: string
          instructor_id?: string | null
          level?: string
          price_inr?: number
          published_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          subject?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_instructor_id_fkey"
            columns: ["instructor_id"]
            isOneToOne: false
            referencedRelation: "teacher_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      exam_events: {
        Row: {
          created_at: string
          date_status: string
          event_date: string | null
          event_type: string
          exam_name: string
          id: string
          official_notice_url: string
          publication_date: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source_id: string
          status: string
          title: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_status: string
          event_date?: string | null
          event_type: string
          exam_name: string
          id?: string
          official_notice_url: string
          publication_date?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id: string
          status?: string
          title: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          date_status?: string
          event_date?: string | null
          event_type?: string
          exam_name?: string
          id?: string
          official_notice_url?: string
          publication_date?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id?: string
          status?: string
          title?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exam_events_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunities: {
        Row: {
          created_at: string
          deadline: string | null
          eligibility: string
          id: string
          location: string | null
          official_notice_url: string
          publication_date: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source_id: string
          status: string
          summary: string
          title: string
          updated_at: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deadline?: string | null
          eligibility: string
          id?: string
          location?: string | null
          official_notice_url: string
          publication_date?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id: string
          status: string
          summary: string
          title: string
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          deadline?: string | null
          eligibility?: string
          id?: string
          location?: string | null
          official_notice_url?: string
          publication_date?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id?: string
          status?: string
          summary?: string
          title?: string
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "opportunities_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunity_applications: {
        Row: {
          created_at: string
          id: string
          manual_deadline: string | null
          manual_organisation: string | null
          manual_source_url: string | null
          manual_title: string | null
          notes: string | null
          opportunity_id: string | null
          stage: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          manual_deadline?: string | null
          manual_organisation?: string | null
          manual_source_url?: string | null
          manual_title?: string | null
          notes?: string | null
          opportunity_id?: string | null
          stage?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          manual_deadline?: string | null
          manual_organisation?: string | null
          manual_source_url?: string | null
          manual_title?: string | null
          notes?: string | null
          opportunity_id?: string | null
          stage?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "opportunity_applications_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_attempts: {
        Row: {
          answers: Json
          completed_at: string
          created_at: string
          duration_seconds: number
          id: string
          quiz_key: string
          score: number
          total_questions: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers: Json
          completed_at?: string
          created_at?: string
          duration_seconds: number
          id?: string
          quiz_key: string
          score: number
          total_questions: number
          user_id: string
        }
        Update: {
          answers?: Json
          completed_at?: string
          created_at?: string
          duration_seconds?: number
          id?: string
          quiz_key?: string
          score?: number
          total_questions?: number
          user_id?: string
        }
        Relationships: []
      }
      course_saves: {
        Row: { course_id: string; created_at: string; id: string; user_id: string }
        ComputedFields: never
        Insert: { course_id: string; created_at?: string; id?: string; user_id: string }
        Update: { course_id?: string; created_at?: string; id?: string; user_id?: string }
        Relationships: [
          {
            foreignKeyName: "course_saves_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          }
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          education_level: string | null
          id: string
          state: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          education_level?: string | null
          id: string
          state?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          education_level?: string | null
          id?: string
          state?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      scholarships: {
        Row: {
          age_maximum: number | null
          age_minimum: number | null
          eligible_categories: string[]
          minimum_qualification: string | null
          created_at: string
          deadline: string | null
          eligibility: string
          id: string
          location: string | null
          official_notice_url: string
          publication_date: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source_id: string
          status: string
          summary: string
          title: string
          updated_at: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          age_maximum?: number | null
          age_minimum?: number | null
          eligible_categories?: string[]
          minimum_qualification?: string | null
          created_at?: string
          deadline?: string | null
          eligibility: string
          id?: string
          location?: string | null
          official_notice_url: string
          publication_date?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id: string
          status: string
          summary: string
          title: string
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          age_maximum?: number | null
          age_minimum?: number | null
          eligible_categories?: string[]
          minimum_qualification?: string | null
          created_at?: string
          deadline?: string | null
          eligibility?: string
          id?: string
          location?: string | null
          official_notice_url?: string
          publication_date?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_id?: string
          status?: string
          summary?: string
          title?: string
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scholarships_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      sources: {
        Row: {
          authority_type: string
          created_at: string
          id: string
          name: string
          url: string
        }
        ComputedFields: never
        Insert: {
          authority_type?: string
          created_at?: string
          id?: string
          name: string
          url: string
        }
        Update: {
          authority_type?: string
          created_at?: string
          id?: string
          name?: string
          url?: string
        }
        Relationships: []
      }
      study_progress: {
        Row: {
          completed: boolean
          id: string
          plan_key: string
          task_key: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          id?: string
          plan_key: string
          task_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          id?: string
          plan_key?: string
          task_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      teacher_applications: {
        Row: {
          credentials_url: string | null
          display_name: string
          experience_summary: string
          id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          subject: string
          submitted_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          credentials_url?: string | null
          display_name?: string
          experience_summary: string
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          subject: string
          submitted_at?: string
          user_id: string
        }
        Update: {
          credentials_url?: string | null
          display_name?: string
          experience_summary?: string
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          subject?: string
          submitted_at?: string
          user_id?: string
        }
        Relationships: []
      }
      teacher_profiles: {
        Row: {
          approved: boolean
          bio: string
          display_name: string
          subjects: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          bio: string
          display_name: string
          subjects?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          approved?: boolean
          bio?: string
          display_name?: string
          subjects?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          granted_at: string
          granted_by: string | null
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          granted_at?: string
          granted_by?: string | null
          role: string
          user_id: string
        }
        Update: {
          granted_at?: string
          granted_by?: string | null
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_review_teacher_application: {
        Args: { application_id: string; decision: string }
        Returns: boolean
      }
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
