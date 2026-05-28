<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;
use App\Models\Crane;
use App\Models\DailyPowerConsumption;

class SaveDailyPowerConsumption extends Command
{
    protected $signature = 'cranes:save-daily-power';
    protected $description = 'Save daily total power consumption for all cranes';

    public function handle()
    {
        $today = now()->toDateString();

        Crane::each(function ($crane) use ($today) {
            $cache = Cache::get("live_crane_{$crane->id}");

            if (!$cache || empty($cache['data'])) {
                return;
            }

            $data = $cache['data'];

            $mh = (float) ($data['MH_Power_Consumption'] ?? 0);
            $ct = (float) ($data['CT_Power_Consumption'] ?? 0);
            $lt = (float) ($data['LT_Power_Consumption'] ?? 0);
            $ah = (float) ($data['AH_Power_Consumption'] ?? 0);

            $total = $mh + $ct + $lt + $ah;

            DailyPowerConsumption::updateOrCreate(
                [
                    'crane_id' => $crane->id,
                    'date' => $today,
                ],
                [
                    'mh_kwh' => $mh,
                    'ct_kwh' => $ct,
                    'lt_kwh' => $lt,
                    'ah_kwh' => $ah,
                    'total_kwh' => $total,
                    'recorded_at' => now()->setTime(23, 55),
                ]
            );
        });

        $this->info('Daily power consumption saved successfully.');
    }
}
