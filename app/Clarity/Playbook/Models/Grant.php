<?php

namespace App\Clarity\Playbook\Models;

use Illuminate\Database\Eloquent\Model;

class Grant extends Model
{
    protected $table = 'clarity_playbook_grants';

    protected $guarded = ['id'];

    protected $casts = [
        'starts_at' => 'immutable_datetime',
        'ends_before' => 'immutable_datetime',
        'revoked_at' => 'immutable_datetime',
    ];
}
