<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Crane1DataController;
use App\Http\Controllers\SystemDetailsController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

use App\Http\Controllers\CraneController;

// Route::get('/', function () {
//     return Inertia::render('welcome');
// })->name('home');

// Route::get('/', function () {
//     return Inertia::render('auth/login'); // Example, adjust to your component
// })->name('home'); // Or the correct route name.

// Route::middleware(['auth', 'verified'])->group(function () {
//     Route::get('dashboard', function () {
//         return Inertia::render('dashboard');
//     })->name('dashboard');

//     Route::get('/crane1live', fn() => Inertia::render('Crane1Live'));

//     Route::get('/crane1-data-viewer', [Crane1DataController::class, 'index']);

//     Route::get('/crane1-data-viewer/{id}', [Crane1DataController::class, 'show']);
//     Route::get('/crane1-data-viewer/export/{id}', [Crane1DataController::class, 'exportById']);
//     // Route::get('/crane1-data-viewer/show', [Crane1DataController::class, 'show'])->name('crane1.show');

//     //Route::get('/system-details', [SystemDetailsController::class, 'index'])->name('system-details.index');
//     // Route::post('/system-details', [SystemDetailsController::class, 'store'])->name('system-details.store');
//     Route::get('/system-details', [SystemDetailsController::class, 'index']);
//     Route::post('/system-details', [SystemDetailsController::class, 'store']);

//     Route::get('/cranes', [CraneController::class, 'index'])->name('cranes.index');
//     Route::get('/cranes/{crane}/live', [CraneController::class, 'livePage'])->name('cranes.live');
//     Route::get('/cranes/{crane}/history', [CraneController::class, 'historyPage'])->name('cranes.history');
// });


// Route::get('/crane1-data-viewer', function () {
//     return Inertia::render('Crane1DataViewer', [
//         'initialData' => \App\Models\Crane1::orderByDesc('created_at')->paginate(5),
//         'initialPage' => 1,
//         'initialDate' => now()->format('Y-m-d'),
//     ]);
// });


Route::get('/', function () {
    return Inertia::render('auth/login'); // Example, adjust to your component
})->name('home'); // Or the correct route name.

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::get('/system-details', [SystemDetailsController::class, 'index']);
    Route::post('/system-details', [SystemDetailsController::class, 'store']);

    Route::get('/cranes', [CraneController::class, 'index'])->name('cranes.index');
    Route::get('/cranes/{crane}/live', [CraneController::class, 'livePage'])->name('cranes.live');
    Route::get('/cranes/{crane}/live-drive-data', [CraneController::class, 'liveDriveDataPage'])->name('cranes.live-drive-data');
    Route::get('/cranes/{crane}/history', [CraneController::class, 'historyPage'])->name('cranes.history');

    Route::get('/manage-cranes', function () {
        return Inertia::render('Cranes/Manage');
    })->name('cranes.manage');

});

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';

