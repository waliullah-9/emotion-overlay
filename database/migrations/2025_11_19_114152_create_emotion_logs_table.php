<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
    Schema::create('emotion_logs', function (Blueprint $table) {
        $table->id();
        $table->string('emotion'); // We will store 'happy', 'sad', etc.
        $table->timestamps();      // Stores created_at (time) automatically
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('emotion_logs');
    }
};
