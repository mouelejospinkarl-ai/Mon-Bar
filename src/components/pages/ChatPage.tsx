import { useState, useRef, useEffect } from 'react';
import { Send, MessageSquare, ArrowLeft } from 'lucide-react';
import { useStore, ChatMessage } from '../../store/useStore';
import { useT } from '../../hooks/useT';
import { format } from 'date-fns';

export function ChatPage() {
  const { currentUser, users, chatMessages, sendMessage, markMessagesRead, addNotification } = useStore();
  const t = useT();
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Determine who can chat with whom (strict multi-tenant)
  const canChatWith = users.filter(u => {
    if (!currentUser) return false;
    if (u.id === currentUser.id) return false;
    if (currentUser.role === 'admin') return true; // admin can chat with everyone
    if (currentUser.role === 'bar' && u.role === 'depot') return true; // bar ↔ depot
    if (currentUser.role === 'bar' && u.role === 'admin') return true;
    if (currentUser.role === 'depot' && u.role === 'bar') return true;
    if (currentUser.role === 'depot' && u.role === 'admin') return true;
    return false; // bar cannot chat with bar
  });

  const getConversation = (userId: string): ChatMessage[] => {
    return chatMessages.filter(m =>
      (m.senderId === currentUser?.id && m.receiverId === userId) ||
      (m.senderId === userId && m.receiverId === currentUser?.id)
    ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const getUnreadCount = (userId: string) => {
    return chatMessages.filter(m => m.senderId === userId && m.receiverId === currentUser?.id && !m.read).length;
  };

  const getLastMessage = (userId: string): ChatMessage | undefined => {
    const conv = getConversation(userId);
    return conv[conv.length - 1];
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, selectedUser]);

  useEffect(() => {
    if (selectedUser && currentUser) {
      markMessagesRead(selectedUser, currentUser.id);
    }
  }, [selectedUser, chatMessages.length]);

  const handleSend = () => {
    if (!message.trim() || !selectedUser || !currentUser) return;
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      receiverId: selectedUser,
      message: message.trim(),
      date: new Date().toISOString(),
      read: false,
    };
    sendMessage(newMsg);

    // Add notification for recipient (stored in-app)
    addNotification({
      id: `notif-msg-${Date.now()}`,
      userId: selectedUser,
      type: 'message',
      title: t('newMessage'),
      message: `${currentUser.name}: ${message.trim().substring(0, 50)}`,
      date: new Date().toISOString(),
      read: false,
      linkId: currentUser.id,
    });

    setMessage('');
  };

  const selectedUserObj = users.find(u => u.id === selectedUser);
  const conversation = selectedUser ? getConversation(selectedUser) : [];

  const roleColor = (role: string) => {
    if (role === 'bar') return 'text-blue-400 bg-blue-500/20';
    if (role === 'depot') return 'text-green-400 bg-green-500/20';
    return 'text-orange-400 bg-orange-500/20';
  };

  const roleLabel = (role: string) => role === 'bar' ? '🍺 Bar' : role === 'depot' ? '🚛 Dépôt' : '👑 Admin';

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-4">
      {/* Contacts list */}
      <div className={`flex-col bg-card border border-border rounded-2xl overflow-hidden ${selectedUser ? 'hidden lg:flex w-72 shrink-0' : 'flex flex-1 lg:flex-none lg:w-72 lg:shrink-0'}`}>
        <div className="p-4 border-b border-border">
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <MessageSquare size={18} className="text-orange-400" />
            {t('conversations')}
          </h3>
        </div>
        <div className="overflow-y-auto flex-1">
          {canChatWith.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground text-sm">
              <MessageSquare size={24} className="mx-auto mb-2 opacity-30" />
              Aucune conversation disponible
            </div>
          ) : (
            canChatWith.map(user => {
              const lastMsg = getLastMessage(user.id);
              const unread = getUnreadCount(user.id);
              return (
                <button
                  key={user.id}
                  onClick={() => setSelectedUser(user.id)}
                  className={`w-full p-4 text-left hover:bg-muted transition-colors flex gap-3 items-start border-b border-border/50 ${selectedUser === user.id ? 'bg-orange-500/10 border-l-2 border-l-orange-500' : ''}`}
                >
                  <div className="w-10 h-10 bg-orange-500/20 rounded-full flex items-center justify-center text-orange-400 font-bold shrink-0 relative">
                    {user.name.charAt(0)}
                    {unread > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        {unread}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-foreground truncate">{user.businessName}</p>
                      {lastMsg && <p className="text-xs text-muted-foreground shrink-0">{format(new Date(lastMsg.date), 'HH:mm')}</p>}
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleColor(user.role)}`}>
                      {roleLabel(user.role)}
                    </span>
                    {lastMsg && (
                      <p className={`text-xs mt-1 truncate ${unread > 0 ? 'text-foreground font-semibold' : 'text-muted-foreground'}`}>
                        {lastMsg.senderId === currentUser?.id ? 'Vous: ' : ''}{lastMsg.message}
                      </p>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat window */}
      <div className={`flex-col bg-card border border-border rounded-2xl overflow-hidden flex-1 ${!selectedUser ? 'hidden lg:flex' : 'flex'}`}>
        {!selectedUser ? (
          <div className="flex-1 flex items-center justify-center text-center p-6">
            <div>
              <MessageSquare size={48} className="mx-auto mb-3 text-muted-foreground opacity-30" />
              <p className="text-muted-foreground font-medium">Sélectionnez une conversation</p>
              <p className="text-xs text-muted-foreground mt-1">Choisissez un contact pour commencer à discuter</p>
            </div>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div className="p-4 border-b border-border flex items-center gap-3">
              <button onClick={() => setSelectedUser(null)} className="lg:hidden p-1.5 rounded-lg hover:bg-muted text-muted-foreground">
                <ArrowLeft size={18} />
              </button>
              <div className="w-9 h-9 bg-orange-500/20 rounded-full flex items-center justify-center text-orange-400 font-bold">
                {selectedUserObj?.name.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-foreground">{selectedUserObj?.businessName}</p>
                <p className="text-xs text-muted-foreground">{selectedUserObj?.name} · {roleLabel(selectedUserObj?.role || '')}</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {conversation.length === 0 ? (
                <div className="text-center text-muted-foreground text-sm py-8">
                  <MessageSquare size={24} className="mx-auto mb-2 opacity-30" />
                  {t('noMessages')} — Démarrez la conversation !
                </div>
              ) : (
                conversation.map(msg => {
                  const isMe = msg.senderId === currentUser?.id;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl ${isMe ? 'bg-orange-500 text-white rounded-br-sm' : 'bg-muted text-foreground rounded-bl-sm'}`}>
                        <p className="text-sm leading-relaxed">{msg.message}</p>
                        <p className={`text-xs mt-1 ${isMe ? 'text-orange-200' : 'text-muted-foreground'}`}>
                          {format(new Date(msg.date), 'HH:mm')}
                          {isMe && <span className="ml-1">{msg.read ? ' ✓✓' : ' ✓'}</span>}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-border flex gap-3">
              <input
                type="text"
                value={message}
                onChange={e => setMessage(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                placeholder={t('typeMessage')}
                className="flex-1 bg-input border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-colors"
              />
              <button
                onClick={handleSend}
                disabled={!message.trim()}
                className="w-11 h-11 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl flex items-center justify-center transition-colors shadow-lg shadow-orange-500/25"
              >
                <Send size={18} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
