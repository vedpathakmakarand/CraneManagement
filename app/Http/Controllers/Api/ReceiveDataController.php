<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use App\Models\Crane;
use App\Models\CraneHistory;

class ReceiveDataController extends Controller
{

    private const ALLOWED_KEYS = [

        'MH_Power_Consumption',
        'CT_Power_Consumption',
        'LT_Power_Consumption',
        'AH_Power_Consumption',

        // MH
        'MH_Drive_status',
        'MH_Output_frequency',
        'MH_Motor_current',
        'MH_Motor_torque',
        'MH_Mains_voltage',
        'MH_Motor_voltage',
        'MH_Motor_power',
        'MH_Drive_temp',
        'MH_Motion_run_time',
        'MH_Logic_input',
        'MH_Logic_output',
        'MH_Altivar_fault_code',
        'MH_Encoder',
        'MH_Load_data',
        'MH_di',

        // CT
        'CT_Drive_status',
        'CT_Output_frequency',
        'CT_Motor_current',
        'CT_Motor_torque',
        'CT_Mains_voltage',
        'CT_Motor_voltage',
        'CT_Motor_power',
        'CT_Drive_temp',
        'CT_Motion_run_time',
        'CT_Logic_input',
        'CT_Logic_output',
        'CT_Altivar_fault_code',
        'CT_Encoder',
        'CT_Load_data',
        'CT_di',

        // LT
        'LT_Drive_status',
        'LT_Output_frequency',
        'LT_Motor_current',
        'LT_Motor_torque',
        'LT_Mains_voltage',
        'LT_Motor_voltage',
        'LT_Motor_power',
        'LT_Drive_temp',
        'LT_Motion_run_time',
        'LT_Logic_input',
        'LT_Logic_output',
        'LT_Altivar_fault_code',
        'LT_Encoder',
        'LT_Load_data',
        'LT_di',

        // AH
        'AH_Drive_status',
        'AH_Output_frequency',
        'AH_Motor_current',
        'AH_Motor_torque',
        'AH_Mains_voltage',
        'AH_Motor_voltage',
        'AH_Motor_power',
        'AH_Drive_temp',
        'AH_Motion_run_time',
        'AH_Logic_input',
        'AH_Logic_output',
        'AH_Altivar_fault_code',
        'AH_Encoder',
        'AH_Load_data',
        'AH_di',
    ];

    public function store(Request $request)
    {
        // 1. Identify crane
        $craneId = $request->input('crane_id');
        $craneIdentifier = $request->input('crane_identifier');

        if (!$craneId && !$craneIdentifier) {
            return response()->json([
                'message' => 'Either crane_id or crane_identifier is required.',
            ], 422);
        }

        if ($craneId) {
            $crane = Crane::find($craneId);
        } else {
            $crane = Crane::where('identifier', $craneIdentifier)->first();
        }

        if (!$crane) {
            return response()->json([
                'message' => 'Crane not found.',
            ], 404);
        }

        // 2. Remove identifiers from payload
        // $payload = $request->except(['crane_id', 'crane_identifier']);
        $payload = collect($request->except(['crane_id', 'crane_identifier']))
            ->only(self::ALLOWED_KEYS)
            ->toArray();

        // 3. Build cache value
        $now = now();
        $cacheValue = [
            'data' => $payload,
            'last_saved_time' => $now->toDateTimeString(),
        ];

        $key = "live_crane_{$crane->id}";

        // 4. Save to cache for Live.tsx
        Cache::put($key, $cacheValue, now()->addMinutes(1));

        // 5. ALSO SAVE TO HISTORY TABLE
        CraneHistory::create([
            'crane_id' => $crane->id,
            'recorded_at' => $now,
            'data' => $payload,
        ]);

        return response()->json([
            'message' => 'Data received',
            'crane_id' => $crane->id,
        ]);
    }
}
