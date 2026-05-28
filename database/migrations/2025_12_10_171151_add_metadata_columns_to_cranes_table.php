<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cranes', function (Blueprint $table) {
            $table->string('gateway_serial')->nullable();
            $table->string('crane_serial')->nullable();
            $table->string('customer_name')->nullable();
            $table->string('plant_shop_name')->nullable();
            $table->string('crane_specification_tons')->nullable();
            $table->string('application_type')->nullable();
            $table->string('crane_duty')->nullable();
            $table->string('crane_location')->nullable();
            $table->unsignedBigInteger('overall_crane_life_hours')->nullable();
            $table->date('installation_date')->nullable();
            $table->date('commissioning_date')->nullable();
            $table->string('amc_type')->nullable();
            $table->date('amc_start_date')->nullable();
            $table->date('amc_end_date')->nullable();
            $table->text('preventive_maintenance_note')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('cranes', function (Blueprint $table) {
            $table->dropColumn([
                'gateway_serial',
                'crane_serial',
                'customer_name',
                'plant_shop_name',
                'crane_specification_tons',
                'application_type',
                'crane_duty',
                'crane_location',
                'overall_crane_life_hours',
                'installation_date',
                'commissioning_date',
                'amc_type',
                'amc_start_date',
                'amc_end_date',
                'preventive_maintenance_note',
            ]);
        });
    }
};
