<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['crew_id', 'name', 'description', 'priority', 'due_date', 'completed_at'])]
#[Hidden(['crew_id', 'deleted_at'])]
class Todo extends Model
{
    use SoftDeletes;

    public const PRIORITIES = ['rendah', 'normal', 'tinggi'];

    protected $attributes = [
        'priority' => 'normal',
        'focus_minutes' => 0,
    ];

    protected function casts(): array
    {
        return [
            'due_date' => 'date:Y-m-d',
            'completed_at' => 'datetime',
        ];
    }
}
