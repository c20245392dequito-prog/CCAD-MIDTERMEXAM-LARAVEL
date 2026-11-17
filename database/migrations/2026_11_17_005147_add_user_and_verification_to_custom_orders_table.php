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
        Schema::table('custom_orders', function (Blueprint $table) {
            $table->foreignId('user_id')
                ->nullable()
                ->after('id')
                ->constrained('users')
                ->nullOnDelete();

            $table->boolean('deposit_verified')
                ->default(false)
                ->after('deposit_paid');

            $table->timestamp('deposit_verified_at')
                ->nullable()
                ->after('deposit_verified');

            $table->foreignId('verified_by_user_id')
                ->nullable()
                ->after('deposit_verified_at')
                ->constrained('users')
                ->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('custom_orders', function (Blueprint $table) {
            $table->dropForeign(['user_id']);
            $table->dropForeign(['verified_by_user_id']);
            $table->dropColumn([
                'user_id',
                'deposit_verified',
                'deposit_verified_at',
                'verified_by_user_id',
            ]);
        });
    }
};
