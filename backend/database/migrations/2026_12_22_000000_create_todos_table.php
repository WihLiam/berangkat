<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('todos', function (Blueprint $table) {
            $table->id();
            // Penanda pemilik: UUID acak yang dibuat browser tiap pengunjung.
            $table->uuid('crew_id')->index();
            $table->string('name', 120);
            $table->text('description')->nullable();
            $table->string('priority', 10)->default('normal');
            $table->date('due_date')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
            // Dipakai fitur "Urungkan" setelah todo dihapus.
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('todos');
    }
};
