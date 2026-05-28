<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Crane;
use App\Models\CraneHistory;
use Illuminate\Http\Request;
use App\Models\CraneRecord;

class CraneHistoryApiController extends Controller
{
    public function index(Request $request, Crane $crane)
    {
        $query = CraneHistory::where('crane_id', $crane->id);

        if ($request->filled('date')) {
            $query->whereDate('recorded_at', $request->date);
        }

        // ✅ ensure sorted by created_at DESC
        $query->orderBy('recorded_at', 'desc');

        $perPage = (int) $request->input('per_page', 10);
        $data = $query->paginate($perPage)->withQueryString();

        return response()->json($data);
    }
}
