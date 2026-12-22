<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

/**
 * Setiap request wajib membawa header X-Crew-Id berisi UUID.
 * UUID ini menentukan todo milik siapa yang boleh dibaca dan diubah.
 */
class EnsureCrewId
{
    public function handle(Request $request, Closure $next): Response
    {
        abort_unless(Str::isUuid($request->header('X-Crew-Id')), 400, 'Header X-Crew-Id wajib berisi UUID.');

        return $next($request);
    }
}
