<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['user_id', 'miner_id', 'old_pool_url', 'new_pool_url', 'ip_address'])]
class MinerPoolUrlAudit extends Model
{
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function miner()
    {
        return $this->belongsTo(Miner::class);
    }
}
