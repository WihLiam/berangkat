<?php

namespace App\Http\Requests;

use App\Models\Todo;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TodoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => [...($this->isMethod('POST') ? [] : ['sometimes']), 'required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:1000'],
            'priority' => ['sometimes', Rule::in(Todo::PRIORITIES)],
            'due_date' => ['nullable', 'date_format:Y-m-d'],
            'completed' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama tugas belum diisi.',
            'name.max' => 'Nama tugas maksimal 120 karakter.',
            'description.max' => 'Deskripsi maksimal 1000 karakter.',
            'priority.in' => 'Prioritas harus rendah, normal, atau tinggi.',
            'due_date.date_format' => 'Format tenggat harus TTTT-BB-HH.',
        ];
    }

    /** Data siap simpan: `completed` diterjemahkan menjadi `completed_at`. */
    public function todoData(): array
    {
        $data = $this->safe()->except('completed');

        if ($this->has('completed')) {
            $data['completed_at'] = $this->boolean('completed') ? now() : null;
        }

        return $data;
    }
}
