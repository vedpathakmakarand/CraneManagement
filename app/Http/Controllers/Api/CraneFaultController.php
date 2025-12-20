<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Crane;
use App\Models\CraneFault;
use Illuminate\Support\Facades\Config;
use Illuminate\Http\Request;

class CraneFaultController extends Controller
{
    public function index(Crane $crane, Request $request)
    {
        $map = config('altivar_faults');

        $query = CraneFault::where('crane_id', $crane->id);

        // Date range filter
        if ($request->filled('from_date')) {
            $query->whereDate('occurred_at', '>=', $request->from_date);
        }

        if ($request->filled('to_date')) {
            $query->whereDate('occurred_at', '<=', $request->to_date);
        }

        // Date-wise sorting (latest first)
        $faults = $query
            ->orderBy('occurred_at', 'desc')
            ->paginate(10); // 10 rows per page

        // Transform data but keep pagination meta
        $faults->getCollection()->transform(fn($f) => [
            'motion' => $f->motion,
            'fault_code' => $f->fault_code,
            'description' => $map[$f->fault_code] ?? 'Unknown fault',
            'occurred_at' => $f->occurred_at,
        ]);

        return response()->json($faults);
    }



}
