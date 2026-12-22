<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => ['app' => 'Berangkat API', 'todos' => url('/api/todos')]);
