<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;
use App\Events\MessageSent;

class ChatController extends Controller{

    public function messenger(){
        return User::where('id', '!=', auth()->id())->get();
    }

    public function dialogue(Request $request, $id){

        $receiver = User::select('id', 'name', 'photo')->where('id', $id)->first();

        $messages = Message::query()
            ->where(function ($query) use ($id) {
                $query->where('sender_id', auth()->id())
                    ->where('receiver_id', $id);
            })
            ->orWhere(function ($query) use ($id) {
                $query->where('sender_id', $id)
                    ->where('receiver_id', auth()->id());
            })
            ->with(['sender', 'receiver'])
            ->orderBy('id', 'desc');

        if(isset($request->msgs)){
            $messages = $messages->take(30 + $request->msgs)->get();
        }else{
            $messages = $messages->take(30)->get();
        }

        $messages_json = json_decode(json_encode($messages), true);
        $sort = array_reverse($messages_json);

        $countInBase = Message::query()
            ->where(function ($query) use ($id) {
                $query->where('sender_id', auth()->id())
                    ->where('receiver_id', $id);
            })
            ->orWhere(function ($query) use ($id) {
                $query->where('sender_id', $id)
                    ->where('receiver_id', auth()->id());
            })
            ->with(['sender', 'receiver'])
            ->orderBy('id', 'desc')->count();

        $countInLoad = count($sort);

        return response()->json([
            'receiver' => $receiver,
            'messages' => $sort,
            'loading' => ($countInBase  == $countInLoad ? '1' : '0')
        ]);
    }

    public function sendMessage($id){
        $message = Message::create([
            'sender_id' => auth()->id(),
            'receiver_id' => $id,
            'text' => request()->input('message')
        ]);

        broadcast(new MessageSent($message));

        return $message;        
    }
}