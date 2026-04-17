<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EmotionLog extends Model
{
    use HasFactory;

    // ⚠️ THIS IS THE KEY LINE. Without it, Laravel blocks saving = 500 Error.
    protected $fillable = ['emotion'];
}