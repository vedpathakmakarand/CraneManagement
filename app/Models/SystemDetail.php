<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SystemDetail extends Model
{
    protected $table = 'system_details';

    protected $fillable = [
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
    ];

    protected $casts = [
        'installation_date' => 'date',
        'commissioning_date' => 'date',
        'amc_start_date' => 'date',
        'amc_end_date' => 'date',
        'overall_crane_life_hours' => 'integer',
    ];
}
