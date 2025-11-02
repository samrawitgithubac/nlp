const io = require('socket.io-client');

   // Replace with actual values
   const userJwt = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyYWM2MjA5Ny1lYjIxLTQzNDctOTViOS1iMTkwNTA2MDMwNTgiLCJlbWFpbCI6ImFiZWxzZXdpbmV0YXl6b25AZ21haWwuY29tIiwicm9sZSI6Im1lZGljYWxTdGFmZiIsImlhdCI6MTc2MDk4NTE0MSwiZXhwIjoxNzYwOTg4NzQxfQ.f1Z2u4N6bzoEAMgDvav085lLrld-UIBMioc2QDkhGeM'; // From POST /auth/login
   const userId = '2ac62097-eb21-4347-95b9-b19050603058'; // Or user2-uuid for second client
const targetUserId = '007a5cef-42d3-4c74-aad2-d180acf3bfde'; // Or user1-uuid for second client
 // From POST /chat/initiate

  const socket = io('http://localhost:3000/chat', {
    auth: { token: userJwt },
  });
  
  socket.on('connect', () => {
    console.log(`Connected as ${userId}`);
    socket.emit('initiateChat', { targetUserId });
    console.log(`Emitted initiateChat to ${targetUserId}`);
  });
  
  socket.on('chatStarted', ({ conversationId, roomId }) => {
    console.log(`Chat started: ${conversationId}, Room: ${roomId}`);
    socket.emit('sendMessage', { conversationId, content: `Hello from Abela ${userId}!` });
    setTimeout(() => {
      socket.emit('sendMessage', { conversationId, content: `How are you?` });
    }, 4000);
    socket.emit('typing', { conversationId, isTyping: true });
    setTimeout(() => socket.emit('typing', { conversationId, isTyping: false }), 10000);
  });
  
  socket.on('newMessage', (message) => {
    console.log('Received message:', message);
    if (message.senderId !== userId) {
      socket.emit('markAsRead', { messageId: message.id });
    }
  });
  
  socket.on('userTyping', ({ userId: typerId, isTyping }) => {
    console.log(`${typerId} is ${isTyping ? 'typing' : 'not typing'}`);
  });
  
  socket.on('messageRead', ({ messageId }) => {
    console.log(`Message ${messageId} marked as read`);
  });
  
  socket.on('unreadMessages', (messages) => {
    console.log('Unread messages:', messages);
  });
  
  socket.on('error', (err) => {
    console.error('Socket error:', err);
    socket.disconnect();
  });
  
  socket.on('connect_error', (err) => {
    console.error('Connection error:', err.message);
    socket.disconnect();
  });