// Chat entre atendentes em tempo real
import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, Users, Circle, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';

export default function AttendantChatPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const checkAuth = async () => {
      const user = await base44.auth.me();
      if (user.role !== 'admin' && user.role !== 'attendant') {
        window.location.href = window.location.origin;
      } else {
        setCurrentUser(user);
      }
    };
    checkAuth();
  }, []);

  const { data: messages = [] } = useQuery({
    queryKey: ['attendant-chat'],
    queryFn: () => base44.entities.AttendantChat.list('-created_date'),
    refetchInterval: 5000,
  });

  const { data: attendants = [] } = useQuery({
    queryKey: ['attendants'],
    queryFn: () => base44.entities.Attendant.list(),
  });

  const sendMutation = useMutation({
    mutationFn: (data) => base44.entities.AttendantChat.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendant-chat'] });
      setMessage('');
    },
  });

  const handleSend = () => {
    if (!message.trim()) return;
    sendMutation.mutate({
      sender_email: currentUser.email,
      sender_name: currentUser.full_name,
      message: message.trim(),
      is_general: true,
    });
  };

  const sortedMessages = [...messages].reverse();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50 p-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Lista de Atendentes */}
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle className="flex items-center gap-2"><Users className="w-5 h-5" />Atendentes</CardTitle></CardHeader>
          <CardContent>
            {attendants.map(att => (
              <div key={att.id} className="flex items-center gap-3 p-2">
                <Avatar><AvatarFallback>{att.full_name?.charAt(0)}</AvatarFallback></Avatar>
                <div className="flex-1">
                  <p className="font-medium text-sm">{att.full_name}</p>
                </div>
                <Badge variant={att.is_available ? 'default' : 'secondary'}>{att.is_available ? 'Ativo' : 'Inativo'}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Chat */}
        <Card className="lg:col-span-3 flex flex-col h-[600px]">
          <CardHeader className="border-b"><CardTitle>Chat Geral</CardTitle></CardHeader>
          <ScrollArea className="flex-1 p-4">
            {sortedMessages.map(msg => (
              <div key={msg.id} className={`flex ${msg.sender_email === currentUser?.email ? 'justify-end' : 'justify-start'} mb-4`}>
                <div className={`max-w-[80%] px-4 py-2 rounded-2xl ${msg.sender_email === currentUser?.email ? 'bg-purple-600 text-white' : 'bg-gray-100'}`}>
                  {msg.sender_email !== currentUser?.email && <p className="text-xs font-medium mb-1">{msg.sender_name}</p>}
                  <p>{msg.message}</p>
                  <p className="text-xs opacity-70 mt-1">{format(new Date(msg.created_date), 'HH:mm')}</p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </ScrollArea>
          <div className="p-4 border-t flex gap-2">
            <Input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Digite..." onKeyPress={(e) => e.key === 'Enter' && handleSend()} />
            <Button onClick={handleSend}><Send className="w-4 h-4" /></Button>
          </div>
        </Card>
      </div>
    </div>
  );
}