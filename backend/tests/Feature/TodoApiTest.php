<?php

namespace Tests\Feature;

use App\Models\Todo;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TodoApiTest extends TestCase
{
    use RefreshDatabase;

    private const CREW = '3f0c1f0e-6a7e-4d43-9a63-0d3a7a1f2b11';

    private const OTHER_CREW = '9b2f6c1d-1c55-4a0e-8f0b-5b1f7f9d3c22';

    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeader('X-Crew-Id', self::CREW);
    }

    private function todo(array $data = []): Todo
    {
        return Todo::create(['crew_id' => self::CREW, 'name' => 'Rakit roket', ...$data]);
    }

    public function test_todo_bisa_ditambah_dan_muncul_di_daftar(): void
    {
        $this->postJson('/api/todos', [
            'name' => 'Isi bahan bakar',
            'description' => 'Cek tangki kiri dulu',
            'priority' => 'tinggi',
            'due_date' => '2027-01-05',
        ])->assertCreated()->assertJsonMissing(['crew_id' => self::CREW]);

        $this->getJson('/api/todos')->assertOk()->assertJsonCount(1)->assertJsonFragment([
            'name' => 'Isi bahan bakar',
            'description' => 'Cek tangki kiri dulu',
            'priority' => 'tinggi',
            'due_date' => '2027-01-05',
            'completed_at' => null,
        ]);
    }

    public function test_prioritas_bawaan_adalah_normal(): void
    {
        $this->postJson('/api/todos', ['name' => 'Tanpa prioritas'])->assertCreated()->assertJson(['priority' => 'normal']);
    }

    public function test_input_tidak_valid_ditolak(): void
    {
        $this->postJson('/api/todos', ['name' => '   '])->assertJsonValidationErrorFor('name');
        $this->postJson('/api/todos', ['name' => str_repeat('a', 121)])->assertJsonValidationErrorFor('name');
        $this->postJson('/api/todos', ['name' => 'x', 'priority' => 'darurat'])->assertJsonValidationErrorFor('priority');
        $this->postJson('/api/todos', ['name' => 'x', 'due_date' => 'besok'])->assertJsonValidationErrorFor('due_date');
        $this->patchJson('/api/todos/'.$this->todo()->id, ['name' => ''])->assertJsonValidationErrorFor('name');
    }

    public function test_todo_bisa_diselesaikan_lalu_dibuka_lagi_tanpa_mengubah_isi(): void
    {
        $todo = $this->todo(['description' => 'Tetap ada']);

        $this->patchJson("/api/todos/{$todo->id}", ['completed' => true])->assertOk()->assertJson(['description' => 'Tetap ada']);
        $this->assertNotNull($todo->fresh()->completed_at);

        $this->patchJson("/api/todos/{$todo->id}", ['completed' => false])->assertOk();
        $this->assertNull($todo->fresh()->completed_at);
    }

    public function test_todo_bisa_diedit(): void
    {
        $todo = $this->todo(['due_date' => '2027-01-05']);

        $this->patchJson("/api/todos/{$todo->id}", ['name' => 'Rakit ulang', 'due_date' => null])
            ->assertOk()->assertJson(['name' => 'Rakit ulang', 'due_date' => null]);
    }

    public function test_todo_bisa_dihapus_dan_dikembalikan(): void
    {
        $todo = $this->todo();

        $this->deleteJson("/api/todos/{$todo->id}")->assertNoContent();
        $this->getJson('/api/todos')->assertJsonCount(0);

        $this->postJson("/api/todos/{$todo->id}/restore")->assertOk();
        $this->getJson('/api/todos')->assertJsonCount(1);
    }

    public function test_todo_milik_orang_lain_tidak_bisa_disentuh(): void
    {
        $todo = $this->todo();
        $this->withHeader('X-Crew-Id', self::OTHER_CREW);

        $this->getJson('/api/todos')->assertJsonCount(0);
        $this->patchJson("/api/todos/{$todo->id}", ['name' => 'Dibajak'])->assertNotFound();
        $this->deleteJson("/api/todos/{$todo->id}")->assertNotFound();

        $todo->delete();
        $this->postJson("/api/todos/{$todo->id}/restore")->assertNotFound();
        $this->assertSame('Rakit roket', $todo->fresh()->name);
    }

    public function test_menit_fokus_bertambah(): void
    {
        $todo = $this->todo();

        $this->postJson("/api/todos/{$todo->id}/focus", ['minutes' => 25])->assertOk()->assertJson(['focus_minutes' => 25]);
        $this->postJson("/api/todos/{$todo->id}/focus", ['minutes' => 5])->assertOk()->assertJson(['focus_minutes' => 30]);
        $this->postJson("/api/todos/{$todo->id}/focus", ['minutes' => 0])->assertJsonValidationErrorFor('minutes');
    }

    public function test_log_tetap_menghitung_tugas_selesai_yang_dihapus(): void
    {
        $this->todo(['name' => 'Belum selesai']);
        $done = $this->todo(['priority' => 'tinggi', 'completed_at' => now()]);
        $done->increment('focus_minutes', 15);
        $done->delete();

        $this->getJson('/api/log')->assertOk()
            ->assertJsonPath('focus_minutes', 15)
            ->assertJsonCount(1, 'completed')
            ->assertJsonPath('completed.0.priority', 'tinggi');

        $this->withHeader('X-Crew-Id', self::OTHER_CREW)->getJson('/api/log')->assertJsonCount(0, 'completed');
    }

    public function test_request_tanpa_crew_id_ditolak(): void
    {
        $this->withHeader('X-Crew-Id', 'bukan-uuid')->getJson('/api/todos')->assertBadRequest();
    }
}
