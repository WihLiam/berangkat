<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        // Batas per IP lebih longgar karena semua pengunjung lewat proxy Next.js yang sama.
        RateLimiter::for('todos', fn (Request $request) => [
            Limit::perMinute(120)->by('crew:'.$request->header('X-Crew-Id')),
            Limit::perMinute(1000)->by('ip:'.$request->ip()),
        ]);
    }
}
