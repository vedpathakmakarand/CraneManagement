<?php

namespace App\Http\Controllers;

use App\Models\Crane1;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;

class Crane1DataController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {

        //Show all records
        // $savedData = Crane1::latest()->paginate(3);
        // return inertia('Crane1DataViewer', ['savedData' => $savedData]);

        // Show records by date input
        $query = Crane1::query();

        // $searchDate = optional($request->date)->format('Y-m-d') ?? 'unknown_date';
        $searchDate =$request->date;
        if ($request->has('date') && !empty($searchDate)) {
            $query->whereDate('created_at', $searchDate);
        }

        $savedData = $query->latest()->paginate(10)->withQueryString();

        return Inertia::render('Crane1DataViewer', [
            'savedData' => $savedData,
            'selectedDate' => $searchDate,  // Pass current filter back to React
        ]);


    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {

        // Get the record by ID
        $record = Crane1::findOrFail($id);

        if (!$record) {
            return redirect()->back()->with('error', 'Record not found.');
        }

        // $data = json_decode($record->data, true);
        $data = $record->data;

        $createdAtFormatted = optional($record->created_at)->format('d_M_Y : H_i_A') ?? 'unknown_date';

        $prefixes = ['MH', 'CT', 'LT', 'AH'];
        $groupedData = [];

        foreach ($prefixes as $prefix) {
            $groupedData[$prefix] = [];

            foreach ($data as $key => $value) {
                if (str_starts_with($key, $prefix . '_')) {
                    $field = substr($key, strlen($prefix) + 1);
                    $groupedData[$prefix][$field] = $value;
                }
            }
        }

        return inertia('Crane1Show', [
            'groupedData' => $groupedData,
            'recordId' => $id,
            'recordDate' => $createdAtFormatted,
        ]);


        // return inertia("Crane1Show", ["findData" => Crane1::findOrFail($id)]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }

    public function exportById($id)
    {
        $record = Crane1::find($id);

        if (!$record) {
            abort(404, 'Record not found.');
        }

        $data = $record->data;  // Should be array from casts

        // Format created_at date for filename
        $createdAtFormatted = optional($record->created_at)->format('d_M_Y--H_i_A') ?? 'unknown_date';
        $filename = 'crane1_data_id_' . $id . '--' . $createdAtFormatted . '.csv';

        return new StreamedResponse(function () use ($data) {
            $handle = fopen('php://output', 'w');

            // CSV Header
            fputcsv($handle, ['Key', 'Value']);

            // CSV Rows
            foreach ($data as $key => $value) {
                fputcsv($handle, [$key, $value]);
            }

            fclose($handle);
        }, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ]);
    }
}
