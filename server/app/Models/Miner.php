<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([ 'name', 'ip_address', 'pool_url', 'worker'])]
class Miner extends Model
{
    public function user(){
        return $this->belongsTo(User::class);
    }
}
