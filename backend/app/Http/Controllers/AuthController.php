<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Tymon\JWTAuth\Facades\JWTAuth;
use Tymon\JWTAuth\Exceptions\JWTException;
use Illuminate\Support\Facades\Log; // ← AJOUTE CET IMPORT

class AuthController extends Controller
{
    /**
     * Inscription
     */
    public function register(Request $request)
    {
        Log::info('Tentative d\'inscription', ['email' => $request->email]);
        
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:6|confirmed',
        ]);

        if ($validator->fails()) {
            Log::warning('Validation échouée', ['errors' => $validator->errors()]);
            return response()->json(['errors' => $validator->errors()], 422);
        }

        try {
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
            ]);

            Log::info('Utilisateur créé', ['user_id' => $user->id]);
            
            $token = JWTAuth::fromUser($user);
            Log::info('Token généré');

            return response()->json([
                'message' => 'Utilisateur créé avec succès',
                'user' => $user,
                'token' => $token
            ], 201);
        } catch (\Exception $e) {
            Log::error('Erreur inscription: ' . $e->getMessage());
            return response()->json(['error' => 'Erreur lors de l\'inscription'], 500);
        }
    }

    /**
     * Connexion
     */
    public function login(Request $request)
    {
        Log::info('Tentative de login', ['email' => $request->email]);
        
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required|string|min:6',
        ]);

        if ($validator->fails()) {
            Log::warning('Validation échouée', ['errors' => $validator->errors()]);
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $credentials = $request->only('email', 'password');

        try {
            if (!$token = JWTAuth::attempt($credentials)) {
                Log::warning('Identifiants incorrects', ['email' => $request->email]);
                return response()->json(['error' => 'Identifiants incorrects'], 401);
            }

            Log::info('Login réussi', ['email' => $request->email]);
            
            $user = JWTAuth::user();

            return response()->json([
                'message' => 'Connexion réussie',
                'user' => $user,
                'token' => $token
            ]);
        } catch (JWTException $e) {
            Log::error('JWTException: ' . $e->getMessage());
            return response()->json(['error' => 'Erreur lors de la connexion'], 500);
        } catch (\Exception $e) {
            Log::error('Exception générale: ' . $e->getMessage());
            return response()->json(['error' => 'Erreur serveur'], 500);
        }
    }

    /**
     * Déconnexion
     */
    public function logout()
    {
        try {
            JWTAuth::invalidate(JWTAuth::getToken());
            Log::info('Déconnexion réussie');
            return response()->json(['message' => 'Déconnexion réussie']);
        } catch (JWTException $e) {
            Log::error('Erreur déconnexion: ' . $e->getMessage());
            return response()->json(['error' => 'Erreur lors de la déconnexion'], 500);
        }
    }

    /**
     * Rafraîchir le token
     */
    public function refresh()
    {
        try {
            $newToken = JWTAuth::refresh(JWTAuth::getToken());
            $user = JWTAuth::user();
            
            return response()->json([
                'user' => $user,
                'token' => $newToken
            ]);
        } catch (JWTException $e) {
            return response()->json(['error' => 'Token invalide'], 401);
        }
    }

    /**
     * Récupérer l'utilisateur connecté
     */
    public function me()
    {
        try {
            $user = JWTAuth::user();
            if (!$user) {
                return response()->json(['error' => 'Non authentifié'], 401);
            }
            return response()->json($user);
        } catch (\Exception $e) {
            Log::error('Erreur me: ' . $e->getMessage());
            return response()->json(['error' => 'Erreur lors de la récupération'], 500);
        }
    }
}