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
        Schema::create('crane_faults', function (Blueprint $table) {
            $table->id();
            $table->foreignId('crane_id')->constrained()->cascadeOnDelete();

            $table->string('motion'); // MH, CT, LT, AH
            $table->unsignedSmallInteger('fault_code'); // 1–50
            $table->timestamp('occurred_at');

            $table->timestamps();

            $table->index(['crane_id', 'motion', 'fault_code']);
        });
    }


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('crane_faults');
    }
};
