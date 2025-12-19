<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Crane;
use Illuminate\Http\Request;

class CraneCrudController extends Controller
{
    // List cranes for the table
    public function index()
    {
        $cranes = Crane::orderBy('name')->get();

        // Return minimal data used in the table
        return response()->json(
            $cranes->map(fn (Crane $c) => [
                'id'        => $c->id,
                'name'      => $c->name,
                'identifier'=> $c->identifier,
                'location'  => $c->crane_location ?: $c->location,
            ])
        );
    }

    // Get full crane details for editing
    public function show(Crane $crane)
    {
        return response()->json($crane);
    }

    // Create crane
    public function store(Request $request)
    {
        $data = $this->validateData($request);

        // keep "location" in sync for existing pages
        if (!empty($data['crane_location'])) {
            $data['location'] = $data['crane_location'];
        }

        $crane = Crane::create($data);

        return response()->json($crane, 201);
    }

    // Update crane
    public function update(Request $request, Crane $crane)
    {
        $data = $this->validateData($request, $crane->id);

        if (!empty($data['crane_location'])) {
            $data['location'] = $data['crane_location'];
        }

        $crane->update($data);

        return response()->json($crane);
    }

    // Delete crane
    public function destroy(Crane $crane)
    {
        $crane->delete();

        return response()->noContent();
    }

    protected function validateData(Request $request, ?int $id = null): array
    {
        return $request->validate([
            'name'                       => ['required', 'string', 'max:255'],
            'identifier'                 => ['nullable', 'string', 'max:255'],
            'gateway_serial'             => ['nullable', 'string', 'max:255'],
            'crane_serial'               => ['nullable', 'string', 'max:255'],
            'customer_name'              => ['nullable', 'string', 'max:255'],
            'plant_shop_name'            => ['nullable', 'string', 'max:255'],
            'crane_specification_tons'   => ['nullable', 'string', 'max:255'],
            'application_type'           => ['nullable', 'string', 'max:255'],
            'crane_duty'                 => ['nullable', 'string', 'max:255'],
            'crane_location'             => ['nullable', 'string', 'max:255'],
            'overall_crane_life_hours'   => ['nullable', 'integer', 'min:0'],
            'installation_date'          => ['nullable', 'date'],
            'commissioning_date'         => ['nullable', 'date'],
            'amc_type'                   => ['nullable', 'string', 'max:255'],
            'amc_start_date'             => ['nullable', 'date'],
            'amc_end_date'               => ['nullable', 'date'],
            'preventive_maintenance_note'=> ['nullable', 'string'],
        ]);
    }
}
