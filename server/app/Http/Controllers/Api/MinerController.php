<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MinerPoolUrlAudit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MinerController extends Controller
{
    public function index(Request $request){
        $user = $request->user();
        $miners = $user->miners()->latest()->get();
        return response()->json($miners);
    }

    public function store(Request $request){
        $validate = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'ip_address' => ['required', 'ip'],
            'pool_url' => [
                'required',
                'string',
                'max:255',
                'regex:/^stratum\+(tcp|ssl):\/\/.+$/i',
            ],
            'worker' => ['required', 'string', 'max:255'],
        ]);

        $user = $request->user();
        $miner = $user->miners()->create($validate);

        return response()->json($miner, 201);
    }

    public function update(Request $request, int $id){
        $miner = $request->user()->miners()->findOrFail($id);

        $validate = $request->validate([
            'pool_url' => [
                'required',
                'string',
                'max:255',
                'regex:/^stratum\+(tcp|ssl):\/\/.+$/i',
            ],
        ]);

        $newPoolUrl = $validate['pool_url'];
        $oldPoolUrl = $miner->pool_url;

        if($newPoolUrl === $oldPoolUrl){
            return response()->json([
                'message'=> 'Pool URL is the same as the current one. No update needed.',
                'miner' => $miner
            ],400);
        }

        $updateMiner = DB::transaction(function () use ($request,$miner,$oldPoolUrl,$newPoolUrl){
            $miner->update(['pool_url'=>$newPoolUrl]);
            MinerPoolUrlAudit::create([
                'user_id' => $request->user()->id,
                'miner_id' => $miner->id,
                'old_pool_url' => $oldPoolUrl,
                'new_pool_url' => $newPoolUrl,
                'ip_address' => $request->ip(),
            ]);
        });

        $miner->refresh(); 

        return response()->json([
            'message'=> 'Miner pool URL updated successfully.',
            'miner' => $miner
        ]);
    }
}
