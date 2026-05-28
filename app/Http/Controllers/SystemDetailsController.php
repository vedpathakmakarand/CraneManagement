<?php

namespace App\Http\Controllers;

use App\Models\SystemDetail;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Validator;

class SystemDetailsController extends Controller
{
    /**
     * Show the edit page. We use a single-record approach (first row).
     */
    public function index()
    {
        $record = SystemDetail::first();
        return Inertia::render('SystemDetails/Edit', [
            'systemDetail' => $record,
        ]);
    }

    /**
     * Store/update the single system details record.
     */
    public function store(Request $request)
    {
        // validation rules
        $rules = [
            'gateway_serial' => 'nullable|string|max:255',
            'crane_serial' => 'nullable|string|max:255',
            'customer_name' => 'nullable|string|max:255',
            'plant_shop_name' => 'nullable|string|max:255',
            'crane_specification_tons' => 'nullable|string|max:100',
            'application_type' => 'nullable|string|max:255',
            'crane_duty' => 'nullable|string|max:255',
            'crane_location' => 'nullable|string|max:255',
            'overall_crane_life_hours' => 'nullable|integer|min:0',
            'installation_date' => 'nullable|date',
            'commissioning_date' => 'nullable|date',
            'amc_type' => 'nullable|string|max:255',
            'amc_start_date' => 'nullable|date',
            'amc_end_date' => 'nullable|date|after_or_equal:amc_start_date',
            'preventive_maintenance_note' => 'nullable|string',
        ];

        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return redirect()->back()->with(['errors' => $validator->errors()])->withInput();
        }

        // single-record: create if not exists, otherwise update first row
        $record = SystemDetail::first();
        $data = $validator->validated();

        if ($record) {
            $record->update($data);
        } else {
            $record = SystemDetail::create($data);
        }

        return redirect()->back()->with('success', 'System details saved successfully.');
    }
}
