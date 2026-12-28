<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ChatController;
use Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful;
use Illuminate\Broadcasting\BroadcastController;

Route::get('/sanctum/csrf-cookie', function (Request $request) {
    return response()->json(['csrf_token' => csrf_token()]);
});

Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
Route::post('/broadcasting/auth', [BroadcastController::class, 'authenticate'])->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/profile', function (Request $request) {
        return $request->user();
    })->middleware('auth:sanctum'); 

    Route::post('/profile', [AuthController::class, 'updateProfile'])->middleware('auth:sanctum');   
    
    Route::get('/profile/messenger', [ChatController::class, 'messenger']);
    Route::get('/profile/messenger/{id}', [ChatController::class, 'dialogue']);
    Route::post('/profile/messenger/{id}', [ChatController::class, 'sendMessage']);
});



