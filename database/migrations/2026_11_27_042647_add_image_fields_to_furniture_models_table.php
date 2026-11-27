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
        Schema::table('furniture_models', function (Blueprint $table) {
            $table->string('image_path')->nullable()->after('base_cost');
            $table->string('image_fit', 20)->default('cover')->after('image_path');
            $table->string('image_position', 20)->default('center')->after('image_fit');
            $table->unsignedSmallInteger('image_zoom')->default(100)->after('image_position');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('furniture_models', function (Blueprint $table) {
            $table->dropColumn(['image_path', 'image_fit', 'image_position', 'image_zoom']);
        });
    }
};
