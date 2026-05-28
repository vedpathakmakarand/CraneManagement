<?php
namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Crane;
use Illuminate\Support\Facades\Cache;

class CraneController extends Controller
{
    // show the table of cranes and their statuses
    public function index()
    {
        $cranes = Crane::orderBy('name')->get();

        // produce status per crane - check mains voltage keys in cache
        $items = $cranes->map(function ($c) {
            $key = "live_crane_{$c->id}";
            $cached = Cache::get($key, []);
            $data = $cached['data'] ?? [];
            $isOnline = false;
            foreach (['MH_Mains_voltage', 'CT_Mains_voltage', 'LT_Mains_voltage', 'AH_Mains_voltage'] as $k) {
                $v = isset($data[$k]) ? floatval($data[$k]) : 0;
                if ($v > 0) {
                    $isOnline = true;
                    break;
                }
            }
            return [
                'id' => $c->id,
                'name' => $c->name,
                'identifier' => $c->identifier,
                'location' => $c->location,
                'online' => $isOnline,
            ];
        });

        return Inertia::render('Cranes/Index', [
            'cranes' => $items,
        ]);
    }

    public function livePage(Crane $crane)
    {
        // return the same Live page component but pass crane id / name
        return Inertia::render('Cranes/Live', [
            'crane' => $crane->only(['id', 'name', 'identifier'])
        ]);
    }

    public function liveDriveDataPage(Crane $crane)
    {
        // return the same Live page component but pass crane id / name
        return Inertia::render('Cranes/LiveDriveData', [
            'crane' => $crane->only(['id', 'name', 'identifier'])
        ]);
    }

    public function historyPage(Crane $crane)
    {
        // pass crane data; page will call API for paginated history
        return Inertia::render('Cranes/History', [
            'crane' => $crane->only(['id', 'name', 'identifier'])
        ]);
    }
}
