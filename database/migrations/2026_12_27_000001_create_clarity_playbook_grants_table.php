<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * Additive only: one new table. No existing table is altered.
 * user_key holds the auth identifier as text (works whether users.id is an integer or a UUID).
 * Datetimes are stored in the application timezone like every other Laravel column; the service converts.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('clarity_playbook_grants')) {
            return; // created earlier through phpMyAdmin (sql/clarity_playbook_grants.mysql.sql)
        }
        Schema::create('clarity_playbook_grants', function (Blueprint $t) {
            $t->id();
            $t->string('user_key', 64);
            $t->string('product', 32);              // PWA_2027 | BETA7
            $t->dateTime('starts_at');
            $t->dateTime('ends_before')->nullable(); // null = no end (PWA is permanent for the 2027 edition, DL-010)
            $t->dateTime('revoked_at')->nullable();
            $t->string('source', 32)->default('manual');
            $t->string('cohort', 32)->nullable();
            $t->string('note', 255)->nullable();
            $t->timestamps();
            $t->index(['user_key', 'product']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('clarity_playbook_grants');
    }
};
