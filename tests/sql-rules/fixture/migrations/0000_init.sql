CREATE TABLE "unit" (
	"id" uuid PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"factor" integer NOT NULL,
	CONSTRAINT "unit_name_unique" UNIQUE("name")
);
