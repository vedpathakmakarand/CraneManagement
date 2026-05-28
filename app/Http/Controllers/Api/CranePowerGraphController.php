<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DailyPowerConsumption;
use App\Models\Crane;
use Carbon\Carbon;

class CranePowerGraphController extends Controller
{
    public function last30Days(Crane $crane)
    {
        $fromDate = now()->subDays(29)->startOfDay();

        $data = DailyPowerConsumption::where('crane_id', $crane->id)
            ->whereDate('date', '>=', $fromDate)
            ->orderBy('date')
            ->get()
            ->map(fn($row) => [
                'date' => \Carbon\Carbon::parse($row->date)->format('d M'),
                'total_kwh' => (float) $row->total_kwh,
            ]);


        return response()->json($data);
    }
}
