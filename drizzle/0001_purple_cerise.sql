ALTER TABLE "fin_budgets" DROP CONSTRAINT "fin_budgets_category_id_fin_categories_id_fk";
--> statement-breakpoint
ALTER TABLE "fin_budgets" ADD CONSTRAINT "fin_budgets_category_id_fin_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."fin_categories"("id") ON DELETE cascade ON UPDATE no action;