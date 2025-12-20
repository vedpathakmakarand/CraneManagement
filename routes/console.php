<?php

use App\Console\Commands\SaveLiveData;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');


Schedule::command(SaveLiveData::class)->everyMinute();
Schedule::command('cranes:save-daily-power')->dailyAt('23:55');

