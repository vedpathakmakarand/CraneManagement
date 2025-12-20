<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CraneFault extends Model
{
    protected $fillable = [
        'crane_id',
        'motion',
        'fault_code',
        'occurred_at',
    ];
}
