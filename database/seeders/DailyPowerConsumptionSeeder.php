<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Crane;
use App\Models\DailyPowerConsumption;
use Carbon\Carbon;

class DailyPowerConsumptionSeeder extends Seeder
{
    public function run(): void
    {
        $cranes = Crane::all();

        if ($cranes->isEmpty()) {
            $this->command->warn('No cranes found. Seeder skipped.');
            return;
        }

        foreach ($cranes as $crane) {
            // Seed last 30 days including today
            for ($i = 29; $i >= 0; $i--) {
                $date = Carbon::now()->subDays($i)->startOfDay();

                // Avoid duplicates
                if (
                    DailyPowerConsumption::where('crane_id', $crane->id)
                        ->whereDate('date', $date)
                        ->exists()
                ) {
                    continue;
                }

                // Generate realistic kWh values
                $mh = rand(80, 150);   // Main Hoist
                $ct = rand(30, 70);    // Cross Travel
                $lt = rand(20, 60);    // Long Travel
                $ah = rand(10, 40);    // Aux Hoist

                $total = $mh + $ct + $lt + $ah;

                DailyPowerConsumption::create([
                    'crane_id' => $crane->id,
                    'date' => $date->toDateString(),
                    'mh_kwh' => $mh,
                    'ct_kwh' => $ct,
                    'lt_kwh' => $lt,
                    'ah_kwh' => $ah,
                    'total_kwh' => $total,
                    'recorded_at' => $date->copy()->setTime(23, 55),
                ]);
            }
        }

        $this->command->info('Daily power consumption seeded for last 30 days.');
    }
}
