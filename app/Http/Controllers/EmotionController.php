<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\EmotionLog; // Import the Model

class EmotionController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'emotion' => 'required|string'
        ]);

        // Save to Database
        try {
            EmotionLog::create([
                'emotion' => $request->emotion
            ]);
            return response()->json(['status' => 'success'], 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    // Fetch the last 10 logs for the History Panel
    public function index()
    {
        $logs = EmotionLog::latest()->take(10)->get();
        return response()->json($logs);
    }
}