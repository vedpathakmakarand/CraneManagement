<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Crane1 extends Model
{
    protected $table = 'crane1'; // make sure this matches your table

    protected $fillable = ['data'];

    protected $casts = [
        'data' => 'array',
    ];
}
