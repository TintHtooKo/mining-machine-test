<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AvatarController extends Controller
{
    public function store(Request $request){
        $validate = $request->validate([
            'avatar' => [
                'required',
                'file',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
                'dimensions:max_width=5000,max_height=5000',
            ],
        ]);

        $file = $validate['avatar'];

        // Read the actual file context, not its filename
        $imageData = file_get_contents($file->getRealPath());

        // Decode the upload image
        $image = imagecreatefromstring($imageData);

        if($image === false){
            return response()->json(['message' => 'Invalid image file.'], 400);
        }

        try {
            //  Re-encode as JPEG to strip appended or embedded non-image data.
            ob_start();
            $encoded = imagejpeg($image, null, 85);
            $jpegData = ob_get_clean();
            if(!$encoded || $jpegData === false){
                return response()->json(['message' => 'Could not process the uploaded image.'], 422);
            }
        } finally{
           imagedestroy($image);
        }

        $path = 'avatars/' . Str::uuid() . '.jpg';

        Storage::disk('local')->put($path, $jpegData);

        $user = $request->user();
        $oldAvatarPath = $user->avatar;

        $user->forceFill(['avatar' => $path])->save();

        if($oldAvatarPath){
            Storage::disk('local')->delete($oldAvatarPath);
        }

        return response()->json(['message' => 'Avatar uploaded successfully.'], 201);
    }
}
