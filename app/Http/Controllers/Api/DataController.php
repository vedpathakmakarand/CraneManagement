<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class DataController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            //'*.MH_Drive_status' => 'nullable',
            // ... add validations for each key or use flexible validation

            '*.MH_Drive_status' => 'nullable',
            '*.MH_Output_frequency' => 'nullable',
            '*.MH_Motor_current ' => 'nullable',
            '*.MH_Motor_torque' => 'nullable',
            '*.MH_Mains_voltage' => 'nullable',
            '*.MH_Motor_voltage' => 'nullable',
            '*.MH_Motor_power' => 'nullable',
            '*.MH_Drive_temp' => 'nullable',
            '*.MH_Motion_run_time' => 'nullable',
            '*.MH_Logic_input' => 'nullable',
            '*.MH_Logic_output' => 'nullable',
            '*.MH_Altivar_fault_code' => 'nullable',
            '*.MH_Encoder' => 'nullable',
            '*.MH_Load_data' => 'nullable',
            '*.MH_di' => 'nullable',
            '*.CT_Drive_status' => 'nullable',
            '*.CT_Output_frequency' => 'nullable',
            '*.CT_Motor_current ' => 'nullable',
            '*.CT_Motor_torque' => 'nullable',
            '*.CT_Mains_voltage' => 'nullable',
            '*.CT_Motor_voltage' => 'nullable',
            '*.CT_Motor_power' => 'nullable',
            '*.CT_Drive_temp' => 'nullable',
            '*.CT_Motion_run_time' => 'nullable',
            '*.CT_Logic_input' => 'nullable',
            '*.CT_Logic_output' => 'nullable',
            '*.CT_Altivar_fault_code' => 'nullable',
            '*.CT_Encoder' => 'nullable',
            '*.CT_Load_data' => 'nullable',
            '*.CT_di' => 'nullable',
            '*.LT_Drive_status' => 'nullable',
            '*.LT_Output_frequency' => 'nullable',
            '*.LT_Motor_current ' => 'nullable',
            '*.LT_Motor_torque' => 'nullable',
            '*.LT_Mains_voltage' => 'nullable',
            '*.LT_Motor_voltage' => 'nullable',
            '*.LT_Motor_power' => 'nullable',
            '*.LT_Drive_temp' => 'nullable',
            '*.LT_Motion_run_time' => 'nullable',
            '*.LT_Logic_input' => 'nullable',
            '*.LT_Logic_output' => 'nullable',
            '*.LT_Altivar_fault_code' => 'nullable',
            '*.LT_Encoder' => 'nullable',
            '*.LT_Load_data' => 'nullable',
            '*.LT_di' => 'nullable',
            '*.AH_Drive_status' => 'nullable',
            '*.AH_Output_frequency' => 'nullable',
            '*.AH_Motor_current ' => 'nullable',
            '*.AH_Motor_torque' => 'nullable',
            '*.AH_Mains_voltage' => 'nullable',
            '*.AH_Motor_voltage' => 'nullable',
            '*.AH_Motor_power' => 'nullable',
            '*.AH_Drive_temp' => 'nullable',
            '*.AH_Motion_run_time' => 'nullable',
            '*.AH_Logic_input' => 'nullable',
            '*.AH_Logic_output' => 'nullable',
            '*.AH_Altivar_fault_code' => 'nullable',
            '*.AH_Encoder' => 'nullable',
            '*.AH_Load_data' => 'nullable',
            '*.AH_di' => 'nullable',
        ]);

        // Store to Cache (or broadcast if using WebSockets)
        //Cache::put('live_data', $request->all(), 60);
        Cache::put('crane1_live_data', $request->all(), now()->addMinutes(2));

        return response()->json(['message' => 'Data received successfully']);
    }
}
