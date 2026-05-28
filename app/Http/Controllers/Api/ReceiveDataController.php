<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use App\Models\Crane;
use App\Models\CraneHistory;
use App\Models\CraneFault;

use Carbon\Carbon;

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

        $recordedAt = $request->filled('recorded_at')
            ? Carbon::parse($request->input('recorded_at'))
            : now();

        $request->validate([
            'recorded_at' => ['required', 'date'],
        ]);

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

        // 2. Filter payload
        $payload = collect($request->except(['crane_id', 'crane_identifier', 'recorded_at']))
            ->only(self::ALLOWED_KEYS)
            ->toArray();

        $now = now();

        /*
        |--------------------------------------------------------------------------
        | LIVE CACHE (5 minutes)
        |--------------------------------------------------------------------------
        */
        $liveCacheKey = "live_crane_{$crane->id}";

        Cache::put($liveCacheKey, [
            'data' => $payload,
            'last_saved_time' => $now->toDateTimeString(),
        ], $now->addMinutes(5));

        /*
        |--------------------------------------------------------------------------
        | DAILY ENERGY CACHE (resets at 00:00)
        |--------------------------------------------------------------------------
        */
        $dailyCacheKey = "daily_power_crane_{$crane->id}";

        // Seconds until midnight
        $secondsUntilMidnight = $now->diffInSeconds($now->copy()->endOfDay());

        // Get existing daily cache or initialize
        $daily = Cache::get($dailyCacheKey, [
            'mh_kwh' => 0,
            'ct_kwh' => 0,
            'lt_kwh' => 0,
            'ah_kwh' => 0,
            'total_kwh' => 0,
            'date' => $now->toDateString(),
        ]);

        // Incremental values from API
        $mh = (float) ($payload['MH_Power_Consumption'] ?? 0);
        $ct = (float) ($payload['CT_Power_Consumption'] ?? 0);
        $lt = (float) ($payload['LT_Power_Consumption'] ?? 0);
        $ah = (float) ($payload['AH_Power_Consumption'] ?? 0);

        // Accumulate
        $daily['mh_kwh'] += $mh;
        $daily['ct_kwh'] += $ct;
        $daily['lt_kwh'] += $lt;
        $daily['ah_kwh'] += $ah;
        $daily['total_kwh'] += ($mh + $ct + $lt + $ah);

        // Save daily cache until midnight
        Cache::put($dailyCacheKey, $daily, $secondsUntilMidnight);

        /*
        |--------------------------------------------------------------------------
        | HISTORY TABLE (raw payload)
        |--------------------------------------------------------------------------
        */
        CraneHistory::create([
            'crane_id' => $crane->id,
            'recorded_at' => $recordedAt,
            'data' => $payload,
        ]);


        /*
        |--------------------------------------------------------------------------
        | FAULT CODE DETECTION (ALTIVAR)
        |--------------------------------------------------------------------------
        */

        $faultFields = [
            'MH' => 'MH_Altivar_fault_code',
            'CT' => 'CT_Altivar_fault_code',
            'LT' => 'LT_Altivar_fault_code',
            'AH' => 'AH_Altivar_fault_code',
        ];

        foreach ($faultFields as $motion => $field) {
            if (!isset($payload[$field])) {
                continue;
            }

            $faultCode = (int) $payload[$field];

            // Only accept 1–50
            if ($faultCode < 1 || $faultCode > 50) {
                continue;
            }

            // Prevent duplicate spam (same fault within 5 minutes)
            $recent = CraneFault::where('crane_id', $crane->id)
                ->where('motion', $motion)
                ->where('fault_code', $faultCode)
                ->where('occurred_at', '>=', now()->subMinutes(5))
                ->exists();

            if ($recent) {
                continue;
            }

            CraneFault::create([
                'crane_id' => $crane->id,
                'motion' => $motion,
                'fault_code' => $faultCode,
                'occurred_at' => now(),
            ]);
        }

        return response()->json([
            'message' => 'Data received',
            'crane_id' => $crane->id,
        ]);
    }

}
