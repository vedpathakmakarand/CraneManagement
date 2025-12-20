<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

class AltivarFaultMapController extends Controller
{
    public function index()
    {
        return response()->json(
            config('altivar_faults')
        );
    }
}
