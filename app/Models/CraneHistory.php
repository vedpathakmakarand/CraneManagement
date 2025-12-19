<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CraneHistory extends Model
{
    protected $fillable = [
        'crane_id',
        'recorded_at',
        'data',
    ];

    protected $casts = [
        'recorded_at' => 'datetime',
        'data' => 'array',
    ];

    public function crane(): BelongsTo
    {
        return $this->belongsTo(Crane::class);
    }
}
