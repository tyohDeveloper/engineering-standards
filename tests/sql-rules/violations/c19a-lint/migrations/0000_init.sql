create table "unit" (
	"id" uuid primary key not null,
	"name" text not null,
	"factor" integer not null,
	constraint "unit_name_unique" unique("name")
);
