<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class CraneRecord extends Model {
    protected $table = 'crane_records';
    protected $fillable = ['crane_id','data'];
    protected $casts = ['data'=>'array'];
}
