CREATE TABLE "comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"task_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "labels" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"name" varchar(50) NOT NULL,
	"color" varchar(7) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "statuses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"name" varchar(50) NOT NULL,
	"color" varchar(7) DEFAULT '#F3F4F6',
	"sort_order" integer NOT NULL,
	"is_done" boolean DEFAULT false
);
--> statement-breakpoint
CREATE TABLE "subtasks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"task_id" uuid NOT NULL,
	"title" varchar(500) NOT NULL,
	"is_completed" boolean DEFAULT false,
	"sort_order" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "dashboard_widgets" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "fin_accounts" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "fin_budgets" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "fin_categories" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "fin_recurring" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "fin_transactions" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "task_comments" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "task_label_assignments" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "task_statuses" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "kb_blocks" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "kb_page_tag_assignments" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "kb_page_tags" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "kb_pages" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "dashboard_widgets" CASCADE;--> statement-breakpoint
DROP TABLE "fin_accounts" CASCADE;--> statement-breakpoint
DROP TABLE "fin_budgets" CASCADE;--> statement-breakpoint
DROP TABLE "fin_categories" CASCADE;--> statement-breakpoint
DROP TABLE "fin_recurring" CASCADE;--> statement-breakpoint
DROP TABLE "fin_transactions" CASCADE;--> statement-breakpoint
DROP TABLE "task_comments" CASCADE;--> statement-breakpoint
DROP TABLE "task_label_assignments" CASCADE;--> statement-breakpoint
DROP TABLE "task_statuses" CASCADE;--> statement-breakpoint
DROP TABLE "kb_blocks" CASCADE;--> statement-breakpoint
DROP TABLE "kb_page_tag_assignments" CASCADE;--> statement-breakpoint
DROP TABLE "kb_page_tags" CASCADE;--> statement-breakpoint
DROP TABLE "kb_pages" CASCADE;--> statement-breakpoint
ALTER TABLE "audit_logs" DROP CONSTRAINT "audit_logs_user_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "task_labels" DROP CONSTRAINT "task_labels_project_id_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "tasks" DROP CONSTRAINT "tasks_status_id_task_statuses_id_fk";
--> statement-breakpoint
ALTER TABLE "tasks" DROP CONSTRAINT "tasks_parent_task_id_fkey";
--> statement-breakpoint
ALTER TABLE "audit_logs" ALTER COLUMN "ip_address" SET DATA TYPE varchar(45);--> statement-breakpoint
ALTER TABLE "audit_logs" ALTER COLUMN "created_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "sessions" ALTER COLUMN "ip_address" SET DATA TYPE varchar(45);--> statement-breakpoint
ALTER TABLE "sessions" ALTER COLUMN "created_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "name" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "failed_login_attempts" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "created_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "updated_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "name" SET DATA TYPE varchar(255);--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "color" SET DEFAULT '#38DBFF';--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "color" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "created_at" SET DATA TYPE timestamp;--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "created_at" SET DEFAULT now();--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "created_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "updated_at" SET DATA TYPE timestamp;--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "updated_at" SET DEFAULT now();--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "updated_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "title" SET DATA TYPE varchar(500);--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "priority" SET DATA TYPE varchar(20);--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "priority" SET DEFAULT 'none';--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "sort_order" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "sort_order" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "completed_at" SET DATA TYPE timestamp;--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "created_at" SET DATA TYPE timestamp;--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "created_at" SET DEFAULT now();--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "created_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "updated_at" SET DATA TYPE timestamp;--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "updated_at" SET DEFAULT now();--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "updated_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "task_labels" ADD CONSTRAINT "task_labels_task_id_label_id_pk" PRIMARY KEY("task_id","label_id");--> statement-breakpoint
ALTER TABLE "audit_logs" ADD COLUMN "entity_type" varchar(50);--> statement-breakpoint
ALTER TABLE "audit_logs" ADD COLUMN "entity_id" uuid;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD COLUMN "old_values" jsonb;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD COLUMN "new_values" jsonb;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD COLUMN "user_agent" text;--> statement-breakpoint
ALTER TABLE "task_labels" ADD COLUMN "task_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "task_labels" ADD COLUMN "label_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "labels" ADD CONSTRAINT "labels_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "statuses" ADD CONSTRAINT "statuses_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subtasks" ADD CONSTRAINT "subtasks_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "comments_task_id_idx" ON "comments" USING btree ("task_id");--> statement-breakpoint
CREATE INDEX "labels_project_id_idx" ON "labels" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "statuses_project_id_idx" ON "statuses" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "subtasks_task_id_idx" ON "subtasks" USING btree ("task_id");--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_labels" ADD CONSTRAINT "task_labels_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_labels" ADD CONSTRAINT "task_labels_label_id_labels_id_fk" FOREIGN KEY ("label_id") REFERENCES "public"."labels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_status_id_statuses_id_fk" FOREIGN KEY ("status_id") REFERENCES "public"."statuses"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "audit_logs_user_id_idx" ON "audit_logs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "audit_logs_action_idx" ON "audit_logs" USING btree ("action");--> statement-breakpoint
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "sessions_token_hash_idx" ON "sessions" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_expires_at_idx" ON "sessions" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "users_email_idx" ON "users" USING btree ("email");--> statement-breakpoint
CREATE INDEX "projects_user_id_idx" ON "projects" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "tasks_project_id_idx" ON "tasks" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "tasks_status_id_idx" ON "tasks" USING btree ("status_id");--> statement-breakpoint
CREATE INDEX "tasks_due_date_idx" ON "tasks" USING btree ("due_date");--> statement-breakpoint
ALTER TABLE "audit_logs" DROP COLUMN "resource_type";--> statement-breakpoint
ALTER TABLE "audit_logs" DROP COLUMN "resource_id";--> statement-breakpoint
ALTER TABLE "audit_logs" DROP COLUMN "metadata";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "avatar_url";--> statement-breakpoint
ALTER TABLE "projects" DROP COLUMN "icon";--> statement-breakpoint
ALTER TABLE "projects" DROP COLUMN "sort_order";--> statement-breakpoint
ALTER TABLE "projects" DROP COLUMN "deleted_at";--> statement-breakpoint
ALTER TABLE "task_labels" DROP COLUMN "id";--> statement-breakpoint
ALTER TABLE "task_labels" DROP COLUMN "project_id";--> statement-breakpoint
ALTER TABLE "task_labels" DROP COLUMN "name";--> statement-breakpoint
ALTER TABLE "task_labels" DROP COLUMN "color";--> statement-breakpoint
ALTER TABLE "task_labels" DROP COLUMN "created_at";--> statement-breakpoint
ALTER TABLE "tasks" DROP COLUMN "parent_task_id";--> statement-breakpoint
ALTER TABLE "tasks" DROP COLUMN "due_time";--> statement-breakpoint
ALTER TABLE "tasks" DROP COLUMN "estimated_minutes";--> statement-breakpoint
ALTER TABLE "tasks" DROP COLUMN "actual_minutes";--> statement-breakpoint
ALTER TABLE "tasks" DROP COLUMN "deleted_at";--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_token_hash_unique" UNIQUE("token_hash");