<?php

use App\Http\Controllers\Api\DataController;
use App\Http\Controllers\Crane1DataController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\CranePowerGraphController;
use App\Http\Controllers\Api\CraneDailyEnergyController;

use App\Http\Controllers\Api\ReceiveDataController;
use App\Http\Controllers\Api\CraneLiveApiController;
use App\Http\Controllers\Api\CraneHistoryApiController;
use App\Http\Controllers\Api\CraneCrudController;
use App\Http\Controllers\Api\CraneHistoryExportController;
use App\Http\Controllers\Api\CraneHistoryRangeExportController;
use App\Http\Controllers\Api\CraneFaultController;
use App\Http\Controllers\Api\AltivarFaultMapController;


Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('/receive-data', [ReceiveDataController::class, 'store']);
Route::get('/cranes/{crane}/live-data', [CraneLiveApiController::class, 'show']);
Route::get('/cranes/{crane}/history', [CraneHistoryApiController::class, 'index']);

Route::apiResource('cranes', CraneCrudController::class)->only([
    'index',
    'store',
    'show',
    'update',
    'destroy',
]);

Route::get('/crane-history/{history}/export', [CraneHistoryExportController::class, 'export']);

Route::get('/cranes/{crane}/history/export', [CraneHistoryRangeExportController::class, 'export']);

Route::get('/cranes/{crane}/power-last-30-days', [CranePowerGraphController::class, 'last30Days']);
Route::get('/cranes/{crane}/daily-energy', [CraneDailyEnergyController::class, 'show']);

Route::get('/cranes/{crane}/faults', [CraneFaultController::class, 'index']);
Route::get('/altivar-fault-map', [AltivarFaultMapController::class, 'index']);