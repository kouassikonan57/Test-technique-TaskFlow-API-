<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Http\Requests\StoreProjectRequest;
use App\Http\Requests\UpdateProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Http\Resources\ProjectCollection;
use Illuminate\Support\Facades\Auth;

class ProjectController extends Controller
{
    /**
     * Liste tous les projets de l'utilisateur connecté
     */
    public function index()
    {
        $projects = Project::where('user_id', Auth::id())
            ->with('tasks')
            ->withCount('tasks')
            ->latest()
            ->get();

        return new ProjectCollection($projects);
    }

    /**
     * Crée un nouveau projet
     */
    public function store(StoreProjectRequest $request)
    {
        $project = Project::create([
            'name' => $request->name,
            'description' => $request->description,
            'color' => $request->color ?? '#3498db',
            'user_id' => Auth::id()
        ]);

        return new ProjectResource($project);
    }

    /**
     * Affiche un projet spécifique
     */
    public function show(Project $project)
    {
        // Vérifie que l'utilisateur est bien le propriétaire
        if ($project->user_id !== Auth::id()) {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        return new ProjectResource($project->load('tasks.users'));
    }

    /**
     * Met à jour un projet
     */
    public function update(UpdateProjectRequest $request, Project $project)
    {
        if ($project->user_id !== Auth::id()) {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        $project->update($request->validated());

        return new ProjectResource($project);
    }

    /**
     * Supprime un projet
     */
    public function destroy(Project $project)
    {
        if ($project->user_id !== Auth::id()) {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        $project->delete();

        return response()->json(['message' => 'Projet supprimé avec succès']);
    }
}