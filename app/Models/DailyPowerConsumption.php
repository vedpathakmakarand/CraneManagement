<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DailyPowerConsumption extends Model
{
    protected $fillable = [
        'crane_id',
        'date',
        'mh_kwh',
        'ct_kwh',
        'lt_kwh',
        'ah_kwh',
        'total_kwh',
        'recorded_at',
    ];

    protected $casts = [
        'date' => 'date',
        'recorded_at' => 'datetime',
    ];
}
