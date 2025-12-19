<?php
namespace App\Console\Commands;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;
use App\Models\Crane;
use App\Models\CraneRecord;

class SaveLiveData extends Command
{
    protected $signature = 'live:save-every-1min';
    protected $description = 'Save cached live data for all cranes every 5 minutes';

    public function handle()
    {
        $now = now();
        $minute = (int)$now->format('i');
        if ($minute % 1 !== 0) {
            $this->info('Not a 1-min mark');
            return 0;
        }

        $cranes = Crane::all();
        foreach ($cranes as $crane) {
            $key = "live_crane_{$crane->id}";
            $cached = Cache::get($key);
            if ($cached && is_array($cached) && isset($cached['data'])) {
                CraneRecord::create([
                    'crane_id' => $crane->id,
                    'data' => $cached['data'],
                ]);
                $this->info("Saved crane {$crane->id}");
            } else {
                $this->warn("No cached data for crane {$crane->id}");
            }
        }
        return 0;
    }
}
