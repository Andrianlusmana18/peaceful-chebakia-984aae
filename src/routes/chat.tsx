import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/chat")({
  component: ChatPage,
});

function ChatPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState("");

  // Fetch unique users who have sent messages
  useEffect(() => {
    const fetchUsers = async () => {
      // Ambil daftar pesan terlebih dahulu
      const { data, error } = await supabase
        .from("messages")
        .select("user_id")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching messages:", error);
        return;
      }

      if (data) {
        // Hapus duplikat user_id
        const uniqueIds = Array.from(new Set(data.map(d => d.user_id)));
        
        if (uniqueIds.length === 0) {
          setUsers([]);
          return;
        }

        // Ambil nama pelanggan dari tabel public.users
        const { data: userData, error: userError } = await supabase
          .from("users")
          .select("id, name")
          .in("id", uniqueIds);

        if (userError) {
          console.error("Error fetching user data:", userError);
        }

        const userMap = new Map();
        if (userData) {
          userData.forEach(u => userMap.set(u.id, u.name));
        }

        const unique = uniqueIds.map(id => ({
          id,
          name: userMap.get(id) || "Pelanggan"
        }));

        setUsers(unique);
      }
    };
    fetchUsers();
  }, []);

  // Fetch messages for selected user
  useEffect(() => {
    if (!selectedUserId) return;
    
    const fetchMessages = async () => {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .eq("user_id", selectedUserId)
        .order("created_at", { ascending: true });
      if (data) setMessages(data);
    };
    fetchMessages();

    // Subscribe to realtime messages
    const channel = supabase
      .channel(`chat_admin_${selectedUserId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `user_id=eq.${selectedUserId}` }, (payload) => {
        setMessages((prev) => [...prev, payload.new]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedUserId]);

  const sendMessage = async () => {
    if (!inputText.trim() || !selectedUserId) return;
    const text = inputText;
    setInputText(""); // clear input immediately
    await supabase.from("messages").insert({
      user_id: selectedUserId,
      message: text,
      is_from_admin: true,
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900">Live Chat Pelanggan</h1>
        <p className="text-gray-500">Balas pesan dari pelanggan secara langsung</p>
      </div>

      <div className="flex-1 flex bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        {/* Left Sidebar - Users */}
        <div className="w-1/3 border-r border-gray-200 flex flex-col bg-gray-50/50">
          <div className="p-4 border-b border-gray-200 font-semibold text-gray-700 bg-white">Daftar Obrolan</div>
          <div className="flex-1 overflow-y-auto">
            {users.length === 0 ? (
              <div className="p-4 text-sm text-gray-500 text-center mt-4">Belum ada pesan masuk</div>
            ) : (
              users.map((u) => (
                <div 
                  key={u.id} 
                  onClick={() => setSelectedUserId(u.id)}
                  className={`p-4 border-b border-gray-100 cursor-pointer transition-colors ${selectedUserId === u.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'hover:bg-white border-l-4 border-l-transparent'}`}
                >
                  <div className="font-medium text-gray-900">{u.name}</div>
                  <div className="text-xs text-gray-500 mt-1 truncate">Ketuk untuk melihat riwayat pesan</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Content - Chat */}
        <div className="flex-1 flex flex-col bg-slate-50/50">
          {selectedUserId ? (
            <>
              <div className="p-4 border-b border-gray-200 bg-white">
                <h2 className="font-semibold text-gray-800">
                  {users.find(u => u.id === selectedUserId)?.name || "Pelanggan"}
                </h2>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.is_from_admin ? 'justify-end' : 'justify-start'}`}>
                    <div className={`p-3 rounded-2xl max-w-[70%] shadow-sm ${m.is_from_admin ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white border border-gray-100 text-gray-800 rounded-bl-none'}`}>
                      {m.message}
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t border-gray-200 bg-white flex gap-3">
                <input 
                  type="text" 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  className="flex-1 border border-gray-300 rounded-full px-5 py-2.5 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  placeholder="Tulis balasan pesan..."
                />
                <button 
                  onClick={sendMessage} 
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-full font-medium transition-colors shadow-sm flex items-center justify-center"
                >
                  Kirim
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
              <svg className="w-16 h-16 mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
              <p>Pilih pelanggan di samping untuk mulai membalas pesan</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
