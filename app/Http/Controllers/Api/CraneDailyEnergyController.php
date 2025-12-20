<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Crane;
use Illuminate\Support\Facades\Cache;

class CraneDailyEnergyController extends Controller
{
    public function show(Crane $crane)
    {
        $cacheKey = "daily_power_crane_{$crane->id}";

        $daily = Cache::get($cacheKey, [
            'mh_kwh' => 0,
            'ct_kwh' => 0,
            'lt_kwh' => 0,
            'ah_kwh' => 0,
            'total_kwh' => 0,
            'date' => now()->toDateString(),
        ]);

        return response()->json($daily);
    }
}
