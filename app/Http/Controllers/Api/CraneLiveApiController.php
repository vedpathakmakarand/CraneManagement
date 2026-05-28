<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Crane;
use Illuminate\Support\Facades\Cache;

class CraneLiveApiController extends Controller
{
    public function show(Crane $crane)
    {
        $key = "live_crane_{$crane->id}";
        $value = Cache::get($key, []);
        // value is either [] or ['data'=>..., 'last_saved_time'=>...]
        return response()->json($value);
    }
}
