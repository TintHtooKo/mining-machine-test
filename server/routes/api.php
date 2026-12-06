<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AvatarController;
use App\Http\Controllers\Api\MinerController;
use Illuminate\Support\Facades\Route;

Route::controller(AuthController::class)->group(function(){
    Route::post('/register', 'register')->middleware('throttle:5,1');
    Route::post('/login', 'login')->middleware('throttle:5,1');
    
    Route::middleware('auth:sanctum')->group(function(){
        Route::post('/logout', 'logout');
        Route::get('/login-user', 'loginUser');
    });
});


Route::controller(MinerController::class)->group(function(){
    Route::middleware('auth:sanctum')->group(function(){
        Route::get('/miners', 'index');
        Route::post('/miners', 'store');
        Route::patch('/miners/{id}', 'update')->middleware('throttle:5,1');
    });
});


Route::middleware('auth:sanctum')->group(function(){
    Route::post('/profile/avatar', [AvatarController::class, 'store'])->middleware('throttle:5,1');
});