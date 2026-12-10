<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('custom_orders', function (Blueprint $table) {
            // Mandatory customer information
            $table->string('contact_number')->nullable()->after('contact_email');
            $table->text('delivery_address')->nullable()->after('contact_number');

            // Payment tracking (separate from manufacturing_status)
            $table->string('payment_status')->default('Unpaid')->after('manufacturing_status');
            $table->decimal('total_amount_paid', 10, 2)->default(0)->after('payment_status');
        });
    }

    public function down(): void
    {
        Schema::table('custom_orders', function (Blueprint $table) {
            $table->dropColumn(['contact_number', 'delivery_address', 'payment_status', 'total_amount_paid']);
        });
    }
};
