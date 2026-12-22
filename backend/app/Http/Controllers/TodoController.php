<?php

namespace App\Http\Controllers;

use App\Http\Requests\TodoRequest;
use App\Models\Todo;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class TodoController extends Controller
{
    private const MAX_TODOS = 300;

    public function index(Request $request): JsonResponse
    {
        return response()->json($this->mine($request)->latest('id')->get());
    }

    public function store(TodoRequest $request): JsonResponse
    {
        abort_if(
            $this->mine($request)->count() >= self::MAX_TODOS,
            422,
            'Daftar sudah penuh. Hapus beberapa tugas dulu.',
        );

        $todo = Todo::create([...$request->todoData(), 'crew_id' => $request->header('X-Crew-Id')]);

        return response()->json($todo, 201);
    }

    public function update(TodoRequest $request, int $id): JsonResponse
    {
        $todo = $this->mine($request)->findOrFail($id);
        $todo->update($request->todoData());

        return response()->json($todo);
    }

    public function destroy(Request $request, int $id): Response
    {
        $this->mine($request)->findOrFail($id)->delete();

        return response()->noContent();
    }

    public function restore(Request $request, int $id): JsonResponse
    {
        $todo = $this->mine($request)->onlyTrashed()->findOrFail($id);
        $todo->restore();

        return response()->json($todo);
    }

    /** Menambah menit fokus dari timer. */
    public function focus(Request $request, int $id): JsonResponse
    {
        $data = $request->validate(['minutes' => ['required', 'integer', 'between:1,180']]);

        $todo = $this->mine($request)->findOrFail($id);
        $todo->increment('focus_minutes', $data['minutes']);

        return response()->json($todo);
    }

    /**
     * Riwayat untuk bintang, pangkat, dan streak. Tugas selesai yang sudah dihapus tetap
     * dihitung, supaya merapikan daftar tidak mengurangi bintang.
     */
    public function log(Request $request): JsonResponse
    {
        $all = fn () => $this->mine($request)->withTrashed();

        return response()->json([
            'focus_minutes' => (int) $all()->sum('focus_minutes'),
            'completed' => $all()->whereNotNull('completed_at')->get(['priority', 'completed_at']),
        ]);
    }

    /** Semua query lewat sini supaya todo orang lain tidak pernah ikut terambil. */
    private function mine(Request $request): Builder
    {
        return Todo::query()->where('crew_id', $request->header('X-Crew-Id'));
    }
}
