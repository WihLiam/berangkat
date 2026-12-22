<?php

use App\Http\Controllers\TodoController;
use App\Http\Middleware\EnsureCrewId;
use Illuminate\Support\Facades\Route;

Route::middleware([EnsureCrewId::class, 'throttle:todos'])->group(function () {
    Route::get('/todos', [TodoController::class, 'index']);
    Route::post('/todos', [TodoController::class, 'store']);
    Route::patch('/todos/{id}', [TodoController::class, 'update'])->whereNumber('id');
    Route::delete('/todos/{id}', [TodoController::class, 'destroy'])->whereNumber('id');
    Route::post('/todos/{id}/focus', [TodoController::class, 'focus'])->whereNumber('id');
    Route::post('/todos/{id}/restore', [TodoController::class, 'restore'])->whereNumber('id');
    Route::get('/log', [TodoController::class, 'log']);
});
