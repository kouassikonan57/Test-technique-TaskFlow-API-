<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'nullable|in:à faire,en cours,terminé',
            'priority' => 'nullable|in:basse,moyenne,haute',
            //'project_id' => 'required|exists:projects,id',
            'users' => 'nullable|array',
            'users.*' => 'exists:users,id'
        ];
    }
}