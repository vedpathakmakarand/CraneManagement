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
        Schema::create('system_details', function (Blueprint $table) {
            $table->id();
            $table->string('gateway_serial')->nullable();
            $table->string('crane_serial')->nullable();
            $table->string('customer_name')->nullable();
            $table->string('plant_shop_name')->nullable();
            $table->string('crane_specification_tons')->nullable(); // store as string e.g. "10" or "10.5"
            $table->string('application_type')->nullable();
            $table->string('crane_duty')->nullable();
            $table->string('crane_location')->nullable(); // e.g. "Bay 3"
            $table->unsignedBigInteger('overall_crane_life_hours')->nullable();
            $table->date('installation_date')->nullable();
            $table->date('commissioning_date')->nullable();
            $table->string('amc_type')->nullable();
            $table->date('amc_start_date')->nullable();
            $table->date('amc_end_date')->nullable();
            $table->text('preventive_maintenance_note')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('system_details');
    }
};
