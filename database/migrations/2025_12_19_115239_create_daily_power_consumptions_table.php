<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('daily_power_consumptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('crane_id')->constrained()->cascadeOnDelete();
            $table->date('date');

            $table->decimal('mh_kwh', 10, 2)->default(0);
            $table->decimal('ct_kwh', 10, 2)->default(0);
            $table->decimal('lt_kwh', 10, 2)->default(0);
            $table->decimal('ah_kwh', 10, 2)->default(0);

            $table->decimal('total_kwh', 10, 2)->default(0);
            $table->timestamp('recorded_at');

            $table->timestamps();

            $table->unique(['crane_id', 'date']); // prevent duplicates
        });
    }


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('daily_power_consumptions');
    }
};
