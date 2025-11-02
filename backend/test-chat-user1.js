const io = require('socket.io-client');

const userJwt = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIwMDdhNWNlZi00MmQzLTRjNzQtYWFkMi1kMTgwYWNmM2JmZGUiLCJlbWFpbCI6ImFiZWxzZXdpbmV0MUBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc2MDk4NTI0NSwiZXhwIjoxNzYwOTg4ODQ1fQ.mfW96cIoJzlyUlC_VXATIBziqFJfuDlF71QxS8wo9rU'; // From POST /auth/login
const userId = '007a5cef-42d3-4c74-aad2-d180acf3bfde';
const targetUserId = '2ac62097-eb21-4347-95b9-b19050603058';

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
  socket.emit('sendMessage', { conversationId, content: `Hello from  zak ${userId}!` });
  setTimeout(() => {
    socket.emit('sendMessage', { conversationId, content: `How are you?` });
  }, 5000);
  socket.emit('typing', { conversationId, isTyping: true });
  setTimeout(() => socket.emit('typing', { conversationId, isTyping: false }), 5000);
});

socket.on('newMessage', (message) => {
  console.log('recieved message:', message);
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