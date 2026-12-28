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
      ad_campaigns: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          body: string
          click_url: string
          created_at: string
          created_by: string | null
          ends_at: string | null
          headline: string
          id: string
          image_url: string | null
          placement: string
          sponsor_name: string
          starts_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          body?: string
          click_url: string
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          headline: string
          id?: string
          image_url?: string | null
          placement: string
          sponsor_name: string
          starts_at?: string
          status?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          body?: string
          click_url?: string
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          headline?: string
          id?: string
          image_url?: string | null
          placement?: string
          sponsor_name?: string
          starts_at?: string
          status?: string
        }
        Relationships: []
      }
      ad_events: {
        Row: {
          campaign_id: string
          created_at: string
          event_type: string
          id: number
          placement: string
          session_key: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          event_type: string
          id?: never
          placement: string
          session_key: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          event_type?: string
          id?: never
          placement?: string
          session_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_events_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_inquiries: {
        Row: {
          budget_range: string
          contact_name: string
          created_at: string
          email: string
          id: string
          message: string
          organization: string
          placement: string
          status: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          budget_range: string
          contact_name: string
          created_at?: string
          email: string
          id?: string
          message?: string
          organization: string
          placement: string
          status?: string
          website?: string | null
        }
        Update: {
          budget_range?: string
          contact_name?: string
          created_at?: string
          email?: string
          id?: string
          message?: string
          organization?: string
          placement?: string
          status?: string
          website?: string | null
        }
        Relationships: []
      }
      assignment_submissions: {
        Row: {
          answer_text: string
          assignment_id: string
          attachment_url: string | null
          feedback: string | null
          graded_at: string | null
          graded_by: string | null
          id: string
          score: number | null
          status: string
          student_id: string
          submitted_at: string
        }
        ComputedFields: never
        Insert: {
          answer_text?: string
          assignment_id: string
          attachment_url?: string | null
          feedback?: string | null
          graded_at?: string | null
          graded_by?: string | null
          id?: string
          score?: number | null
          status?: string
          student_id: string
          submitted_at?: string
        }
        Update: {
          answer_text?: string
          assignment_id?: string
          attachment_url?: string | null
          feedback?: string | null
          graded_at?: string | null
          graded_by?: string | null
          id?: string
          score?: number | null
          status?: string
          student_id?: string
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignment_submissions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "course_assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      campuspulse_attendance_records: {
        Row: {
          campuspulse_college_id: string
          checked_in_at: string | null
          class_name: string
          external_record_id: string
          external_student_id: string
          external_teacher_id: string | null
          section: string | null
          session_started_at: string
          source_updated_at: string
          status: string
          student_name: string
          student_roll_number: string | null
          student_user_id: string | null
          subject: string
          synced_at: string
          teacher_name: string | null
          teacher_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          campuspulse_college_id: string
          checked_in_at?: string | null
          class_name: string
          external_record_id: string
          external_student_id: string
          external_teacher_id?: string | null
          section?: string | null
          session_started_at: string
          source_updated_at: string
          status: string
          student_name: string
          student_roll_number?: string | null
          student_user_id?: string | null
          subject: string
          synced_at?: string
          teacher_name?: string | null
          teacher_user_id?: string | null
        }
        Update: {
          campuspulse_college_id?: string
          checked_in_at?: string | null
          class_name?: string
          external_record_id?: string
          external_student_id?: string
          external_teacher_id?: string | null
          section?: string | null
          session_started_at?: string
          source_updated_at?: string
          status?: string
          student_name?: string
          student_roll_number?: string | null
          student_user_id?: string | null
          subject?: string
          synced_at?: string
          teacher_name?: string | null
          teacher_user_id?: string | null
        }
        Relationships: []
      }
      certificates: {
        Row: {
          certificate_number: string
          certificate_type: string
          course_id: string | null
          course_title: string | null
          id: string
          issued_at: string
          issued_by: string | null
          recipient_name: string
          recipient_role: string
          revoke_reason: string | null
          revoked_at: string | null
          revoked_by: string | null
          user_id: string
          verification_code: string
        }
        ComputedFields: never
        Insert: {
          certificate_number: string
          certificate_type: string
          course_id?: string | null
          course_title?: string | null
          id?: string
          issued_at?: string
          issued_by?: string | null
          recipient_name: string
          recipient_role: string
          revoke_reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          user_id: string
          verification_code?: string
        }
        Update: {
          certificate_number?: string
          certificate_type?: string
          course_id?: string | null
          course_title?: string | null
          id?: string
          issued_at?: string
          issued_by?: string | null
          recipient_name?: string
          recipient_role?: string
          revoke_reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          user_id?: string
          verification_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificates_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      coaching_announcements: {
        Row: {
          audience: string
          body: string
          centre_id: string
          created_at: string
          created_by: string
          id: string
          published_at: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          body: string
          centre_id: string
          created_at?: string
          created_by: string
          id?: string
          published_at?: string | null
          title: string
        }
        Update: {
          audience?: string
          body?: string
          centre_id?: string
          created_at?: string
          created_by?: string
          id?: string
          published_at?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "coaching_announcements_centre_id_fkey"
            columns: ["centre_id"]
            isOneToOne: false
            referencedRelation: "coaching_centres"
            referencedColumns: ["id"]
          },
        ]
      }
      coaching_attendance: {
        Row: {
          batch_id: string | null
          centre_id: string
          id: string
          marked_at: string
          marked_by: string
          session_date: string
          status: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          centre_id: string
          id?: string
          marked_at?: string
          marked_by: string
          session_date?: string
          status: string
          student_id: string
        }
        Update: {
          batch_id?: string | null
          centre_id?: string
          id?: string
          marked_at?: string
          marked_by?: string
          session_date?: string
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coaching_attendance_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "coaching_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coaching_attendance_centre_id_fkey"
            columns: ["centre_id"]
            isOneToOne: false
            referencedRelation: "coaching_centres"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coaching_attendance_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "coaching_students"
            referencedColumns: ["id"]
          },
        ]
      }
      coaching_batches: {
        Row: {
          capacity: number | null
          centre_id: string
          course_id: string | null
          created_at: string
          end_date: string | null
          id: string
          start_date: string | null
          status: string
          timetable: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          centre_id: string
          course_id?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          start_date?: string | null
          status?: string
          timetable?: string
          title: string
          updated_at?: string
        }
        Update: {
          capacity?: number | null
          centre_id?: string
          course_id?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          start_date?: string | null
          status?: string
          timetable?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coaching_batches_centre_id_fkey"
            columns: ["centre_id"]
            isOneToOne: false
            referencedRelation: "coaching_centres"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coaching_batches_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "coaching_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      coaching_centres: {
        Row: {
          address: string
          city: string
          contact_email: string
          created_at: string
          delivery_modes: string[]
          description: string
          exam_categories: string[]
          featured_until: string | null
          id: string
          logo_url: string | null
          name: string
          owner_id: string
          phone: string
          pincode: string
          publication_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_note: string | null
          slug: string
          state: string
          updated_at: string
          verification_status: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          address: string
          city: string
          contact_email: string
          created_at?: string
          delivery_modes?: string[]
          description?: string
          exam_categories?: string[]
          featured_until?: string | null
          id?: string
          logo_url?: string | null
          name: string
          owner_id: string
          phone: string
          pincode: string
          publication_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_note?: string | null
          slug: string
          state: string
          updated_at?: string
          verification_status?: string
          website_url?: string | null
        }
        Update: {
          address?: string
          city?: string
          contact_email?: string
          created_at?: string
          delivery_modes?: string[]
          description?: string
          exam_categories?: string[]
          featured_until?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          owner_id?: string
          phone?: string
          pincode?: string
          publication_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_note?: string | null
          slug?: string
          state?: string
          updated_at?: string
          verification_status?: string
          website_url?: string | null
        }
        Relationships: []
      }
      coaching_courses: {
        Row: {
          centre_id: string
          created_at: string
          delivery_mode: string
          description: string
          duration: string
          exam_category: string
          fee_inr: number
          id: string
          level: string
          status: string
          subject: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          centre_id: string
          created_at?: string
          delivery_mode: string
          description?: string
          duration?: string
          exam_category: string
          fee_inr?: number
          id?: string
          level?: string
          status?: string
          subject?: string
          title: string
          updated_at?: string
        }
        Update: {
          centre_id?: string
          created_at?: string
          delivery_mode?: string
          description?: string
          duration?: string
          exam_category?: string
          fee_inr?: number
          id?: string
          level?: string
          status?: string
          subject?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coaching_courses_centre_id_fkey"
            columns: ["centre_id"]
            isOneToOne: false
            referencedRelation: "coaching_centres"
            referencedColumns: ["id"]
          },
        ]
      }
      coaching_enquiries: {
        Row: {
          centre_id: string
          course_id: string | null
          created_at: string
          email: string
          id: string
          message: string
          phone: string
          status: string
          student_id: string | null
          student_name: string
        }
        ComputedFields: never
        Insert: {
          centre_id: string
          course_id?: string | null
          created_at?: string
          email: string
          id?: string
          message?: string
          phone: string
          status?: string
          student_id?: string | null
          student_name: string
        }
        Update: {
          centre_id?: string
          course_id?: string | null
          created_at?: string
          email?: string
          id?: string
          message?: string
          phone?: string
          status?: string
          student_id?: string | null
          student_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "coaching_enquiries_centre_id_fkey"
            columns: ["centre_id"]
            isOneToOne: false
            referencedRelation: "coaching_centres"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coaching_enquiries_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "coaching_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      coaching_fee_records: {
        Row: {
          amount_inr: number
          centre_id: string
          created_at: string
          due_date: string | null
          id: string
          notes: string
          paid_at: string | null
          payment_reference: string | null
          status: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          amount_inr: number
          centre_id: string
          created_at?: string
          due_date?: string | null
          id?: string
          notes?: string
          paid_at?: string | null
          payment_reference?: string | null
          status?: string
          student_id: string
        }
        Update: {
          amount_inr?: number
          centre_id?: string
          created_at?: string
          due_date?: string | null
          id?: string
          notes?: string
          paid_at?: string | null
          payment_reference?: string | null
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coaching_fee_records_centre_id_fkey"
            columns: ["centre_id"]
            isOneToOne: false
            referencedRelation: "coaching_centres"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coaching_fee_records_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "coaching_students"
            referencedColumns: ["id"]
          },
        ]
      }
      coaching_learning_resources: {
        Row: {
          batch_id: string | null
          centre_id: string
          course_id: string | null
          created_at: string
          created_by: string
          description: string
          id: string
          published_at: string
          resource_type: string
          resource_url: string
          title: string
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          centre_id: string
          course_id?: string | null
          created_at?: string
          created_by: string
          description?: string
          id?: string
          published_at?: string
          resource_type: string
          resource_url: string
          title: string
        }
        Update: {
          batch_id?: string | null
          centre_id?: string
          course_id?: string | null
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          published_at?: string
          resource_type?: string
          resource_url?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "coaching_learning_resources_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "coaching_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coaching_learning_resources_centre_id_fkey"
            columns: ["centre_id"]
            isOneToOne: false
            referencedRelation: "coaching_centres"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coaching_learning_resources_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "coaching_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      coaching_live_sessions: {
        Row: {
          batch_id: string | null
          centre_id: string
          created_at: string
          ends_at: string
          id: string
          meeting_url: string
          starts_at: string
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          centre_id: string
          created_at?: string
          ends_at: string
          id?: string
          meeting_url: string
          starts_at: string
          status?: string
          title: string
        }
        Update: {
          batch_id?: string | null
          centre_id?: string
          created_at?: string
          ends_at?: string
          id?: string
          meeting_url?: string
          starts_at?: string
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "coaching_live_sessions_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "coaching_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coaching_live_sessions_centre_id_fkey"
            columns: ["centre_id"]
            isOneToOne: false
            referencedRelation: "coaching_centres"
            referencedColumns: ["id"]
          },
        ]
      }
      coaching_promotion_requests: {
        Row: {
          admin_note: string | null
          centre_id: string
          id: string
          owner_note: string
          package: string
          requested_at: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          centre_id: string
          id?: string
          owner_note?: string
          package: string
          requested_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          admin_note?: string | null
          centre_id?: string
          id?: string
          owner_note?: string
          package?: string
          requested_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "coaching_promotion_requests_centre_id_fkey"
            columns: ["centre_id"]
            isOneToOne: false
            referencedRelation: "coaching_centres"
            referencedColumns: ["id"]
          },
        ]
      }
      coaching_staff: {
        Row: {
          centre_id: string
          created_at: string
          designation: string
          email: string
          full_name: string
          id: string
          phone: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          centre_id: string
          created_at?: string
          designation?: string
          email: string
          full_name: string
          id?: string
          phone?: string | null
          status?: string
        }
        Update: {
          centre_id?: string
          created_at?: string
          designation?: string
          email?: string
          full_name?: string
          id?: string
          phone?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "coaching_staff_centre_id_fkey"
            columns: ["centre_id"]
            isOneToOne: false
            referencedRelation: "coaching_centres"
            referencedColumns: ["id"]
          },
        ]
      }
      coaching_students: {
        Row: {
          admission_date: string
          batch_id: string | null
          centre_id: string
          created_at: string
          email: string
          full_name: string
          id: string
          phone: string
          status: string
          student_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          admission_date?: string
          batch_id?: string | null
          centre_id: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          phone: string
          status?: string
          student_user_id?: string | null
        }
        Update: {
          admission_date?: string
          batch_id?: string | null
          centre_id?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          phone?: string
          status?: string
          student_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "coaching_students_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "coaching_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coaching_students_centre_id_fkey"
            columns: ["centre_id"]
            isOneToOne: false
            referencedRelation: "coaching_centres"
            referencedColumns: ["id"]
          },
        ]
      }
      collected_notice_revisions: {
        Row: {
          content_hash: string
          id: string
          notice_id: string
          observed_at: string
          summary: string
          title: string
        }
        ComputedFields: never
        Insert: {
          content_hash: string
          id?: string
          notice_id: string
          observed_at?: string
          summary?: string
          title: string
        }
        Update: {
          content_hash?: string
          id?: string
          notice_id?: string
          observed_at?: string
          summary?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "collected_notice_revisions_notice_id_fkey"
            columns: ["notice_id"]
            isOneToOne: false
            referencedRelation: "collected_notices"
            referencedColumns: ["id"]
          },
        ]
      }
      collected_notices: {
        Row: {
          authority_type: string
          canonical_url: string
          category: string
          content_hash: string
          created_at: string
          first_seen_at: string
          id: string
          last_seen_at: string
          original_url: string
          published_at: string | null
          revision_count: number
          source_name: string
          status: string
          summary: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          authority_type: string
          canonical_url: string
          category: string
          content_hash: string
          created_at?: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          original_url: string
          published_at?: string | null
          revision_count?: number
          source_name: string
          status?: string
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          authority_type?: string
          canonical_url?: string
          category?: string
          content_hash?: string
          created_at?: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          original_url?: string
          published_at?: string | null
          revision_count?: number
          source_name?: string
          status?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      collector_runs: {
        Row: {
          authority_type: string
          error_message: string | null
          finished_at: string
          id: string
          items_seen: number
          source_name: string
          started_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          authority_type: string
          error_message?: string | null
          finished_at?: string
          id?: string
          items_seen?: number
          source_name: string
          started_at?: string
          status: string
        }
        Update: {
          authority_type?: string
          error_message?: string | null
          finished_at?: string
          id?: string
          items_seen?: number
          source_name?: string
          started_at?: string
          status?: string
        }
        Relationships: []
      }
      course_assignments: {
        Row: {
          course_id: string
          created_at: string
          due_at: string | null
          id: string
          instructions: string
          max_score: number
          published_at: string | null
          status: string
          teacher_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          due_at?: string | null
          id?: string
          instructions?: string
          max_score?: number
          published_at?: string | null
          status?: string
          teacher_id: string
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          due_at?: string | null
          id?: string
          instructions?: string
          max_score?: number
          published_at?: string | null
          status?: string
          teacher_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_assignments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_doubt_replies: {
        Row: {
          author_id: string
          body: string
          created_at: string
          doubt_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          doubt_id: string
          id?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          doubt_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_doubt_replies_doubt_id_fkey"
            columns: ["doubt_id"]
            isOneToOne: false
            referencedRelation: "course_doubts"
            referencedColumns: ["id"]
          },
        ]
      }
      course_doubts: {
        Row: {
          course_id: string
          created_at: string
          id: string
          lesson_id: string | null
          question: string
          status: string
          student_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          lesson_id?: string | null
          question: string
          status?: string
          student_id: string
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          lesson_id?: string | null
          question?: string
          status?: string
          student_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_doubts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_doubts_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "course_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      course_enrollments: {
        Row: {
          course_id: string
          enrolled_at: string
          id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          enrolled_at?: string
          id?: string
          status?: string
          user_id: string
        }
        Update: {
          course_id?: string
          enrolled_at?: string
          id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_lessons: {
        Row: {
          body_markdown: string
          content_url: string | null
          created_at: string
          duration_minutes: number
          id: string
          is_preview: boolean
          lesson_type: string
          position: number
          published: boolean
          section_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body_markdown?: string
          content_url?: string | null
          created_at?: string
          duration_minutes?: number
          id?: string
          is_preview?: boolean
          lesson_type?: string
          position?: number
          published?: boolean
          section_id: string
          title: string
          updated_at?: string
        }
        Update: {
          body_markdown?: string
          content_url?: string | null
          created_at?: string
          duration_minutes?: number
          id?: string
          is_preview?: boolean
          lesson_type?: string
          position?: number
          published?: boolean
          section_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_lessons_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "course_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      course_live_sessions: {
        Row: {
          course_id: string
          created_at: string
          description: string
          ends_at: string
          id: string
          meeting_url: string
          starts_at: string
          status: string
          teacher_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          description?: string
          ends_at: string
          id?: string
          meeting_url: string
          starts_at: string
          status?: string
          teacher_id: string
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          description?: string
          ends_at?: string
          id?: string
          meeting_url?: string
          starts_at?: string
          status?: string
          teacher_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_live_sessions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_messages: {
        Row: {
          body: string
          course_id: string
          created_at: string
          id: string
          read_at: string | null
          sender_id: string
          student_id: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          course_id: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id: string
          student_id: string
          teacher_id: string
        }
        Update: {
          body?: string
          course_id?: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id?: string
          student_id?: string
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_messages_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_saves: {
        Row: {
          course_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_saves_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_sections: {
        Row: {
          course_id: string
          created_at: string
          description: string
          id: string
          position: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          description?: string
          id?: string
          position?: number
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          description?: string
          id?: string
          position?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_sections_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          access_type: string
          created_at: string
          delivery_mode: string
          description: string
          enrollment_url: string | null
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
          enrollment_url?: string | null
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
          enrollment_url?: string | null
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
      editorial_audit_log: {
        Row: {
          action: string
          actor_id: string | null
          changed_at: string
          id: number
          new_record: Json | null
          old_record: Json | null
          record_id: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          changed_at?: string
          id?: never
          new_record?: Json | null
          old_record?: Json | null
          record_id: string
          table_name: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          changed_at?: string
          id?: never
          new_record?: Json | null
          old_record?: Json | null
          record_id?: string
          table_name?: string
        }
        Relationships: []
      }
      editorial_review_requests: {
        Row: {
          id: string
          record_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_note: string | null
          status: string
          submitted_at: string
          submitted_by: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          record_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_note?: string | null
          status?: string
          submitted_at?: string
          submitted_by: string
          table_name: string
        }
        Update: {
          id?: string
          record_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_note?: string | null
          status?: string
          submitted_at?: string
          submitted_by?: string
          table_name?: string
        }
        Relationships: []
      }
      education_catalog_nodes: {
        Row: {
          country_code: string | null
          created_at: string
          created_by: string | null
          description: string
          id: string
          is_active: boolean
          metadata: NonNullable<Json>
          node_type: string
          parent_id: string | null
          slug: string
          sort_order: number
          syllabus_year: number | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          is_active?: boolean
          metadata?: NonNullable<Json>
          node_type: string
          parent_id?: string | null
          slug: string
          sort_order?: number
          syllabus_year?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          country_code?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          is_active?: boolean
          metadata?: NonNullable<Json>
          node_type?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number
          syllabus_year?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "education_catalog_nodes_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "education_catalog_nodes"
            referencedColumns: ["id"]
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
      exam_notice_candidates: {
        Row: {
          canonical_url: string
          confidence: number
          content_hash: string
          exam_name: string | null
          extracted_dates: NonNullable<Json>
          first_seen_at: string
          id: string
          last_seen_at: string
          notice_type: string
          publication_status: string
          published_at: string | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source_excerpt: string
          source_id: string
          title: string
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          canonical_url: string
          confidence?: number
          content_hash: string
          exam_name?: string | null
          extracted_dates?: NonNullable<Json>
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          notice_type?: string
          publication_status?: string
          published_at?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_excerpt?: string
          source_id: string
          title: string
          verification_status?: string
        }
        Update: {
          canonical_url?: string
          confidence?: number
          content_hash?: string
          exam_name?: string | null
          extracted_dates?: NonNullable<Json>
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          notice_type?: string
          publication_status?: string
          published_at?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_excerpt?: string
          source_id?: string
          title?: string
          verification_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_notice_candidates_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "exam_source_registry"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_source_registry: {
        Row: {
          allowed_host: string
          authority_name: string
          authority_type: string
          created_at: string
          enabled: boolean
          fetch_interval_minutes: number
          id: string
          last_checked_at: string | null
          last_error: string | null
          last_http_status: number | null
          last_success_at: string | null
          listing_url: string
          source_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allowed_host: string
          authority_name: string
          authority_type?: string
          created_at?: string
          enabled?: boolean
          fetch_interval_minutes?: number
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          last_http_status?: number | null
          last_success_at?: string | null
          listing_url: string
          source_key: string
          updated_at?: string
        }
        Update: {
          allowed_host?: string
          authority_name?: string
          authority_type?: string
          created_at?: string
          enabled?: boolean
          fetch_interval_minutes?: number
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          last_http_status?: number | null
          last_success_at?: string | null
          listing_url?: string
          source_key?: string
          updated_at?: string
        }
        Relationships: []
      }
      lesson_progress: {
        Row: {
          completed_at: string
          lesson_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          lesson_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          lesson_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "course_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_views: {
        Row: {
          course_id: string
          first_viewed_at: string
          id: string
          last_viewed_at: string
          lesson_id: string
          view_count: number
          viewer_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          first_viewed_at?: string
          id?: string
          last_viewed_at?: string
          lesson_id: string
          view_count?: number
          viewer_id: string
        }
        Update: {
          course_id?: string
          first_viewed_at?: string
          id?: string
          last_viewed_at?: string
          lesson_id?: string
          view_count?: number
          viewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_views_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_views_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "course_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      notice_alerts: {
        Row: {
          created_at: string
          id: string
          notice_id: string
          read_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notice_id: string
          read_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notice_id?: string
          read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notice_alerts_notice_id_fkey"
            columns: ["notice_id"]
            isOneToOne: false
            referencedRelation: "collected_notices"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          course_updates: boolean
          deadline_reminders: boolean
          email_enabled: boolean
          exam_updates: boolean
          in_app_enabled: boolean
          updated_at: string
          user_id: string
          weekly_learning_summary: boolean
        }
        ComputedFields: never
        Insert: {
          course_updates?: boolean
          deadline_reminders?: boolean
          email_enabled?: boolean
          exam_updates?: boolean
          in_app_enabled?: boolean
          updated_at?: string
          user_id: string
          weekly_learning_summary?: boolean
        }
        Update: {
          course_updates?: boolean
          deadline_reminders?: boolean
          email_enabled?: boolean
          exam_updates?: boolean
          in_app_enabled?: boolean
          updated_at?: string
          user_id?: string
          weekly_learning_summary?: boolean
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          days_before: number
          href: string
          id: string
          kind: string
          opportunity_id: string
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          days_before: number
          href?: string
          id?: string
          kind: string
          opportunity_id: string
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          days_before?: number
          href?: string
          id?: string
          kind?: string
          opportunity_id?: string
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunities: {
        Row: {
          age_maximum: number | null
          age_minimum: number | null
          created_at: string
          deadline: string | null
          eligibility: string
          eligible_categories: string[]
          id: string
          location: string | null
          minimum_qualification: string | null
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
          created_at?: string
          deadline?: string | null
          eligibility: string
          eligible_categories?: string[]
          id?: string
          location?: string | null
          minimum_qualification?: string | null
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
          created_at?: string
          deadline?: string | null
          eligibility?: string
          eligible_categories?: string[]
          id?: string
          location?: string | null
          minimum_qualification?: string | null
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
      partner_question_submissions: {
        Row: {
          catalog_node_id: string
          contact_email: string
          created_at: string
          id: string
          licence_confirmed: boolean
          licence_type: string
          provider_name: string
          provider_website: string
          questions: NonNullable<Json>
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_note: string | null
          source_url: string
          status: string
          submitted_by: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          catalog_node_id: string
          contact_email: string
          created_at?: string
          id?: string
          licence_confirmed?: boolean
          licence_type: string
          provider_name: string
          provider_website: string
          questions: NonNullable<Json>
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_note?: string | null
          source_url: string
          status?: string
          submitted_by: string
          title: string
          updated_at?: string
        }
        Update: {
          catalog_node_id?: string
          contact_email?: string
          created_at?: string
          id?: string
          licence_confirmed?: boolean
          licence_type?: string
          provider_name?: string
          provider_website?: string
          questions?: NonNullable<Json>
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_note?: string | null
          source_url?: string
          status?: string
          submitted_by?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_question_submissions_catalog_node_id_fkey"
            columns: ["catalog_node_id"]
            isOneToOne: false
            referencedRelation: "education_catalog_nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_agreements: {
        Row: {
          compensation_model: string
          created_at: string
          created_by: string
          effective_from: string
          effective_to: string | null
          id: string
          monthly_salary_inr: number | null
          per_lecture_rate_inr: number | null
          revenue_share_percent: number | null
          status: string
          teacher_id: string
          terms: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          compensation_model: string
          created_at?: string
          created_by: string
          effective_from: string
          effective_to?: string | null
          id?: string
          monthly_salary_inr?: number | null
          per_lecture_rate_inr?: number | null
          revenue_share_percent?: number | null
          status?: string
          teacher_id: string
          terms?: string
          updated_at?: string
        }
        Update: {
          compensation_model?: string
          created_at?: string
          created_by?: string
          effective_from?: string
          effective_to?: string | null
          id?: string
          monthly_salary_inr?: number | null
          per_lecture_rate_inr?: number | null
          revenue_share_percent?: number | null
          status?: string
          teacher_id?: string
          terms?: string
          updated_at?: string
        }
        Relationships: []
      }
      payroll_earnings: {
        Row: {
          agreement_id: string
          amount_inr: number
          approval_status: string
          created_at: string
          created_by: string
          description: string
          earning_type: string
          id: string
          pay_period_start: string
          payslip_id: string | null
          revenue_base_inr: number | null
          teacher_id: string
          unit_rate_inr: number | null
          units: number
        }
        ComputedFields: never
        Insert: {
          agreement_id: string
          amount_inr: number
          approval_status?: string
          created_at?: string
          created_by: string
          description: string
          earning_type: string
          id?: string
          pay_period_start: string
          payslip_id?: string | null
          revenue_base_inr?: number | null
          teacher_id: string
          unit_rate_inr?: number | null
          units?: number
        }
        Update: {
          agreement_id?: string
          amount_inr?: number
          approval_status?: string
          created_at?: string
          created_by?: string
          description?: string
          earning_type?: string
          id?: string
          pay_period_start?: string
          payslip_id?: string | null
          revenue_base_inr?: number | null
          teacher_id?: string
          unit_rate_inr?: number | null
          units?: number
        }
        Relationships: [
          {
            foreignKeyName: "payroll_earnings_agreement_id_fkey"
            columns: ["agreement_id"]
            isOneToOne: false
            referencedRelation: "payroll_agreements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_earnings_payslip_id_fkey"
            columns: ["payslip_id"]
            isOneToOne: false
            referencedRelation: "teacher_payslips"
            referencedColumns: ["id"]
          },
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
      question_attempts: {
        Row: {
          answers: NonNullable<Json>
          bank_id: string
          correct_count: number
          duration_seconds: number
          feedback: NonNullable<Json>
          id: string
          max_score: number
          score: number
          submitted_at: string
          unanswered_count: number
          user_id: string
          wrong_count: number
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          bank_id: string
          correct_count?: number
          duration_seconds?: number
          feedback?: NonNullable<Json>
          id?: string
          max_score?: number
          score?: number
          submitted_at?: string
          unanswered_count?: number
          user_id: string
          wrong_count?: number
        }
        Update: {
          answers?: NonNullable<Json>
          bank_id?: string
          correct_count?: number
          duration_seconds?: number
          feedback?: NonNullable<Json>
          id?: string
          max_score?: number
          score?: number
          submitted_at?: string
          unanswered_count?: number
          user_id?: string
          wrong_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "question_attempts_bank_id_fkey"
            columns: ["bank_id"]
            isOneToOne: false
            referencedRelation: "question_banks"
            referencedColumns: ["id"]
          },
        ]
      }
      question_banks: {
        Row: {
          catalog_node_id: string
          created_at: string
          created_by: string
          description: string
          difficulty: string
          duration_minutes: number | null
          exam_code: string | null
          id: string
          marks_per_correct: number
          negative_marks: number
          published_at: string | null
          question_mode: string
          reviewed_at: string | null
          reviewed_by: string | null
          slug: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          catalog_node_id: string
          created_at?: string
          created_by: string
          description?: string
          difficulty?: string
          duration_minutes?: number | null
          exam_code?: string | null
          id?: string
          marks_per_correct?: number
          negative_marks?: number
          published_at?: string | null
          question_mode?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          catalog_node_id?: string
          created_at?: string
          created_by?: string
          description?: string
          difficulty?: string
          duration_minutes?: number | null
          exam_code?: string | null
          id?: string
          marks_per_correct?: number
          negative_marks?: number
          published_at?: string | null
          question_mode?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_banks_catalog_node_id_fkey"
            columns: ["catalog_node_id"]
            isOneToOne: false
            referencedRelation: "education_catalog_nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      question_items: {
        Row: {
          bank_id: string
          catalog_node_id: string
          created_at: string
          created_by: string
          difficulty: string
          explanation: string
          id: string
          marks: number
          negative_marks: number
          options: NonNullable<Json>
          prompt: string
          question_type: string
          reviewed_at: string | null
          reviewed_by: string | null
          source_reference: string | null
          source_type: string
          source_url: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bank_id: string
          catalog_node_id: string
          created_at?: string
          created_by: string
          difficulty?: string
          explanation?: string
          id?: string
          marks?: number
          negative_marks?: number
          options?: NonNullable<Json>
          prompt: string
          question_type: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_reference?: string | null
          source_type?: string
          source_url?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          bank_id?: string
          catalog_node_id?: string
          created_at?: string
          created_by?: string
          difficulty?: string
          explanation?: string
          id?: string
          marks?: number
          negative_marks?: number
          options?: NonNullable<Json>
          prompt?: string
          question_type?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_reference?: string | null
          source_type?: string
          source_url?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_items_bank_id_fkey"
            columns: ["bank_id"]
            isOneToOne: false
            referencedRelation: "question_banks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_items_catalog_node_id_fkey"
            columns: ["catalog_node_id"]
            isOneToOne: false
            referencedRelation: "education_catalog_nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_attempts: {
        Row: {
          answers: NonNullable<Json>
          completed_at: string
          correct_answers: number
          created_at: string
          duration_seconds: number
          id: string
          marks_per_correct: number
          max_score: number
          negative_mark_per_wrong: number
          quiz_key: string
          score: number
          section_breakdown: NonNullable<Json>
          total_questions: number
          unanswered_questions: number
          user_id: string
          wrong_answers: number
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          completed_at?: string
          correct_answers?: number
          created_at?: string
          duration_seconds: number
          id?: string
          marks_per_correct?: number
          max_score?: number
          negative_mark_per_wrong?: number
          quiz_key: string
          score: number
          section_breakdown?: NonNullable<Json>
          total_questions: number
          unanswered_questions?: number
          user_id: string
          wrong_answers?: number
        }
        Update: {
          answers?: NonNullable<Json>
          completed_at?: string
          correct_answers?: number
          created_at?: string
          duration_seconds?: number
          id?: string
          marks_per_correct?: number
          max_score?: number
          negative_mark_per_wrong?: number
          quiz_key?: string
          score?: number
          section_breakdown?: NonNullable<Json>
          total_questions?: number
          unanswered_questions?: number
          user_id?: string
          wrong_answers?: number
        }
        Relationships: []
      }
      scholarships: {
        Row: {
          age_maximum: number | null
          age_minimum: number | null
          created_at: string
          deadline: string | null
          eligibility: string
          eligible_categories: string[]
          id: string
          location: string | null
          minimum_qualification: string | null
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
          created_at?: string
          deadline?: string | null
          eligibility: string
          eligible_categories?: string[]
          id?: string
          location?: string | null
          minimum_qualification?: string | null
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
          created_at?: string
          deadline?: string | null
          eligibility?: string
          eligible_categories?: string[]
          id?: string
          location?: string | null
          minimum_qualification?: string | null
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
      teacher_follows: {
        Row: {
          created_at: string
          follower_id: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          follower_id: string
          teacher_id: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          teacher_id?: string
        }
        Relationships: []
      }
      teacher_payslips: {
        Row: {
          created_at: string
          deductions_inr: number
          fixed_pay_inr: number
          gross_pay_inr: number
          id: string
          issued_by: string
          net_pay_inr: number
          paid_at: string | null
          paid_by: string | null
          payment_method: string | null
          payment_reference: string | null
          period_end: string
          period_start: string
          status: string
          teacher_id: string
          variable_earnings_inr: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deductions_inr?: number
          fixed_pay_inr?: number
          gross_pay_inr: number
          id?: string
          issued_by: string
          net_pay_inr: number
          paid_at?: string | null
          paid_by?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          period_end: string
          period_start: string
          status?: string
          teacher_id: string
          variable_earnings_inr?: number
        }
        Update: {
          created_at?: string
          deductions_inr?: number
          fixed_pay_inr?: number
          gross_pay_inr?: number
          id?: string
          issued_by?: string
          net_pay_inr?: number
          paid_at?: string | null
          paid_by?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          period_end?: string
          period_start?: string
          status?: string
          teacher_id?: string
          variable_earnings_inr?: number
        }
        Relationships: []
      }
      teacher_profiles: {
        Row: {
          approved: boolean
          avatar_url: string | null
          bio: string
          display_name: string
          instagram_url: string | null
          linkedin_url: string | null
          other_links: NonNullable<Json>
          subjects: string[]
          tagline: string | null
          telegram_url: string | null
          updated_at: string
          user_id: string
          website_url: string | null
          youtube_url: string | null
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          avatar_url?: string | null
          bio: string
          display_name: string
          instagram_url?: string | null
          linkedin_url?: string | null
          other_links?: NonNullable<Json>
          subjects?: string[]
          tagline?: string | null
          telegram_url?: string | null
          updated_at?: string
          user_id: string
          website_url?: string | null
          youtube_url?: string | null
        }
        Update: {
          approved?: boolean
          avatar_url?: string | null
          bio?: string
          display_name?: string
          instagram_url?: string | null
          linkedin_url?: string | null
          other_links?: NonNullable<Json>
          subjects?: string[]
          tagline?: string | null
          telegram_url?: string | null
          updated_at?: string
          user_id?: string
          website_url?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      user_data_requests: {
        Row: {
          created_at: string
          details: string | null
          id: string
          request_type: string
          resolution_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string | null
          id?: string
          request_type: string
          resolution_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: string
          request_type?: string
          resolution_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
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
      consume_api_rate_limit: { Args: { p_bucket: string }; Returns: boolean }
      create_partner_api_key: {
        Args: {
          p_contact_email: string
          p_key_hash: string
          p_provider_name: string
          p_provider_website: string
        }
        Returns: string
      }
      generate_teacher_payslip: {
        Args: {
          p_period_end: string
          p_period_start: string
          p_teacher_id: string
        }
        Returns: string
      }
      issue_student_certificate: {
        Args: { enrollment_id: string }
        Returns: {
          certificate_number: string
          course_title: string
          id: string
          issued_at: string
          recipient_name: string
          verification_code: string
        }[]
      }
      issue_teacher_certificate: {
        Args: Record<PropertyKey, never>
        Returns: {
          certificate_number: string
          course_title: string
          id: string
          issued_at: string
          recipient_name: string
          verification_code: string
        }[]
      }
      link_coaching_student: { Args: { p_centre_id: string }; Returns: boolean }
      list_exam_notice_candidates: {
        Args: Record<PropertyKey, never>
        Returns: {
          authority_name: string
          authority_url: string
          canonical_url: string
          content_hash: string
          exam_name: string
          extracted_dates: Json
          id: string
          last_seen_at: string
          notice_type: string
          source_excerpt: string
          title: string
          verification_status: string
        }[]
      }
      list_partner_api_keys: {
        Args: Record<PropertyKey, never>
        Returns: {
          active: boolean
          contact_email: string
          created_at: string
          id: string
          last_used_at: string
          provider_name: string
          provider_website: string
        }[]
      }
      record_ad_event: {
        Args: {
          p_campaign_id: string
          p_event_type: string
          p_placement: string
          p_session_key: string
        }
        Returns: undefined
      }
      record_lesson_view: { Args: { p_lesson_id: string }; Returns: undefined }
      review_editorial_submission: {
        Args: {
          p_decision: string
          p_request_id: string
          p_reviewer_note?: string
        }
        Returns: undefined
      }
      review_exam_notice_candidate: {
        Args: { p_candidate_id: string; p_decision: string; p_note?: string }
        Returns: undefined
      }
      review_partner_question_submission: {
        Args: { p_decision: string; p_note?: string; p_submission_id: string }
        Returns: string
      }
      revoke_partner_api_key: { Args: { p_key_id: string }; Returns: boolean }
      save_question_item: {
        Args: {
          p_bank_id: string
          p_catalog_node_id: string
          p_correct_answer: Json
          p_difficulty?: string
          p_explanation?: string
          p_marks?: number
          p_negative_marks?: number
          p_options: Json
          p_prompt: string
          p_question_id: string
          p_question_type: string
          p_source_reference?: string
          p_source_type?: string
          p_source_url?: string
        }
        Returns: string
      }
      submit_editorial_review: {
        Args: { p_record_id: string; p_table_name: string }
        Returns: string
      }
      submit_partner_question_pack_with_key: {
        Args: {
          p_catalog_node_id: string
          p_key_hash: string
          p_licence_type: string
          p_questions: Json
          p_source_url: string
          p_title: string
        }
        Returns: string
      }
      submit_question_attempt: {
        Args: {
          p_answers: Json
          p_bank_id: string
          p_duration_seconds?: number
        }
        Returns: Json
      }
      submit_question_bank_review: {
        Args: { p_bank_id: string }
        Returns: string
      }
      sync_campuspulse_attendance: {
        Args: { p_records: Json; p_secret: string }
        Returns: Json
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
