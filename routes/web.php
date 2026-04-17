<?php

use App\Http\Controllers\EmotionController;
Route::get('/', function () {
    return view('welcome'); 
});
Route::post('/log-emotion', [EmotionController::class, 'store']);
Route::get('/emotion-history', [EmotionController::class, 'index']);